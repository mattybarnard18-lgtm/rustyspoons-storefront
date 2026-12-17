// The RustySpoons Discord bot, run as a Discord "interactions endpoint".
//
// Discord sends each slash command to /api/discord/interactions. The site
// checks Discord's signature, looks up the player's custom kits, and delivers
// claimed kits straight to the game server over RCON. No separate bot process
// or hosting is needed.

import { createPublicKey, verify, type KeyObject } from "node:crypto";
import { claimKits, finishClaim, listKits, type DbClient } from "@/lib/kit-delivery";
import { claimItemOrders, finishItemClaim, listItemOrders } from "@/lib/item-orders";
import { cleanName } from "@/lib/custom-kit";
import { onlinePlayers, openRcon, replyIsError } from "@/lib/rcon";

const API = "https://discord.com/api/v10";

export const COMMANDS = [
  {
    name: "kits",
    description: "Show your custom kits and Item Store orders, and when you can claim them",
    type: 1,
  },
  {
    name: "claim",
    description: "Claim your custom kits and Item Store orders in game. You need to be online on the server.",
    type: 1,
    options: [
      { type: 4, name: "kit", description: "Only claim this kit number from /kits", required: false, min_value: 1 },
      { type: 4, name: "order", description: "Only claim this Item Store order number from /kits", required: false, min_value: 1 },
      { type: 3, name: "gamertag", description: "Send to a different gamertag than the one used at checkout", required: false, max_length: 64 },
    ],
  },
];

/* ---------- Application details ---------- */

type AppInfo = { id: string; verifyKey: KeyObject };
let appInfo: Promise<AppInfo> | null = null;

function botToken() {
  const token = process.env.DISCORD_BOT_TOKEN;
  if (!token) throw new Error("DISCORD_BOT_TOKEN is not set");
  return token;
}

/** The bot's application ID and public key, read once from Discord with the bot token. */
export function getApp(): Promise<AppInfo> {
  appInfo ??= (async () => {
    const response = await fetch(`${API}/applications/@me`, {
      headers: { Authorization: `Bot ${botToken()}` },
      cache: "no-store",
    });
    const app = await response.json().catch(() => null);
    const keyHex = process.env.DISCORD_PUBLIC_KEY?.trim() || app?.verify_key;
    if (!response.ok || !app?.id || !keyHex) throw new Error("Could not load the Discord application");
    const verifyKey = createPublicKey({
      key: Buffer.concat([Buffer.from("302a300506032b6570032100", "hex"), Buffer.from(keyHex, "hex")]),
      format: "der",
      type: "spki",
    });
    return { id: String(app.id), verifyKey };
  })().catch((error) => {
    appInfo = null;
    throw error;
  });
  return appInfo;
}

/** Checks the Ed25519 signature Discord puts on every interaction. */
export function signatureValid(key: KeyObject, body: string, signature: string | null, timestamp: string | null) {
  if (!signature || !timestamp || !/^[0-9a-f]{128}$/i.test(signature)) return false;
  try {
    return verify(null, Buffer.from(timestamp + body), key, Buffer.from(signature, "hex"));
  } catch {
    return false;
  }
}

type RemoteCommand = { name: string; description?: string; options?: unknown[] };

// Compares only the fields we set, so Discord's own defaults don't count as changes.
const commandShape = (c: RemoteCommand) =>
  JSON.stringify({
    description: c.description ?? "",
    options: (c.options ?? []).map((o) => {
      const { type, name, description, required, min_value, max_length } = o as Record<string, unknown>;
      return { type, name, description, required: Boolean(required), min_value: min_value ?? null, max_length: max_length ?? null };
    }),
  });

/** Creates the bot's slash commands, or updates the ones that changed. Leaves any other commands alone. */
export async function registerCommands() {
  const { id } = await getApp();
  const headers = { Authorization: `Bot ${botToken()}`, "Content-Type": "application/json" };
  const existing = await fetch(`${API}/applications/${id}/commands`, { headers, cache: "no-store" })
    .then((r) => (r.ok ? (r.json() as Promise<RemoteCommand[]>) : []))
    .catch(() => [] as RemoteCommand[]);
  for (const command of COMMANDS) {
    const current = existing.find((c) => c.name === command.name);
    if (current && commandShape(current) === commandShape(command)) continue;
    const response = await fetch(`${API}/applications/${id}/commands`, {
      method: "POST",
      headers,
      body: JSON.stringify(command),
    });
    if (!response.ok) throw new Error(`Registering /${command.name} failed with HTTP ${response.status}`);
  }
}

/** Replaces the "thinking…" message with the final reply. */
export async function editReply(token: string, content: string) {
  const { id } = await getApp();
  const response = await fetch(`${API}/webhooks/${id}/${token}/messages/@original`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ content: content.slice(0, 2000), allowed_mentions: { parse: [] } }),
  });
  if (!response.ok) console.error("Editing the Discord reply failed with HTTP", response.status);
}

/* ---------- Commands ---------- */

export type Interaction = {
  type: number;
  token: string;
  data?: { name?: string; options?: { name: string; value: unknown }[] };
  member?: { user?: { id: string } };
  user?: { id: string };
};

export const interactionUser = (i: Interaction) => i.member?.user?.id ?? i.user?.id ?? null;

function option(i: Interaction, name: string) {
  return i.data?.options?.find((o) => o.name === name)?.value;
}

const when = (iso: string) => `<t:${Math.floor(new Date(iso).getTime() / 1000)}:R>`;
const shopLink = () => `${process.env.NEXT_PUBLIC_SITE_URL || "https://rustyspoons-store.uk"}/custom`;

const STATUS_TEXT: Record<string, string> = {
  active: "✅ Ready to claim",
  cooldown: "⏳ On cooldown",
  expired: "⌛ Expired",
  review: "🔎 Held for staff review",
  revoked: "🚫 Refunded",
};

const ORDER_STATUS_TEXT: Record<string, string> = {
  paid: "✅ Ready to claim",
  delivering: "🚚 Being delivered",
  claimed: "📦 Delivered",
  review: "🔎 Held for staff review",
  revoked: "🚫 Refunded",
};

const storeLink = () => `${process.env.NEXT_PUBLIC_SITE_URL || "https://rustyspoons-store.uk"}/item-store`;

const itemList = (items: { quantity: number; name: string }[], max = 12) => {
  const shown = items.slice(0, max).map((item) => `${item.quantity.toLocaleString("en-GB")}× ${item.name}`);
  return shown.join(", ") + (items.length > max ? ` and ${items.length - max} more` : "");
};

export async function kitsReply(db: DbClient, discordId: string) {
  const [kits, orders] = await Promise.all([
    listKits(db, { discordId }),
    listItemOrders(db, discordId, { limit: 25 }),
  ]);
  // Delivered orders only clutter the list: show the last few.
  const open = orders.filter((o) => o.status !== "claimed");
  const done = orders.filter((o) => o.status === "claimed").slice(0, 3);

  if (!kits.length && !orders.length) {
    return `You don't own any custom kits or Item Store orders yet.\n🛒 Item Store: ${storeLink()}\n🧰 Build a kit: ${shopLink()}`;
  }

  const blocks: string[] = [];
  if (kits.length) {
    blocks.push("__**Custom kits**__");
    for (const kit of kits) {
      const status = STATUS_TEXT[String(kit.status)] ?? String(kit.status);
      blocks.push(
        [
          `**Kit #${kit.kit_id} ${kit.kit_name}**${kit.test_purchase ? " (test)" : ""}`,
          `${status}${kit.next_claim_at ? ` · next claim ${when(kit.next_claim_at)}` : ""}`,
          `${kit.plan === "lifetime" ? "Lifetime" : kit.expires_at ? `Monthly · ends ${when(String(kit.expires_at))}` : "Monthly"} · ${kit.cooldown_hours}h cooldown · goes to ${kit.player_name ?? "?"}`,
          itemList(kit.items),
        ].join("\n")
      );
    }
  }
  if (open.length || done.length) {
    blocks.push("__**Item Store orders**__");
    for (const order of [...open, ...done]) {
      blocks.push(
        [
          `**Order #${order.order_id}**${order.test_purchase ? " (test)" : ""} · ${ORDER_STATUS_TEXT[order.status] ?? order.status}${order.claimed_at ? ` ${when(order.claimed_at)}` : ""}`,
          `Goes to ${order.player_name || "the gamertag you give /claim"} · ${itemList(order.items)}`,
        ].join("\n")
      );
    }
  }
  let text = `${blocks.join("\n\n")}\n\nUse \`/claim\` while you're on the server.`;
  if (text.length > 1900) text = `${text.slice(0, 1850)}…\n\nUse \`/claim\` while you're on the server.`;
  return text;
}

type Rcon = Awaited<ReturnType<typeof openRcon>>;

/** Runs the give commands one by one and stops at the first one that fails. */
async function runCommands(session: Rcon, commands: string[]) {
  let given = 0;
  for (const command of commands) {
    try {
      const reply = await session.run(command);
      if (replyIsError(reply)) return { given, problem: reply.trim() || "The server rejected an item" };
      given++;
    } catch (error) {
      return { given, problem: error instanceof Error ? error.message : "The game server didn't answer" };
    }
  }
  return { given, problem: null as string | null };
}

export async function claimReply(db: DbClient, interaction: Interaction, discordId: string) {
  const rawKit = option(interaction, "kit");
  const rawOrder = option(interaction, "order");
  const kitId = rawKit == null ? null : Number(rawKit);
  const orderId = rawOrder == null ? null : Number(rawOrder);
  const deliverTo = cleanName(option(interaction, "gamertag")).slice(0, 64) || null;
  // Picking a kit means "only that kit", and the same for an order.
  const wantKits = orderId == null;
  const wantOrders = kitId == null;

  const [owned, orders] = await Promise.all([
    wantKits ? listKits(db, { discordId, kitId }) : Promise.resolve([]),
    wantOrders ? listItemOrders(db, discordId, { orderId }) : Promise.resolve([]),
  ]);
  const readyKits = owned.filter((k) => k.claimable);
  const readyOrders = orders.filter((o) => o.status === "paid");

  if (!owned.length && !orders.length) {
    if (kitId) return `You don't own kit #${kitId}. Use \`/kits\` to see what you own.`;
    if (orderId) return `You don't have Item Store order #${orderId}. Use \`/kits\` to see what you own.`;
    return `You don't have anything to claim yet.\n🛒 Item Store: ${storeLink()}\n🧰 Build a kit: ${shopLink()}`;
  }

  const lines: string[] = [];

  if (readyKits.length || readyOrders.length) {
    // Check the server and the player before starting any cooldown.
    let session: Rcon;
    try {
      session = await openRcon();
    } catch (error) {
      return `❌ ${error instanceof Error ? error.message : "Could not reach the game server"}. Nothing was used up, try again shortly.`;
    }

    try {
      const online = (await onlinePlayers(session)).map((n) => n.toLowerCase());
      const names = new Set(
        [...readyKits.map((k) => k.player_name), ...readyOrders.map((o) => o.player_name)].map((n) =>
          String(deliverTo ?? n ?? "")
        )
      );
      const offline = [...names].filter((n) => n && !online.includes(n.toLowerCase()));
      if (offline.length) {
        return `❌ **${offline.join(", ")}** isn't online on the server right now. Join the server, then run \`/claim\` again. Nothing was used up.`;
      }

      if (readyKits.length) {
        const result = await claimKits(db, { discordId, kitId, deliverTo });
        for (const claim of result.claims) {
          const { given, problem } = await runCommands(session, claim.commands);
          if (!problem) {
            await finishClaim(db, claim.claim_id, true);
            lines.push(`✅ **${claim.kit_name}** delivered to ${claim.player_name}. Next claim ${when(claim.next_claim_at)}.`);
          } else if (given === 0) {
            // Nothing was given, so hand the cooldown back.
            await finishClaim(db, claim.claim_id, false, problem);
            lines.push(`❌ **${claim.kit_name}** couldn't be delivered: ${problem.replace(/[.!]+$/, "")}. Your cooldown hasn't been used.`);
          } else {
            // Some items arrived. Keep the cooldown so the kit can't be duplicated, and tell staff.
            await finishClaim(db, claim.claim_id, true);
            console.error(`Custom kit claim ${claim.claim_id} was only partly delivered: ${problem}`);
            lines.push(`⚠️ **${claim.kit_name}** was only partly delivered (${given} of ${claim.commands.length} items). Open a ticket with claim #${claim.claim_id} and staff will sort out the rest.`);
          }
        }
        for (const kit of result.not_ready) {
          if (kit.status === "needs_player_name") {
            lines.push(`❔ **${kit.kit_name}** has no gamertag saved. Run \`/claim gamertag:<your gamertag>\`.`);
          }
        }
      }

      if (readyOrders.length) {
        if (!deliverTo) {
          for (const order of readyOrders.filter((o) => !o.player_name)) {
            lines.push(`❔ **Order #${order.order_id}** has no gamertag saved. Run \`/claim gamertag:<your gamertag>\`.`);
          }
        }
        const claims = await claimItemOrders(db, { discordId, orderId, deliverTo });
        for (const claim of claims) {
          const label = `Order #${claim.order.order_id}`;
          const { given, problem } = await runCommands(session, claim.commands);
          if (!problem) {
            await finishItemClaim(db, claim.claim_id, claim.order.order_id, "delivered");
            lines.push(`📦 **${label}** delivered to ${claim.player_name}: ${itemList(claim.order.items, 6)}.`);
          } else if (given === 0) {
            await finishItemClaim(db, claim.claim_id, claim.order.order_id, "failed", problem);
            lines.push(`❌ **${label}** couldn't be delivered: ${problem.replace(/[.!]+$/, "")}. It's still yours, run \`/claim\` again.`);
          } else {
            // Some items arrived. Mark it claimed so nothing is given twice, and tell staff.
            await finishItemClaim(db, claim.claim_id, claim.order.order_id, "partial", problem);
            console.error(`Item store claim ${claim.claim_id} was only partly delivered: ${problem}`);
            lines.push(`⚠️ **${label}** was only partly delivered (${given} of ${claim.commands.length} items). Open a ticket with item claim #${claim.claim_id} and staff will sort out the rest.`);
          }
        }
      }
    } finally {
      session.close();
    }
  }

  // Explain anything that couldn't be claimed.
  for (const kit of owned) {
    if (kit.claimable) continue;
    if (kit.status === "cooldown" && kit.next_claim_at) {
      lines.push(`⏳ **${kit.kit_name}** is on cooldown. Next claim ${when(kit.next_claim_at)}.`);
    } else if (kitId || !lines.length) {
      lines.push(`${STATUS_TEXT[String(kit.status)] ?? String(kit.status)}: **${kit.kit_name}**${kit.status === "review" ? ". Open a ticket and staff will check your payment." : ""}`);
    }
  }
  for (const order of orders) {
    if (order.status === "paid") continue;
    if (order.status === "review") {
      lines.push(`🔎 **Order #${order.order_id}** is held for staff review. Open a ticket and staff will check your payment.`);
    } else if (order.status === "delivering") {
      lines.push(`🚚 **Order #${order.order_id}** is already being delivered. If nothing arrived, open a ticket with the order number.`);
    } else if (orderId) {
      lines.push(`${ORDER_STATUS_TEXT[order.status] ?? order.status}: **Order #${order.order_id}**`);
    }
  }
  return lines.join("\n").slice(0, 1990) || "Nothing to claim right now. Use `/kits` to see what you own.";
}

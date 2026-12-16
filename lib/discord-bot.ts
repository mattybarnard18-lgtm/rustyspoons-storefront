// The RustySpoons Discord bot, run as a Discord "interactions endpoint".
//
// Discord sends each slash command to /api/discord/interactions. The site
// checks Discord's signature, looks up the player's custom kits, and delivers
// claimed kits straight to the game server over RCON. No separate bot process
// or hosting is needed.

import { createPublicKey, verify, type KeyObject } from "node:crypto";
import { claimKits, finishClaim, listKits, type DbClient } from "@/lib/kit-delivery";
import { cleanName } from "@/lib/custom-kit";
import { onlinePlayers, openRcon, replyIsError } from "@/lib/rcon";

const API = "https://discord.com/api/v10";

export const COMMANDS = [
  {
    name: "kits",
    description: "Show your custom kits and when you can next claim them",
    type: 1,
  },
  {
    name: "claim",
    description: "Claim your custom kits in game. You need to be online on the server.",
    type: 1,
    options: [
      { type: 4, name: "kit", description: "Kit number from /kits. Leave empty to claim every ready kit.", required: false, min_value: 1 },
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

/** Creates or updates the bot's slash commands. Leaves any other commands alone. */
export async function registerCommands() {
  const { id } = await getApp();
  for (const command of COMMANDS) {
    const response = await fetch(`${API}/applications/${id}/commands`, {
      method: "POST",
      headers: { Authorization: `Bot ${botToken()}`, "Content-Type": "application/json" },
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

export async function kitsReply(db: DbClient, discordId: string) {
  const kits = await listKits(db, { discordId });
  if (!kits.length) {
    return `You don't own any custom kits yet. Build one at ${shopLink()}`;
  }
  const lines = kits.map((kit) => {
    const status = STATUS_TEXT[String(kit.status)] ?? String(kit.status);
    const parts = [
      `**#${kit.kit_id} ${kit.kit_name}**${kit.test_purchase ? " (test)" : ""}`,
      `${status}${kit.next_claim_at ? ` · next claim ${when(kit.next_claim_at)}` : ""}`,
      `${kit.plan === "lifetime" ? "Lifetime" : kit.expires_at ? `Monthly · ends ${when(String(kit.expires_at))}` : "Monthly"} · ${kit.cooldown_hours}h cooldown · goes to ${kit.player_name ?? "?"}`,
      kit.items.map((item) => `${item.quantity}× ${item.name}`).join(", "),
    ];
    return parts.join("\n");
  });
  return `${lines.join("\n\n")}\n\nUse \`/claim\` while you're on the server.`;
}

export async function claimReply(db: DbClient, interaction: Interaction, discordId: string) {
  const rawKit = option(interaction, "kit");
  const kitId = rawKit == null ? null : Number(rawKit);
  const deliverTo = cleanName(option(interaction, "gamertag")).slice(0, 64) || null;

  // Check the server and the player before starting any cooldown.
  let session;
  try {
    session = await openRcon();
  } catch (error) {
    return `❌ ${error instanceof Error ? error.message : "Could not reach the game server"}. Your cooldown hasn't been used, try again shortly.`;
  }

  try {
    const owned = await listKits(db, { discordId, kitId });
    if (!owned.length) {
      return kitId
        ? `You don't own kit #${kitId}. Use \`/kits\` to see your kits.`
        : `You don't own any custom kits yet. Build one at ${shopLink()}`;
    }

    const online = (await onlinePlayers(session)).map((n) => n.toLowerCase());
    const names = new Set(owned.filter((k) => k.claimable).map((k) => String(deliverTo ?? k.player_name ?? "")));
    const offline = [...names].filter((n) => n && !online.includes(n.toLowerCase()));
    if (offline.length) {
      return `❌ **${offline.join(", ")}** isn't online on the server right now. Join the server, then run \`/claim\` again. Your cooldown hasn't been used.`;
    }

    const result = await claimKits(db, { discordId, kitId, deliverTo });
    const lines: string[] = [];

    for (const claim of result.claims) {
      let given = 0;
      let problem: string | null = null;
      for (const command of claim.commands) {
        try {
          const reply = await session.run(command);
          if (replyIsError(reply)) {
            problem = reply.trim() || "The server rejected an item";
            break;
          }
          given++;
        } catch (error) {
          problem = error instanceof Error ? error.message : "The game server didn't answer";
          break;
        }
      }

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
      if (kit.status === "cooldown" && kit.next_claim_at) {
        lines.push(`⏳ **${kit.kit_name}** is on cooldown. Next claim ${when(kit.next_claim_at)}.`);
      } else if (kit.status === "needs_player_name") {
        lines.push(`❔ **${kit.kit_name}** has no gamertag saved. Run \`/claim gamertag:<your gamertag>\`.`);
      } else if (kitId || result.claims.length === 0) {
        lines.push(`${STATUS_TEXT[String(kit.status)] ?? String(kit.status)}: **${kit.kit_name}**${kit.status === "review" ? ". Open a ticket and staff will check your payment." : ""}`);
      }
    }
    return lines.join("\n") || "Nothing to claim right now.";
  } finally {
    session.close();
  }
}

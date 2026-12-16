import { after, NextRequest, NextResponse } from "next/server";
import { getDatabase } from "@netlify/database";
import {
  claimReply,
  editReply,
  getApp,
  interactionUser,
  kitsReply,
  registerCommands,
  signatureValid,
  type Interaction,
} from "@/lib/discord-bot";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const maxDuration = 60;

const PING = 1;
const APPLICATION_COMMAND = 2;
const DEFERRED_REPLY = 5;

let commandsRegistered = false;

// POST /api/discord/interactions
// Set this URL as the "Interactions Endpoint URL" of the bot's application in
// the Discord Developer Portal. Discord then sends every slash command here.
export async function POST(request: NextRequest) {
  const body = await request.text();

  let app;
  try {
    app = await getApp();
  } catch (error) {
    console.error("Discord bot is not configured:", error instanceof Error ? error.message : error);
    return NextResponse.json({ error: "Bot is not configured" }, { status: 503 });
  }

  if (
    !signatureValid(
      app.verifyKey,
      body,
      request.headers.get("x-signature-ed25519"),
      request.headers.get("x-signature-timestamp")
    )
  ) {
    return NextResponse.json({ error: "Invalid request signature" }, { status: 401 });
  }

  const interaction = JSON.parse(body) as Interaction;

  // Keep the slash commands up to date: when Discord pings (the endpoint URL is
  // saved) and on the first command after a deploy, so new options show up.
  // Only commands that changed are sent to Discord.
  if (!commandsRegistered) {
    commandsRegistered = true;
    after(async () => {
      try {
        await registerCommands();
      } catch (error) {
        commandsRegistered = false;
        console.error("Registering Discord commands failed:", error instanceof Error ? error.message : error);
      }
    });
  }

  if (interaction.type === PING) {
    return NextResponse.json({ type: PING });
  }

  if (interaction.type !== APPLICATION_COMMAND) {
    return NextResponse.json({ type: 4, data: { content: "That isn't supported.", flags: 64 } });
  }

  const discordId = interactionUser(interaction);
  const name = interaction.data?.name;

  // Database and game server calls can take longer than Discord's 3 second
  // limit, so reply "thinking…" now and fill in the answer afterwards.
  after(async () => {
    let content: string;
    const client = await getDatabase().pool.connect().catch(() => null);
    try {
      if (!client) throw new Error("Database unavailable");
      if (!discordId) content = "Couldn't tell who sent that command.";
      else if (name === "kits") content = await kitsReply(client, discordId);
      else if (name === "claim") content = await claimReply(client, interaction, discordId);
      else content = "Unknown command.";
    } catch (error) {
      console.error(`Discord /${name} failed:`, error instanceof Error ? error.message : error);
      content = "❌ Something went wrong. Try again in a minute, or open a ticket if it keeps happening.";
    } finally {
      client?.release();
    }
    await editReply(interaction.token, content);
  });

  return NextResponse.json({ type: DEFERRED_REPLY, data: { flags: 64 } });
}

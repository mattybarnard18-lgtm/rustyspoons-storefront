// Runs console commands on the Rust Console server over WebRcon.
//
// The server address, RCON port and RCON password are read from the Nitrado
// API with NITRADO_API_TOKEN / NITRADO_SERVICE_ID, so nothing extra needs to be
// configured. Changing the RCON password in Nitrado is picked up automatically.

type RconTarget = { url: string; expires: number };
let cachedTarget: RconTarget | null = null;

async function rconUrl(): Promise<string> {
  if (cachedTarget && cachedTarget.expires > Date.now()) return cachedTarget.url;
  const token = process.env.NITRADO_API_TOKEN;
  const serviceId = process.env.NITRADO_SERVICE_ID;
  if (!token || !serviceId) throw new Error("The game server connection is not configured");

  const response = await fetch(`https://api.nitrado.net/services/${serviceId}/gameservers`, {
    headers: { Authorization: `Bearer ${token}`, Accept: "application/json" },
    cache: "no-store",
  });
  const result = await response.json().catch(() => null);
  const server = result?.data?.gameserver;
  const password = server?.settings?.general?.rconPassword;
  if (!response.ok || !server?.ip || !server?.rcon_port || !password) {
    throw new Error("Could not read the game server's RCON details from Nitrado");
  }
  if (server.status !== "started") throw new Error("The game server is offline");

  const url = `ws://${server.ip}:${server.rcon_port}/${encodeURIComponent(password)}`;
  cachedTarget = { url, expires: Date.now() + 5 * 60_000 };
  return url;
}

export type RconSession = {
  run: (command: string) => Promise<string>;
  close: () => void;
};

/** Opens a WebRcon connection. Each `run` resolves with the server's reply to that command. */
export async function openRcon(timeoutMs = 6000, attempts = 3): Promise<RconSession> {
  for (let attempt = 1; ; attempt++) {
    try {
      return await connectOnce(timeoutMs);
    } catch (error) {
      // The server sometimes drops a fresh connection, so try again a couple of times.
      if (attempt >= attempts || (error instanceof Error && error.message.includes("offline"))) throw error;
      await new Promise((r) => setTimeout(r, 750 * attempt));
    }
  }
}

async function connectOnce(timeoutMs: number): Promise<RconSession> {
  if (typeof WebSocket === "undefined") throw new Error("WebSocket is not available in this runtime");
  const socket = new WebSocket(await rconUrl());
  const pending = new Map<number, { resolve: (text: string) => void; reject: (e: Error) => void; timer: ReturnType<typeof setTimeout> }>();
  let nextId = 1000;

  const failAll = (error: Error) => {
    for (const [id, waiter] of pending) {
      clearTimeout(waiter.timer);
      waiter.reject(error);
      pending.delete(id);
    }
  };

  await new Promise<void>((resolve, reject) => {
    const timer = setTimeout(() => {
      socket.onerror = null;
      socket.close();
      reject(new Error("Timed out connecting to the game server"));
    }, timeoutMs);
    socket.onopen = () => {
      clearTimeout(timer);
      resolve();
    };
    socket.onerror = () => {
      clearTimeout(timer);
      cachedTarget = null;
      reject(new Error("Could not connect to the game server"));
    };
  });

  socket.onmessage = (event) => {
    let message: { Identifier?: number; Message?: unknown };
    try {
      message = JSON.parse(String(event.data));
    } catch {
      return;
    }
    const waiter = typeof message.Identifier === "number" ? pending.get(message.Identifier) : undefined;
    if (!waiter) return; // chat, logs and other broadcasts
    clearTimeout(waiter.timer);
    pending.delete(message.Identifier as number);
    waiter.resolve(String(message.Message ?? ""));
  };
  socket.onerror = () => failAll(new Error("Lost connection to the game server"));
  socket.onclose = () => failAll(new Error("Lost connection to the game server"));

  return {
    run(command: string) {
      const id = ++nextId;
      return new Promise<string>((resolve, reject) => {
        const timer = setTimeout(() => {
          pending.delete(id);
          reject(new Error("The game server didn't answer in time"));
        }, timeoutMs);
        pending.set(id, { resolve, reject, timer });
        socket.send(JSON.stringify({ Identifier: id, Message: command, Name: "WebRcon" }));
      });
    },
    close() {
      socket.onclose = null;
      socket.close();
    },
  };
}

/** Names of the players currently on the server. */
export async function onlinePlayers(session: RconSession): Promise<string[]> {
  const reply = await session.run("playerlist");
  try {
    const list = JSON.parse(reply);
    if (Array.isArray(list)) {
      return list.map((p) => String(p?.DisplayName ?? "")).filter(Boolean);
    }
  } catch {
    // not JSON
  }
  throw new Error("Could not read the player list from the game server");
}

/** True when a reply from a give command reports a problem. */
export function replyIsError(reply: string) {
  return /couldn'?t|could not|not found|invalid|unknown|no player|error|failed/i.test(reply);
}

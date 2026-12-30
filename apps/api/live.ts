import { Server } from "socket.io";
import type { Server as HttpServer } from "node:http";
import { Client } from "pg";
import { fromNodeHeaders } from "better-auth/node";
import type { auth } from "./server";
import { current } from "./scope";
export async function live(
  server: HttpServer,
  identity: typeof auth,
  origin: string,
) {
  const io = new Server(server, {
    transports: ["websocket"],
    allowRequest: (req, done) => done(null, req.headers.origin === origin),
  });
  const listener = new Client({ connectionString: process.env.DATABASE_URL });
  listener.on("error", () => {
    console.error("LIVE_DISCONNECTED");
    io.disconnectSockets(true);
  });
  await listener.connect();
  await listener.query("listen pos_document");
  if (process.env.ORG_LOCAL === "1") await listener.query("listen pos_access");
  io.use(async (socket, next) => {
    try {
      const headers = fromNodeHeaders(socket.request.headers);
      const refresh = async () => {
        const s = await identity.api.getSession({ headers });
        if (!s?.user.emailVerified) return;
        const { selected } = await current({
          subject: s.user.id,
          sid: s.session.id,
        });
        if (selected?.permissions.includes("document.read"))
          return selected.tenant;
      };
      const tenant = await refresh();
      if (!tenant) return next(Error("SCOPE_DENIED"));
      socket.data = { tenant, refresh };
      next();
    } catch {
      next(Error("TEMPORARY_UNAVAILABLE"));
    }
  });
  listener.on("notification", async (msg) => {
    for (const socket of io.sockets.sockets.values()) {
      if (socket.data.tenant !== msg.payload) continue;
      try {
        if ((await socket.data.refresh()) !== msg.payload)
          socket.disconnect(true);
        else if (msg.channel === "pos_document")
          socket.emit("invalidate", "documents");
      } catch {
        socket.disconnect(true);
      }
    }
  });
  server.once("close", () => {
    void listener.end();
  });
  return io;
}

import { createServer } from "node:net";
import { once } from "node:events";
import { setTimeout as delay } from "node:timers/promises";
export async function inbox() {
  const links: string[] = [];
  const sink = createServer((socket) => {
    socket.write("220 localhost ready\r\n");
    let pending = "",
      body = false,
      mail = "";
    socket.on("data", (buf) => {
      pending += String(buf);
      for (;;) {
        const cut = pending.indexOf("\r\n");
        if (cut < 0) break;
        const line = pending.slice(0, cut);
        pending = pending.slice(cut + 2);
        if (body && line !== ".") {
          mail += line + "\r\n";
          continue;
        }
        if (body) {
          const text = mail.replace(/=\r\n/g, "").replace(/=3D/g, "=");
          const url = text.match(
            /http:\/\/127\.0\.0\.1:3100\/api\/auth\/verify-email\?[^\s]+/,
          )?.[0];
          if (url) links.push(url);
          const invite = text.match(
            /Kode undangan ([a-f0-9-]{36}\.[a-f0-9]{64})/,
          );
          if (invite) links.push(invite[1]);
          mail = "";
        }
        body = line === "DATA";
        socket.write(body ? "354 start\r\n" : "250 OK\r\n");
      }
    });
  });
  sink.listen(25251, "127.0.0.1");
  await once(sink, "listening");
  return {
    close: () => sink.close(),
    next: async () => {
      for (let i = 0; i < 100; i++) {
        const url = links.shift();
        if (url) return url;
        await delay(80);
      }
      throw Error("Missing verification email");
    },
  };
}

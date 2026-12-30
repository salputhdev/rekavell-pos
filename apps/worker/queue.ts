import { Queue, Worker } from "bullmq";
import { scoped, consume, defer } from "../../packages/db/index";
import { z } from "zod";
// The handler is replaceable so tests can force a consumer to fail.
export function runner(handle = consume) {
  const url = new URL(z.url().parse(process.env.REDIS_URL));
  const connection = {
    host: url.hostname,
    port: Number(url.port || 6379),
    username: url.username || undefined,
    password: decodeURIComponent(url.password) || undefined,
    tls: url.protocol === "rediss:" ? {} : undefined,
  };
  const name = "pos-document-index";
  const queue = new Queue(name, { connection });
  const worker = new Worker(
    name,
    async (job) => {
      const { tenant, id } = job.data;
      try {
        return await handle(tenant, id);
      } catch (e) {
        // Database outages fail here too, so they never use up attempts.
        if (job.attemptsMade + 1 >= (job.opts.attempts ?? 1)) {
          const state = await defer(tenant, id);
          if (state)
            console.error(
              (state === "dead" ? "OUTBOX_DEAD " : "OUTBOX_DEFERRED ") + id,
            );
        }
        throw e;
      }
    },
    { connection },
  );
  worker.on("error", () => console.error("WORKER_DISCONNECTED"));
  queue.on("error", () => console.error("QUEUE_DISCONNECTED"));
  async function scan(tenant: string) {
    const items = await scoped(
      tenant,
      async (c) =>
        (
          await c.query(
            "select id from pos.outbox where event_type='document.created' and state='ready' and next_attempt_at<=now() order by created_at limit 100",
          )
        ).rows,
    );
    for (const { id } of items)
      await queue.add(
        "index",
        { tenant, id },
        {
          jobId: tenant + "-" + id,
          attempts: 4,
          backoff: { type: "exponential", delay: 500 },
          removeOnComplete: true,
          removeOnFail: true,
        },
      );
  }
  return {
    scan,
    async close() {
      await worker.close();
      await queue.close();
    },
  };
}

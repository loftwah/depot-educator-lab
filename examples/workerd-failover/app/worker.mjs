import { DurableObject } from "cloudflare:workers";
import { html, css, script } from "./panel.mjs";

const checkpoints = ["intake", "build", "inspect", "complete"];
const api = /^\/api\/jobs\/([a-z0-9-]{1,64})(?:\/steps\/([a-z]+))?$/;
const json = (body, status = 200) => Response.json(body, {
  status,
  headers: { "cache-control": "no-store" },
});

export class Job extends DurableObject {
  constructor(ctx, env) {
    super(ctx, env);
    ctx.storage.sql.exec("CREATE TABLE IF NOT EXISTS checkpoints (step TEXT PRIMARY KEY, sequence INTEGER UNIQUE NOT NULL)");
  }

  read() {
    return this.ctx.storage.sql.exec("SELECT step, sequence FROM checkpoints ORDER BY sequence").toArray();
  }

  save(step) {
    return this.ctx.storage.transactionSync(() => {
      const saved = this.read();
      const existing = saved.find((checkpoint) => checkpoint.step === step);
      if (existing) return { checkpoint: existing, saved, replayed: true };
      if (step !== checkpoints[saved.length]) return { expected: checkpoints[saved.length], saved };
      const checkpoint = { step, sequence: saved.length + 1 };
      this.ctx.storage.sql.exec("INSERT INTO checkpoints VALUES (?, ?)", step, checkpoint.sequence);
      return { checkpoint, saved: [...saved, checkpoint], replayed: false };
    });
  }
}

const assets = new Map([
  ["/", ["text/html; charset=utf-8", html]],
  ["/panel.css", ["text/css; charset=utf-8", css]],
  ["/panel.js", ["text/javascript; charset=utf-8", script]],
]);

export default {
  async fetch(request, _env, ctx) {
    const path = new URL(request.url).pathname;
    const asset = assets.get(path);
    if (request.method === "GET" && asset) {
      return new Response(asset[1], { headers: { "content-type": asset[0] } });
    }
    const match = api.exec(path);
    if (!match) return json({ error: "Route not found" }, 404);
    const [, id, step] = match;
    const job = ctx.exports.Job.getByName(id);
    if (request.method === "GET" && !step) return json({ id, saved: await job.read() });
    if (request.method !== "POST" || !checkpoints.includes(step)) {
      return json({ error: "Unsupported job action" }, 405);
    }
    const result = await job.save(step);
    return json({ id, ...result }, result.checkpoint ? 200 : 409);
  },
};

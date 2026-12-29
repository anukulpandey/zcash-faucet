// Slow syncs: a wallet restored on a small CPU can take far longer than SYNC_SECONDS to catch up.
import assert from "node:assert";
import { test } from "node:test";
import { spawn } from "node:child_process";
import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

const root = new URL("..", import.meta.url).pathname;
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

function start(t, env) {
  const port = 20000 + Math.floor(Math.random() * 1000);
  const srv = spawn("node", [join(root, "server/server.js")], {
    env: { ...process.env, PORT: port, AUTH: "none", DATA_DIR: mkdtempSync(join(tmpdir(), "zf-")), WALLET_BIN: join(root, "test/fake-devtool.sh"), ...env },
    stdio: "ignore",
  });
  t.after(() => srv.kill());
  return `http://127.0.0.1:${port}`;
}

async function waitFor(base, ready) {
  for (let i = 0; i < 100; i++) {
    try {
      const s = await (await fetch(base + "/api/status")).json();
      if (ready(s)) return s;
    } catch {} // not listening yet
    await sleep(100);
  }
  throw new Error("server never reached the expected state");
}

test("claims don't wait behind a backlog of syncs", async (t) => {
  const base = start(t, { SYNC_SECONDS: "0.05", FAKE_SYNC_SECONDS: "0.3" });
  await waitFor(base, (s) => s.balanceTaz);
  await sleep(3000); // without a guard, dozens of syncs are queued by now
  const t0 = Date.now();
  const r = await (await fetch(base + "/api/claim", { method: "POST", body: JSON.stringify({ address: "utest1goodaddress" }) })).json();
  assert.equal(r.ok, true, r.error);
  assert.ok(Date.now() - t0 < 3000, `claim took ${Date.now() - t0}ms`);
});

test("a sync that hits the time limit says so", async (t) => {
  const base = start(t, { SYNC_TIMEOUT_SECONDS: "0.2", FAKE_SYNC_SECONDS: "5" });
  const s = await waitFor(base, (s) => s.lastSyncError);
  assert.match(s.lastSyncError, /sync timed out after 0\.2s/);
  assert.equal(s.healthy, false);
});

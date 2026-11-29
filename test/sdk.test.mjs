import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import {
  SlopTrapStaticEngine,
  normalizeAccountSnapshot,
  parseAccountListEntries,
  ATTRIBUTION_TEXT,
  ATTRIBUTION_URL,
} from "../src/index.js";
import { SlopTrapRulesPanel } from "../src/ui.js";

test("signed creative rule evaluates locally", async () => {
  const engine = new SlopTrapStaticEngine({ site: "youtube", verifiedOnly: true });
  await engine.loadBundle(readFileSync(new URL("./creative-ai-storytelling.strule", import.meta.url), "utf8"));
  const fp = normalizeAccountSnapshot("youtube", { handle: "@story", title: "Original AI Comedy", description: "Original AI-generated comedy series" });
  fp.upload_cadence.recent_uploads_per_day = 0.1;
  fp.audio_video_stats.altered_content_flag = true;
  fp.sample_text = "An original AI-generated comedy series with handcrafted worldbuilding.";
  const verdict = await engine.evaluate(fp);
  assert.equal(verdict.classification, "creative_ai");
  assert.equal(verdict.action, "allow");
});

test("list parser preserves classification and tag", () => {
  const row = parseAccountListEntries("@spam\t5\tslop\tslop-funnel-spam\n").get("@spam");
  assert.deepEqual(row, { count: 5, classification: "slop", channel_tag: "slop-funnel-spam" });
});

test("local user exceptions override engine verdicts and SSR-safe UI exports attribution", async () => {
  assert.equal(ATTRIBUTION_TEXT, "Powered by SlopTrap");
  assert.equal(ATTRIBUTION_URL, "https://sloptrap.github.io/");
  assert.equal(typeof SlopTrapRulesPanel, "function");

  const backing = new Map();
  const storage = {
    getItem: k => backing.get(k) ?? null,
    setItem: (k, v) => backing.set(k, v),
  };
  const engine = new SlopTrapStaticEngine({ site: "youtube", verifiedOnly: true });
  engine.setException("ExampleChannel", "block", storage);
  const blocked = await engine.evaluate(normalizeAccountSnapshot("youtube", { handle: "@examplechannel" }));
  assert.equal(blocked.action, "block");
  assert.equal(blocked.source, "local_exception");

  engine.setException("@ExampleChannel", "allow", storage);
  const allowed = await engine.evaluate(normalizeAccountSnapshot("youtube", { handle: "@examplechannel" }));
  assert.equal(allowed.action, "allow");
  assert.equal(allowed.source, "local_exception");

  engine.setException("@ExampleChannel", "inherit", storage);
  assert.equal(engine.getException("@ExampleChannel"), "inherit");
});

import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

const appPath = join(dirname(fileURLToPath(import.meta.url)), "..", "app.js");
const app = readFileSync(appPath, "utf8");

test("ordinary stalled downloads never schedule a verse reload", () => {
  const handler = app.match(/audio\.addEventListener\("stalled",[\s\S]*?\n    \}\);/);
  assert.ok(handler, "stalled handler exists");
  assert.match(handler[0], /audio\.readyState < HTMLMediaElement\.HAVE_FUTURE_DATA/);
  assert.doesNotMatch(handler[0], /retryCurrentVerse|playAt\(/);
});

test("a media error while paused gives manual recovery without automatic playback", () => {
  const handler = app.match(/audio\.addEventListener\("error",[\s\S]*?\n    \}\);/);
  assert.ok(handler, "media error handler exists");
  assert.match(handler[0], /if \(userPaused\)/);
  assert.match(handler[0], /showManualRetryMessage\\(\\)/);
  assert.match(app, /const showManualRetryMessage = \\(\\) =>[\\s\\S]*?ابدأ التلاوة/);
  assert.match(handler[0], /return;/);
  assert.match(handler[0], /retryCurrentVerse\(playAttemptId, activeSource\)/);
});

test("native Play clears the pause latch only for the current, unpaused source", () => {
  const handler = app.match(/audio\.addEventListener\("play",[\s\S]*?\n    \}\);/);
  assert.ok(handler, "play handler exists");
  assert.match(handler[0], /isCurrentMediaSource\(\) && !audio\.paused/);
  assert.match(handler[0], /userPaused = false/);
});

test("a rejected play promise reports paused failures without scheduling a restart", () => {
  const handler = app.match(/playPromise\\.catch\\(error => \\{[\\s\\S]*?\\n        \\}\\);/);
  assert.ok(handler, "play promise rejection handler exists");
  assert.match(handler[0], /error\\.name === "AbortError"\\) return/);
  assert.match(handler[0], /if \\(userPaused\\)[\\s\\S]*?showManualRetryMessage\\(\\)/);
  assert.match(handler[0], /retryCurrentVerse\\(\\)/);
});

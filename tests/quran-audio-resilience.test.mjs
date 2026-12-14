import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

const appPath = join(dirname(fileURLToPath(import.meta.url)), "..", "app.js");
const app = readFileSync(appPath, "utf8");

function blockAfter(marker) {
  const start = app.indexOf(marker);
  assert.notEqual(start, -1, `Missing source marker: ${marker}`);
  const end = app.indexOf("\n    });", start);
  assert.notEqual(end, -1, `Missing end for source marker: ${marker}`);
  return app.slice(start, end);
}

test("a stalled stream schedules one bounded recovery only when no future audio is buffered", () => {
  const marker = 'audio.addEventListener("stalled",';
  const start = app.indexOf(marker);
  assert.notEqual(start, -1, "stalled listener exists");
  const bodyStart = start + marker.length;
  const end = app.indexOf("\n    });", bodyStart);
  assert.notEqual(end, -1, "stalled listener has a bounded end");
  const handlerSource = app.slice(bodyStart, end).trim();
  const execute = readyState => {
    let retries = 0;
    let buffering = 0;
    const audio = { readyState };
    const HTMLMediaElement = { HAVE_FUTURE_DATA: 3 };
    const isCurrentMediaSource = () => true;
    const userPaused = false;
    const showBuffering = () => { buffering += 1; };
    const retryCurrentVerse = () => { retries += 1; };
    const handler = new Function(
      "audio", "HTMLMediaElement", "isCurrentMediaSource", "userPaused",
      "showBuffering", "retryCurrentVerse",
      `return ${handlerSource}};`
    )(audio, HTMLMediaElement, isCurrentMediaSource, userPaused, showBuffering, retryCurrentVerse);
    handler();
    return { retries, buffering };
  };
  assert.deepEqual(execute(2), { retries: 1, buffering: 1 }, "low-buffer stall should schedule bounded recovery");
  assert.deepEqual(execute(3), { retries: 0, buffering: 0 }, "healthy buffered audio should not be interrupted");
});

test("a media error while paused gives manual recovery without automatic playback", () => {
  const handler = blockAfter('audio.addEventListener("error",');
  assert.ok(handler.includes("if (userPaused)"));
  assert.ok(handler.includes("showManualRetryMessage()"));
  assert.ok(app.includes("const showManualRetryMessage = () =>"));
  assert.ok(app.includes("ابدأ التلاوة"));
  assert.ok(handler.includes("retryCurrentVerse(playAttemptId, activeSource)"));
});

test("native Play clears the pause latch only for the current, unpaused source", () => {
  const handler = blockAfter('audio.addEventListener("play",');
  assert.ok(handler.includes("isCurrentMediaSource() && !audio.paused"));
  assert.ok(handler.includes("userPaused = false"));
});

test("a rejected play promise reports paused failures without scheduling a restart", () => {
  const start = app.indexOf("playPromise.catch(error => {");
  assert.notEqual(start, -1, "play promise rejection handler exists");
  const abort = app.indexOf('if (error && error.name === "AbortError") return;', start);
  const paused = app.indexOf("if (userPaused)", abort);
  const manual = app.indexOf("showManualRetryMessage();", paused);
  const retry = app.indexOf("retryCurrentVerse();", manual);
  assert.ok(abort > start && paused > abort && manual > paused && retry > manual);
});


test("pause callback cancels pending retry and shows manual recovery for a media error", () => {
  const handler = blockAfter('audio.addEventListener("pause",');
  assert.ok(handler.includes("if (audio.error)"));
  assert.ok(handler.includes("showManualRetryMessage()"));
  assert.ok(handler.includes("retryScheduled = false"));
  const executePause = error => {
    const cleared = [];
    let manualMessages = 0;
    const audio = { ended: false, error, addEventListener(name, callback) {
      if (name === "pause") this.pauseHandler = callback;
    }};
    const window = { clearTimeout(id) { cleared.push(id); } };
    const isCurrentMediaSource = () => true;
    const showManualRetryMessage = () => { manualMessages += 1; };
    const highlight = { activeIndex: 4 };
    const updateVerseHighlight = index => { highlight.activeIndex = index; };
    const run = new Function("audio", "window", "isCurrentMediaSource", "showManualRetryMessage", "updateVerseHighlight", `
      let userPaused = false;
      let retryTimer = 77;
      let retryScheduled = true;
      ${handler}
      });
      audio.pauseHandler();
      return { userPaused, retryTimer, retryScheduled };
    `);
    return {
      state: run(audio, window, isCurrentMediaSource, showManualRetryMessage, updateVerseHighlight),
      highlight,
      cleared,
      manualMessages
    };
  };

  const mediaFailure = executePause({ code: 2 });
  assert.deepEqual(mediaFailure.state, {
    userPaused: false,
    retryTimer: null,
    retryScheduled: false
  });
  assert.deepEqual(mediaFailure.cleared, [77]);
  assert.equal(mediaFailure.manualMessages, 1);
  assert.equal(mediaFailure.highlight.activeIndex, -1, "media-error pause must clear the active verse highlight");

  const userPause = executePause(null);
  assert.deepEqual(userPause.state, {
    userPaused: true,
    retryTimer: null,
    retryScheduled: false
  });
  assert.deepEqual(userPause.cleared, [77]);
  assert.equal(userPause.manualMessages, 0);
  assert.equal(userPause.highlight.activeIndex, -1, "native Pause must clear the active verse highlight");
});


test("automatic retry rechecks native pause state before reloading a verse", () => {
  const start = app.indexOf("retryTimer = window.setTimeout(() => {");
  assert.notEqual(start, -1, "automatic retry timer exists");
  const end = app.indexOf("\n      }, 900);", start);
  assert.notEqual(end, -1, "automatic retry timer has a bounded delay");
  const timerBody = app.slice(start, end);
  assert.ok(timerBody.includes("(audio.paused && !audio.error) ||"));
  assert.ok(timerBody.indexOf("(audio.paused && !audio.error) ||") < timerBody.indexOf("playAt(failedIndex, 1)"));
});


test("a rejected play promise from an earlier verse cannot retry or overwrite the current verse", () => {
  const marker = "playPromise.catch(error => {";
  const start = app.indexOf(marker);
  assert.notEqual(start, -1, "play promise rejection callback exists");
  const end = app.indexOf("\n        });\n      }\n    };", start);
  assert.notEqual(end, -1, "play promise rejection callback has a bounded end");
  const callbackBody = app.slice(start + marker.length, end);

  let retryCalls = 0;
  let manualMessages = 0;
  const nowPlaying = { textContent: "Now playing verse B" };
  const audio = {};
  const playAttemptId = 2;
  const staleIndex = 1;
  const staleAttemptId = 1;
  const userPaused = false;
  const retryCurrentVerse = () => { retryCalls += 1; };
  const showManualRetryMessage = () => { manualMessages += 1; };
  const language = "en";
  const makeHandler = new Function(
    "audio", "index", "attemptId", "playAttemptId", "userPaused",
    "retryCurrentVerse", "showManualRetryMessage", "nowPlaying", "language",
    `return function(error) { ${callbackBody} };`
  );
  const handler = makeHandler(
    audio, staleIndex, staleAttemptId, playAttemptId, userPaused,
    retryCurrentVerse, showManualRetryMessage, nowPlaying, language
  );
  handler.call({ quranAudio: audio, quranAudioIndex: 1 }, { name: "NetworkError" });

  assert.equal(retryCalls, 0, "same-verse stale attempt must not retry");
  assert.equal(manualMessages, 0, "same-verse stale attempt must not show an outdated error");
  assert.equal(nowPlaying.textContent, "Now playing verse B");

  const currentHandler = makeHandler(
    audio, 1, playAttemptId, playAttemptId, userPaused,
    retryCurrentVerse, showManualRetryMessage, nowPlaying, language
  );
  currentHandler.call({ quranAudio: audio, quranAudioIndex: 1 }, { name: "NetworkError" });
  assert.equal(retryCalls, 1, "current attempt must reach the retry callback");
});


test("offline Surah download clearly distinguishes saved text from streamed audio", () => {
  assert.ok(app.includes("تم حفظ نص السورة على هذا الجهاز للقراءة دون إنترنت"));
  assert.ok(app.includes("التلاوة الصوتية تحتاج اتصالًا بالإنترنت حاليًا"));
  assert.ok(app.includes("The Surah text is saved on this device for offline reading"));
  assert.ok(app.includes("recitation audio currently requires an internet connection"));
});


test("a native Pause takes effect before its queued pause event reaches the retry timer", () => {
  const start = app.indexOf("const retryCurrentVerse = (");
  const end = app.indexOf("    const playAt =", start);
  assert.ok(start >= 0 && end > start, "retry callback source is present");
  const retrySource = app.slice(start, end);

  let scheduledCallback;
  let playCalls = 0;
  let clearCalls = 0;
  const audio = { paused: false, error: null };
  const nowPlaying = { textContent: "" };
  const window = {
    setTimeout(callback) { scheduledCallback = callback; return 91; },
    clearTimeout() { clearCalls += 1; }
  };
  const context = {
    quranAudio: audio,
    quranAudioIndex: 2
  };
  const isCurrentMediaSource = () => true;
  const makeRetry = new Function(
    "audio", "window", "nowPlaying", "isCurrentMediaSource",
    "retryScheduled", "userPaused", "activeIndex", "activeSource",
    "playAttemptId", "activeRetryCount", "playAt",
    `return (function() {
      ${retrySource}
      return retryCurrentVerse;
    }).call(this);`
  );
  const retry = makeRetry.call(
    context, audio, window, nowPlaying, isCurrentMediaSource,
    false, false, 2, "https://audio.example/current.mp3", 8, 0,
    () => { playCalls += 1; }
  );

  retry(8, "https://audio.example/current.mp3");
  assert.equal(typeof scheduledCallback, "function", "retry timer was scheduled");

  // The media element reflects Pause synchronously; its pause event may be queued.
  audio.paused = true;
  scheduledCallback();

  assert.equal(playCalls, 0, "retry must not call playAt after native Pause");
  assert.equal(clearCalls, 0, "timer callback must not clear unrelated timers");
});


test("finishing Al-Baqarah verse 13 advances playback to verse 14", () => {
  const marker = 'audio.addEventListener("ended", () => {';
  const start = app.indexOf(marker);
  assert.notEqual(start, -1, "ended listener exists");
  const bodyStart = start + marker.length;
  const end = app.indexOf("\n    });", bodyStart);
  assert.notEqual(end, -1, "ended listener has a bounded end");
  const handlerBody = app.slice(bodyStart, end);

  const playedIndexes = [];
  const nowPlaying = { textContent: "" };
  const makeHandler = new Function(
    "isCurrentMediaSource", "playAt", "nowPlaying", "language",
    `return function() { ${handlerBody} };`
  );
  const handler = makeHandler(
    () => true,
    index => playedIndexes.push(index),
    nowPlaying,
    "ar"
  );
  const surahVerses = Array.from({ length: 286 }, (_, index) => ({
    ayah_number: index + 1
  }));
  const player = {
    quranAudioIndex: 12,
    quranAudioVerses: surahVerses
  };

  handler.call(player);

  assert.equal(surahVerses[player.quranAudioIndex].ayah_number, 13);
  assert.deepEqual(playedIndexes, [13]);
  assert.equal(surahVerses[playedIndexes[0]].ayah_number, 14);
});

test("ended events from a stale audio source cannot advance the Quran", () => {
  const marker = 'audio.addEventListener("ended", () => {';
  const start = app.indexOf(marker);
  assert.notEqual(start, -1);
  const bodyStart = start + marker.length;
  const end = app.indexOf("\n    });", bodyStart);
  assert.notEqual(end, -1);
  const handlerBody = app.slice(bodyStart, end);
  let playCalls = 0;
  const handler = new Function(
    "isCurrentMediaSource", "playAt", "nowPlaying", "language",
    `return function() { ${handlerBody} };`
  )(() => false, () => { playCalls += 1; }, { textContent: "" }, "ar");

  handler.call({ quranAudioIndex: 12, quranAudioVerses: Array(286) });
  assert.equal(playCalls, 0);
});


test("native Play restores the active verse highlight in the real event handler", () => {
  const marker = 'audio.addEventListener("play", () => {';
  const start = app.indexOf(marker);
  assert.notEqual(start, -1, "native Play listener exists");
  const bodyStart = start + marker.length;
  const end = app.indexOf("\n    });", bodyStart);
  assert.notEqual(end, -1, "native Play listener has a bounded end");
  const handlerBody = app.slice(bodyStart, end);
  let registered;
  const audio = {
    paused: false,
    addEventListener(name, callback) {
      if (name === "play") registered = callback;
    }
  };
  const highlights = [];
  const updateVerseHighlight = index => highlights.push(index);
  const isCurrentMediaSource = () => true;
  const context = { quranAudioIndex: 6 };
  new Function("audio", "isCurrentMediaSource", "updateVerseHighlight", `
    let userPaused = true;
    audio.addEventListener("play", () => {
      ${handlerBody}
    });
  `).call(context, audio, isCurrentMediaSource, updateVerseHighlight);
  assert.equal(typeof registered, "function");
  registered();
  assert.deepEqual(highlights, [6], "native Play must highlight the current verse");
});


test("finishing the final verse clears its active highlight", () => {
  const marker = 'audio.addEventListener("ended", () => {';
  const start = app.indexOf(marker);
  assert.notEqual(start, -1, "ended listener exists");
  const bodyStart = start + marker.length;
  const end = app.indexOf("\n    });", bodyStart);
  assert.notEqual(end, -1, "ended listener has a bounded end");
  const handlerBody = app.slice(bodyStart, end);
  const highlights = [];
  let playCalls = 0;
  const nowPlaying = { textContent: "" };
  const makeHandler = new Function(
    "isCurrentMediaSource", "playAt", "nowPlaying", "language", "updateVerseHighlight",
    `return function() { ${handlerBody} };`
  );
  const handler = makeHandler(
    () => true,
    () => { playCalls += 1; },
    nowPlaying,
    "ar",
    index => highlights.push(index)
  );
  const player = {
    language: "ar",
    quranAudioIndex: 1,
    quranAudioVerses: [{ ayah_number: 1 }, { ayah_number: 2 }]
  };

  handler.call(player);

  assert.deepEqual(highlights, [-1], "the final verse highlight must be cleared");
  assert.equal(playCalls, 0, "finishing the final verse must not advance playback");
  assert.equal(nowPlaying.textContent, "انتهت تلاوة السورة.");
});

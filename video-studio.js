"use strict";

const $ = (id) => document.getElementById(id);
const canvas = $("video-canvas");
const context = canvas.getContext("2d", { alpha: false });
const previewButton = $("preview-button");
const exportButton = $("export-button");
const exportStatus = $("export-status");
const exportProgress = $("export-progress");
const downloadLink = $("download-link");
const timelineFill = $("timeline-fill");

const state = {
  background: null,
  backgroundUrl: null,
  audioBuffer: null,
  audioName: "",
  audioLoadError: "",
  duration: 15,
  ratio: "landscape",
  previewFrame: 0,
  previewStartedAt: 0,
  previewing: false,
  animationFrame: 0,
  exportUrl: null,
  backgroundLoadId: 0,
  audioLoadId: 0,
  isExporting: false,
  pendingBackgroundLoad: null,
  pendingAudioLoad: null
};

const FONT_STACK = '"Noto Naskh Arabic", "Noto Sans Arabic", Tahoma, Arial, sans-serif';
const MAX_IMAGE_BYTES = 15 * 1024 * 1024;
const MAX_AUDIO_BYTES = 40 * 1024 * 1024;
const MAX_VIDEO_SECONDS = 60;
const FRAME_RATE = 30;

function dimensionsFor(ratio, resolution) {
  const longSide = resolution === "1080" ? 1920 : 1280;
  return ratio === "portrait"
    ? { width: Math.round(longSide * 9 / 16), height: longSide }
    : { width: longSide, height: Math.round(longSide * 9 / 16) };
}

function previewDimensions() {
  return state.ratio === "portrait"
    ? { width: 720, height: 1280 }
    : { width: 1280, height: 720 };
}

function wrapText(ctx, text, maxWidth) {
  const words = String(text || "").trim().split(/\s+/).filter(Boolean);
  const lines = [];
  let line = "";
  for (const word of words) {
    if (ctx.measureText(word).width > maxWidth) {
      if (line) { lines.push(line); line = ""; }
      let part = "";
      for (const character of Array.from(word)) {
        const candidate = part + character;
        if (part && ctx.measureText(candidate).width > maxWidth) {
          lines.push(part);
          part = character;
        } else part = candidate;
      }
      line = part;
      continue;
    }
    const candidate = line ? line + " " + word : word;
    if (line && ctx.measureText(candidate).width > maxWidth) {
      lines.push(line);
      line = word;
    } else line = candidate;
  }
  if (line) lines.push(line);
  return lines;
}

function drawBackground(ctx, width, height, progress, background = state.background) {
  const zoom = 1 + Math.sin(progress * Math.PI) * 0.025;
  ctx.save();
  ctx.fillStyle = "#101817";
  ctx.fillRect(0, 0, width, height);

  if (background) {
    const image = background;
    const scale = Math.max(width / image.width, height / image.height) * zoom;
    const drawWidth = image.width * scale;
    const drawHeight = image.height * scale;
    ctx.drawImage(image, (width - drawWidth) / 2, (height - drawHeight) / 2, drawWidth, drawHeight);
  } else {
    const gradient = ctx.createLinearGradient(0, 0, width, height);
    gradient.addColorStop(0, "#273a35");
    gradient.addColorStop(0.48, "#172522");
    gradient.addColorStop(1, "#111718");
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, width, height);
  }

  const overlay = ctx.createLinearGradient(0, 0, 0, height);
  overlay.addColorStop(0, "rgba(7,13,12,.38)");
  overlay.addColorStop(.48, "rgba(7,12,12,.69)");
  overlay.addColorStop(1, "rgba(7,12,12,.82)");
  ctx.fillStyle = overlay;
  ctx.fillRect(0, 0, width, height);

  ctx.strokeStyle = "rgba(218,190,130,.19)";
  ctx.lineWidth = Math.max(1, width / 1000);
  const inset = Math.min(width, height) * .065;
  ctx.strokeRect(inset, inset, width - inset * 2, height - inset * 2);

  ctx.globalAlpha = .12;
  ctx.strokeStyle = "#d8bd84";
  ctx.lineWidth = Math.max(1, width / 1500);
  const centerX = width / 2;
  const centerY = height / 2;
  const radius = Math.min(width, height) * .22;
  for (let i = 0; i < 8; i++) {
    ctx.save();
    ctx.translate(centerX, centerY);
    ctx.rotate((Math.PI / 4) * i);
    ctx.beginPath();
    ctx.moveTo(0, -radius);
    ctx.lineTo(radius * .23, 0);
    ctx.lineTo(0, radius);
    ctx.lineTo(-radius * .23, 0);
    ctx.closePath();
    ctx.stroke();
    ctx.restore();
  }
  ctx.globalAlpha = 1;
  ctx.restore();
}

function drawScene(targetContext, width, height, progress, scene = null) {
  const ctx = targetContext;
  drawBackground(ctx, width, height, progress, scene ? scene.background : state.background);

  const scale = Math.min(width, height);
  const centerX = width / 2;
  const centerY = height / 2;
  const title = scene ? scene.title : ($("video-title").value.trim() || "إسلاميات");
  const subtitle = scene ? scene.subtitle : $("video-subtitle").value.trim();
  const fade = Math.min(1, Math.max(.08, progress * 7));
  const portrait = height > width;
  let titleSize = Math.round(scale * (portrait ? .078 : .075));
  let titleLines = [];
  for (let attempt = 0; attempt < 4; attempt++) {
    ctx.font = "700 " + titleSize + "px " + FONT_STACK;
    titleLines = wrapText(ctx, title, width * .76);
    const fitted = Math.max(Math.round(scale * .018), Math.min(titleSize, scale * .22 / Math.max(1, titleLines.length * 1.3)));
    if (fitted === titleSize) break;
    titleSize = fitted;
  }
  const titleY = centerY - scale * (portrait ? .12 : .10);

  ctx.save();
  ctx.globalAlpha = fade;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.direction = "rtl";
  ctx.fillStyle = "#f5e9ca";
  ctx.shadowColor = "rgba(0,0,0,.55)";
  ctx.shadowBlur = scale * .018;
  ctx.font = "700 " + titleSize + "px " + FONT_STACK;
  titleLines = wrapText(ctx, title, width * .76);
  const titleLineHeight = titleSize * 1.3;
  titleLines.forEach((line, index) => {
    ctx.fillText(line, centerX, titleY + (index - (titleLines.length - 1) / 2) * titleLineHeight, width * .8);
  });

  const dividerY = titleY + titleLines.length * titleLineHeight * .5 + scale * .055;
  ctx.shadowBlur = 0;
  ctx.strokeStyle = "rgba(218,190,130,.9)";
  ctx.lineWidth = Math.max(2, scale * .002);
  ctx.beginPath();
  ctx.moveTo(centerX - scale * .13, dividerY);
  ctx.lineTo(centerX + scale * .13, dividerY);
  ctx.stroke();

  const subtitleStartY = dividerY + scale * .085;
  const subtitleMaxHeight = Math.max(scale * .08, height - subtitleStartY - scale * .17);
  let subtitleSize = Math.round(scale * (portrait ? .034 : .031));
  let subtitleLines = [];
  for (let attempt = 0; attempt < 4; attempt++) {
    ctx.font = "400 " + subtitleSize + "px " + FONT_STACK;
    subtitleLines = wrapText(ctx, subtitle, width * .72);
    const fitted = Math.max(Math.round(scale * .012), Math.min(subtitleSize, subtitleMaxHeight / Math.max(1, subtitleLines.length * 1.5)));
    if (fitted === subtitleSize) break;
    subtitleSize = fitted;
  }
  ctx.font = "400 " + subtitleSize + "px " + FONT_STACK;
  ctx.fillStyle = "#e7e2d6";
  subtitleLines = wrapText(ctx, subtitle, width * .72);
  subtitleLines.forEach((line, index) => {
    ctx.fillText(line, centerX, subtitleStartY + index * subtitleSize * 1.5, width * .78);
  });

  ctx.font = "600 " + Math.round(scale * .022) + "px " + FONT_STACK;
  ctx.fillStyle = "#d5bd87";
  ctx.fillText("۞  إسلاميات  •  نور العلم والذكر والهداية  ۞", centerX, height - scale * .105, width * .82);
  ctx.restore();
}

function drawPreview(progress = 0) {
  drawScene(context, canvas.width, canvas.height, progress);
}

function setStatus(message) {
  exportStatus.textContent = message;
}

function trackPendingLoad(slot, operation) {
  const pending = operation.finally(() => {
    if (state[slot] === pending) state[slot] = null;
  });
  state[slot] = pending;
  return pending;
}

function stopPreview() {
  state.previewing = false;
  if (state.animationFrame) cancelAnimationFrame(state.animationFrame);
  state.animationFrame = 0;
  previewButton.textContent = "تشغيل المعاينة";
}

function previewTick(now) {
  if (!state.previewing) return;
  const elapsed = (now - state.previewStartedAt) / 1000;
  const progress = Math.min(1, elapsed / state.duration);
  state.previewFrame = progress;
  drawPreview(progress);
  timelineFill.style.width = (progress * 100).toFixed(1) + "%";
  if (progress >= 1) {
    stopPreview();
    return;
  }
  state.animationFrame = requestAnimationFrame(previewTick);
}

function isIslamicContentApproved() {
  const category = $("content-category").value;
  const confirmation = $("islamic-content-confirmation");
  const allowedCategories = new Set(["quran", "hadith", "adhkar", "tafsir", "seerah", "fiqh", "education"]);
  if (!allowedCategories.has(category) || !confirmation.checked) {
    setStatus("لا يمكن إنشاء المعاينة قبل اختيار مجال إسلامي والتأكيد أن محتوى الفيديو إسلامي وهادف.");
    confirmation.focus();
    return false;
  }
  return true;
}

function startPreview() {
  if (state.previewing) {
    stopPreview();
    drawPreview(state.previewFrame);
    return;
  }
  if (!isIslamicContentApproved()) return;
  stopPreview();
  state.previewing = true;
  state.previewFrame = 0;
  timelineFill.style.width = "0%";
  state.previewStartedAt = performance.now();
  previewButton.textContent = "إيقاف المعاينة";
  state.animationFrame = requestAnimationFrame(previewTick);
}

function updateFormat() {
  state.ratio = $("aspect-ratio").value;
  state.duration = Number($("video-duration").value);
  const size = previewDimensions();
  canvas.width = size.width;
  canvas.height = size.height;
  $("preview-stage").classList.toggle("portrait", state.ratio === "portrait");
  $("dimensions-label").textContent = size.width + " × " + size.height;
  $("duration-label").textContent = "00:" + String(state.duration).padStart(2, "0");
  timelineFill.style.width = "0%";
  stopPreview();
  drawPreview(0);
}

async function loadBackground(file) {
  if (!file) return;
  const loadId = ++state.backgroundLoadId;
  if (!/^image\/(jpeg|png|webp)$/i.test(file.type) || file.size > MAX_IMAGE_BYTES) {
    throw new Error("اختر صورة JPG أو PNG أو WebP لا يتجاوز حجمها 15 ميجابايت.");
  }
  const url = URL.createObjectURL(file);
  const image = new Image();
  image.decoding = "async";
  try {
    await new Promise((resolve, reject) => {
      image.onload = resolve;
      image.onerror = () => reject(new Error("تعذر قراءة الصورة المختارة."));
      image.src = url;
    });
  } catch (error) {
    URL.revokeObjectURL(url);
    throw error;
  }
  if (loadId !== state.backgroundLoadId || state.isExporting) {
    URL.revokeObjectURL(url);
    return;
  }
  if (state.backgroundUrl) URL.revokeObjectURL(state.backgroundUrl);
  state.backgroundUrl = url;
  state.background = image;
  drawPreview(0);
}

async function loadAudio(file) {
  if (!file) return;
  const loadId = ++state.audioLoadId;
  state.audioBuffer = null;
  state.audioName = "";
  state.audioLoadError = "";
  $("audio-status").textContent = "جارٍ تحميل الملف الصوتي والتحقق منه...";
  if (!file.type.startsWith("audio/") || file.size > MAX_AUDIO_BYTES) {
    throw new Error("اختر ملفاً صوتياً لا يتجاوز حجمه 40 ميجابايت.");
  }
  const metadataUrl = URL.createObjectURL(file);
  const metadataAudio = new Audio();
  try {
    await new Promise((resolve, reject) => {
      metadataAudio.onloadedmetadata = resolve;
      metadataAudio.onerror = () => reject(new Error("تعذر قراءة معلومات الملف الصوتي."));
      metadataAudio.src = metadataUrl;
    });
    if (!Number.isFinite(metadataAudio.duration) || metadataAudio.duration > 120) {
      throw new Error("الحد الأقصى للصوت في هذه النسخة 120 ثانية لحماية ذاكرة الهاتف.");
    }
  } finally {
    metadataAudio.removeAttribute("src");
    metadataAudio.load();
    URL.revokeObjectURL(metadataUrl);
  }
  if (loadId !== state.audioLoadId || state.isExporting) return;
  const AudioContextClass = window.AudioContext || window.webkitAudioContext;
  if (!AudioContextClass) throw new Error("المتصفح لا يدعم فك ترميز الملفات الصوتية.");
  const audioContext = new AudioContextClass({ sampleRate: 48000 });
  try {
    const data = await file.arrayBuffer();
    const decoded = await audioContext.decodeAudioData(data);
    const decodedBytes = decoded.length * decoded.numberOfChannels * 4;
    if (decoded.numberOfChannels > 2 || decodedBytes > 48 * 1024 * 1024) {
      throw new Error("حجم الصوت بعد فك الترميز أكبر من الحد الآمن لهذا الجهاز.");
    }
    if (loadId !== state.audioLoadId || state.isExporting) return;
    state.audioBuffer = decoded;
    state.audioName = file.name;
    $("audio-status").textContent = "تم تحميل الملف محلياً: " + file.name + " (" + state.audioBuffer.duration.toFixed(1) + " ثانية).";
  } finally {
    await audioContext.close();
  }
}

function trimAudioBuffer(buffer, duration) {
  if (buffer.duration <= duration) return buffer;
  const length = Math.floor(duration * buffer.sampleRate);
  const trimmed = new AudioBuffer({
    length,
    numberOfChannels: buffer.numberOfChannels,
    sampleRate: buffer.sampleRate
  });
  for (let channel = 0; channel < buffer.numberOfChannels; channel++) {
    trimmed.copyToChannel(buffer.getChannelData(channel).subarray(0, length), channel);
  }
  return trimmed;
}

async function exportVideo() {
  if (!isIslamicContentApproved()) return;
  if (state.duration > MAX_VIDEO_SECONDS) {
    setStatus("المدة القصوى في هذه النسخة 60 ثانية.");
    return;
  }
  if (!$("rights-confirmation").checked) {
    setStatus("يرجى تأكيد حقوق استخدام الملفات المضافة قبل التصدير.");
    $("rights-confirmation").focus();
    return;
  }

  stopPreview();
  exportButton.disabled = true;
  previewButton.disabled = true;
  downloadLink.hidden = true;
  exportProgress.hidden = false;
  exportProgress.value = 0;
  let activeOutput = null;
  const lockedControls = Array.from(document.querySelectorAll(".editor-panel input, .editor-panel textarea, .editor-panel select, #resolution, #reset-button"));
  lockedControls.forEach((control) => { control.disabled = true; });
  try {
    setStatus("جارٍ إكمال تحميل الوسائط المختارة…");
    const pendingLoads = [state.pendingBackgroundLoad, state.pendingAudioLoad].filter(Boolean);
    if (pendingLoads.length) await Promise.all(pendingLoads);
    if (state.audioLoadError) {
      throw new Error("تعذر تحميل الملف الصوتي المختار: " + state.audioLoadError);
    }
    state.isExporting = true;
    const sceneSnapshot = {
      background: state.background,
      audioBuffer: state.audioBuffer,
      title: $("video-title").value.trim() || "إسلاميات",
      subtitle: $("video-subtitle").value.trim(),
      duration: state.duration,
      ratio: state.ratio
    };
    setStatus("جارٍ تحميل محرك إنتاج MP4…");

    const media = await import("https://cdn.jsdelivr.net/npm/mediabunny@1.66.5/+esm");
    const {
      Output, BufferTarget, Mp4OutputFormat, CanvasSource, AudioBufferSource,
      Quality, getFirstEncodableVideoCodec, getFirstEncodableAudioCodec
    } = media;

    if (!("VideoEncoder" in window)) {
      throw new Error("هذا المتصفح لا يدعم WebCodecs اللازم لإنتاج MP4. جرّب أحدث إصدار من Chrome أو Edge.");
    }

    const resolution = $("resolution").value;
    const size = dimensionsFor(sceneSnapshot.ratio, resolution);
    const format = new Mp4OutputFormat();
    const videoCodec = await getFirstEncodableVideoCodec(format.getSupportedVideoCodecs(), size);
    if (!videoCodec) throw new Error("لا يوجد ترميز فيديو MP4 مدعوم على هذا الجهاز.");

    const exportCanvas = document.createElement("canvas");
    exportCanvas.width = size.width;
    exportCanvas.height = size.height;
    const exportContext = exportCanvas.getContext("2d", { alpha: false });
    if (!exportContext) throw new Error("تعذر تجهيز مساحة رسم الفيديو.");

    const output = new Output({ format, target: new BufferTarget() });
    activeOutput = output;
    output.setMetadataTags({ title: $("video-title").value.trim() || "إسلاميات", artist: "إسلاميات" });

    const videoSource = new CanvasSource(exportCanvas, {
      codec: videoCodec,
      quality: new Quality({ bitrate: resolution === "1080" ? 6_000_000 : 3_500_000 })
    });
    output.addVideoTrack(videoSource, { frameRate: FRAME_RATE });

    let audioSource = null;
    let audioToExport = null;
    if (sceneSnapshot.audioBuffer) {
      const audioCodec = await getFirstEncodableAudioCodec(format.getSupportedAudioCodecs());
      if (!audioCodec) throw new Error("لا يوجد ترميز صوت AAC/MP4 مدعوم على هذا الجهاز.");
      audioSource = new AudioBufferSource({ codec: audioCodec, quality: new Quality({ bitrate: 128_000 }) });
      output.addAudioTrack(audioSource);
      audioToExport = trimAudioBuffer(sceneSnapshot.audioBuffer, sceneSnapshot.duration);
    }

    await output.start();
    if (audioSource && audioToExport) {
      setStatus("جارٍ تجهيز التلاوة أو التعليق الصوتي…");
      await audioSource.add(audioToExport);
      audioSource.close();
    }

    const totalFrames = sceneSnapshot.duration * FRAME_RATE;
    for (let frame = 0; frame < totalFrames; frame++) {
      const timestamp = frame / FRAME_RATE;
      drawScene(exportContext, size.width, size.height, timestamp / sceneSnapshot.duration, sceneSnapshot);
      await videoSource.add(timestamp, 1 / FRAME_RATE);
      if (frame % 15 === 0 || frame === totalFrames - 1) {
        const percent = Math.round(((frame + 1) / totalFrames) * 100);
        exportProgress.value = percent;
        setStatus("جارٍ إنشاء الفيديو… " + percent + "%");
      }
    }

    videoSource.close();
    await output.finalize();

    const buffer = output.target.buffer;
    if (!buffer || !buffer.byteLength) throw new Error("لم ينتج محرك التصدير ملفاً صالحاً.");
    const blob = new Blob([buffer], { type: format.mimeType || "video/mp4" });
    if (state.exportUrl) URL.revokeObjectURL(state.exportUrl);
    state.exportUrl = URL.createObjectURL(blob);
    downloadLink.href = state.exportUrl;
    downloadLink.download = "islamiyat-video-" + Date.now() + ".mp4";
    downloadLink.textContent = "تنزيل الفيديو النهائي (" + (blob.size / (1024 * 1024)).toFixed(1) + " MB)";
    downloadLink.hidden = false;
    exportProgress.value = 100;
    setStatus("اكتمل إنتاج الفيديو بنجاح. راجع الملف قبل نشره.");
  } catch (error) {
    if (activeOutput && activeOutput.state !== "finalized" && activeOutput.state !== "canceled") {
      try { await activeOutput.cancel(); } catch (cancelError) { console.warn("Video output cleanup:", cancelError); }
    }
    console.error("Islamiyat Video Studio export error:", error);
    setStatus(error instanceof Error ? error.message : "حدث خطأ غير متوقع أثناء التصدير.");
  } finally {
    state.isExporting = false;
    exportButton.disabled = false;
    previewButton.disabled = false;
    lockedControls.forEach((control) => { control.disabled = false; });
  }
}

function resetStudio() {
  if (state.isExporting) return;
  state.backgroundLoadId++;
  state.audioLoadId++;
  stopPreview();
  $("video-title").value = "نورٌ من القرآن";
  $("video-subtitle").value = "اجعل للقرآن الكريم نصيباً من يومك، تلاوةً وتدبراً وعملاً.";
  $("aspect-ratio").value = "landscape";
  $("video-duration").value = "15";
  $("resolution").value = "720";
  $("background-file").value = "";
  $("audio-file").value = "";
  $("rights-confirmation").checked = false;
  $("content-category").value = "quran";
  $("islamic-content-confirmation").checked = false;
  state.background = null;
  state.audioBuffer = null;
  state.audioName = "";
  state.audioLoadError = "";
  if (state.backgroundUrl) URL.revokeObjectURL(state.backgroundUrl);
  state.backgroundUrl = null;
  if (state.exportUrl) URL.revokeObjectURL(state.exportUrl);
  state.exportUrl = null;
  downloadLink.hidden = true;
  $("audio-status").textContent = "يمكن إضافة ملف صوتي مرخّص من جهازك.";
  exportProgress.hidden = true;
  setStatus("تمت إعادة ضبط الاستوديو.");
  updateFormat();
}

$("aspect-ratio").addEventListener("change", updateFormat);
$("video-duration").addEventListener("change", updateFormat);
$("video-title").addEventListener("input", () => drawPreview(state.previewFrame));
$("video-subtitle").addEventListener("input", () => drawPreview(state.previewFrame));
$("background-file").addEventListener("change", async (event) => {
  try { await trackPendingLoad("pendingBackgroundLoad", loadBackground(event.target.files[0])); }
  catch (error) { setStatus(error.message); event.target.value = ""; }
});
$("audio-file").addEventListener("change", async (event) => {
  state.audioLoadError = "";
  const loadId = state.audioLoadId + 1;
  try {
    await trackPendingLoad("pendingAudioLoad", loadAudio(event.target.files[0]));
  } catch (error) {
    // Ignore a late failure from an older selection after a newer file was chosen.
    if (loadId !== state.audioLoadId) return;
    state.audioLoadError = error instanceof Error ? error.message : "تعذر تحميل الملف الصوتي.";
    $("audio-status").textContent = state.audioLoadError;
    setStatus("تعذر تحميل الملف الصوتي. لن يُستخدم ملف صوتي قديم في التصدير.");
    event.target.value = "";
  }
});
previewButton.addEventListener("click", startPreview);
exportButton.addEventListener("click", exportVideo);
$("reset-button").addEventListener("click", resetStudio);
$("current-year").textContent = String(new Date().getFullYear());

updateFormat();
setStatus("الاستوديو مخصص للفيديوهات الإسلامية فقط. اختر مجال المحتوى وأكد الالتزام بالسياسة للمتابعة.");

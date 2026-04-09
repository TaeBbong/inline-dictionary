/// <reference path="../types/chrome-ai.d.ts" />

import "./style.css";
import { VocabEntry, escapeHtml } from "../shared/vocab";

// ── State ──────────────────────────────────────────────────────────
let popoverEl: HTMLDivElement | null = null;
let translator: TranslatorInstance | null = null;
let detector: LanguageDetectorInstance | null = null;
let savedWords: Set<string> = new Set();

const POPOVER_HEIGHT = 200;
const TARGET_LANG = navigator.language.split("-")[0];
const TARGET_LANG_DISPLAY = new Intl.DisplayNames([navigator.language], {
  type: "language",
}).of(TARGET_LANG) ?? TARGET_LANG;

chrome.storage.local.get("vocabulary", (res: Record<string, unknown>) => {
  const vocab = (res.vocabulary as VocabEntry[] | undefined) ?? [];
  savedWords = new Set(vocab.map((v) => v.word.toLowerCase()));
});

// ── AI helpers ─────────────────────────────────────────────────────
async function getDetector(): Promise<LanguageDetectorInstance | null> {
  if (detector) return detector;
  if (typeof LanguageDetector === "undefined") return null;

  try {
    const avail = await LanguageDetector.availability();
    if (avail === "unavailable") return null;

    const langs = new Set(["en", "ko", "ja", "zh", TARGET_LANG]);
    detector = await LanguageDetector.create({
      expectedInputLanguages: [...langs],
    });
    return detector;
  } catch {
    return null;
  }
}

async function getTranslator(
  sourceLang: string
): Promise<TranslatorInstance | null> {
  if (translator && translator.sourceLanguage === sourceLang) return translator;
  translator?.destroy();
  translator = null;

  if (typeof Translator === "undefined") return null;

  try {
    const avail = await Translator.availability({
      sourceLanguage: sourceLang,
      targetLanguage: TARGET_LANG,
    });
    if (avail === "unavailable") return null;

    translator = await Translator.create({
      sourceLanguage: sourceLang,
      targetLanguage: TARGET_LANG,
    });
    return translator;
  } catch {
    return null;
  }
}

// ── Popover management ─────────────────────────────────────────────
function removePopover() {
  popoverEl?.remove();
  popoverEl = null;
}

function createPopover(
  x: number,
  y: number,
  openUp: boolean,
  word: string
): HTMLDivElement {
  removePopover();

  const el = document.createElement("div");
  el.id = "wd-popover";
  el.innerHTML = `
    <div class="wd-header">
      <span class="wd-word">${escapeHtml(word)}</span>
      <button class="wd-close" aria-label="Close">✕</button>
    </div>
    <div class="wd-body">
      <div class="wd-loading">Looking up...</div>
    </div>
  `;

  const left = Math.max(8, Math.min(x - 160, window.innerWidth - 340));
  el.style.left = `${left}px`;
  if (openUp) {
    el.style.bottom = `${window.innerHeight - y + 8}px`;
  } else {
    el.style.top = `${y + 8}px`;
  }

  el.querySelector(".wd-close")!.addEventListener("click", removePopover);

  document.body.appendChild(el);
  popoverEl = el;
  return el;
}

function renderResult(
  el: HTMLDivElement,
  word: string,
  translation: string | null,
  detectedLang: string | null,
  error: string | null
) {
  const body = el.querySelector(".wd-body")!;

  if (error) {
    body.innerHTML = `<div class="wd-error">${escapeHtml(error)}</div>`;
    return;
  }

  const isSaved = savedWords.has(word.toLowerCase());

  body.innerHTML = `
    ${detectedLang ? `<div class="wd-meta">Detected: ${escapeHtml(detectedLang)}</div>` : ""}
    <div class="wd-row">
      <span class="wd-label">${escapeHtml(TARGET_LANG_DISPLAY)}</span>
      <span class="wd-value">${escapeHtml(translation ?? "—")}</span>
    </div>
    <button class="wd-save-btn ${isSaved ? "wd-saved" : ""}" ${isSaved ? "disabled" : ""}>
      ${isSaved ? "Saved" : "Save to Vocabulary"}
    </button>
  `;

  const btn = body.querySelector(".wd-save-btn")!;
  if (!isSaved) {
    btn.addEventListener("click", (e) => {
      e.stopPropagation();
      e.preventDefault();
      saveWord(word, translation ?? "");
    });
  }
}

// ── Vocabulary storage ─────────────────────────────────────────────
async function saveWord(word: string, translation: string) {
  const entry: VocabEntry = {
    word,
    translation,
    sourceUrl: location.href,
    savedAt: new Date().toISOString(),
  };

  const res: Record<string, unknown> = await chrome.storage.local.get("vocabulary");
  const vocab: VocabEntry[] = (res.vocabulary as VocabEntry[] | undefined) ?? [];
  vocab.push(entry);
  await chrome.storage.local.set({ vocabulary: vocab });

  savedWords.add(word.toLowerCase());

  const btn = popoverEl?.querySelector(".wd-save-btn");
  if (btn) {
    btn.textContent = "Saved";
    btn.classList.add("wd-saved");
    (btn as HTMLButtonElement).disabled = true;
  }
}

// ── Selection handler ──────────────────────────────────────────────
async function handleSelection() {
  const selection = window.getSelection();
  if (!selection || selection.isCollapsed) return;

  const text = selection.toString().trim();
  if (!text || text.split(/\s+/).length > 4) return;

  const range = selection.getRangeAt(0);
  const rect = range.getBoundingClientRect();

  const spaceBelow = window.innerHeight - rect.bottom;
  const openUp = spaceBelow < POPOVER_HEIGHT && rect.top > POPOVER_HEIGHT;

  const x = rect.left + rect.width / 2;
  const y = openUp ? rect.top : rect.bottom;

  const el = createPopover(x, y, openUp, text);

  try {
    const det = await getDetector();
    let sourceLang = "en";
    let detectedLabel: string | null = null;

    if (det) {
      const results = await det.detect(text);
      if (results.length > 0 && results[0].detectedLanguage !== "und") {
        sourceLang = results[0].detectedLanguage;
        detectedLabel = `${sourceLang} (${Math.round(results[0].confidence * 100)}%)`;
      }
    }

    if (sourceLang === TARGET_LANG) {
      renderResult(el, text, null, detectedLabel, `This is already ${TARGET_LANG_DISPLAY}.`);
      return;
    }

    const trans = await getTranslator(sourceLang);
    if (!trans) {
      renderResult(
        el,
        text,
        null,
        detectedLabel,
        "Translation not available. Chrome 138+ with built-in AI required."
      );
      return;
    }

    const translated = await trans.translate(text);
    renderResult(el, text, translated, detectedLabel, null);
  } catch (err) {
    renderResult(
      el,
      text,
      null,
      null,
      `Translation failed: ${err instanceof Error ? err.message : "Unknown error"}`
    );
  }
}

// ── Event listeners ────────────────────────────────────────────────
document.addEventListener("mouseup", (e) => {
  if (popoverEl?.contains(e.target as Node)) return;
  setTimeout(handleSelection, 10);
});

document.addEventListener("mousedown", (e) => {
  if (popoverEl && !popoverEl.contains(e.target as Node)) {
    removePopover();
  }
});

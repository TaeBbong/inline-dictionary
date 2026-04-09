import "./popup.css";
import { VocabEntry, exportCsv } from "../shared/vocab";

const countEl = document.getElementById("wd-count")!;
const viewBtn = document.getElementById("wd-view")!;
const exportBtn = document.getElementById("wd-export")!;
const clearBtn = document.getElementById("wd-clear")!;

chrome.storage.local.get("vocabulary", (res: Record<string, unknown>) => {
  const vocab = (res.vocabulary as VocabEntry[] | undefined) ?? [];
  countEl.textContent = String(vocab.length);
});

viewBtn.addEventListener("click", () => {
  chrome.tabs.create({ url: chrome.runtime.getURL("vocabulary.html") });
});

exportBtn.addEventListener("click", async () => {
  const res: Record<string, unknown> = await chrome.storage.local.get("vocabulary");
  const vocab: VocabEntry[] = (res.vocabulary as VocabEntry[] | undefined) ?? [];
  exportCsv(vocab);
});

clearBtn.addEventListener("click", async () => {
  if (!confirm("Delete all saved vocabulary?")) return;
  await chrome.storage.local.set({ vocabulary: [] });
  countEl.textContent = "0";
});

import "./vocabulary.css";
import { VocabEntry, getTranslation, escapeHtml, exportCsv } from "../shared/vocab";

const listEl = document.getElementById("voc-list")!;
const emptyEl = document.getElementById("voc-empty")!;
const statsEl = document.getElementById("voc-stats")!;
const searchEl = document.getElementById("voc-search") as HTMLInputElement;
const exportBtn = document.getElementById("voc-export")!;
const clearBtn = document.getElementById("voc-clear")!;

let allVocab: VocabEntry[] = [];

function renderList(vocab: VocabEntry[]) {
  statsEl.textContent = `${allVocab.length} word${allVocab.length !== 1 ? "s" : ""}`;

  if (vocab.length === 0) {
    listEl.style.display = "none";
    emptyEl.style.display = "block";
    return;
  }

  emptyEl.style.display = "none";
  listEl.style.display = "flex";

  const indexMap = new Map<VocabEntry, number>();
  vocab.forEach((v, i) => indexMap.set(v, allVocab.indexOf(v)));

  const sorted = [...vocab].reverse();

  listEl.innerHTML = sorted
    .map((v) => {
      const idx = indexMap.get(v) ?? 0;
      const hostname = (() => {
        try { return new URL(v.sourceUrl).hostname; } catch { return ""; }
      })();
      return `
        <div class="voc-item">
          <div class="voc-item-body">
            <div class="voc-item-word">${escapeHtml(v.word)}</div>
            <div class="voc-item-translation">${escapeHtml(getTranslation(v))}</div>
            ${v.example ? `<div class="voc-item-example">${escapeHtml(v.example)}</div>` : ""}
            <div class="voc-item-meta">
              <span>${new Date(v.savedAt).toLocaleDateString()}</span>
              ${hostname ? `<a href="${escapeHtml(v.sourceUrl)}" target="_blank">${escapeHtml(hostname)}</a>` : ""}
            </div>
          </div>
          <button class="voc-item-delete" data-index="${idx}" aria-label="Delete">✕</button>
        </div>
      `;
    })
    .join("");

  listEl.querySelectorAll(".voc-item-delete").forEach((btn) => {
    btn.addEventListener("click", async (e) => {
      const idx = parseInt(
        (e.currentTarget as HTMLElement).dataset.index ?? "0"
      );
      allVocab.splice(idx, 1);
      await chrome.storage.local.set({ vocabulary: allVocab });
      applyFilter();
    });
  });
}

let debounceTimer: ReturnType<typeof setTimeout>;

function applyFilter() {
  const query = searchEl.value.trim().toLowerCase();
  if (!query) {
    renderList(allVocab);
    return;
  }
  const filtered = allVocab.filter(
    (v) =>
      v.word.toLowerCase().includes(query) ||
      getTranslation(v).toLowerCase().includes(query) ||
      (v.example?.toLowerCase().includes(query) ?? false)
  );
  renderList(filtered);
}

searchEl.addEventListener("input", () => {
  clearTimeout(debounceTimer);
  debounceTimer = setTimeout(applyFilter, 150);
});

exportBtn.addEventListener("click", () => exportCsv(allVocab));

clearBtn.addEventListener("click", async () => {
  if (!confirm("Delete all saved vocabulary?")) return;
  allVocab = [];
  await chrome.storage.local.set({ vocabulary: [] });
  applyFilter();
});

chrome.storage.local.get("vocabulary", (res: Record<string, unknown>) => {
  allVocab = (res.vocabulary as VocabEntry[] | undefined) ?? [];
  applyFilter();
});

export interface VocabEntry {
  word: string;
  translation: string;
  korean?: string; // legacy field
  example?: string;
  sourceUrl: string;
  savedAt: string;
}

export function getTranslation(v: VocabEntry): string {
  return v.translation ?? v.korean ?? "";
}

export function escapeHtml(str: string): string {
  const div = document.createElement("div");
  div.textContent = str;
  return div.innerHTML;
}

export function exportCsv(vocab: VocabEntry[]) {
  if (vocab.length === 0) return;

  const escape = (s: string) => s.replace(/"/g, '""');

  const csv = [
    "word,translation,example,source_url,saved_at",
    ...vocab.map(
      (v) =>
        `"${escape(v.word)}","${escape(getTranslation(v))}","${escape(v.example ?? "")}","${escape(v.sourceUrl)}","${v.savedAt}"`
    ),
  ].join("\n");

  const blob = new Blob(["\uFEFF" + csv], { type: "text/csv;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `vocabulary-${new Date().toISOString().slice(0, 10)}.csv`;
  a.click();
  URL.revokeObjectURL(url);
}

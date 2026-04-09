/// <reference path="../types/chrome-ai.d.ts" />

// Service worker — handles vocabulary export and badge updates

chrome.runtime.onInstalled.addListener(() => {
  chrome.storage.local.get("vocabulary", (res: Record<string, unknown>) => {
    const count = ((res.vocabulary as unknown[] | undefined) ?? []).length;
    if (count > 0) {
      chrome.action.setBadgeText({ text: String(count) });
      chrome.action.setBadgeBackgroundColor({ color: "#1a202c" });
    }
  });
});

// Update badge when vocabulary changes
chrome.storage.onChanged.addListener((changes: Record<string, chrome.storage.StorageChange>) => {
  if (changes.vocabulary) {
    const count = ((changes.vocabulary.newValue as unknown[] | undefined) ?? []).length;
    chrome.action.setBadgeText({ text: count > 0 ? String(count) : "" });
  }
});

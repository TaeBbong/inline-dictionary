# Inline Dictionary

**Instantly translate any word on any webpage into your language. Powered by Chrome's built-in AI. No API keys. No servers. No nonsense.**

> Select a word. Get the translation. Save it. Learn it. That's it.

---

## Why Inline Dictionary?

You're reading an article. You see a word you don't know. You open a new tab, paste the word, wait for Google Translate to load, copy the result, and go back. By the time you return, you've already forgotten what you were reading.

**Inline Dictionary kills that workflow.** Select the word. The translation appears *right there*, inline, instantly. One click to save it. Done. You never leave the page.

## Features

- **Instant Inline Translation** - Select any word on any webpage and get a translation in your browser's language, right where you're reading
- **Multi-Language Detection** - Automatically detects the source language using Chrome's Language Detector AI
- **Zero External Calls** - Everything runs locally through Chrome's built-in AI. Your browsing data never leaves your machine
- **Vocabulary Builder** - Save words with one click. Track your progress with a live badge counter on the extension icon
- **CSV Export** - Export your entire vocabulary list for Anki, Excel, or any tool you prefer
- **Dark Mode** - Follows your system preference automatically
- **Blazing Fast** - No network requests for translation. No loading spinners. No waiting

## How It Works

```
Select text on any webpage
        |
        v
Chrome AI detects the language
        |
        v
Chrome AI translates to your language
        |
        v
Popover appears near your selection
        |
        v
Optionally save to your vocabulary list
```

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Language | TypeScript (strict) |
| Build | Webpack 5 |
| Target | ES2022 |
| AI | Chrome Built-in Translator & Language Detector |
| Storage | Chrome Storage API |
| Runtime Dependencies | **Zero** |

## Requirements

- **Chrome 138+** (required for built-in AI APIs)

## Getting Started

```bash
# Install dependencies
npm install

# Development mode (watch)
npm run dev

# Production build
npm run build

# Clean build artifacts
npm run clean
```

Then load the `dist/` folder as an unpacked extension in `chrome://extensions`.

## Project Structure

```
src/
  content/        # Content script - selection detection, popover UI, translation
  popup/          # Extension popup - vocabulary dashboard, export, management
  background/     # Service worker - badge updates
  types/          # TypeScript definitions for Chrome AI APIs
icons/            # Extension icons
manifest.json     # Chrome Extension Manifest V3
```

## Privacy

Inline Dictionary makes **zero network requests** for translation. Chrome's built-in AI runs entirely on your device. Your selected text, your saved vocabulary, and your browsing activity are never sent anywhere. Period.

## License

MIT

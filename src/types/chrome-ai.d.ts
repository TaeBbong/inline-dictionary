/** Chrome Built-in AI: Translator API (Chrome 138+) */

interface TranslatorCreateOptions {
  sourceLanguage: string;
  targetLanguage: string;
  signal?: AbortSignal;
  monitor?: (monitor: AICreateMonitor) => void;
}

interface AICreateMonitor extends EventTarget {
  addEventListener(
    type: "downloadprogress",
    listener: (event: AIDownloadProgressEvent) => void
  ): void;
}

interface AIDownloadProgressEvent extends Event {
  loaded: number; // 0.0 – 1.0
}

type AIAvailability = "available" | "downloadable" | "downloading" | "unavailable";

interface TranslatorInstance {
  readonly sourceLanguage: string;
  readonly targetLanguage: string;
  readonly inputQuota: number;
  translate(text: string): Promise<string>;
  translateStreaming(text: string): ReadableStream;
  measureInputUsage(text: string): Promise<number>;
  destroy(): void;
}

interface TranslatorConstructor {
  availability(options: {
    sourceLanguage: string;
    targetLanguage: string;
  }): Promise<AIAvailability>;
  create(options: TranslatorCreateOptions): Promise<TranslatorInstance>;
}

declare var Translator: TranslatorConstructor;

/** Chrome Built-in AI: Language Detector API (Chrome 138+) */

interface LanguageDetectorCreateOptions {
  expectedInputLanguages?: string[];
  signal?: AbortSignal;
  monitor?: (monitor: AICreateMonitor) => void;
}

interface LanguageDetectionResult {
  detectedLanguage: string;
  confidence: number;
}

interface LanguageDetectorInstance {
  readonly expectedInputLanguages: string[] | null;
  readonly inputQuota: number;
  detect(text: string): Promise<LanguageDetectionResult[]>;
  measureInputUsage(text: string): Promise<number>;
  destroy(): void;
}

interface LanguageDetectorConstructor {
  availability(options?: {
    expectedInputLanguages?: string[];
  }): Promise<AIAvailability>;
  create(options?: LanguageDetectorCreateOptions): Promise<LanguageDetectorInstance>;
}

declare var LanguageDetector: LanguageDetectorConstructor;

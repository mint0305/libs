import type { Resource } from "i18next";
import i18n from "i18next";
import LanguageDetector from "i18next-browser-languagedetector";
import HttpBackend from "i18next-http-backend";
import { initReactI18next } from "react-i18next";

export function createI18n(config: {
  ns?: string[];
  defaultNS?: string;
  fallbackLng?: string;
  resources?: Resource;
  loadPath?: string;
  detection?: ConstructorParameters<typeof LanguageDetector>[0];
}) {
  const instance = i18n.createInstance();

  instance.use(HttpBackend).use(LanguageDetector).use(initReactI18next);

  const ready = instance.init({
    fallbackLng: config.fallbackLng ?? "zh",
    ns: config.ns ?? ["common"],
    defaultNS: config.defaultNS ?? "common",
    resources: config.resources,
    backend: config.loadPath ? { loadPath: config.loadPath } : undefined,
    detection: config.detection ?? {
      order: ["cookie", "localStorage", "navigator"],
      caches: ["cookie", "localStorage"],
    },
    interpolation: { escapeValue: false },
    missingKeyHandler: (lngs, ns, key) => {
      if (import.meta.env.DEV) {
        console.warn(`[i18n] Missing translation key: "${ns}:${key}" for languages: [${lngs.join(", ")}]`);
      }
    },
  });

  return { instance, ready };
}

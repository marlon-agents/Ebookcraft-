import React, { createContext, useContext, useEffect, useState } from "react";
import type { LanguageCode } from "../audio/types";
import { TRANSLATIONS, type TranslationDictionary } from "./translations";

interface I18nContextValue {
  language: LanguageCode;
  setLanguage: (lang: LanguageCode) => void;
  t: TranslationDictionary;
}

const STORAGE_KEY = "ebookcraft.language";

const I18nContext = createContext<I18nContextValue>({
  language: "en",
  setLanguage: () => {},
  t: TRANSLATIONS.en,
});

export const I18nProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [language, setLanguageState] = useState<LanguageCode>(() => {
    try {
      const saved = window.localStorage.getItem(STORAGE_KEY);
      if (saved === "en" || saved === "pt-BR" || saved === "es" || saved === "fr") {
        return saved;
      }
    } catch {
      // Ignore storage access failures
    }
    return "en";
  });

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, language);
    } catch {
      // Ignore storage write failures
    }
  }, [language]);

  return (
    <I18nContext.Provider
      value={{
        language,
        setLanguage: setLanguageState,
        t: TRANSLATIONS[language],
      }}
    >
      {children}
    </I18nContext.Provider>
  );
};

export function useI18n(): I18nContextValue {
  return useContext(I18nContext);
}

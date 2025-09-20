// context/TranslationContext.jsx
import React, { createContext, useContext, useState } from "react";

// Dummy Google translation function (replace with actual API call)
const translateText = async (text, targetLang = "hi") => {
  // Actual Google Translate API call here.
  // For now, just returning text (replace this logic with fetch to API)
  return text; 
};

const TranslationContext = createContext();

export const TranslationProvider = ({ children }) => {
  const [language, setLanguage] = useState("en");

  // Translate function to use in components
  const t = async (text) => {
    if (language === "en") return text;
    return await translateText(text, language);
  };

  return (
    <TranslationContext.Provider value={{ language, setLanguage, t }}>
      {children}
    </TranslationContext.Provider>
  );
};

// Custom hook
export const useTranslation = () => useContext(TranslationContext);

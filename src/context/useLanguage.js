import { useContext } from "react";
import { LanguageContext } from "./languageContext";

// Custom Hook to use Language Context
export const useLanguage = () => useContext(LanguageContext);

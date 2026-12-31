import "server-only";
import { bundledLanguages, createHighlighter, type BundledLanguage, type Highlighter, type ThemedToken } from "shiki";

// Code is coloured on the server, so readers download no highlighting script.
const theme = "one-light";
let highlighter: Promise<Highlighter> | undefined;

export async function highlight(code: string, lang: string): Promise<ThemedToken[][]> {
  const plain = () => code.split("\n").map((content) => [{ content, offset: 0 }]);
  if (!Object.hasOwn(bundledLanguages, lang)) return plain();
  try {
    highlighter ||= createHighlighter({ themes: [theme], langs: [] }).catch((error) => { highlighter = undefined; throw error; });
    const instance = await highlighter;
    await instance.loadLanguage(lang as BundledLanguage);
    return instance.codeToTokensBase(code, { lang: lang as BundledLanguage, theme });
  } catch { return plain(); }
}

"use client";

import { useId, useRef, useState, type KeyboardEvent, type ReactNode } from "react";
import styles from "./blog.module.css";

export type CodeFile = { title: string; lang: string; code: string; numbered: boolean; view: ReactNode };

export function CodeWindow({ files }: { files: CodeFile[] }) {
  const [active, setActive] = useState(0);
  const [copied, setCopied] = useState<"" | "Copied" | "Press Ctrl+C">("");
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);
  const id = useId();
  const tabbed = files.length > 1;

  async function copy() {
    try { await navigator.clipboard.writeText(files[active].code); setCopied("Copied"); }
    catch { setCopied("Press Ctrl+C"); }
    setTimeout(() => setCopied(""), 1800);
  }
  function onKeyDown(event: KeyboardEvent) {
    const step = event.key === "ArrowRight" ? 1 : event.key === "ArrowLeft" ? -1 : 0;
    if (!step) return;
    event.preventDefault();
    const next = (active + step + files.length) % files.length;
    setActive(next);
    tabs.current[next]?.focus();
  }

  return (
    <div className={styles.code}>
      <div className={styles.codeBar}>
        {tabbed ? (
          <div className={styles.codeTabs} role="tablist" aria-label="Files" onKeyDown={onKeyDown}>
            {files.map((file, index) => (
              <button key={index} ref={(node) => { tabs.current[index] = node; }} type="button" role="tab" id={`${id}-tab-${index}`} aria-controls={`${id}-panel-${index}`} aria-selected={index === active} tabIndex={index === active ? 0 : -1} onClick={() => setActive(index)}>{file.title || file.lang}</button>
            ))}
          </div>
        ) : <span className={styles.codeTitle}>{files[0].title || files[0].lang}</span>}
        <button type="button" className={styles.copy} onClick={copy} aria-label="Copy code"><span aria-live="polite">{copied || "Copy"}</span></button>
      </div>
      {files.map((file, index) => (
        // Every file stays in the HTML, so search engines and "find in page" readers get all of them.
        <pre key={index} tabIndex={0} hidden={index !== active} data-numbered={file.numbered || undefined} {...(tabbed ? { role: "tabpanel", id: `${id}-panel-${index}`, "aria-labelledby": `${id}-tab-${index}` } : {})}><code>{file.view}</code></pre>
      ))}
    </div>
  );
}

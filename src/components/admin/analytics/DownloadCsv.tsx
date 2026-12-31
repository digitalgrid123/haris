"use client";

import styles from "@/app/admin/admin.module.css";

export function DownloadCsv({ rows, name }: { rows: (string | number)[][]; name: string }) {
  function save() {
    // Quotes keep commas inside a cell; a leading apostrophe stops spreadsheets from running text as a formula.
    const cell = (value: string | number) => `"${(typeof value === "string" && /^[=+\-@\t\r]/.test(value) ? `'${value}` : String(value)).replace(/"/g, '""')}"`;
    const url = URL.createObjectURL(new Blob(["\ufeff", rows.map((row) => row.map(cell).join(",")).join("\r\n")], { type: "text/csv;charset=utf-8" }));
    const link = Object.assign(document.createElement("a"), { href: url, download: name });
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }
  return <button type="button" className={styles.secondaryButton} onClick={save}>Download CSV</button>;
}

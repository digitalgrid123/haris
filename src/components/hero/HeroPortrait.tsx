import Image from "next/image";
import styles from "./HeroPortrait.module.css";

/** Always shows the color portrait; the primary portrait is only used when no color image is set. */
export function HeroPortrait({ alt = "Head-and-shoulders portrait of Haris wearing round glasses and a black polo.", name = "Haris", monochrome = "/images/haris-editorial-monochrome-v2.webp", color = "/images/haris-editorial-color-v2.webp" }: { alt?: string; name?: string; monochrome?: string; color?: string }) {
  const portrait = color || monochrome;
  if (!portrait) return <figure className={styles.figure}><div className={styles.placeholder} role="img" aria-label={`Portrait placeholder for ${name}`}><span>{name.charAt(0)}</span><small>Portrait coming soon</small></div></figure>;
  return <figure className={styles.figure}><div className={styles.portrait}><Image src={portrait} alt={alt} width={1254} height={1254} sizes="(min-width: 900px) 400px, 70vw" preload className={styles.image} /></div></figure>;
}

import type { CSSProperties } from "react";

export function MaskIcon({ src, size = 24, height = size, className }: { src: string; size?: number; height?: number; className?: string }) {
  const style: CSSProperties = {
    display: "inline-block",
    flexShrink: 0,
    inlineSize: size,
    blockSize: height,
    backgroundColor: "currentColor",
    maskImage: `url(${src})`,
    maskRepeat: "no-repeat",
    maskPosition: "center",
    maskSize: "contain",
    WebkitMaskImage: `url(${src})`,
    WebkitMaskRepeat: "no-repeat",
    WebkitMaskPosition: "center",
    WebkitMaskSize: "contain",
  };
  return <span aria-hidden="true" className={className} style={style} />;
}

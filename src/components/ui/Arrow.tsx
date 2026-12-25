import styles from "./Arrow.module.css";

type ArrowProps = {
  direction?: "right" | "left" | "up-right" | "down";
  className?: string;
};

export function Arrow({ direction = "right", className = "" }: ArrowProps) {
  return <span aria-hidden="true" className={`${styles.arrow} ${className}`} data-ui-arrow data-direction={direction} />;
}

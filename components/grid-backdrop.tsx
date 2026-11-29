// From Uiverse.io by kennyotsu-monochromia - https://uiverse.io/kennyotsu-monochromia/spotty-cheetah-65
// MIT License, Copyright (c) adamgiebl, adamgiebl (Adam Giebl), kennyotsu-monochromia (kennyotsu monochromia)

import styles from './grid-backdrop.module.css'

/** Sits behind the hero to give the page a back layer. Decorative only. */
export function GridBackdrop() {
  return <div aria-hidden className={styles.grid} />
}

// From Uiverse.io by ashif_6672 - https://uiverse.io/ashif_6672/pretty-frog-18
// MIT License, Copyright (c) ashif_6672 (Ashif)

import Link from 'next/link'
import { Wordmark } from '@/components/nav'
import styles from './not-found.module.css'

export default function NotFound() {
  return (
    <div className="flex min-h-screen flex-col bg-neutral-50">
      <header className="px-6 py-5">
        <Link href="/">
          <Wordmark />
        </Link>
      </header>

      <main className="flex flex-1 items-center justify-center px-6 pb-16">
        <div className={styles.card}>
          <div className={`${styles.orb} ${styles.orb1}`} />
          <div className={`${styles.orb} ${styles.orb2}`} />
          <div className={`${styles.orb} ${styles.orb3}`} />
          <div className={`${styles.orb} ${styles.orb4}`} />

          <div className={styles.errorContainer}>
            <div className={styles.errorCode}>404</div>
            <div className={styles.errorMsg}>Nothing to see here.</div>
            <Link href="/" className={styles.homeBtn}>
              Go Home
            </Link>
          </div>

          <div className={styles.duckWrapper}>
            <div className={styles.duck}>
              <div className={styles.duckInner}>
                <div className={styles.duckMouth} />
                <div className={styles.duckHead}>
                  <div className={styles.duckEye} />
                  <div className={styles.duckWhite} />
                </div>
                <div className={styles.duckBody} />
                <div className={styles.duckWing} />
              </div>
              <div className={`${styles.duckFoot} ${styles.duckFoot1}`} />
              <div className={`${styles.duckFoot} ${styles.duckFoot2}`} />
              <div className={styles.surface} />
            </div>
          </div>
        </div>
      </main>
    </div>
  )
}

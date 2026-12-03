import React from 'react';
import styles from './PageIntro.module.css';

export function PageIntro({
  kicker,
  title,
  sub,
}: {
  kicker: string;
  title: string;
  sub?: string;
}) {
  return (
    <div className={styles.intro}>
      <p className={styles.kicker}>{kicker}</p>
      <h1 className={styles.heading}>{title}</h1>
      {sub ? <p className={styles.sub}>{sub}</p> : null}
    </div>
  );
}

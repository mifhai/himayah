"use client";

import * as Tabs from "@radix-ui/react-tabs";
import styles from "./halaman-depan.module.css";
import type { TabIsi } from "./isi";

export function OrangTuaTabs({ tabs }: { tabs: readonly TabIsi[] }) {
  return (
    <Tabs.Root defaultValue={tabs[0]?.id} className={styles.tabs}>
      <Tabs.List aria-label="Keadaan anak" className={styles.tabList}>
        {tabs.map((tab) => (
          <Tabs.Trigger key={tab.id} value={tab.id} className={styles.tab}>
            {tab.label}
          </Tabs.Trigger>
        ))}
      </Tabs.List>
      {tabs.map((tab) => {
        const List = tab.ordered ? "ol" : "ul";
        return (
          <Tabs.Content key={tab.id} value={tab.id} className={styles.tabPanel}>
            <List className={styles.rows} data-ordered={tab.ordered ? "" : undefined}>
              {tab.items.map((item) => (
                <li key={item.title} className={styles.row}>
                  <strong className={styles.rowTitle}>{item.title}</strong> <span className={styles.rowText}>{item.text}</span>
                </li>
              ))}
            </List>
          </Tabs.Content>
        );
      })}
    </Tabs.Root>
  );
}

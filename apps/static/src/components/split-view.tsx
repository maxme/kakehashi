import type { Key, ReactNode } from "react";

/**
 * The app's main layout: a sidebar on the left, always shown, and the detail pane beside it.
 * Each column scrolls on its own on wide screens. On small screens the sidebar sits above
 * the detail.
 */
export function SplitView({
  sidebar,
  detail,
  detailKey,
}: {
  sidebar: ReactNode;
  detail: ReactNode;
  /** Changing it remounts the pane, so it scrolls back to the top. */
  detailKey?: Key;
}) {
  return (
    <div className="lg:grid lg:grid-cols-[minmax(0,24rem)_minmax(0,1fr)] lg:items-start lg:gap-10">
      <aside className="lg:sticky lg:top-24 lg:max-h-[calc(100vh-7rem)] lg:overflow-y-auto lg:pr-1">
        {sidebar}
      </aside>
      <div
        key={detailKey}
        className="mt-10 lg:sticky lg:top-24 lg:mt-0 lg:max-h-[calc(100vh-7rem)] lg:overflow-y-auto lg:rounded-3xl lg:border lg:border-line lg:bg-surface lg:p-8"
      >
        {detail}
      </div>
    </div>
  );
}

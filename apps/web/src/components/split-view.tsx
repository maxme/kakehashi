import type { Key, ReactNode } from "react";

/**
 * The app's main layout: a list on the left and, on wide screens, a detail pane beside it.
 * On small screens only the list is shown.
 */
export function SplitView({
  list,
  detail,
  detailKey,
}: {
  list: ReactNode;
  detail: ReactNode;
  /** Changing it remounts the pane, so it scrolls back to the top. */
  detailKey?: Key;
}) {
  return (
    <div className="lg:grid lg:grid-cols-[minmax(0,24rem)_minmax(0,1fr)] lg:gap-10">
      <div>{list}</div>
      <aside
        key={detailKey}
        className="sticky top-24 hidden max-h-[calc(100vh-7rem)] overflow-y-auto rounded-3xl border border-line bg-surface p-8 lg:block"
      >
        {detail}
      </aside>
    </div>
  );
}

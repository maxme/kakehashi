import type { Key, ReactNode } from "react";

/**
 * The app's main layout: a list on the left and, on wide screens, a detail pane beside it.
 * Small screens show one at a time: the list, or the detail when `detailOnMobile` is set.
 */
export function SplitView({
  list,
  detail,
  detailKey,
  detailOnMobile = false,
}: {
  list: ReactNode;
  detail: ReactNode;
  /** Changing it remounts the pane, so it scrolls back to the top. */
  detailKey?: Key;
  detailOnMobile?: boolean;
}) {
  return (
    <div className="lg:grid lg:grid-cols-[minmax(0,24rem)_minmax(0,1fr)] lg:gap-10">
      <div className={detailOnMobile ? "hidden lg:block" : undefined}>{list}</div>
      <aside
        key={detailKey}
        className={`lg:sticky lg:top-24 lg:block lg:max-h-[calc(100vh-7rem)] lg:overflow-y-auto lg:rounded-3xl lg:border lg:border-line lg:bg-surface lg:p-8 ${
          detailOnMobile ? "block" : "hidden"
        }`}
      >
        {detail}
      </aside>
    </div>
  );
}

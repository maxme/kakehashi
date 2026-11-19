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
  focus,
}: {
  sidebar: ReactNode;
  detail: ReactNode;
  /** Changing it remounts the pane, so it scrolls back to the top. */
  detailKey?: Key;
  /**
   * On small screens, show only the list ("list") or only the detail ("detail"); both
   * columns are always shown on wide screens. Without it, the detail sits below the list.
   */
  focus?: "list" | "detail";
}) {
  return (
    <div className="lg:grid lg:grid-cols-[minmax(0,24rem)_minmax(0,1fr)] lg:items-start lg:gap-10">
      <aside
        className={`lg:sticky lg:top-24 lg:-mx-2 lg:max-h-[calc(100vh-7rem)] lg:overflow-y-auto lg:px-2 lg:pb-4 ${focus === "detail" ? "hidden lg:block" : ""}`}
      >
        {sidebar}
      </aside>
      <div
        key={detailKey}
        className={`lg:sticky lg:top-24 lg:mt-0 lg:max-h-[calc(100vh-7rem)] lg:overflow-y-auto lg:rounded-3xl lg:bg-surface lg:p-8 lg:shadow-(--shadow-pane) ${focus === "list" ? "hidden lg:block" : ""} ${focus === "detail" ? "mt-0" : "mt-10"}`}
      >
        {detail}
      </div>
    </div>
  );
}

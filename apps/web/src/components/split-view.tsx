import type { Key, ReactNode } from "react";
import { ScrollToDetail } from "./scroll-to-detail";

/**
 * The app's main layout: a sidebar on the left, always shown, and the detail pane beside it.
 * On wide screens the page scrolls the detail, and the sidebar stays in view with its own
 * scroll. On small screens the sidebar sits above the detail.
 */
export function SplitView({
  sidebar,
  detail,
  detailKey,
  focus,
}: {
  sidebar: ReactNode;
  detail: ReactNode;
  /** Changing it remounts the pane, which scrolls the page back to the pane's top. */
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
        className={`lg:mt-0 lg:rounded-3xl lg:bg-surface lg:p-8 lg:shadow-(--shadow-pane) ${focus === "list" ? "hidden lg:block" : ""} ${focus === "detail" ? "mt-0" : "mt-10"}`}
      >
        <ScrollToDetail />
        {detail}
      </div>
    </div>
  );
}

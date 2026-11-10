"use client";

import { usePathname } from "next/navigation";
import { SearchBox } from "./search-box";

/** The header search box; hidden on the home page, which has its own large one. */
export function HeaderSearch() {
  return usePathname() === "/" ? null : <SearchBox />;
}

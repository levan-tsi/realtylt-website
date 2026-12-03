"use client";

import type { ReactNode } from "react";
import { usePathname } from "next/navigation";

/** The footer's real estate lead form is not shown on REALTYLT LLC's government services page (GovCon plan
 * 2026-12-03, OD18; the owner's word, 2026-12-03: "hide the footer form"). Every other path renders its children
 * unchanged. usePathname renders on the server too, so the form is absent from the first HTML on that page. */
export const isGovernmentPath = (pathname: string | null | undefined): boolean =>
  pathname === "/government-services" || (pathname ?? "").startsWith("/government-services/");

export function FooterLeadGate({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  return isGovernmentPath(pathname) ? null : <>{children}</>;
}

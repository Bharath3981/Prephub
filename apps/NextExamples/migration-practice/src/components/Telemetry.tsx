"use client";
import { usePathname } from "next/navigation";
import { useReportWebVitals } from "next/web-vitals";
import { useEffect } from "react";

// Replaces two things from the Pages Router:
//  - export function reportWebVitals(metric) in _app.tsx  -> useReportWebVitals
//  - router.events "routeChangeComplete" in RouteProgress -> usePathname in an effect (router.events does not exist here)
export function Telemetry() {
  useReportWebVitals((metric) => console.log("web vital:", metric.name, Math.round(metric.value)));
  const pathname = usePathname();
  useEffect(() => {
    console.log("page view:", pathname);
  }, [pathname]);
  return null;
}

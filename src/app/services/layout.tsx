import type { Metadata } from "next";
import type { ReactNode } from "react";
import { SERVICES_PAGE_DATA } from "@/constants/site-content";

export const metadata: Metadata = {
  title: SERVICES_PAGE_DATA.seo.title,
  description: SERVICES_PAGE_DATA.seo.metaDescription,
  alternates: { canonical: "https://insightmatrix.online/services" },
};

export default function ServicesLayout({ children }: { children: ReactNode }) {
  return children;
}

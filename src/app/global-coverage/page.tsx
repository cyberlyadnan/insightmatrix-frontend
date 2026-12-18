import { Metadata } from "next";
import GlobalCoverageClientView from "@/components/marketing/global-coverage-view";
import { GLOBAL_COVERAGE_PAGE_DATA } from "@/constants/site-content";

export const metadata: Metadata = {
  title: GLOBAL_COVERAGE_PAGE_DATA.seo.title,
  description: GLOBAL_COVERAGE_PAGE_DATA.seo.metaDescription,
  alternates: { canonical: "https://insightmatrix.online/global-coverage" },
};

export default function GlobalCoveragePage() {
  return <GlobalCoverageClientView />;
}

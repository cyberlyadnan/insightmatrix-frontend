import { Metadata } from "next";
import ResearchHubClientView from "@/components/research/research-hub-view";

export const metadata: Metadata = {
  title: "Research Knowledge & Insights | INSIGHTMATRIX",
  description:
    "Explore practical market research articles covering global data collection, B2B vs B2C sampling, incidence rate, survey LOI, healthcare fieldwork, and qualitative methods.",
  alternates: { canonical: "https://insightmatrix.online/research" },
};

export default function ResearchPage() {
  return <ResearchHubClientView />;
}

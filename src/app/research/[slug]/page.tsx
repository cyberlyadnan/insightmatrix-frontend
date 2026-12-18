import type { Metadata } from "next";
import { notFound } from "next/navigation";
import CaseStudyDetailClient from "@/components/research/case-study-detail-view";
import { ResearchArticleDetailView } from "@/components/research/research-article-detail-view";
import { RESEARCH_ARTICLES } from "@/constants/research-articles";
import { caseStudies } from "@/lib/data-research";

type Props = {
  params: Promise<{ slug: string }>;
};

export async function generateStaticParams() {
  const articleParams = RESEARCH_ARTICLES.map((a) => ({ slug: a.slug }));
  const studyParams = caseStudies.map((cs) => ({ slug: cs.slug }));
  return [...articleParams, ...studyParams];
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const article = RESEARCH_ARTICLES.find((a) => a.slug === slug);
  if (article) {
    return {
      title: `${article.title} | INSIGHTMATRIX`,
      description: article.excerpt,
      alternates: { canonical: `https://insightmatrix.online/research/${article.slug}` },
    };
  }
  const study = caseStudies.find((cs) => cs.slug === slug);
  if (study) {
    return {
      title: `${study.title} | INSIGHTMATRIX Research`,
      description: study.excerpt,
      alternates: { canonical: `https://insightmatrix.online/research/${study.slug}` },
    };
  }
  return { title: "Research Insights | INSIGHTMATRIX" };
}

export default async function ResearchDetailPage({ params }: Props) {
  const { slug } = await params;
  const article = RESEARCH_ARTICLES.find((a) => a.slug === slug);
  if (article) {
    return <ResearchArticleDetailView article={article} />;
  }

  const study = caseStudies.find((s) => s.slug === slug);
  if (study) {
    return <CaseStudyDetailClient study={study} />;
  }

  notFound();
}

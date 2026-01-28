"use client";

import { FundDetailPageEntry } from "@/features/portfolio/components";

interface PortfolioPageProps {
  params: {
    slug: string;
  };
}

export default function PortfolioPage({ params }: PortfolioPageProps) {
  return <FundDetailPageEntry slug={params.slug} />;
}

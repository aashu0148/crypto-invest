"use client";

import { use } from "react";
import { FundDetailPageEntry } from "@/features/portfolio/components";

interface PortfolioPageProps {
  params: Promise<{
    slug: string;
  }>;
}

export default function PortfolioPage({ params }: PortfolioPageProps) {
  const { slug } = use(params);

  return <FundDetailPageEntry slug={slug} />;
}

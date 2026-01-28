"use client";

import { PageLayout } from "@/shared/components";
import { PortfolioDetail } from "../views/PortfolioDetail";

interface FundDetailPageEntryProps {
  slug: string;
}

export function FundDetailPageEntry({ slug }: FundDetailPageEntryProps) {
  return (
    <PageLayout>
      <PortfolioDetail slug={slug} />
    </PageLayout>
  );
}

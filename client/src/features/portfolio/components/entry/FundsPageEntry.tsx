"use client";

import { PageLayout } from "@/shared/components";
import { PortfolioList } from "../views/PortfolioList";

export function FundsPageEntry() {
  return (
    <PageLayout>
      <div className="mb-10">
        <h1 className="text-3xl font-bold text-slate-900 mb-2">
          Thematic Funds
        </h1>
        <p className="text-slate-600">
          Explore our curated crypto funds. Each fund is designed around a
          specific theme with carefully selected assets.
        </p>
      </div>

      <PortfolioList />
    </PageLayout>
  );
}

"use client";

import { PageLayout } from "@/shared/components";
import { UserHoldings } from "../views/UserHoldings";

export function HoldingsPageEntry() {
  return (
    <PageLayout>
      <div className="mb-10">
        <h1 className="text-3xl font-bold text-slate-900 mb-2">My Holdings</h1>
        <p className="text-slate-600">
          Track your investments and monitor your portfolio performance.
        </p>
      </div>

      <UserHoldings />
    </PageLayout>
  );
}


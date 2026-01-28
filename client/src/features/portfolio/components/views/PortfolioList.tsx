'use client';

import { usePortfolios } from '../../hooks';
import { PortfolioCard } from './PortfolioCard';
import { PortfolioCardSkeleton } from './PortfolioCardSkeleton';

export function PortfolioList() {
  const { data: portfolios, isLoading, error } = usePortfolios();

  if (error) {
    return (
      <div className="text-center py-12">
        <p className="text-red-600">Failed to load portfolios. Please try again.</p>
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {[1, 2].map((i) => (
          <PortfolioCardSkeleton key={i} />
        ))}
      </div>
    );
  }

  if (!portfolios || portfolios.length === 0) {
    return (
      <div className="text-center py-12">
        <p className="text-slate-500">No portfolios available.</p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
      {portfolios.map((portfolio) => (
        <PortfolioCard key={portfolio._id} portfolio={portfolio} />
      ))}
    </div>
  );
}


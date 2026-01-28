"use client";

import { TrendingUp, TrendingDown } from "lucide-react";
import {
  formatCurrency,
  formatPercent,
  formatCryptoAmount,
} from "@/shared/utils";
import { CryptoIcon } from "./CryptoIcon";

export interface AssetRowData {
  symbol: string;
  name: string;
  image?: string;
  // Price info
  currentPrice?: number;
  priceChange24h?: number;
  // Holdings info
  amount?: number;
  costBasis?: number;
  // Allocation info
  allocationPercent?: number;
}

interface AssetRowProps {
  asset: AssetRowData;
  variant?: "fund" | "holdings";
  onClick?: () => void;
}

export function AssetRow({ asset, variant = "fund", onClick }: AssetRowProps) {
  const currentValue =
    asset.amount && asset.currentPrice
      ? asset.amount * asset.currentPrice
      : undefined;

  const pnl =
    currentValue && asset.costBasis
      ? currentValue - asset.costBasis
      : undefined;

  const pnlPercent =
    pnl && asset.costBasis && asset.costBasis > 0
      ? (pnl / asset.costBasis) * 100
      : undefined;

  const isPositive =
    variant === "holdings" ? (pnl ?? 0) >= 0 : (asset.priceChange24h ?? 0) >= 0;

  const changeValue =
    variant === "holdings" ? pnlPercent : asset.priceChange24h;

  return (
    <div
      className={`
        group grid items-center gap-4 px-4 py-3.5 
        border-b border-slate-100 last:border-b-0
        transition-colors
        ${onClick ? "cursor-pointer hover:bg-slate-50" : ""}
      `}
      style={{
        gridTemplateColumns:
          variant === "holdings"
            ? "minmax(140px, 1.5fr) minmax(100px, 1fr) minmax(100px, 1fr) minmax(80px, 0.8fr)"
            : "minmax(140px, 1.5fr) minmax(100px, 1fr) minmax(80px, 0.8fr) minmax(80px, 0.8fr)",
      }}
      onClick={onClick}
    >
      {/* Asset Info */}
      <div className="flex items-center gap-3">
        <CryptoIcon src={asset.image} symbol={asset.symbol} size="md" />
        <div className="min-w-0">
          <p className="font-medium text-slate-900 truncate">{asset.name}</p>
          <p className="text-xs text-slate-500 uppercase tracking-wide">
            {asset.symbol}
          </p>
        </div>
      </div>

      {/* Price / Amount */}
      <div className="text-right">
        {variant === "holdings" && asset.amount !== undefined ? (
          <>
            <p className="font-medium text-slate-900 tabular-nums">
              {formatCryptoAmount(asset.amount)}
            </p>
            <p className="text-xs text-slate-500">
              @ {formatCurrency(asset.currentPrice ?? 0)}
            </p>
          </>
        ) : (
          <>
            <p className="font-medium text-slate-900 tabular-nums">
              {formatCurrency(asset.currentPrice ?? 0)}
            </p>
          </>
        )}
      </div>

      {/* Value / Change */}
      <div className="text-right">
        {variant === "holdings" && currentValue !== undefined ? (
          <>
            <p className="font-medium text-slate-900 tabular-nums">
              {formatCurrency(currentValue)}
            </p>
          </>
        ) : (
          <div className="flex flex-col items-end">
            <span
              className={`
                inline-flex items-center gap-1 text-sm font-medium tabular-nums
                ${isPositive ? "text-emerald-600" : "text-red-500"}
              `}
            >
              {isPositive ? (
                <TrendingUp className="w-3.5 h-3.5" />
              ) : (
                <TrendingDown className="w-3.5 h-3.5" />
              )}
              {formatPercent(changeValue ?? 0)}
            </span>
          </div>
        )}
      </div>

      {/* P&L / Allocation */}
      <div className="text-right">
        {variant === "holdings" && pnlPercent !== undefined ? (
          <div className="flex flex-col items-end">
            <span
              className={`
                inline-flex items-center gap-1 text-sm font-medium tabular-nums
                ${isPositive ? "text-emerald-600" : "text-red-500"}
              `}
            >
              {isPositive ? (
                <TrendingUp className="w-3.5 h-3.5" />
              ) : (
                <TrendingDown className="w-3.5 h-3.5" />
              )}
              {isPositive ? "+" : ""}
              {pnlPercent.toFixed(2)}%
            </span>
          </div>
        ) : (
          <>
            <p className="font-semibold text-emerald-600 tabular-nums">
              {asset.allocationPercent}%
            </p>
          </>
        )}
      </div>
    </div>
  );
}

interface AssetListHeaderProps {
  variant?: "fund" | "holdings";
}

export function AssetListHeader({ variant = "fund" }: AssetListHeaderProps) {
  return (
    <div
      className="grid items-center gap-4 px-4 py-2.5 bg-slate-50/80 border-b border-slate-200 text-xs font-medium text-slate-500 uppercase tracking-wider"
      style={{
        gridTemplateColumns:
          variant === "holdings"
            ? "minmax(140px, 1.5fr) minmax(100px, 1fr) minmax(100px, 1fr) minmax(80px, 0.8fr)"
            : "minmax(140px, 1.5fr) minmax(100px, 1fr) minmax(80px, 0.8fr) minmax(80px, 0.8fr)",
      }}
    >
      <span>Asset</span>
      <span className="text-right">
        {variant === "holdings" ? "Holdings" : "Price"}
      </span>
      <span className="text-right">
        {variant === "holdings" ? "Value" : "24h Change"}
      </span>
      <span className="text-right">
        {variant === "holdings" ? "P&L" : "Weight"}
      </span>
    </div>
  );
}

interface AssetListProps {
  assets: AssetRowData[];
  variant?: "fund" | "holdings";
  showHeader?: boolean;
  onAssetClick?: (asset: AssetRowData) => void;
}

export function AssetList({
  assets,
  variant = "fund",
  showHeader = true,
  onAssetClick,
}: AssetListProps) {
  return (
    <div className="border border-slate-200 rounded-xl overflow-hidden bg-white">
      {showHeader && <AssetListHeader variant={variant} />}
      <div className="divide-y divide-slate-100">
        {assets.map((asset) => (
          <AssetRow
            key={asset.symbol}
            asset={asset}
            variant={variant}
            onClick={onAssetClick ? () => onAssetClick(asset) : undefined}
          />
        ))}
      </div>
    </div>
  );
}

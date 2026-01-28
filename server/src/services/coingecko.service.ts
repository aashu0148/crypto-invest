import { config } from "../config/index.js";
import { cacheService, CACHE_KEYS } from "../utils/cache.js";
import { Portfolio } from "../models/Portfolio.js";

export interface CryptoPrice {
  id: string;
  symbol: string;
  name: string;
  current_price: number;
  price_change_24h: number;
  price_change_percentage_24h: number;
  market_cap: number;
  image: string;
}

export interface PriceMap {
  [coingeckoId: string]: CryptoPrice;
}

class CoinGeckoService {
  private baseUrl: string;

  constructor() {
    this.baseUrl = config.coingeckoApiUrl;
  }

  async getPrices(coinIds: string[]): Promise<PriceMap> {
    const cacheKey = CACHE_KEYS.PRICES;
    const cached = cacheService.get<PriceMap>(cacheKey);

    if (cached) {
      // Filter cached data for requested coins
      const filtered: PriceMap = {};
      for (const id of coinIds) {
        if (cached[id]) {
          filtered[id] = cached[id];
        }
      }
      if (Object.keys(filtered).length === coinIds.length) {
        return filtered;
      }
    }

    try {
      const ids = coinIds.join(",");
      const url = `${this.baseUrl}/coins/markets?vs_currency=usd&ids=${ids}&order=market_cap_desc&sparkline=false&price_change_percentage=24h`;

      const response = await fetch(url);

      if (!response.ok) {
        throw new Error(`CoinGecko API error: ${response.status}`);
      }

      const data = (await response.json()) as CryptoPrice[];
      const priceMap: PriceMap = {};

      for (const coin of data) {
        priceMap[coin.id] = {
          id: coin.id,
          symbol: coin.symbol.toUpperCase(),
          name: coin.name,
          current_price: coin.current_price,
          price_change_24h: coin.price_change_24h,
          price_change_percentage_24h: coin.price_change_percentage_24h,
          market_cap: coin.market_cap,
          image: coin.image,
        };
      }

      // Cache the results
      const existingCache = cacheService.get<PriceMap>(cacheKey) || {};
      cacheService.set(cacheKey, { ...existingCache, ...priceMap });

      return priceMap;
    } catch (error) {
      console.error("CoinGecko API error:", error);

      // Return cached data as fallback
      if (cached) {
        console.log("Returning cached data due to API error");
        return cached;
      }

      throw error;
    }
  }

  async getSinglePrice(coinId: string): Promise<CryptoPrice | null> {
    const prices = await this.getPrices([coinId]);
    return prices[coinId] || null;
  }

  async getAllPortfolioPrices(): Promise<PriceMap> {
    // Dynamically fetch all unique coin IDs from portfolios in the database
    const portfolios = await Portfolio.find().lean();
    const allCoinIds = [
      ...new Set(
        portfolios.flatMap((p) => p.allocations.map((a) => a.coingeckoId))
      ),
    ];

    return this.getPrices(allCoinIds);
  }
}

export const coingeckoService = new CoinGeckoService();

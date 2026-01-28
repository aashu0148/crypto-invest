import NodeCache from 'node-cache';

// Cache with 60 second TTL for CoinGecko rate limit compliance
const cache = new NodeCache({
  stdTTL: 60,
  checkperiod: 120,
  useClones: false,
});

export const cacheService = {
  get<T>(key: string): T | undefined {
    return cache.get<T>(key);
  },

  set<T>(key: string, value: T, ttl?: number): boolean {
    if (ttl) {
      return cache.set(key, value, ttl);
    }
    return cache.set(key, value);
  },

  del(key: string): number {
    return cache.del(key);
  },

  flush(): void {
    cache.flushAll();
  },

  has(key: string): boolean {
    return cache.has(key);
  },

  keys(): string[] {
    return cache.keys();
  },

  getStats() {
    return cache.getStats();
  },
};

export const CACHE_KEYS = {
  PRICES: 'crypto_prices',
  PORTFOLIO_PRICES: (slug: string) => `portfolio_prices_${slug}`,
} as const;


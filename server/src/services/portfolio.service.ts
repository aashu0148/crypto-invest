import { Portfolio, IAllocation } from "../models/Portfolio.js";
import { User } from "../models/User.js";
import { coingeckoService, CryptoPrice } from "./coingecko.service.js";

export interface PortfolioWithPrices {
  _id: string;
  name: string;
  slug: string;
  description: string;
  theme: string;
  riskLevel: "low" | "medium" | "high";
  minInvestment: number;
  allocations: (IAllocation & { currentPrice?: CryptoPrice })[];
  createdAt: Date;
  updatedAt: Date;
  totalValue?: number;
}

export interface InvestmentResult {
  portfolioId: string;
  portfolioName: string;
  amountUSD: number;
  allocations: {
    symbol: string;
    name: string;
    percentage: number;
    amountUSD: number;
    coinAmount: number;
    priceAtPurchase: number;
  }[];
  transactionId: string;
  timestamp: Date;
}

class PortfolioService {
  async getAllPortfolios(): Promise<PortfolioWithPrices[]> {
    const portfolios = await Portfolio.find().lean();
    const allCoinIds = [
      ...new Set(
        portfolios.flatMap((p) => p.allocations.map((a) => a.coingeckoId))
      ),
    ];
    const prices = await coingeckoService.getPrices(allCoinIds);

    return portfolios.map((portfolio) => ({
      _id: portfolio._id.toString(),
      name: portfolio.name,
      slug: portfolio.slug,
      description: portfolio.description,
      theme: portfolio.theme,
      riskLevel: portfolio.riskLevel,
      minInvestment: portfolio.minInvestment,
      createdAt: portfolio.createdAt,
      updatedAt: portfolio.updatedAt,
      allocations: portfolio.allocations.map((allocation) => ({
        ...allocation,
        currentPrice: prices[allocation.coingeckoId],
      })),
    }));
  }

  async getPortfolioBySlug(slug: string): Promise<PortfolioWithPrices | null> {
    const portfolio = await Portfolio.findOne({ slug }).lean();
    if (!portfolio) return null;

    const coinIds = portfolio.allocations.map((a) => a.coingeckoId);
    const prices = await coingeckoService.getPrices(coinIds);

    return {
      _id: portfolio._id.toString(),
      name: portfolio.name,
      slug: portfolio.slug,
      description: portfolio.description,
      theme: portfolio.theme,
      riskLevel: portfolio.riskLevel,
      minInvestment: portfolio.minInvestment,
      createdAt: portfolio.createdAt,
      updatedAt: portfolio.updatedAt,
      allocations: portfolio.allocations.map((allocation) => ({
        ...allocation,
        currentPrice: prices[allocation.coingeckoId],
      })),
    };
  }

  async invest(
    walletAddress: string,
    portfolioSlug: string,
    amountUSD: number
  ): Promise<InvestmentResult> {
    const portfolio = await this.getPortfolioBySlug(portfolioSlug);
    if (!portfolio) {
      throw new Error("Portfolio not found");
    }

    if (amountUSD < portfolio.minInvestment) {
      throw new Error(`Minimum investment is $${portfolio.minInvestment}`);
    }

    // Calculate allocation amounts
    const allocations = portfolio.allocations.map((allocation) => {
      const allocationUSD = (amountUSD * allocation.percentage) / 100;
      const price = allocation.currentPrice?.current_price || 0;
      const coinAmount = price > 0 ? allocationUSD / price : 0;

      return {
        symbol: allocation.symbol,
        name: allocation.name,
        percentage: allocation.percentage,
        amountUSD: allocationUSD,
        coinAmount,
        priceAtPurchase: price,
      };
    });

    // Find or create user
    let user = await User.findOne({
      walletAddress: walletAddress.toLowerCase(),
    });
    if (!user) {
      user = new User({ walletAddress: walletAddress.toLowerCase() });
    }

    // Get portfolio document for ID
    const portfolioDoc = await Portfolio.findOne({ slug: portfolioSlug });
    if (!portfolioDoc) {
      throw new Error("Portfolio not found");
    }

    // Add investment to user
    user.investments.push({
      portfolioId: portfolioDoc._id,
      portfolioSlug,
      amountUSD,
      allocations: allocations.map((a) => ({
        symbol: a.symbol,
        amount: a.coinAmount,
        priceAtPurchase: a.priceAtPurchase,
      })),
      createdAt: new Date(),
    } as any);

    await user.save();

    return {
      portfolioId: portfolioDoc._id.toString(),
      portfolioName: portfolio.name,
      amountUSD,
      allocations,
      transactionId: `sim_${Date.now()}_${Math.random()
        .toString(36)
        .substr(2, 9)}`,
      timestamp: new Date(),
    };
  }

  async getUserInvestments(walletAddress: string) {
    return User.findOne({ walletAddress: walletAddress.toLowerCase() })
      .populate("investments.portfolioId")
      .lean();
  }

  async seedPortfolios(): Promise<void> {
    const count = await Portfolio.countDocuments();

    const portfolios = [
      {
        name: "Web3 Infrastructure",
        slug: "web3-infrastructure",
        description:
          "Invest in the foundational infrastructure powering the decentralized web. This portfolio focuses on protocols that enable blockchain scalability, data storage, and cross-chain communication.",
        theme: "Web3 Infrastructure",
        riskLevel: "medium" as const,
        minInvestment: 50,
        allocations: [
          {
            symbol: "ETH",
            name: "Ethereum",
            percentage: 40,
            coingeckoId: "ethereum",
          },
          {
            symbol: "LINK",
            name: "Chainlink",
            percentage: 25,
            coingeckoId: "chainlink",
          },
          {
            symbol: "FIL",
            name: "Filecoin",
            percentage: 20,
            coingeckoId: "filecoin",
          },
          {
            symbol: "GRT",
            name: "The Graph",
            percentage: 15,
            coingeckoId: "the-graph",
          },
        ],
      },
      {
        name: "DeFi Blue Chips",
        slug: "defi-blue-chips",
        description:
          "A portfolio of established DeFi protocols that have proven their value in the decentralized finance ecosystem. These projects lead in lending, trading, and liquidity provision.",
        theme: "Decentralized Finance",
        riskLevel: "medium" as const,
        minInvestment: 50,
        allocations: [
          { symbol: "AAVE", name: "Aave", percentage: 30, coingeckoId: "aave" },
          {
            symbol: "UNI",
            name: "Uniswap",
            percentage: 30,
            coingeckoId: "uniswap",
          },
          {
            symbol: "MKR",
            name: "Maker",
            percentage: 25,
            coingeckoId: "maker",
          },
          {
            symbol: "CRV",
            name: "Curve DAO",
            percentage: 15,
            coingeckoId: "curve-dao-token",
          },
        ],
      },
      {
        name: "AI & Machine Learning",
        slug: "ai-machine-learning",
        description:
          "Capitalize on the intersection of blockchain and artificial intelligence. This fund invests in decentralized AI protocols, data marketplaces, and machine learning infrastructure.",
        theme: "Artificial Intelligence",
        riskLevel: "high" as const,
        minInvestment: 50,
        allocations: [
          {
            symbol: "FET",
            name: "Fetch.ai",
            percentage: 30,
            coingeckoId: "fetch-ai",
          },
          {
            symbol: "RNDR",
            name: "Render",
            percentage: 25,
            coingeckoId: "render-token",
          },
          {
            symbol: "OCEAN",
            name: "Ocean Protocol",
            percentage: 25,
            coingeckoId: "ocean-protocol",
          },
          {
            symbol: "AGIX",
            name: "SingularityNET",
            percentage: 20,
            coingeckoId: "singularitynet",
          },
        ],
      },
      {
        name: "Layer 2 Scaling",
        slug: "layer-2-scaling",
        description:
          "Invest in the solutions making Ethereum faster and cheaper. Layer 2 protocols process transactions off-chain while inheriting Ethereum security, enabling mass adoption.",
        theme: "Scalability Solutions",
        riskLevel: "medium" as const,
        minInvestment: 50,
        allocations: [
          {
            symbol: "MATIC",
            name: "Polygon",
            percentage: 35,
            coingeckoId: "matic-network",
          },
          {
            symbol: "ARB",
            name: "Arbitrum",
            percentage: 30,
            coingeckoId: "arbitrum",
          },
          {
            symbol: "OP",
            name: "Optimism",
            percentage: 25,
            coingeckoId: "optimism",
          },
          {
            symbol: "IMX",
            name: "Immutable X",
            percentage: 10,
            coingeckoId: "immutable-x",
          },
        ],
      },
      {
        name: "Gaming & Metaverse",
        slug: "gaming-metaverse",
        description:
          "Enter the future of gaming and virtual worlds. This portfolio captures the growth of play-to-earn games, virtual real estate, and metaverse platforms built on blockchain.",
        theme: "Gaming & Metaverse",
        riskLevel: "high" as const,
        minInvestment: 50,
        allocations: [
          {
            symbol: "AXS",
            name: "Axie Infinity",
            percentage: 25,
            coingeckoId: "axie-infinity",
          },
          {
            symbol: "SAND",
            name: "The Sandbox",
            percentage: 25,
            coingeckoId: "the-sandbox",
          },
          {
            symbol: "MANA",
            name: "Decentraland",
            percentage: 25,
            coingeckoId: "decentraland",
          },
          { symbol: "GALA", name: "Gala", percentage: 15, coingeckoId: "gala" },
          {
            symbol: "ENJ",
            name: "Enjin Coin",
            percentage: 10,
            coingeckoId: "enjincoin",
          },
        ],
      },
      {
        name: "Bitcoin Maximalist",
        slug: "bitcoin-maximalist",
        description:
          "A conservative portfolio centered on Bitcoin and the broader Bitcoin ecosystem. Ideal for believers in sound money and digital gold with lower volatility exposure.",
        theme: "Bitcoin Ecosystem",
        riskLevel: "low" as const,
        minInvestment: 100,
        allocations: [
          {
            symbol: "BTC",
            name: "Bitcoin",
            percentage: 70,
            coingeckoId: "bitcoin",
          },
          {
            symbol: "WBTC",
            name: "Wrapped Bitcoin",
            percentage: 15,
            coingeckoId: "wrapped-bitcoin",
          },
          {
            symbol: "STX",
            name: "Stacks",
            percentage: 15,
            coingeckoId: "blockstack",
          },
        ],
      },
      {
        name: "Privacy & Security",
        slug: "privacy-security",
        description:
          "Invest in protocols prioritizing privacy and confidential transactions. As digital privacy becomes paramount, these projects offer solutions for secure, anonymous transactions.",
        theme: "Privacy Protocols",
        riskLevel: "high" as const,
        minInvestment: 50,
        allocations: [
          {
            symbol: "XMR",
            name: "Monero",
            percentage: 40,
            coingeckoId: "monero",
          },
          {
            symbol: "ZEC",
            name: "Zcash",
            percentage: 30,
            coingeckoId: "zcash",
          },
          {
            symbol: "SCRT",
            name: "Secret",
            percentage: 20,
            coingeckoId: "secret",
          },
          {
            symbol: "ROSE",
            name: "Oasis Network",
            percentage: 10,
            coingeckoId: "oasis-network",
          },
        ],
      },
      {
        name: "Meme Culture",
        slug: "meme-culture",
        description:
          "High risk, high reward exposure to the most popular meme coins. Community-driven tokens with viral potential. Only invest what you can afford to lose!",
        theme: "Meme Coins",
        riskLevel: "high" as const,
        minInvestment: 25,
        allocations: [
          {
            symbol: "DOGE",
            name: "Dogecoin",
            percentage: 40,
            coingeckoId: "dogecoin",
          },
          {
            symbol: "SHIB",
            name: "Shiba Inu",
            percentage: 30,
            coingeckoId: "shiba-inu",
          },
          { symbol: "PEPE", name: "Pepe", percentage: 20, coingeckoId: "pepe" },
          {
            symbol: "FLOKI",
            name: "Floki",
            percentage: 10,
            coingeckoId: "floki",
          },
        ],
      },
      {
        name: "Cross-Chain Bridges",
        slug: "cross-chain-bridges",
        description:
          "Interoperability is key to Web3 adoption. This fund invests in protocols enabling seamless asset and data transfer across different blockchain networks.",
        theme: "Interoperability",
        riskLevel: "medium" as const,
        minInvestment: 50,
        allocations: [
          {
            symbol: "DOT",
            name: "Polkadot",
            percentage: 35,
            coingeckoId: "polkadot",
          },
          {
            symbol: "ATOM",
            name: "Cosmos",
            percentage: 35,
            coingeckoId: "cosmos",
          },
          {
            symbol: "QNT",
            name: "Quant",
            percentage: 20,
            coingeckoId: "quant-network",
          },
          {
            symbol: "RUNE",
            name: "THORChain",
            percentage: 10,
            coingeckoId: "thorchain",
          },
        ],
      },
      {
        name: "Real World Assets",
        slug: "real-world-assets",
        description:
          "Bridging traditional finance with DeFi. This portfolio focuses on protocols tokenizing real-world assets like real estate, commodities, and financial instruments.",
        theme: "RWA Tokenization",
        riskLevel: "medium" as const,
        minInvestment: 75,
        allocations: [
          {
            symbol: "LINK",
            name: "Chainlink",
            percentage: 35,
            coingeckoId: "chainlink",
          },
          {
            symbol: "MKR",
            name: "Maker",
            percentage: 30,
            coingeckoId: "maker",
          },
          {
            symbol: "SNX",
            name: "Synthetix",
            percentage: 20,
            coingeckoId: "havven",
          },
          {
            symbol: "ONDO",
            name: "Ondo Finance",
            percentage: 15,
            coingeckoId: "ondo-finance",
          },
        ],
      },
      {
        name: "Smart Contract Platforms",
        slug: "smart-contract-platforms",
        description:
          "Diversified exposure to the leading smart contract platforms competing to be the foundation of Web3. Each offers unique approaches to scalability and developer experience.",
        theme: "Layer 1 Blockchains",
        riskLevel: "medium" as const,
        minInvestment: 100,
        allocations: [
          {
            symbol: "ETH",
            name: "Ethereum",
            percentage: 40,
            coingeckoId: "ethereum",
          },
          {
            symbol: "SOL",
            name: "Solana",
            percentage: 25,
            coingeckoId: "solana",
          },
          {
            symbol: "AVAX",
            name: "Avalanche",
            percentage: 20,
            coingeckoId: "avalanche-2",
          },
          {
            symbol: "ADA",
            name: "Cardano",
            percentage: 15,
            coingeckoId: "cardano",
          },
        ],
      },
    ];

    if (count >= portfolios.length) {
      console.log("Portfolios already seeded ");
      return;
    }

    await Portfolio.insertMany(portfolios);
    console.log("✅ Portfolios seeded successfully");
  }
}

export const portfolioService = new PortfolioService();

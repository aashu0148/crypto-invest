# Pluggd - Crypto Investment Module

A minimal viable prototype of a Crypto Investment Module — think "Deserv for crypto" with Leo AI integration. Built as a 48-hour coding challenge.

## Live Demo

- **Frontend**: https://crypto-invest-client.vercel.app/
- **Backend API**: https://crypto-invest-oufe.onrender.com/api/health
- **Video Demo**: [Watch Video](./video-overview.mp4)

## Features

### Core Functionality

- **Real-time Crypto Prices**: Integration with CoinGecko API for live market data
- **11 Thematic Portfolios**: Curated crypto funds across different investment themes
- **Wallet Connection**: MetaMask and injected wallet support via wagmi/viem
- **Investment Flow**: Complete end-to-end flow to invest in thematic portfolios
- **Portfolio Tracking**: View holdings and track investment performance
- **Leo AI Assistant**: AI-powered chat to explain portfolios and answer questions


## Tech Stack

| Category             | Technology                       | Why                                                   |
| -------------------- | -------------------------------- | ----------------------------------------------------- |
| **Frontend**         | Next.js 14, React 18, TypeScript | Server-side rendering, excellent DX, type safety      |
| **Styling**          | Tailwind CSS 4, Radix UI         | Rapid UI development, accessible components           |
| **State Management** | TanStack Query                   | Powerful data fetching, caching, and synchronization  |
| **Blockchain**       | wagmi, viem                      | Modern, type-safe Ethereum library with React hooks   |
| **Backend**          | Node.js, Express, TypeScript     | Fast development, shared types with frontend          |
| **Database**         | MongoDB (Mongoose)               | Flexible schema for portfolios and investments        |
| **Caching**          | node-cache                       | In-memory caching for CoinGecko rate limit compliance |
| **AI**               | OpenAI GPT-4o-mini               | Cost-effective, fast responses for chat and analysis  |
| **Validation**       | Zod                              | Runtime type checking and input validation            |

## Architecture

![Architecture Diagram](./architecture.png)

## API Documentation

### Endpoints

| Method | Endpoint                               | Description                     | Rate Limit       |
| ------ | -------------------------------------- | ------------------------------- | ---------------- |
| GET    | `/api/health`                          | Health check                    | -                |
| GET    | `/api/portfolios`                      | Get all portfolios with prices  | 200/15min        |
| GET    | `/api/portfolios/:slug`                | Get single portfolio by slug    | 200/15min        |
| POST   | `/api/portfolios/:slug/invest`         | Invest in a portfolio           | 30/hr per wallet |
| GET    | `/api/prices`                          | Get all crypto prices           | 100/5min         |
| GET    | `/api/prices/:symbol`                  | Get single crypto price         | 100/5min         |
| GET    | `/api/user/:walletAddress/investments` | Get user's investments          | 200/15min        |
| POST   | `/api/ai/explain`                      | Get AI explanation of portfolio | 50/15min         |
| POST   | `/api/ai/chat`                         | Chat with Leo AI                | 50/15min         |
| POST   | `/api/ai/risk`                         | Get AI risk analysis            | 50/15min         |

### Example Requests

**Invest in a Portfolio**
```bash
POST /api/portfolios/web3-infrastructure/invest
Content-Type: application/json

{
  "walletAddress": "0x1234567890123456789012345678901234567890",
  "amountUSD": 100
}
```

**Chat with Leo AI**
```bash
POST /api/ai/chat
Content-Type: application/json

{
  "message": "What are the risks of investing in DeFi?",
  "portfolioSlug": "defi-blue-chips"
}
```

## Security Implementation

1. **Rate Limiting**: Multiple tiers of rate limiting using `express-rate-limit`
   - General API: 200 requests per 15 minutes per IP
   - AI endpoints: 50 requests per 15 minutes per user
   - Investments: 30 requests per hour per wallet address
   - Price fetching: 100 requests per 5 minutes per IP

2. **Input Validation**: All inputs validated using Zod schemas
   - Wallet address format validation (Ethereum address regex)
   - Investment amount limits ($50 - $1,000,000)
   - Message length limits (max 500 characters)
   - Sanitization of user inputs

3. **Environment Configuration**: Secure handling with Zod validation
   - Required and optional env vars clearly defined
   - Fails fast on missing required configuration
   - No secrets in codebase

4. **Non-custodial Model**: Simulated wallet transactions
   - Users connect their own wallets
   - Investment simulation without actual token transfers
   - Transaction IDs for tracking

## Setup Instructions

### Prerequisites

- Node.js 18+
- MongoDB (local or Atlas)
- OpenAI API key (optional, for AI features)

### Installation

1. **Clone the repository**
```bash
git clone https://github.com/aashu0148/crypto-invest
cd crypto-invest
```

2. **Install dependencies**
```bash
npm install
```

3. **Configure environment variables**

Create `client/.env`:
```env
NEXT_PUBLIC_API_URL=https://crypto-invest-oufe.onrender.com/api
```

> **Note**: Use the deployed backend URL above. If you want to run the backend locally, you'll need to set up your own MongoDB and OpenAI API keys in `server/.env`.

4. **Run the frontend**
```bash
npm run dev:client
```

This starts the client at http://localhost:3001 connected to the deployed backend.

### Running Separately

```bash
# Start backend only
npm run dev:server

# Start frontend only
npm run dev:client
```

### Production Build

```bash
npm run build
npm run start
```

## User Flow: Invest in a Theme

1. User lands on homepage and browses thematic funds
2. User clicks on a fund to view details (allocations, risk level, performance)
3. User clicks "Ask Leo AI" to understand the fund better
4. User clicks "Invest Now" and enters amount (minimum $50)
5. User connects wallet (MetaMask) if not connected
6. User confirms investment and sees allocation breakdown
7. User can view holdings on the holdings page


8. **Simulated Transactions**: Due to time constraints, investments are simulated rather than executing real blockchain transactions. 

9. **In-memory Caching**: Used `node-cache` instead of Redis for simplicity. For production, Redis would provide persistence and better scaling.

10. **No Authentication**: Wallet address is used as the user identifier. A production app would need proper authentication and session management.

11. **No Real-time Updates**: Prices are fetched on demand with caching. WebSocket connections for real-time price updates would improve UX.

## What I'd Build Next

Given more time, I would add:

1. **Enhanced AI Features**
   - Portfolio rebalancing suggestions
   - Market sentiment analysis
   - Personalized investment recommendations

2. **Additional Features**
   - User authentication (Sign-In with Ethereum)
   - Portfolio performance charts
   - Price alerts and notifications
   - Social sharing of portfolios
   - Multiple wallet support

## Tools Used

- **AI Assistance**: Claude (architecture planning, debugging)
- **Design Reference**: Tailwind UI components
- **API Testing**: Thunder Client (VS Code)
- **Database**: MongoDB Compass for data inspection

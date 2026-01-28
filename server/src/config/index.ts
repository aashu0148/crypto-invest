import dotenv from "dotenv";
import { z } from "zod";

dotenv.config();

const envSchema = z.object({
  PORT: z.string().default("5005"),
  MONGODB_URI: z.string().default("mongodb://localhost:27017/crypto-invest"),
  COINGECKO_API_URL: z.string().default("https://api.coingecko.com/api/v3"),
  OPENAI_API_KEY: z.string().optional(),
  NODE_ENV: z
    .enum(["development", "production", "test"])
    .default("development"),
});

const parsedEnv = envSchema.safeParse(process.env);

if (!parsedEnv.success) {
  console.error(
    "❌ Invalid environment variables:",
    parsedEnv.error.flatten().fieldErrors
  );
  process.exit(1);
}

export const config = {
  port: parseInt(parsedEnv.data.PORT, 10),
  mongodbUri: parsedEnv.data.MONGODB_URI,
  coingeckoApiUrl: parsedEnv.data.COINGECKO_API_URL,
  openaiApiKey: parsedEnv.data.OPENAI_API_KEY,
  nodeEnv: parsedEnv.data.NODE_ENV,
  isDev: parsedEnv.data.NODE_ENV === "development",
  isProd: parsedEnv.data.NODE_ENV === "production",
} as const;

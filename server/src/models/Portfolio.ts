import mongoose, { Schema, Document } from 'mongoose';

export interface IAllocation {
  symbol: string;
  name: string;
  percentage: number;
  coingeckoId: string;
}

export interface IPortfolio extends Document {
  name: string;
  slug: string;
  description: string;
  theme: string;
  riskLevel: 'low' | 'medium' | 'high';
  minInvestment: number;
  allocations: IAllocation[];
  createdAt: Date;
  updatedAt: Date;
}

const AllocationSchema = new Schema<IAllocation>({
  symbol: { type: String, required: true },
  name: { type: String, required: true },
  percentage: { type: Number, required: true, min: 0, max: 100 },
  coingeckoId: { type: String, required: true },
});

const PortfolioSchema = new Schema<IPortfolio>(
  {
    name: { type: String, required: true },
    slug: { type: String, required: true, unique: true },
    description: { type: String, required: true },
    theme: { type: String, required: true },
    riskLevel: { type: String, enum: ['low', 'medium', 'high'], required: true },
    minInvestment: { type: Number, required: true, default: 50 },
    allocations: { type: [AllocationSchema], required: true },
  },
  { timestamps: true }
);

export const Portfolio = mongoose.model<IPortfolio>('Portfolio', PortfolioSchema);


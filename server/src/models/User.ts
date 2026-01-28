import mongoose, { Schema, Document, Types } from 'mongoose';

export interface IInvestmentAllocation {
  symbol: string;
  amount: number;
  priceAtPurchase: number;
}

export interface IInvestment {
  _id: Types.ObjectId;
  portfolioId: Types.ObjectId;
  portfolioSlug: string;
  amountUSD: number;
  allocations: IInvestmentAllocation[];
  createdAt: Date;
}

export interface IUser extends Document {
  walletAddress: string;
  investments: IInvestment[];
  createdAt: Date;
  updatedAt: Date;
}

const InvestmentAllocationSchema = new Schema<IInvestmentAllocation>({
  symbol: { type: String, required: true },
  amount: { type: Number, required: true },
  priceAtPurchase: { type: Number, required: true },
});

const InvestmentSchema = new Schema<IInvestment>({
  portfolioId: { type: Schema.Types.ObjectId, ref: 'Portfolio', required: true },
  portfolioSlug: { type: String, required: true },
  amountUSD: { type: Number, required: true },
  allocations: { type: [InvestmentAllocationSchema], required: true },
  createdAt: { type: Date, default: Date.now },
});

const UserSchema = new Schema<IUser>(
  {
    walletAddress: { type: String, required: true, unique: true, lowercase: true },
    investments: { type: [InvestmentSchema], default: [] },
  },
  { timestamps: true }
);

export const User = mongoose.model<IUser>('User', UserSchema);


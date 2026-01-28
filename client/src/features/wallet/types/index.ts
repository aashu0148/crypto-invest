export interface WalletState {
  address: string | null;
  isConnected: boolean;
  isConnecting: boolean;
  chainId: number | null;
}

export interface ConnectorInfo {
  id: string;
  name: string;
  icon?: string;
}


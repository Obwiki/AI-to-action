export interface DnsResolution {
  domain: string;
  status: "resolved" | "unresolved_wallet";
  address?: string;
  exists?: boolean;
  message?: string;
  provider: string;
  raw?: unknown;
}

export interface TonAccountInfo {
  address: string;
  balanceNano?: string;
  status?: string;
  raw?: unknown;
  provider: string;
}

export interface BalanceInfo {
  address: string;
  ton: string;
  tonNano?: string;
  provider: string;
}

export interface PreparedTransfer {
  mode: "tonconnect" | "mcp" | "mock";
  to: string;
  amountTon: string;
  amountNano: string;
  memo?: string;
  manifestUrl?: string;
  tonconnect?: {
    validUntil: number;
    messages: Array<{ address: string; amount: string; payload?: string; }>;
  };
  mcpHint?: Record<string, unknown>;
}

export interface PaymentRequest {
  mode: "ton-pay" | "mock";
  url: string;
  recipient: string;
  amountTon: string;
  memo?: string;
}

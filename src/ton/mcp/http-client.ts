import type { BalanceInfo, DnsResolution } from "../../types/providers.js";
import type { RuntimeConfig } from "../../types/runtime.js";

type JsonRpcRequest = { jsonrpc: '2.0'; id: string; method: string; params?: Record<string, unknown>; };

export class TonMcpHttpClient {
  constructor(private readonly config: RuntimeConfig) { }
  private async call<T>(method: string, params?: Record<string, unknown>): Promise<T> {
    const body: JsonRpcRequest = { jsonrpc: '2.0', id: crypto.randomUUID(), method, params };
    const response = await fetch(this.config.mcp.httpUrl, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body) });
    if (!response.ok) throw new Error(`MCP HTTP ${response.status} ${response.statusText}`);
    const data = await response.json() as { result?: T; error?: { message?: string } };
    if (data.error) throw new Error(data.error.message ?? 'Unknown MCP error');
    return data.result as T;
  }
  async resolveDns(domain: string): Promise<DnsResolution> {
    const result = await this.call<{ address?: string }>("dns.resolve", { domain });

    if (!result.address) {
      return {
        status: "unresolved_wallet",
        domain,
        provider: "mcp-http",
      };
    }

    return {
      status: "resolved",
      domain,
      address: result.address,
      provider: "mcp-http",
    };
  }
  async getBalance(address: string): Promise<BalanceInfo> { const result = await this.call<{ ton: string; tonNano?: string }>('wallet.getBalance', { address }); return { address, ton: result.ton, tonNano: result.tonNano, provider: 'mcp-http' }; }
  async prepareTransfer(input: { to: string; amountTon: string; memo?: string }): Promise<Record<string, unknown>> { return await this.call('wallet.prepareTransfer', input); }
}

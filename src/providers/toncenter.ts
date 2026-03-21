import type { BalanceInfo, DnsResolution, TonAccountInfo } from "../types/providers.js";
import type { RuntimeConfig } from "../types/runtime.js";
import { nanoToTon } from "../utils/ton.js";

async function fetchJson(url: string, headers: Record<string,string> = {}) {
  const response = await fetch(url, { headers });
  if (!response.ok) throw new Error(`HTTP ${response.status} ${response.statusText}`);
  return response.json();
}

export class TonCenterProvider {
  constructor(private readonly config: RuntimeConfig) {}
  private headers(): Record<string,string> { return this.config.ton.toncenterApiKey ? { 'X-API-Key': this.config.ton.toncenterApiKey } : {}; }
  async resolveDns(domain: string): Promise<DnsResolution> {
    const url = new URL(`${this.config.ton.toncenterApiBase}/dns/${encodeURIComponent(domain)}`);
    const data = await fetchJson(url.toString(), this.headers());
    const address = data.address ?? data.result?.address ?? data.result?.wallet?.address;
    if (!address) {
      return {
        domain,
        status: 'unresolved_wallet',
        exists: true,
        message: `Domain exists, but no wallet address record is configured for ${domain}`,
        provider: 'toncenter',
        raw: data,
      };
    }
    return { domain, status: 'resolved', address, exists: true, provider: 'toncenter', raw: data };
  }
  async getAccount(address: string): Promise<TonAccountInfo> {
    const url = new URL(`${this.config.ton.toncenterApiBase}/account`);
    url.searchParams.set('address', address);
    const data = await fetchJson(url.toString(), this.headers());
    return { address, balanceNano: data.balance?.toString?.() ?? data.balance, status: data.status, raw: data, provider: 'toncenter' };
  }
  async getBalance(address: string): Promise<BalanceInfo> {
    const account = await this.getAccount(address);
    const tonNano = String(account.balanceNano ?? '0');
    return { address, ton: nanoToTon(tonNano), tonNano, provider: 'toncenter' };
  }
}

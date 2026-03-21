import type { BalanceInfo, DnsResolution, TonAccountInfo } from "../types/providers.js";
import type { RuntimeConfig } from "../types/runtime.js";
import { nanoToTon } from "../utils/ton.js";

async function fetchJson(url: string) {
  const response = await fetch(url);
  if (!response.ok) throw new Error(`HTTP ${response.status} ${response.statusText}`);
  return response.json();
}

export class TonApiProvider {
  constructor(private readonly config: RuntimeConfig) {}
  async resolveDns(domain: string): Promise<DnsResolution> {
    const data = await fetchJson(`${this.config.ton.tonapiBase}/v2/dns/${encodeURIComponent(domain)}`);
    const address = data.wallet?.address ?? data.account?.address ?? data.address;
    if (!address) {
      return {
        domain,
        status: 'unresolved_wallet',
        exists: true,
        message: `Domain exists, but no wallet address record is configured for ${domain}`,
        provider: 'tonapi',
        raw: data,
      };
    }
    return { domain, status: 'resolved', address, exists: true, provider: 'tonapi', raw: data };
  }
  async getAccount(address: string): Promise<TonAccountInfo> {
    const data = await fetchJson(`${this.config.ton.tonapiBase}/v2/accounts/${encodeURIComponent(address)}`);
    return { address, balanceNano: data.balance?.toString?.() ?? data.balance, status: data.status, raw: data, provider: 'tonapi' };
  }
  async getBalance(address: string): Promise<BalanceInfo> {
    const account = await this.getAccount(address);
    const tonNano = String(account.balanceNano ?? '0');
    return { address, ton: nanoToTon(tonNano), tonNano, provider: 'tonapi' };
  }
}

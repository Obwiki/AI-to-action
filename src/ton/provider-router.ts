import type { RuntimeConfig } from "../types/runtime.js";
import type { BalanceInfo, DnsResolution, TonAccountInfo } from "../types/providers.js";
import { TonApiProvider } from "../providers/tonapi.js";
import { TonCenterProvider } from "../providers/toncenter.js";

export class TonProviderRouter {
  private readonly toncenter: TonCenterProvider;
  private readonly tonapi: TonApiProvider;
  constructor(private readonly config: RuntimeConfig) { this.toncenter = new TonCenterProvider(config); this.tonapi = new TonApiProvider(config); }
  private primary() { return this.config.ton.useToncenter ? this.toncenter : this.tonapi; }
  private fallback() { return this.config.ton.useToncenter ? this.tonapi : this.toncenter; }
  async resolveDns(domain: string): Promise<DnsResolution> { try { return await this.primary().resolveDns(domain); } catch { return await this.fallback().resolveDns(domain); } }
  async getAccount(address: string): Promise<TonAccountInfo> { try { return await this.primary().getAccount(address); } catch { return await this.fallback().getAccount(address); } }
  async getBalance(address: string): Promise<BalanceInfo> { try { return await this.primary().getBalance(address); } catch { return await this.fallback().getBalance(address); } }
}

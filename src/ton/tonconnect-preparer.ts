import type { PreparedTransfer } from "../types/providers.js";
import type { RuntimeConfig } from "../types/runtime.js";
import { tonToNano } from "../utils/ton.js";

export class TonConnectPreparer {
  constructor(private readonly config: RuntimeConfig) {}
  prepareTransfer(input: { to: string; amountTon: string; memo?: string; }): PreparedTransfer {
    const amountNano = tonToNano(input.amountTon);
    const validUntil = Math.floor(Date.now() / 1000) + 15 * 60;
    return {
      mode: 'tonconnect',
      to: input.to,
      amountTon: input.amountTon,
      amountNano,
      memo: input.memo,
      manifestUrl: this.config.app.tonconnectManifestUrl,
      tonconnect: { validUntil, messages: [{ address: input.to, amount: amountNano, payload: input.memo }] }
    };
  }
}

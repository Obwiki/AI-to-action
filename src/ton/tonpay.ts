import type { PaymentRequest } from "../types/providers.js";
import type { RuntimeConfig } from "../types/runtime.js";
import { tonToNano } from "../utils/ton.js";

export class TonPayPreparer {
  constructor(private readonly config: RuntimeConfig) {}
  prepare(input: { recipient: string; amountTon: string; memo?: string; }): PaymentRequest {
    const url = new URL(`ton://transfer/${input.recipient}`);
    url.searchParams.set('amount', tonToNano(input.amountTon));
    if (input.memo) url.searchParams.set('text', input.memo);
    if (this.config.app.tonPaySuccessUrl) url.searchParams.set('success_url', this.config.app.tonPaySuccessUrl);
    if (this.config.app.tonPayFailUrl) url.searchParams.set('fail_url', this.config.app.tonPayFailUrl);
    return { mode: 'ton-pay', url: url.toString(), recipient: input.recipient, amountTon: input.amountTon, memo: input.memo };
  }
}

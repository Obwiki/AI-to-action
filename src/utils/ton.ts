const TON_DECIMALS = 1000000000n;

export function tonToNano(input: string | number): string {
  const value = String(input).trim();
  if (!/^\d+(\.\d+)?$/.test(value)) throw new Error(`Invalid TON amount: ${value}`);
  const [whole, fractional = ""] = value.split(".");
  const frac = (fractional + "000000000").slice(0, 9);
  return (BigInt(whole) * TON_DECIMALS + BigInt(frac)).toString();
}

export function nanoToTon(input: string): string {
  const nano = BigInt(input);
  const whole = nano / TON_DECIMALS;
  const frac = nano % TON_DECIMALS;
  if (frac === 0n) return whole.toString();
  return `${whole}.${frac.toString().padStart(9, "0").replace(/0+$/, "")}`;
}

export function isLikelyTonAddress(input: string): boolean {
  return /^(EQ|UQ|kQ|0Q)[A-Za-z0-9_-]{20,}$/.test(input);
}

export function isTonDomain(input: string): boolean {
  return /^[a-z0-9-]+(\.[a-z0-9-]+)*\.ton$/i.test(input);
}

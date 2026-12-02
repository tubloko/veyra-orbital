export function clamp(value: number, minimum: number, maximum: number): number {
  return Math.min(maximum, Math.max(minimum, value));
}

export function mix(start: number, end: number, amount: number): number {
  return start + (end - start) * amount;
}

export function mixLogarithmic(start: number, end: number, amount: number): number {
  return Math.exp(mix(Math.log(start), Math.log(end), amount));
}

export function smoothstep(edgeStart: number, edgeEnd: number, value: number): number {
  const amount = clamp((value - edgeStart) / (edgeEnd - edgeStart), 0, 1);
  return amount * amount * (3 - 2 * amount);
}

export function easeOutCubic(amount: number): number {
  return 1 - (1 - amount) ** 3;
}

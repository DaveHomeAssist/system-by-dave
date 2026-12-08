/* crypto.randomUUID exists only in secure contexts on recent browsers (Safari
   15.4+, Chrome 92+). Packs and the gear viewer call it while they mount, so a
   missing one blanked the whole console. getRandomValues is far older; build a
   version 4 UUID from it when randomUUID is absent. */
export function randomUUIDFallback(random: (bytes: Uint8Array) => Uint8Array): `${string}-${string}-${string}-${string}-${string}` {
  const bytes = random(new Uint8Array(16));
  bytes[6] = (bytes[6] & 0x0f) | 0x40;
  bytes[8] = (bytes[8] & 0x3f) | 0x80;
  const hex = Array.from(bytes, byte => byte.toString(16).padStart(2, "0")).join("");
  return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20)}`;
}
const cryptoApi: Crypto | undefined = typeof globalThis.crypto === "object" ? globalThis.crypto : undefined;
if (cryptoApi && typeof cryptoApi.randomUUID !== "function" && typeof cryptoApi.getRandomValues === "function") {
  try { Object.defineProperty(cryptoApi, "randomUUID", { configurable: true, writable: true, value: () => randomUUIDFallback(bytes => cryptoApi.getRandomValues(bytes)) }); }
  catch { /* left as is; the error boundary reports what still fails */ }
}

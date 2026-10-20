// Deterministic demo hash (FNV-1a variants). NOT cryptographic and NOT a blockchain tx hash.
function fnv(input: string, seed: number): string {
  let h = 0x811c9dc5 ^ seed;
  for (let i = 0; i < input.length; i++) {
    h ^= input.charCodeAt(i);
    h = Math.imul(h, 0x01000193) >>> 0;
  }
  return h.toString(16).padStart(8, "0");
}

export function simulationHash(input: string): string {
  let out = "";
  for (let i = 0; i < 8; i++) out += fnv(input, i * 2654435761);
  return "0x" + out;
}

export function shortCode(input: string, length = 6): string {
  return fnv(input, 7).toUpperCase().slice(0, length);
}

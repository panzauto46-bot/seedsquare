export function formatGnotFromUgnot(ugnot: number | bigint, decimals = 2): string {
  const num = typeof ugnot === "bigint" ? Number(ugnot) : ugnot;
  const gnot = num / 1_000_000;
  return gnot.toLocaleString("en-US", {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  });
}

export function shortAddress(addr: string): string {
  if (!addr || addr.length <= 14) {
    return addr;
  }
  return `${addr.slice(0, 8)}...${addr.slice(-4)}`;
}

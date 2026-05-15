export function formatCurrency(amount: number, intent?: "SALE" | "RENT" | string) {
  const suffix = intent === "RENT" ? "/mo" : "";
  if (amount >= 10000000) return `Rs ${(amount / 10000000).toFixed(amount % 10000000 === 0 ? 0 : 2)} Cr${suffix}`;
  if (amount >= 100000) return `Rs ${(amount / 100000).toFixed(amount % 100000 === 0 ? 0 : 1)} L${suffix}`;
  return `Rs ${amount.toLocaleString("en-IN")}${suffix}`;
}

export function titleCase(value: string) {
  return value
    .replace(/_/g, " ")
    .toLowerCase()
    .replace(/\b\w/g, (char) => char.toUpperCase());
}

export function compactNumber(value: number) {
  return new Intl.NumberFormat("en-IN", { notation: "compact", maximumFractionDigits: 1 }).format(value);
}

export function sanitizeText(value: string) {
  return value.replace(/[<>]/g, "").trim();
}

export function getInitials(name: string) {
  return name
    .split(" ")
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();
}

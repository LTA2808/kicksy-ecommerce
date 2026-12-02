const vndFormatter = new Intl.NumberFormat("vi-VN", {
  style: "currency",
  currency: "VND",
  maximumFractionDigits: 0,
});

export function formatPriceVnd(amount: number): string {
  return vndFormatter.format(amount);
}

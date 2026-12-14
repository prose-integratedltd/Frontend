export const formatCurrency = (
  value: string | number,
  currency?: string
) => {
  const amount = Number(value);

  const formatted = amount.toLocaleString("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });

  return currency ? `${currency} ${formatted}` : formatted;
};
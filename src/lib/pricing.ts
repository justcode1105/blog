const YEARLY_DISCOUNT_PERCENT = 15;

function yearlyPrice(monthlyAmountUsd: number) {
  return Number(
    (monthlyAmountUsd * 12 * (1 - YEARLY_DISCOUNT_PERCENT / 100)).toFixed(2),
  );
}

export const PRICING = {
  currency: "USD",
  yearlyDiscountPercent: YEARLY_DISCOUNT_PERCENT,
  source: "Dodo Payments product catalog; confirm live product prices before launch.",
  free: {
    name: "Free",
    amountUsd: 0,
    interval: "No recurring charge",
    features: [
      "Access to publicly available articles",
      "Free newsletter signup with email confirmation",
    ],
  },
  supporter: {
    name: "Supporter",
    monthly: {
      amountUsd: 5,
      interval: "month",
    },
    yearly: {
      amountUsd: yearlyPrice(5),
      interval: "year",
    },
    features: [
      "Support The DevBlog",
      "TODO: Confirm any additional Supporter benefits",
    ],
  },
  premium: {
    name: "Premium",
    monthly: {
      amountUsd: 10,
      interval: "month",
    },
    yearly: {
      amountUsd: yearlyPrice(10),
      interval: "year",
    },
    features: [
      "Premium articles",
      "Ad-free reading (TODO: confirm availability)",
      "Newsletter extras (TODO: confirm availability)",
    ],
  },
} as const;

export function formatUsdAmount(amountUsd: number) {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: PRICING.currency,
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  }).format(amountUsd);
}

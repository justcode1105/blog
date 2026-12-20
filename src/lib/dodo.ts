import "server-only";
import DodoPayments from "dodopayments";
import type { Product } from "dodopayments/resources/products/products";
import { PRICING, type BillingInterval, type PaidPlan } from "@/lib/pricing";

const productEnvironmentKeys = {
  supporter: {
    month: "DODO_SUPPORTER_MONTHLY_PRODUCT_ID",
    year: "DODO_SUPPORTER_YEARLY_PRODUCT_ID",
  },
  premium: {
    month: "DODO_PREMIUM_MONTHLY_PRODUCT_ID",
    year: "DODO_PREMIUM_YEARLY_PRODUCT_ID",
  },
} as const satisfies Record<PaidPlan, Record<BillingInterval, string>>;

export function getDodoEnvironment(): "test_mode" | "live_mode" {
  const environment = process.env.DODO_PAYMENTS_ENVIRONMENT;
  if (environment !== "test_mode" && environment !== "live_mode") {
    throw new Error(
      "DODO_PAYMENTS_ENVIRONMENT must be set to test_mode or live_mode",
    );
  }
  return environment;
}

export function getDodoClient() {
  const bearerToken = process.env.DODO_PAYMENTS_API_KEY;
  if (!bearerToken) {
    throw new Error("DODO_PAYMENTS_API_KEY is not configured");
  }

  return new DodoPayments({
    bearerToken,
    environment: getDodoEnvironment(),
  });
}

export function getDodoProductId(plan: PaidPlan, interval: BillingInterval) {
  const productId = process.env[productEnvironmentKeys[plan][interval]]?.trim();
  return productId || undefined;
}

export function getDodoPlanForProductId(productId: string) {
  const matches = (Object.keys(productEnvironmentKeys) as PaidPlan[]).flatMap(
    (plan) =>
      (Object.keys(productEnvironmentKeys[plan]) as BillingInterval[])
        .filter((interval) => getDodoProductId(plan, interval) === productId)
        .map((interval) => ({ plan, interval })),
  );

  if (matches.length > 1) {
    throw new Error("A Dodo product ID is configured for multiple plans");
  }
  return matches[0];
}

export function isDodoProductConfigured(plan: PaidPlan, interval: BillingInterval) {
  return Boolean(getDodoProductId(plan, interval));
}

export function isDodoCheckoutEnabled() {
  return process.env.DODO_CHECKOUT_ENABLED === "true";
}

export function assertDodoProductMatchesPlan(
  product: Product,
  plan: PaidPlan,
  interval: BillingInterval,
) {
  const expectedAmount = Math.round(
    PRICING[plan][interval === "month" ? "monthly" : "yearly"].amountUsd * 100,
  );
  const expectedDodoInterval = interval === "month" ? "Month" : "Year";
  const price = product.price;

  if (
    product.product_id !== getDodoProductId(plan, interval) ||
    !product.is_recurring ||
    price.type !== "recurring_price" ||
    price.currency !== PRICING.currency ||
    price.price !== expectedAmount ||
    price.payment_frequency_count !== 1 ||
    price.payment_frequency_interval !== expectedDodoInterval
  ) {
    throw new Error("The configured Dodo product does not match the advertised plan");
  }
}

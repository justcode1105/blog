import "server-only";
import DodoPayments from "dodopayments";

export function getDodoClient() {
  const bearerToken = process.env.DODO_PAYMENTS_API_KEY;
  if (!bearerToken) {
    throw new Error("DODO_PAYMENTS_API_KEY is not configured");
  }

  return new DodoPayments({
    bearerToken,
    environment: "test_mode",
  });
}

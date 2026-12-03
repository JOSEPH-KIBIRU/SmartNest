"use node";

import { internalAction } from "./_generated/server";
import { v } from "convex/values";
import Stripe from "stripe";

let stripe: Stripe | null = null;

function getStripe(): Stripe {
  if (!stripe) {
    const key = process.env.STRIPE_SECRET_KEY;
    if (!key) {
      throw new Error(
        "STRIPE_SECRET_KEY environment variable is not set. Add it in your Convex dashboard: Settings → Environment Variables",
      );
    }
    stripe = new Stripe(key, {
      apiVersion: "2026-04-22.dahlia",
    });
  }
  return stripe;
}

/**
 * Not exposed to clients: charging must be driven by a server-side checkout
 * flow that computes the amount from an order, never from a client argument.
 * Kept internal until payments are implemented.
 */
export const createPaymentIntent = internalAction({
  args: {
    amount: v.number(),
    currency: v.string(),
    metadata: v.optional(v.record(v.string(), v.string())),
  },
  handler: async (_ctx, args) => {
    const client = getStripe();
    const paymentIntent = await client.paymentIntents.create({
      amount: args.amount,
      currency: args.currency,
      metadata: args.metadata,
      automatic_payment_methods: { enabled: true },
    });
    return { clientSecret: paymentIntent.client_secret };
  },
});

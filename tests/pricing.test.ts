import { describe, expect, it } from "vitest";
import { calculateTotals } from "../convex/lib/pricing";

describe("calculateTotals", () => {
  it("adds shipping and 16% VAT below the free-shipping threshold", () => {
    expect(calculateTotals(4500)).toEqual({
      subtotal: 4500,
      shipping: 299,
      tax: 720,
      total: 5519,
    });
  });

  it("waives shipping at exactly the threshold", () => {
    expect(calculateTotals(50_000)).toEqual({
      subtotal: 50_000,
      shipping: 0,
      tax: 8_000,
      total: 58_000,
    });
  });

  it("charges shipping just below the threshold", () => {
    expect(calculateTotals(49_999)).toEqual({
      subtotal: 49_999,
      shipping: 299,
      tax: 8_000,
      total: 58_298,
    });
  });

  it("rounds VAT to the nearest shilling", () => {
    expect(calculateTotals(3333)).toEqual({
      subtotal: 3333,
      shipping: 299,
      tax: 533,
      total: 4165,
    });
  });

  it("never charges shipping or tax on an empty cart", () => {
    expect(calculateTotals(0)).toEqual({
      subtotal: 0,
      shipping: 0,
      tax: 0,
      total: 0,
    });
  });

  it("clamps negative subtotals to zero", () => {
    expect(calculateTotals(-1000)).toEqual({
      subtotal: 0,
      shipping: 0,
      tax: 0,
      total: 0,
    });
  });

  it("ignores fractional shillings", () => {
    expect(calculateTotals(1234.6).subtotal).toBe(1235);
  });
});

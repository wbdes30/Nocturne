import test from "node:test";
import assert from "node:assert/strict";
import { formatCustomPrice, isValidCoinAmount } from "../src/wallet-pricing.mjs";

test("accepts whole coin quantities from 1 through 1000", () => {
  assert.equal(isValidCoinAmount(1), true);
  assert.equal(isValidCoinAmount(1_000), true);
  assert.equal(isValidCoinAmount(0), false);
  assert.equal(isValidCoinAmount(1_001), false);
  assert.equal(isValidCoinAmount(1.5), false);
});

test("formats the custom top-up total at 1000đ per coin", () => {
  assert.equal(formatCustomPrice(35), "35.000đ");
  assert.equal(formatCustomPrice(80), "80.000đ");
});

test("rejects invalid quantities when calculating a total", () => {
  assert.throws(() => formatCustomPrice(0), RangeError);
});

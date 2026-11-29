import { test } from "node:test";
import { strict as assert } from "node:assert";
import { VAULT_PRICING } from "./pricing";

test("vault purchase price is 77 dollars", () => {
  assert.equal(VAULT_PRICING.price, 77);
  assert.equal(VAULT_PRICING.currency, "USD");
  assert.equal(VAULT_PRICING.symbol, "$");
});

test("vault original price is 149 dollars", () => {
  assert.equal(VAULT_PRICING.originalPrice, 149);
});

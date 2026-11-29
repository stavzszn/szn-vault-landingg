import { test } from "node:test";
import { strict as assert } from "node:assert";
import { VAULT_PRICING } from "./pricing";

test("vault purchase price is 57 euros", () => {
  assert.equal(VAULT_PRICING.price, 57);
  assert.equal(VAULT_PRICING.currency, "EUR");
  assert.equal(VAULT_PRICING.symbol, "€");
});

test("vault original price is 97 euros", () => {
  assert.equal(VAULT_PRICING.originalPrice, 97);
});

import assert from "node:assert/strict";
import { createHmac } from "node:crypto";
import test from "node:test";
import { verifyRazorpaySignature } from "./razorpaySignature.js";

const orderId = "order_test_123";
const paymentId = "pay_test_456";
const keySecret = "test_secret";
const signature = createHmac("sha256", keySecret)
  .update(`${orderId}|${paymentId}`)
  .digest("hex");

test("accepts a valid Razorpay signature", () => {
  assert.equal(verifyRazorpaySignature(orderId, paymentId, signature, keySecret), true);
});

test("rejects a signature for a different payment", () => {
  assert.equal(verifyRazorpaySignature(orderId, "pay_test_other", signature, keySecret), false);
});

test("rejects a malformed signature", () => {
  assert.equal(verifyRazorpaySignature(orderId, paymentId, "not-a-signature", keySecret), false);
});

const assert = require("assert");
const { QuotaMeter } = require("../src/quotaMeter");

const meter = new QuotaMeter({ windowMs: 1000, maxRequestsPerWindow: 3 });
const key = "hz_live_tenant_01";

const r1 = meter.evaluate(key, 1000, 2);
const r2 = meter.evaluate(key, 1100, 2);
const r3 = meter.evaluate(key, 1200, 2);
const r4 = meter.evaluate(key, 1300, 2); // Must be rate-limited (429)
const r5 = meter.evaluate(key, 2100, 2); // Window rolled over -> allowed again

assert.strictEqual(r1.allowed, true);
assert.strictEqual(r3.remaining, 0);
assert.strictEqual(r4.allowed, false);
assert.strictEqual(r4.status, 429);
assert.strictEqual(r5.allowed, true);
assert.strictEqual(r5.totalBilledUnits, 8);

console.log("[PASS] 1/2 Sliding-window quota enforcement blocks burst at 4th call (HTTP 429)");
console.log("[PASS] 2/2 Window expiry recovers cleanly & tracks exact billable units (8 units)");
console.log("ALL QUOTA METERING TESTS PASSED (2/2)");

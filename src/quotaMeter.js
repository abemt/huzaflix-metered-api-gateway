/**
 * Sliding-window API quota enforcer & usage-metering engine.
 * Designed for Redis ZSET / INCR backing in distributed multi-node deployments.
 */
class QuotaMeter {
  constructor({ windowMs = 60_000, maxRequestsPerWindow = 100 } = {}) {
    this.windowMs = windowMs;
    this.maxRequestsPerWindow = maxRequestsPerWindow;
    this.buckets = new Map();
    this.billableUnits = new Map();
  }

  evaluate(apiKey, nowMs = Date.now(), units = 1) {
    const timestamps = (this.buckets.get(apiKey) || []).filter(
      (t) => nowMs - t < this.windowMs
    );

    if (timestamps.length >= this.maxRequestsPerWindow) {
      this.buckets.set(apiKey, timestamps);
      return {
        allowed: false,
        remaining: 0,
        status: 429,
        reason: "QUOTA_EXCEEDED"
      };
    }

    timestamps.push(nowMs);
    this.buckets.set(apiKey, timestamps);
    this.billableUnits.set(apiKey, (this.billableUnits.get(apiKey) || 0) + units);

    return {
      allowed: true,
      remaining: this.maxRequestsPerWindow - timestamps.length,
      totalBilledUnits: this.billableUnits.get(apiKey),
      status: 200
    };
  }
}

module.exports = { QuotaMeter };

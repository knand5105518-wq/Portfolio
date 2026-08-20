/**
 * Fixed-window in-memory rate limiter. Sufficient for a single-instance API;
 * swap for a shared store (Redis) if this ever runs multi-process.
 */
export function rateLimit({ windowMs, max, message }) {
  const hits = new Map();

  const sweeper = setInterval(() => {
    const now = Date.now();
    for (const [key, entry] of hits) if (now > entry.resetAt) hits.delete(key);
  }, windowMs);
  sweeper.unref();

  return function limiter(req, res, next) {
    const key = req.ip;
    const now = Date.now();
    const entry = hits.get(key);

    if (!entry || now > entry.resetAt) {
      hits.set(key, { count: 1, resetAt: now + windowMs });
      return next();
    }

    if (entry.count >= max) {
      res.setHeader("Retry-After", String(Math.ceil((entry.resetAt - now) / 1000)));
      return res.status(429).json({ success: false, message });
    }

    entry.count += 1;
    next();
  };
}

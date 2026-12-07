const WINDOW_MS = 15 * 60 * 1000;
const PER_IP_LIMIT = 5;
const GLOBAL_LIMIT = 100;

export function createRateLimiter(now = Date.now) {
  let windowEnds = now() + WINDOW_MS;
  let total = 0;
  const counts = new Map();

  return function checkRateLimit(ip) {
    const currentTime = now();
    if (currentTime >= windowEnds) {
      windowEnds = currentTime + WINDOW_MS;
      total = 0;
      counts.clear();
    }

    const count = counts.get(ip) ?? 0;
    if (count >= PER_IP_LIMIT || total >= GLOBAL_LIMIT) {
      return Math.ceil((windowEnds - currentTime) / 1000);
    }

    counts.set(ip, count + 1);
    total += 1;
    return 0;
  };
}

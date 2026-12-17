const ipHits = new Map<string, { count: number; resetAt: number }>();

let currentDay = new Date().toISOString().slice(0, 10);
let dailySpentUsd = 0;

export function checkIpRateLimit(
  ip: string,
  limit = 15,
  windowMs = 60 * 60 * 1000
): { allowed: boolean; remaining: number } {
  const now = Date.now();
  const entry = ipHits.get(ip);

  if (!entry || now > entry.resetAt) {
    ipHits.set(ip, { count: 1, resetAt: now + windowMs });
    return { allowed: true, remaining: limit - 1 };
  }

  if (entry.count >= limit) {
    return { allowed: false, remaining: 0 };
  }

  entry.count += 1;
  return { allowed: true, remaining: limit - entry.count };
}

export function checkAndRecordDailyBudget(
  estimatedCallUsd: number,
  dailyCapUsd = Number(process.env.DAILY_LLM_BUDGET_USD ?? 5)
): { allowed: boolean; spentUsd: number } {
  const today = new Date().toISOString().slice(0, 10);
  if (today !== currentDay) {
    currentDay = today;
    dailySpentUsd = 0;
  }

  if (dailySpentUsd + estimatedCallUsd > dailyCapUsd) {
    return { allowed: false, spentUsd: dailySpentUsd };
  }

  dailySpentUsd += estimatedCallUsd;
  return { allowed: true, spentUsd: dailySpentUsd };
}

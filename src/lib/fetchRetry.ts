function retryAfterMs(res: Response): number | undefined {
  const raw = res.headers.get("retry-after");
  if (!raw) return undefined;
  const seconds = Number(raw);
  if (Number.isFinite(seconds)) return Math.max(0, seconds * 1000);
  const at = Date.parse(raw);
  if (!Number.isNaN(at)) return Math.max(0, at - Date.now());
  return undefined;
}

export async function fetchWithRetry(
  url: string,
  init: RequestInit,
  attempts = 3,
  timeoutMs?: number
): Promise<Response> {
  let lastErr: unknown;
  for (let i = 0; i < attempts; i++) {
    let delayOverride: number | undefined;
    let timer: ReturnType<typeof setTimeout> | undefined;
    try {
      let requestInit = init;
      if (timeoutMs && !init.signal) {
        const controller = new AbortController();
        timer = setTimeout(() => controller.abort(), timeoutMs);
        requestInit = { ...init, signal: controller.signal };
      }
      const res = await fetch(url, requestInit);
      if (res.ok) return res;
      if (res.status < 500 && res.status !== 429) return res;
      lastErr = new Error(`HTTP ${res.status}`);
      delayOverride = retryAfterMs(res);
    } catch (err) {
      lastErr = err;
    } finally {
      if (timer) clearTimeout(timer);
    }
    if (i < attempts - 1) {
      const base = delayOverride ?? 1000 * 2 ** i;
      const jitter = Math.random() * 500;
      await new Promise((r) => setTimeout(r, Math.min(base, 30_000) + jitter));
    }
  }
  throw lastErr;
}

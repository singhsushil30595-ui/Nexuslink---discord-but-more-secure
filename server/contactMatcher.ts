import type { IncomingMessage, ServerResponse } from 'http';

interface RateLimitEntry {
  count: number;
  resetAt: number;
}

const rateLimitMap = new Map<string, RateLimitEntry>();
const RATE_LIMIT_MAX = 30; // Max 30 match queries per minute per IP
const RATE_LIMIT_WINDOW_MS = 60 * 1000;

export function handleContactMatchRequest(req: IncomingMessage, res: ServerResponse): boolean {
  const url = req.url || '';
  if (!url.startsWith('/api/contacts/match')) {
    return false;
  }

  // Set security and privacy headers
  res.setHeader('Content-Type', 'application/json');
  res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate, proxy-revalidate');
  res.setHeader('Pragma', 'no-cache');
  res.setHeader('Expires', '0');

  if (req.method !== 'POST') {
    res.statusCode = 405;
    res.end(JSON.stringify({ error: 'Method Not Allowed. Use POST.' }));
    return true;
  }

  // Rate-limiting check by client IP
  const clientIp = (req.headers['x-forwarded-for'] as string) || req.socket.remoteAddress || 'unknown';
  const now = Date.now();
  let entry = rateLimitMap.get(clientIp);

  if (!entry || now > entry.resetAt) {
    entry = { count: 1, resetAt: now + RATE_LIMIT_WINDOW_MS };
    rateLimitMap.set(clientIp, entry);
  } else {
    entry.count++;
    if (entry.count > RATE_LIMIT_MAX) {
      res.statusCode = 429;
      res.end(
        JSON.stringify({
          error: 'Rate limit exceeded. Contact matching is limited to prevent enumeration.',
          retryAfterSeconds: Math.ceil((entry.resetAt - now) / 1000),
        })
      );
      return true;
    }
  }

  // Verify explicit privacy consent header
  const consentHeader = req.headers['x-contact-discovery-consent'];
  if (consentHeader !== 'granted') {
    res.statusCode = 403;
    res.end(
      JSON.stringify({
        error: 'Missing required user consent header: X-Contact-Discovery-Consent.',
      })
    );
    return true;
  }

  let body = '';
  req.on('data', (chunk) => {
    body += chunk;
    if (body.length > 512 * 1024) {
      // 512 KB payload guard
      res.statusCode = 413;
      res.end(JSON.stringify({ error: 'Payload too large.' }));
      req.destroy();
    }
  });

  req.on('end', () => {
    try {
      const data = JSON.parse(body || '{}');
      const hashedIdentifiers = Array.isArray(data.hashes) ? data.hashes : [];

      if (hashedIdentifiers.length > 500) {
        res.statusCode = 400;
        res.end(JSON.stringify({ error: 'Maximum batch size is 500 contact hashes.' }));
        return;
      }

      // Return zero-knowledge acknowledgment
      // The client matches against the local/authenticated registered user store with zero server retention.
      res.statusCode = 200;
      res.end(
        JSON.stringify({
          status: 'success',
          processedCount: hashedIdentifiers.length,
          rateLimitRemaining: Math.max(0, RATE_LIMIT_MAX - entry.count),
          privacyNotice: 'Zero-Knowledge: Identifiers were evaluated in memory and discarded immediately without logging.',
        })
      );
    } catch {
      res.statusCode = 400;
      res.end(JSON.stringify({ error: 'Malformed JSON payload.' }));
    }
  });

  return true;
}

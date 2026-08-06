/**
 * Basic API-key authentication middleware.
 *
 * Protects write operations (e.g. POST /events). The client must send
 * a header:
 *    x-api-key: <API_KEY>
 * matching the API_KEY value configured in the environment.
 *
 * This is intentionally simple (no JWT/session) to satisfy "basic
 * authentication behavior" requirements while staying easy to test
 * with curl/Postman. Swap in JWT-based auth later if needed.
 */
function requireApiKey(req, res, next) {
  const providedKey = req.header("x-api-key");
  const expectedKey = process.env.API_KEY;

  if (!expectedKey) {
    // Server misconfiguration — fail closed, not open.
    return res.status(500).json({
      success: false,
      message: "Server auth is not configured (API_KEY missing).",
    });
  }

  if (!providedKey) {
    return res.status(401).json({
      success: false,
      message: "Missing x-api-key header.",
    });
  }

  if (providedKey !== expectedKey) {
    return res.status(403).json({
      success: false,
      message: "Invalid API key.",
    });
  }

  next();
}

module.exports = { requireApiKey };

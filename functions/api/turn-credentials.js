// Cloudflare Pages Function: /api/turn-credentials
// Serves TURN ICE credentials to signed-in users without committing secrets to git.
//
// Option 1 — Static TURN server (e.g., ExpressTURN free tier):
//   TURN_SERVER      - Host:port, e.g. "free.expressturn.com:3478"
//   TURN_USERNAME    - Your TURN username
//   TURN_PASSWORD    - Your TURN password / credential
//
// Option 2 — Metered.ca TURN REST API:
//   METERED_DOMAIN   - Your Metered app domain (e.g. "yourapp.metered.live")
//   METERED_API_KEY  - Your Metered TURN credential API key
//
// Optional:
//   FIREBASE_API_KEY - Overrides the public Firebase Web API key used to verify ID tokens

const DEFAULT_FIREBASE_API_KEY = "AIzaSyD88qO_V0WvTKLXBTH0due6mnVnBDIFmn8";

const BASE_STUN_SERVERS = [
  "stun:stun.l.google.com:19302",
  "stun:stun1.l.google.com:19302",
  "stun:stun.cloudflare.com:3478"
];

function jsonResponse(body, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Cache-Control": "no-store"
    }
  });
}

function normalizeHost(raw) {
  return String(raw || "")
    .trim()
    .replace(/^(?:turns?|stuns?):(?:\/\/)?|^https?:\/\//i, "")
    .replace(/[/?#].*$/, "");
}

async function verifyFirebaseIdToken(idToken, apiKey) {
  const res = await fetch(
    `https://identitytoolkit.googleapis.com/v1/accounts:lookup?key=${encodeURIComponent(apiKey)}`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ idToken })
    }
  );
  if (!res.ok) return null;
  const data = await res.json().catch(() => null);
  const user = data && Array.isArray(data.users) ? data.users[0] : null;
  return user && user.localId ? user.localId : null;
}

export async function onRequestPost(context) {
  const { request, env } = context;

  const turnServer = normalizeHost(env.TURN_SERVER);
  const turnUsername = String(env.TURN_USERNAME || "").trim();
  const turnPassword = String(env.TURN_PASSWORD || "").trim();
  const hasStaticTurn = Boolean(turnServer && turnUsername && turnPassword);

  const meteredDomain = normalizeHost(env.METERED_DOMAIN);
  const meteredApiKey = String(env.METERED_API_KEY || "").trim();
  const hasMetered = Boolean(meteredDomain && meteredApiKey);

  if (!hasStaticTurn && !hasMetered) {
    return jsonResponse(
      { error: "TURN is not configured. Set TURN_SERVER/TURN_USERNAME/TURN_PASSWORD or METERED_DOMAIN/METERED_API_KEY in Cloudflare Pages settings." },
      503
    );
  }

  // Require a valid Firebase Auth ID token (supports regular users and anonymous guests)
  const authHeader = request.headers.get("Authorization") || "";
  const match = authHeader.match(/^Bearer\s+(.+)$/i);
  if (!match) {
    return jsonResponse({ error: "Missing Authorization Bearer token." }, 401);
  }

  const firebaseApiKey = env.FIREBASE_API_KEY || DEFAULT_FIREBASE_API_KEY;
  const uid = await verifyFirebaseIdToken(match[1].trim(), firebaseApiKey).catch(() => null);
  if (!uid) {
    return jsonResponse({ error: "Invalid or expired Firebase auth token." }, 401);
  }

  if (hasStaticTurn) {
    const iceServers = [
      { urls: BASE_STUN_SERVERS },
      {
        urls: [
          `turn:${turnServer}?transport=udp`,
          `turn:${turnServer}?transport=tcp`
        ],
        username: turnUsername,
        credential: turnPassword
      }
    ];
    return jsonResponse({ iceServers, ttl: 3600 }, 200);
  }

  let meteredRes;
  try {
    meteredRes = await fetch(
      `https://${encodeURIComponent(meteredDomain)}/api/v1/turn/credentials?apiKey=${encodeURIComponent(meteredApiKey)}`
    );
  } catch (_) {
    return jsonResponse({ error: "Could not reach Metered.ca TURN API." }, 502);
  }

  if (!meteredRes.ok) {
    return jsonResponse(
      { error: `Metered.ca TURN credential request failed (HTTP ${meteredRes.status}).` },
      502
    );
  }

  const iceServers = await meteredRes.json().catch(() => null);
  if (!Array.isArray(iceServers) || !iceServers.length) {
    return jsonResponse({ error: "Unexpected response from Metered.ca TURN API." }, 502);
  }

  return jsonResponse({ iceServers, ttl: 3600 }, 200);
}

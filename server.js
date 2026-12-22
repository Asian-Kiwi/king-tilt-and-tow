// Source: Google Maps Platform Code Assist
import express from 'express';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const distDir = path.join(__dirname, 'dist');

try {
  process.loadEnvFile?.(path.join(__dirname, '.env'));
} catch (err) {
  if (err?.code !== 'ENOENT') throw err;
}

const KING_PLACE_ID = 'ChIJZ-8zfABRkWsRoaNf_dKr3KM';
const PHOTO_NAME_RE = new RegExp(
  `^places/${KING_PLACE_ID}/photos/[A-Za-z0-9_-]{10,1200}$`
);
const ALLOWED_CORS_ORIGINS = new Set([
  'https://asian-kiwi.github.io',
  'https://king-tilt-and-tow-595885017815.asia-southeast1.run.app',
  'http://localhost:3000',
  'http://localhost:8080',
  'http://127.0.0.1:3000',
  'http://127.0.0.1:8080',
]);

const app = express();
const portArg = process.argv.find((a) => a.startsWith('--port='))?.split('=')[1];
const port = Number(process.env.PORT || portArg) || 8080;
const host = process.env.K_SERVICE ? '0.0.0.0' : '127.0.0.1';

app.disable('x-powered-by');

// Narrow CORS for the live Google Maps portfolio endpoints so GitHub Pages and Cloud Run stay in sync
app.use('/api', (req, res, next) => {
  const origin = req.headers.origin;
  if (
    origin &&
    (ALLOWED_CORS_ORIGINS.has(origin) ||
      /^https:\/\/[a-z0-9-]+\.cloud\.run$/i.test(origin) ||
      /^https:\/\/king-tilt-and-tow-[a-z0-9.-]+\.run\.app$/i.test(origin))
  ) {
    res.setHeader('Access-Control-Allow-Origin', origin);
    res.setHeader('Vary', 'Origin');
    res.setHeader('Access-Control-Allow-Methods', 'GET, OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  }
  if (req.method === 'OPTIONS') {
    return res.status(204).end();
  }
  return next();
});

app.get('/healthz', (_req, res) => {
  res.status(200).json({ status: 'ok' });
});

// Live Place Details (New) photo list — never caches photo resource names per Google Maps Platform ToS §3.2.3(b)
app.get('/api/place-photos', async (_req, res) => {
  const apiKey = process.env.GOOGLE_MAPS_API_KEY;
  if (!apiKey) {
    return res.status(500).json({
      error: 'Google Maps Places API key is not configured on the server.',
    });
  }

  res.setHeader('Cache-Control', 'no-store');

  try {
    const resp = await fetch(
      `https://places.googleapis.com/v1/places/${encodeURIComponent(KING_PLACE_ID)}`,
      {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
          'X-Goog-Api-Key': apiKey,
          'X-Goog-FieldMask':
            'id,displayName,formattedAddress,googleMapsUri,rating,userRatingCount,photos',
          'X-Goog-Maps-Solution-ID': 'gmp_git_agentskills_v1',
        },
      }
    );

    const data = await resp.json().catch(() => ({}));
    if (!resp.ok) {
      const msg =
        data?.error?.message ||
        `Google Places API returned HTTP ${resp.status}.`;
      return res.status(resp.status).json({ error: msg });
    }

    const photos = Array.isArray(data.photos)
      ? data.photos
          .filter((p) => typeof p?.name === 'string' && PHOTO_NAME_RE.test(p.name))
          .map((p, idx) => {
            const widthPx = Number(p.widthPx) || 1200;
            const heightPx = Number(p.heightPx) || 900;
            const attributions = Array.isArray(p.authorAttributions)
              ? p.authorAttributions
                  .filter((a) => typeof a?.displayName === 'string' && a.displayName.trim())
                  .map((a) => ({
                    displayName: a.displayName.trim(),
                    uri:
                      typeof a.uri === 'string' && a.uri.startsWith('//')
                        ? `https:${a.uri}`
                        : typeof a.uri === 'string'
                          ? a.uri
                          : '',
                  }))
              : [];

            return {
              index: idx,
              name: p.name,
              widthPx,
              heightPx,
              orientation: widthPx >= heightPx ? 'landscape' : 'portrait',
              authorAttributions: attributions,
              googleMapsUri:
                typeof p.googleMapsUri === 'string' ? p.googleMapsUri : '',
            };
          })
      : [];

    return res.status(200).json({
      placeId: data.id || KING_PLACE_ID,
      displayName: data.displayName?.text || 'King Tilt and Tow',
      formattedAddress:
        data.formattedAddress ||
        '553 Fig Tree Pocket Rd, Fig Tree Pocket QLD 4069, Australia',
      googleMapsUri:
        data.googleMapsUri ||
        'https://maps.app.goo.gl/a6AZasqbLVLcBF8y8?g_st=ic',
      rating: typeof data.rating === 'number' ? data.rating : null,
      userRatingCount:
        typeof data.userRatingCount === 'number' ? data.userRatingCount : null,
      photos,
    });
  } catch {
    return res.status(502).json({
      error: 'Unable to reach Google Places API for live photos.',
    });
  }
});

// Place Photos (New) Media proxy — resolves a fresh photoUri on demand without exposing the API key
app.get('/api/place-photo', async (req, res) => {
  const apiKey = process.env.GOOGLE_MAPS_API_KEY;
  if (!apiKey) {
    return res.status(500).json({
      error: 'Google Maps Places API key is not configured on the server.',
    });
  }

  const rawName = typeof req.query?.name === 'string' ? req.query.name.trim() : '';
  if (!PHOTO_NAME_RE.test(rawName)) {
    return res.status(400).json({ error: 'Invalid photo resource name.' });
  }

  const rawWidth = Number(req.query?.maxWidthPx);
  const maxWidthPx = Number.isFinite(rawWidth)
    ? Math.min(2400, Math.max(200, Math.round(rawWidth)))
    : 1400;

  res.setHeader('Cache-Control', 'no-store');

  try {
    const mediaUrl = `https://places.googleapis.com/v1/${rawName}/media?maxWidthPx=${maxWidthPx}&skipHttpRedirect=true`;
    const resp = await fetch(mediaUrl, {
      method: 'GET',
      headers: {
        'X-Goog-Api-Key': apiKey,
        'X-Goog-Maps-Solution-ID': 'gmp_git_agentskills_v1',
      },
    });

    const data = await resp.json().catch(() => ({}));
    if (!resp.ok || typeof data?.photoUri !== 'string') {
      const msg =
        data?.error?.message ||
        `Place Photos API returned HTTP ${resp.status}.`;
      return res.status(resp.ok ? 502 : resp.status).json({ error: msg });
    }

    return res.redirect(302, data.photoUri);
  } catch {
    return res.status(502).json({
      error: 'Unable to fetch photo media from Google Places API.',
    });
  }
});

app.use(
  express.static(distDir, {
    index: 'index.html',
    maxAge: '1h',
  })
);

app.use((req, res, next) => {
  if (req.method !== 'GET' || req.path.startsWith('/api/')) {
    return next();
  }
  return res.sendFile(path.join(distDir, 'index.html'), (err) => {
    if (err) next(err);
  });
});

app.listen(port, host, () => {
  console.log(`King Tilt and Tow server listening at http://localhost:${port}`);
});

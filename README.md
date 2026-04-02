# Tesla Charger Route Finder — Backend

Backend API for finding Tesla chargers along highway routes.

## Installation

```bash
cd backend
npm install
```

## Environment Variables

Copy `.env.example` to `.env` and fill in your API keys:

```bash
cp .env.example .env
```

| Variable | Description |
|---|---|
| `PORT` | Server port (default: 4000) |
| `GOOGLE_MAPS_API_KEY` | Google Maps API key (Geocoding + Routes APIs) |
| `OCM_API_KEY` | Open Charge Map API key |
| `GEOCODING_PROVIDER` | `google` (default) or `nominatim` |
| `ROUTING_PROVIDER` | `google` (only option) |
| `CHARGING_PROVIDER` | `openchargemap` (only option) |
| `CACHE_TTL_SECONDS` | In-memory cache TTL (default: 300) |

## Scripts

```bash
npm run dev      # Development with hot reload (tsx)
npm run build    # Compile TypeScript to dist/
npm start        # Run compiled output
```

## API Usage

### Health check

```bash
curl http://localhost:4000/api/health
```

### Search chargers along a route

```bash
curl -X POST http://localhost:4000/api/route-search \
  -H "Content-Type: application/json" \
  -d '{
    "origin": "Valencia de Don Juan",
    "destination": "Valencia",
    "corridorKm": 5,
    "sortBy": "distanceToRoute",
    "filters": {
      "teslaOnly": true,
      "openToNonTeslaOnly": false,
      "minPowerKw": 0
    }
  }'
```

### Get charger detail

```bash
curl http://localhost:4000/api/chargers/12345
```

Returns a cached charger by ID (available after a route search that included it).

## Providers

### Geocoding
- **Google Geocoding API** (default) — requires `GOOGLE_MAPS_API_KEY`
- **Nominatim** (fallback) — free, rate-limited. Set `GEOCODING_PROVIDER=nominatim`

### Routing
- **Google Routes API** — uses `computeRoutes` endpoint with encoded polyline

### Charging
- **Open Charge Map** — queries POIs by bounding box, filters locally by corridor distance
- **TeslaFindUsEnrichmentProvider** — stub for future Tesla Find Us integration. V1 passes chargers through unchanged.

## Known Limitations

- Charger detail (`GET /api/chargers/:id`) only works for chargers that are already in the in-memory cache from a previous route search.
- `nearHighway` is always `null` — no reliable data source for this field yet.
- `amenities` is always empty — requires Tesla Find Us enrichment (future).
- `openToNonTesla` is inferred from connection types when possible; `null` when uncertain.
- Open Charge Map returns a maximum of 500 POIs per bounding box query. Very long routes may miss some chargers.
- Cache is in-memory only — lost on restart.

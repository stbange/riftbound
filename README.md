# Riftbound

Run with Node 22.12+ and npm. Install with `npm ci`, start with `npm run dev -- --port 3000`, or build with `npm run build` and serve dist at an HTTPS origin. Geolocation requires HTTPS or localhost. Run `npm test` with the server on localhost:3000 and Chromium installed at /usr/bin/chromium. The test saves screenshots in scratch/.

The game starts with the illustrated practice map. Tap the map or use arrow keys to move. The header mode menu also offers street simulation on the same H3 cells as live GPS. Settings includes developer tools in both simulations. Each mode saves separately in localStorage. Combat and unfinished reward selections do not resume after reload.

The 5 km testing area around 52.47, 16.88 uses 100 m range and two-hour rotations. Other locations use 75 m and four hours. H3 cells are procedurally selected without land ownership, hazard or path checks. Stay on public paths. Ignore unsafe encounters. Location updates and alerts are foreground only. Street maps request nearby tiles from OpenStreetMap. Completed encounter IDs in the local save encode geographic cells. Clear site data to remove all saves.

This client-only prototype has no anti-cheat, server, accounts or economy to spend gold. Level is cosmetic. Before public rollout, choose a map provider with appropriate capacity and add pedestrian access filtering.

The illustrated world is original generated artwork. Map data © OpenStreetMap contributors (https://www.openstreetmap.org/copyright).

# Sprite interchange proof
Run `node --test` from the repository root. Serve the repository using the root README instructions and open `/fixtures/consumer-smoke.html`.
The page generates an original 2×1 red/green PNG in memory and round-trips a v1 manifest before validating and rendering the second frame. PASS requires the exact green output pixel.
Node tests check slicing order, draw arguments, version rejection, bounds, and decoded-dimension mismatch. A mocked draw call is not browser-render evidence.
This is an experimental consumer adapter, not a verified JeoPARODY runtime integration. No canonical asset IDs, provenance, timing, or pivots are inferred. Keep source and manifest together. Actual JeoPARODY adoption and browser smoke execution remain required before shared-canon promotion.

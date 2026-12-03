# KOTS interface prototype

Isolated, dependency-free UX prototype for the agreed industrial design direction.
This is not the production application or a payment implementation.

## Run

From this directory:

```sh
npm run dev
```

Open http://localhost:4173. Run domain checks with `npm test` (Node 20+).
No install, credentials, wallet, database or external requests are needed.

## Structure

- `index.html`: semantic screen, history and native modal form.
- `styles.css`: shared palette, type, layout and responsive styles.
- `domain.js`: pure content validation, price ladder and demo state transitions.
- `image.js`: local raster decoding, size limits and metadata-free preview normalization.
- `app.js`: DOM rendering and form interaction; user content uses `textContent`.
- `domain.test.js`: price boundaries, history, treasury accounting, final capture and URL validation.

## Boundaries

All captures are in memory and disappear on refresh. Totals and records are explicitly
labelled demo. No fabricated purchases, real wallet connection, payment requests,
moderation approval or NFT functionality. The HTML validation is not moderation.

The approved direction uses off-white #f6f8f7, black #0f0e12 and orange #ff5b24,
readable system typography, straight edges and ruled archive rows. No image assets
or external font requests. This prototype applies the already selected design direction;
it is not a pixel reproduction of a Refero screenshot.

100% of simulated purchases go to one treasury; the target is 1,000,000 USDC in
nominal prototype units. The old ladder reaches it at capture 100 (1,059,358 total).
This does not predict demand or guarantee a USDC dollar exchange rate.

Next implementation: integrate the approved UI into the new Next.js application,
add server image storage, genuine pre-payment moderation, server storage, and
an atomic Devnet purchase flow. Do not wire this client state to real transfers.
The separate existing `king-of-the-screen-v2` directory was not modified.

Image selection supports JPG, PNG and WebP up to 5 MB and 24 megapixels.
Previews are resized locally to a maximum edge of 1920 pixels. Each demo record
keeps its own image; removing the next draft image does not change past records.
Browser QA verified selection, preview, capture, decoded screen image and history thumbnail.

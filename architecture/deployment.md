# Build & deployment

## The Docker build

[Dockerfile](../Dockerfile) is multi-stage BuildKit (`syntax=docker/dockerfile:1.19`):

- `base`: `node:26-alpine` with yarn from npm, which Node's images no longer
  include.
- `builder`: copies the repo **excluding `.env`**, `yarn install
  --frozen-lockfile`. Upstream deleted `yarn.lock`; the fork keeps it.
- `yarn-builder`: bind-mounts `.env` from the build context and runs
  `yarn static:build` (= `next build --webpack --debug`). **`NEXT_PUBLIC_*` values are
  baked into the client bundle here** — they cannot be changed at runtime.
- `nextjs-copy` (scratch): exports `.next` alone — upstream's pipeline
  versions `.next` in a GCS bucket via this stage.
- `runner`: starts from `base` and copies `/app` from `yarn-builder`, so a plain
  `docker build` yields a runnable image (the fork's
  `u/mfl/docker-self-contained` fix). Upstream now starts its runner from
  `yarn-builder` itself, which has the same effect and a bigger image.
  `EXPOSE 8080`, `CMD yarn start` (`next start -p 8080`).

The build needs network (it prerenders pages against the CMS, and fetches the
fonts from Google) and 2.2 to 2.6 GB of RAM (measured with 2 CPUs, December
2026; Next 14 took 3 GB). Don't save memory with `webpackBuildWorker`: see
`next.config.js`. After a change to the build, look at a page's font as well as
its text. The server itself uses under 400 MB. If the CMS answers with errors the build fails, but
an empty answer builds pages that say 404, so look at the result.

## Env plumbing (the part that bites)

`env.ts` is imported by `next.config.js` (via jiti), so the schema is
enforced **both at build time and when the server boots**. A container
without the env vars crash-loops on start even though the client bundle
already has the `NEXT_PUBLIC_*` values baked in. Any deployment must
therefore supply the same env file twice: in the build context as `.env`
(for the bind-mount) *and* at runtime (compose `env_file:` / GAE env / etc.).

`CRAFT_*` tokens only gate `/api/preview` and `/api/revalidate`; deployments
that don't use CMS preview can set them to any non-empty string.

## Upstream deployment (for reference)

The live path is `.github/workflows/build-and-push.yaml`: Docker buildx →
GCR (`develop`→dev, `main`→int, tags→prod GCP projects), build env
materialized from GCP Secret Manager into the `.env` bind-mount, the `.next`
dir exported to a GCS bucket (served into k8s via gcsFuse — which is why the
runner stage doesn't need it), then `repository_dispatch` to
`lsst-epo/edc-deploy`. `app.yaml`/`.gcloudignore` (App Engine Flex) appear
legacy/unused. No lint/test/typecheck runs in CI. The prod CMS is
`api.skyviewer.app` (Craft; answers unauthenticated queries); public env
values are recoverable from the deployed bundle's JS chunks.

## Local HiPS mirror (optional, dev)

`u/mfl/local-hips-data` adds `HIPS_DATA_DIR`: when set,
`lib/schema/survey.ts` rewrites survey paths from
`images.rubinobservatory.org/hips/` to `/api/hips/`, and
[app/api/hips/[...path]/route.ts](../app/api/hips/%5B...path%5D/route.ts)
serves the files from disk (immutable cache-control on hits, `no-store` on
404s so a still-filling mirror never poisons caches). The mirror itself
(~55 GB, 134k files) is built by `mirror_hips.py` (lives with the data, e.g.
`~/lsst/skyviewer-data`): enumerates the exact tile set from each survey's
`Moc.fits`, downloads with per-file verification (Content-Length + RIFF
magic, atomic rename), and is safely re-runnable/resumable.

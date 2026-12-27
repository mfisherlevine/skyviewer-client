# Fork branch map

Upstream: `lsst-epo/skyviewer-client`. Fork: `mfisherlevine/skyviewer-client`.

As of August 2026, **every topic branch has been merged into the fork's
`main`** (individual `--no-ff` merge commits), after a per-branch review pass
in which an agent audited each branch and squashed any fixes into the
originating commits. The topic branches are kept on the remote, frozen, so
upstream can diff or cherry-pick each change in isolation. Branches added
since are based on the fork's `main` rather than upstream's, because they
build on what is already merged there.

| Branch | Base | Contents |
|--------|------|----------|
| `main` | upstream `main` | all topic branches merged; the deployed branch |
| `u/mfl/full-sky-zoom` | upstream `main` | the four upstream-facing fixes (below) |
| `u/mfl/earth-scale` | upstream `main` | Earth-scale comparison feature (one commit) |
| `u/mfl/local-hips-data` | upstream `main` | `HIPS_DATA_DIR` local tile mirror serving (one commit) |
| `u/mfl/embed-allow-attribute` | upstream `main` | one-line fix: embed iframes wrote `allowed=` instead of `allow=` |
| `u/mfl/docker-self-contained` | upstream `main` | one-line fix: runner image now contains `.next` (upstream CI injects it externally) |
| `u/mfl/agent-docs` | upstream `main` | CLAUDE.md + this `architecture/` directory, as originally written |
| `u/mfl/agent-docs-updated` | `u/mfl/agent-docs` | same docs plus this post-merge update; the merged version. Upstream can take either |
| `u/mfl/dedupe-eslint-plugin-import` | upstream `main` | resolutions pin collapsing the two installed copies of `eslint-plugin-import` to one |
| `u/mfl/sky-curvature` | fork `main` | auto coordinate grid + Earth globe, both keyed on one "is the sky curved?" threshold (two commits) |
| `craft5-next-upgrade` | fork `main` | merges upstream's Craft 5 port, then moves to Next 16, React 19 and Node 26 (below) |

(A couple of additional remote branches are historical pre-merge integration
branches, superseded by `main`; they are not upstream-relevant.)

## The four fixes on `u/mfl/full-sky-zoom`

1. **`fix: keep partial-coverage HiPS visible at wide fields of view`** —
   forces `hips_order_min = 3` on the base survey (the properties files omit
   it, so aladin requests nonexistent order 0–2 tiles and draws nothing past
   ~35° fov). Injected via a `_parseProperties` wrapper because aladin
   clobbers the `minOrder` option. Base layer only: the Allsky previews have
   no alpha and would black out layers beneath an overlay.
2. **`feat: allow zooming out to see the whole sky`** — caps the zoom range
   at 360° instead of the CMS `fovMax` (60–100° on current entries); full
   celestial sphere renders as a globe.
3. **`fix: make trackpad pinch and scroll zoom at a usable speed`** — wheel
   zoom proportional to `deltaY` (`2^(delta/notch)`, deltaMode-aware) and
   accumulated into a per-gesture target so aladin's restarted 100 ms zoom
   animation doesn't swallow the steps; the target is clamped to the view's
   configured range *and* the projection's own fov cap. Mouse notch
   unchanged at 2×.
4. **`perf: serve already-seen HiPS tiles from a service worker cache`** —
   works around the bucket's `cache-control: private, max-age=0` (a ~300 ms
   revalidation per tile per session) with a cache-first service worker;
   also negative-caches out-of-coverage 404s (cross-origin only, 7-day TTL).
   Cache reads and writes are best-effort (a storage failure can never fail
   the tile request), and the trim counter is primed at worker start so the
   entry cap holds across short worker lifetimes.

Upstream data-side fixes that would obsolete parts of this (worth pushing
for): give each HiPS a `creator_did` of its own, and serve
tiles with `cache-control: private, max-age=31536000`.

## The December 2026 upgrade (`craft5-next-upgrade`)

Upstream was still on Next 14 and React 18, which no longer get security
fixes. Next 15's last ones are due on 31 January 2027, so the fork went
straight to 16. Where the fork now differs from upstream:

- `params`, `searchParams`, `cookies()` and `draftMode()` are awaited, and
  `middleware.ts` is `proxy.ts`. Expect conflicts there on the next merge.
- `contexts/GlobalData.tsx`: upstream reads the search params around the whole
  app, which empties every prerendered page.
- `Aladin` copies its `layers`, the language menu uses next-intl's router, and
  card images that are TIFFs use their preview. All three broke, or would
  have, with the new versions.
- Tours are prerendered again, other tour paths are refused, and a failed or
  empty CMS answer fails the page or the build. Upstream renders a tour on its
  first visit, and keeps a 404 if the CMS fails at that moment.
- Links from before the category was in a tour's path redirect to the new one.
- `yarn.lock`, which upstream deleted, and the `react-hooks` lint rules, which
  it turned off, are kept.

next-intl publishes some advisories only on its own repository, not in
GitHub's global database, so check
<https://github.com/amannn/next-intl/security/advisories> as well.

## Conventions

- Branch names: `u/mfl/<topic>`.
- Conventional commits enforced by commitlint (lower-case subject start).
- Topic branches are kept rebased-clean (fixes squashed into originating
  commits rather than appended), so expect force-pushes on any that are
  still evolving.

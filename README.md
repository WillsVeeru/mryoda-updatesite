This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.

## Icons: Streamline sync for "What we test"

The "What we test" cards on the membership page (the same eighteen packages in both regions, plus the
gene and blood-test glyphs on every card) and the shared-benefit glyphs show [Streamline](https://www.streamlinehq.com) icons, Flex Line family. They
are resolved per card at build time, never in the browser:

1. Put your key in `.env.local` (git-ignored): `STREAMLINE_API_KEY=...`
   (generate one at https://www.streamlinehq.com/profile?tab=api_keys).
2. `npm run icons` searches Streamline for every card of each set in `scripts/streamline-icons.manifest.json`
   (`usa-test-packages` reads the package names in `src/lib/usa-test-packages.ts`; `usa-card-metrics` and
   `included-benefits` are fixed lists) and writes the cleaned SVGs to `src/lib/generated/*.json`. Unchanged cards
   are not re-fetched; `npm run icons:force` refreshes everything, `--dry` only prints the picks,
   `--set=usa-test-packages` limits the run to one set.
3. `npm run build` runs the sync first (`prebuild`). Without a key it keeps the generated JSON as is,
   so Netlify builds do not need the key.

To change an icon, edit that card's `queries` (first exact name match wins) or pin a `hash`
(`ico_…`, from a search result), then run `npm run icons`. A new package is searched by its own words
automatically; a card with no Streamline result falls back to the hand-drawn glyph in `TestPackages.tsx`.

## Lottie animations: IconScout sync

Lottie animations come from [IconScout](https://iconscout.com/lotties) through the same kind of
build-time sync, never from the browser:

1. In `.env.local`: `ICONSCOUT_CLIENT_ID=...` lets the script search; `ICONSCOUT_CLIENT_SECRET=...`
   (the same app's secret, from iconscout.com → API) is needed to download. Premium items spend
   IconScout API credits; set `"price": "free"` on an entry to stay with free ones.
2. `scripts/iconscout-lottie.manifest.json` lists the animations: a key (the file name), a `query`
   or a pinned `uuid`. `npm run lottie` resolves them and writes `public/lottie/iconscout/<key>.json`
   plus an index at `src/lib/generated/lottie-animations.json`; `--dry` prints the picks with
   preview links, `npm run lottie:force` re-fetches everything. `prebuild` runs it quietly.
3. Mount one with `<LottieAnimation name="<key>" className="w-64" />` from
   `src/components/ui/LottieAnimation.tsx`: plays while on screen (`play="view"`), on hover
   (`play="hover"`) or always; still frame under reduced motion.

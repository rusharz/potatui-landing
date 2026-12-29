# potatui landing

The landing page for [potatui](https://github.com/rezzadtyp/potatui). SvelteKit, prerendered to static files, with Tailwind.

```sh
pnpm install
pnpm dev       # work on it
pnpm check     # types and accessibility warnings
pnpm build     # writes the site to build/
```

- Benchmark numbers in `src/lib/Bench.svelte` come from potatui's `bench/results/20261229-125727.md`.
- Themes in `src/lib/themes.ts` follow potatui's `src/view/theme.blood`.
- `static/fonts/` has OpenMono Kinky, cut down to the characters the page needs, under the OFL license beside it.

<script lang="ts">
	import Tabs from './Tabs.svelte';

	// Medians from potatui's bench/results/20261229-125727.md.
	interface Row { what: string; ours: number; zed: number }
	const sets: Record<string, { unit: string; more: string; rows: Row[] }> = {
		typing: { unit: 'ms', more: 'faster', rows: [
			{ what: 'key to screen, 40 KB file', ours: 6.66, zed: 31 },
			{ what: 'key to screen, 20 MB file', ours: 6.71, zed: 19 }] },
		scrolling: { unit: 'ms', more: 'faster', rows: [
			{ what: 'page down, 20 MB file', ours: 13.8, zed: 69.2 },
			{ what: 'jump to the end, 20 MB file', ours: 14.8, zed: 14.6 }] },
		opening: { unit: 'ms', more: 'faster', rows: [
			{ what: 'open a 40 KB file', ours: 459, zed: 453 },
			{ what: 'open a 20 MB file', ours: 468, zed: 579 }] },
		memory: { unit: 'MB', more: 'less', rows: [
			{ what: '40 KB file open', ours: 170, zed: 259 },
			{ what: '20 MB file open', ours: 190, zed: 458 },
			{ what: '20 MB file, after a jump to its end', ours: 192, zed: 1061 }] }
	};
	let tab = $state('typing');
	const set = $derived(sets[tab]);
	const verdict = (r: Row) => { const x = r.zed / r.ours; return Math.abs(x - 1) < 0.05 ? 'about the same' : `${x.toFixed(1)}× ${set.more}`; };
	const show = (n: number) => (n >= 100 ? n.toFixed(0) : n.toFixed(1));

	// Bars wait at zero until the table scrolls into view. Without JavaScript they are simply drawn.
	let seen = $state(true);
	const watch = (table: HTMLElement) => {
		const eye = new IntersectionObserver(([entry]) => {
			seen = entry.isIntersecting;
			if (seen) eye.disconnect();
		}, { rootMargin: '0px 0px -15% 0px' });
		eye.observe(table);
		return () => eye.disconnect();
	};
</script>

<Tabs items={Object.keys(sets)} bind:value={tab} label="Benchmarks" />
<table {@attach watch} class="mt-7 w-full text-left max-md:block">
	<caption class="sr-only">{tab}, median in {set.unit}, lower is better</caption>
	<thead class="text-dust max-md:sr-only">
		<tr><th>{tab}</th><th aria-hidden="true"><span class="flex justify-between"><span>potatui</span><span>Zed (100%)</span></span></th><th class="sr-only">difference</th><td></td><th class="num">potatui</th><th class="num">Zed</th></tr>
	</thead>
	<tbody class="max-md:block">
		{#each set.rows as r, i}
			<tr title="potatui {show(r.ours)} {set.unit}, Zed {show(r.zed)} {set.unit}">
				<th scope="row">{r.what}</th>
				<td class="bar" aria-hidden="true"><span class="track"><span class="fill" style="--w:{seen ? Math.min(100, (r.ours / r.zed) * 100) : 0}%; transition-delay:{i * 80}ms"></span></span></td>
				<td class="how whitespace-nowrap {verdict(r) === 'about the same' ? 'text-dust' : 'text-ember'}" colspan="2">{verdict(r)}</td>
				<td class="num ours"><span class="text-dust mr-2 md:hidden">potatui</span>{show(r.ours)} {set.unit}</td>
				<td class="num text-dust"><span class="mr-2 md:hidden">Zed</span>{show(r.zed)} {set.unit}</td>
			</tr>
		{/each}
	</tbody>
</table>
<p class="mt-6 max-w-[76ch] text-dust">
	lower is better. medians on a 2013 laptop processor (Core i5-4300U), potatui 0.1.0 in kitty against Zed 1.33.0. kitty is counted in potatui's numbers.
	Zed builds a full syntax tree and potatui's built-in colouring doesn't, so Zed is doing more work.
	<a class="link" href="https://github.com/rezzadtyp/potatui/blob/main/bench/README.md">method and limits</a>
</p>

<style>
	th { font-weight: 400; }
	th, td { padding: 7px 20px 7px 0; }
	.num { text-align: right; white-space: nowrap; font-variant-numeric: tabular-nums; }
	tr > :last-child { padding-right: 0; }
	.track { display: block; height: 15px; background: repeating-linear-gradient(-45deg, #5b5855 0 1px, transparent 1px 5px); }
	.fill { display: block; width: var(--w); height: 100%; background: var(--color-red); filter: url(#ink-b); transition: width 0.6s cubic-bezier(0.2, 0.7, 0.2, 1); }
	@starting-style { .fill { width: 0; } }
	@media (width >= 48rem) { .bar, thead th:nth-child(2) { width: 34%; } }
	@media (width < 48rem) {
		tbody tr { display: grid; grid-template-columns: 1fr auto; gap: 4px 12px; padding-block: 14px; }
		tbody th, tbody td { padding: 0; }
		.bar { grid-column: 1 / -1; order: 1; }
		.num { order: 2; }
		.ours { text-align: left; }
	}
</style>

<svelte:options runes />

<script lang="ts">
	const glyphs: Record<string, string[]> = {
		p: ['11111.', '111111', '11..11', '11..11', '111111', '11111.', '11....', '11....'],
		o: ['.1111.', '111111', '11..11', '11..11', '11..11', '11..11', '111111', '.1111.'],
		t: ['111111', '111111', '..11..', '..11..', '..11..', '..11..', '..11..', '..11..'],
		a: ['.1111.', '111111', '11..11', '11..11', '111111', '111111', '11..11', '11..11'],
		u: ['11..11', '11..11', '11..11', '11..11', '11..11', '11..11', '111111', '.1111.'],
		i: ['11', '11', '11', '11', '11', '11', '11', '11']
	};
	const rows = Array.from({ length: 8 }, (_, y) => [...'potatui'].map((c) => glyphs[c][y]).join('.'));
	const d = rows.flatMap((row, y) => [...row].map((bit, x) => (bit === '1' ? `M${x} ${y}h1v1h-1z` : ''))).join('');
	const width = rows[0].length;
</script>

<svg viewBox="0 0 {width} 8" role="img" aria-label="potatui" class="block h-auto w-full max-w-[352px] text-red" fill="currentColor" shape-rendering="crispEdges">
	<path {d} />
</svg>

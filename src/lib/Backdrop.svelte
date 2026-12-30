<script lang="ts">
	import { onMount } from 'svelte';
	import { BAYER } from './dither';

	// Drifts of dark red behind the whole page, dithered like the potato. Drawn once per page size, never animated.
	const CELL = 4; // CSS pixels, close to the potato's own
	const REDS = [[27, 13, 12], [44, 10, 10], [68, 8, 8]];

	let box: HTMLDivElement;
	let canvas: HTMLCanvasElement;

	const hash = (x: number, y: number) => {
		let n = Math.imul(x, 374761393) + Math.imul(y, 668265263);
		n = Math.imul(n ^ (n >>> 13), 1274126177);
		return ((n ^ (n >>> 16)) >>> 0) / 2 ** 32;
	};
	const ease = (t: number) => t * t * (3 - 2 * t);
	function noise(x: number, y: number) {
		const i = Math.floor(x), j = Math.floor(y), u = ease(x - i), v = ease(y - j);
		const top = hash(i, j) * (1 - u) + hash(i + 1, j) * u;
		return top * (1 - v) + (hash(i, j + 1) * (1 - u) + hash(i + 1, j + 1) * u) * v;
	}

	function draw(width: number, height: number) {
		const w = Math.ceil(width / CELL), h = Math.ceil(height / CELL);
		if (!w || !h || (w === canvas.width && h === canvas.height)) return;
		canvas.width = w; canvas.height = h;
		canvas.style.width = `${w * CELL}px`;
		const ctx = canvas.getContext('2d')!;
		const image = ctx.createImageData(w, h);
		for (let y = 0; y < h; y++) {
			const glow = Math.exp(-((y / 130) ** 2)) + Math.exp(-(((h - y) / 70) ** 2));
			for (let x = 0; x < w; x++) {
				const cloud = noise(x / 62, y / 34) * 0.7 + noise(x / 23 + 40, y / 13) * 0.3;
				const side = 0.45 + 0.55 * (x / w); // heavier on the potato's side
				const shade = Math.max(0, cloud - 0.42) * (1.1 + 6.5 * glow * side);
				const step = Math.floor(shade + 1 - BAYER[(y % 4) * 4 + (x % 4)]);
				if (step < 1) continue;
				const at = (y * w + x) * 4;
				image.data.set(REDS[Math.min(step, REDS.length) - 1], at);
				image.data[at + 3] = 255;
			}
		}
		ctx.putImageData(image, 0, 0);
	}

	onMount(() => {
		const size = new ResizeObserver(([entry]) => draw(entry.contentRect.width, entry.contentRect.height));
		size.observe(box);
		return () => size.disconnect();
	});
</script>

<div bind:this={box} class="pointer-events-none absolute inset-0 -z-10 overflow-hidden" aria-hidden="true">
	<canvas bind:this={canvas} width="0" height="0" class="block max-w-none" style="image-rendering:pixelated"></canvas>
</div>

<script lang="ts">
	import { onMount } from 'svelte';

	// The logo's potato as a solid: two lumps blended together, ray-marched into a small
	// canvas and reduced to the logo's few greys and reds with an ordered dither.
	const W = 108, H = 96, SCALE = 33;
	type V = [number, number, number];

	let canvas: HTMLCanvasElement;
	let grab: (e: PointerEvent) => void = () => {};

	const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((n) => (n + 0.5) / 16);
	const GREYS: V[] = [[40, 40, 40], [74, 74, 74], [128, 128, 128], [163, 163, 163], [222, 222, 222]];

	function body(x: number, y: number, z: number): number {
		const a = Math.hypot(x + 0.5, y, z) - 0.7;
		const b = Math.hypot(x - 0.42, y - 0.03, z) - 0.8;
		const h = Math.max(0.42 - Math.abs(a - b), 0) / 0.42;
		return Math.min(a, b) - h * h * 0.105 + 0.018 * Math.sin(4 * x + 1) * Math.sin(5 * y) * Math.sin(4 * z + 2);
	}

	const DIRS: V[] = [[-0.9, 0.5, 0.75], [-0.1, 0.75, 0.75], [0.75, 0.55, 0.6], [0.35, -0.35, 1], [-0.75, -0.45, 0.8], [1, -0.1, 0.35], [0.2, 0.9, -0.5], [-0.8, 0.2, -0.8], [0.6, -0.3, -0.9], [-0.2, -0.95, -0.2], [0.9, 0.4, -0.5], [-1, -0.2, -0.1]];
	const eyes = DIRS.map((d): V => {
		const n = Math.hypot(...d);
		let t = 0;
		for (let i = 0; i < 40; i++) t += -body((d[0] / n) * t, (d[1] / n) * t, (d[2] / n) * t) * 0.8;
		return [(d[0] / n) * t, (d[1] / n) * t, (d[2] / n) * t];
	});

	const mul = (a: number[], b: number[]) => a.map((_, i) => [0, 1, 2].reduce((s, k) => s + a[Math.floor(i / 3) * 3 + k] * b[k * 3 + (i % 3)], 0));
	const turnX = (a: number) => [1, 0, 0, 0, Math.cos(a), -Math.sin(a), 0, Math.sin(a), Math.cos(a)];
	const turnY = (a: number) => [Math.cos(a), 0, Math.sin(a), 0, 1, 0, -Math.sin(a), 0, Math.cos(a)];
	const turnZ = (a: number) => [Math.cos(a), -Math.sin(a), 0, Math.sin(a), Math.cos(a), 0, 0, 0, 1];

	onMount(() => {
		const ctx = canvas.getContext('2d')!;
		const image = ctx.createImageData(W, H);
		const px = image.data;
		const rest = mul(turnZ(0.62), turnX(0.1));
		let pose = rest, shift = 0;

		function draw() {
			const m = pose;
			px.fill(0);
			const put = (i: number, c: V) => { px[i] = c[0]; px[i + 1] = c[1]; px[i + 2] = c[2]; px[i + 3] = 255; };
			for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) {
				const at = (j * W + i) * 4;
				const dither = BAYER[(j % 4) * 4 + (i % 4)];
				const x = (i - W / 2 - shift + 0.5) / SCALE, y = (H * 0.46 - j - 0.5) / SCALE;
				// The potato turns; the light and the shadow stay where they are.
				let z = 1.4, hit = false, ox = 0, oy = 0, oz = 0;
				if (x * x + y * y < 1.75) for (let s = 0; s < 26 && z > -1.4; s++) {
					ox = m[0] * x + m[3] * y + m[6] * z;
					oy = m[1] * x + m[4] * y + m[7] * z;
					oz = m[2] * x + m[5] * y + m[8] * z;
					const d = body(ox, oy, oz);
					if (d < 0.012) { hit = true; break; }
					z -= d * 0.92;
				}
				if (!hit) {
					const r = Math.hypot((x - 0.28) / 1.3, (y + 1.02) / 0.32);
					if (r < 0.72 || (r < 1 && (i + j) % 2 === 0)) put(at, r < 0.72 ? [38, 0, 0] : [82, 4, 4]);
					continue;
				}
				const e = 0.02;
				const at0 = body(ox, oy, oz);
				const gx = body(ox + e, oy, oz) - at0, gy = body(ox, oy + e, oz) - at0, gz = body(ox, oy, oz + e) - at0;
				let nx = m[0] * gx + m[1] * gy + m[2] * gz, ny = m[3] * gx + m[4] * gy + m[5] * gz, nz = m[6] * gx + m[7] * gy + m[8] * gz;
				const n = Math.hypot(nx, ny, nz) || 1;
				nx /= n; ny /= n; nz /= n;
				let eye = 9, below = 0;
				for (const p of eyes) {
					const dx = ox - p[0], dy = oy - p[1], dz = oz - p[2];
					const d = Math.hypot(dx * 0.75, dy * 1.5, dz);
					if (d < eye) { eye = d; below = m[3] * dx + m[4] * dy + m[5] * dz; }
				}
				if (eye < 0.085) { put(at, below > 0.02 ? [58, 4, 4] : [112, 10, 10]); continue; }
				const light = -0.42 * nx + 0.68 * ny + 0.6 * nz;
				const rim = 0.72 * nx - 0.62 * ny - 0.12 * nz;
				if (rim > 0.76 && nz < 0.42) { put(at, [212, 28, 24]); continue; }
				if (rim > 0.28 && (rim - 0.28) * 1.5 > dither) { put(at, [98, 6, 6]); continue; }
				let shade = Math.max(0, light) * 3.15 + 0.35;
				if (light > 0.965) shade = 4;
				if (eye < 0.14 && below < 0) shade += 1;
				const step = Math.floor(shade);
				put(at, GREYS[Math.min(4, step + (shade - step > dither ? 1 : 0))]);
			}
			ctx.putImageData(image, 0, 0);
		}

		let vx = 0, vy = 0, held = false, frame = 0, last = 0;
		const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
		let start = still ? -1 : 0;

		function tick(now: number) {
			frame = requestAnimationFrame(tick);
			if (now - last < 40) return; // about 24 frames a second suits the pixels
			last = now;
			if (start >= 0) {
				start ||= now;
				const t = Math.min(1, (now - start) / 1300), left = (1 - t) ** 3;
				shift = Math.round(-W * left);
				pose = mul(turnZ(left * 3.4), rest);
				if (t === 1) start = -1;
			} else {
				pose = mul(mul(turnY(vx), turnX(vy)), pose);
				vx *= held ? 0 : 0.93; vy *= held ? 0 : 0.93;
				if (!held && Math.hypot(vx, vy) < 0.002) { cancelAnimationFrame(frame); frame = 0; }
			}
			draw();
		}
		const wake = () => { if (!frame) frame = requestAnimationFrame(tick); };

		grab = (e) => {
			if (start >= 0) return;
			held = true;
			canvas.setPointerCapture(e.pointerId);
			let px0 = e.clientX, py0 = e.clientY;
			const unit = canvas.clientWidth / W * SCALE;
			const move = (m: PointerEvent) => {
				vx += (m.clientX - px0) / unit; vy += (m.clientY - py0) / unit;
				px0 = m.clientX; py0 = m.clientY;
				wake();
			};
			const drop = () => {
				held = false;
				if (still) vx = vy = 0;
				canvas.removeEventListener('pointermove', move);
				canvas.removeEventListener('pointerup', drop);
				canvas.removeEventListener('pointercancel', drop);
				wake();
			};
			canvas.addEventListener('pointermove', move);
			canvas.addEventListener('pointerup', drop);
			canvas.addEventListener('pointercancel', drop);
		};

		if (still) draw(); else wake();
		return () => cancelAnimationFrame(frame);
	});
</script>

<!-- svelte-ignore a11y_no_interactive_element_to_noninteractive_role -->
<canvas bind:this={canvas} width={W} height={H} onpointerdown={(e) => grab(e)} aria-label="A pixel-art potato, the potatui logo. Drag it to turn it." role="img"
	class="block w-full cursor-grab touch-pan-y select-none active:cursor-grabbing" style="image-rendering:pixelated;aspect-ratio:{W}/{H}"></canvas>

<script lang="ts">
	import { onMount } from 'svelte';
	import Code from './Code.svelte';
	import { files, tree, type Node } from './files';
	import { cssOf, pageTheme } from './themes';

	type Task = 'open a file' | 'right-click the code' | 'drag a divider' | 'move the sidebar';
	type Item = { label: string; key?: string; run: () => void } | null;
	interface Doc { lines: string[]; saved: string; undo: string[][]; redo: string[][]; at: number }

	const FIRST = 'src/app/find.blood';
	const docOf = (path: string): Doc => ({ lines: files[path].split('\n'), saved: files[path], undo: [], redo: [], at: path === FIRST ? 11 : 0 });

	let docs = $state<Record<string, Doc>>(Object.fromEntries(Object.keys(files).map((p) => [p, docOf(p)])));
	let tabs = $state<string[]>([FIRST]);
	let current = $state<string | null>(FIRST);
	let closed = $state<string[]>([]);
	let sideOpen = $state(true), sideRight = $state(false), sideWidth = $state(210);
	let shellOpen = $state(true), shellHeight = $state(104);
	let clip = $state(''), said = $state('');
	let menu = $state<{ x: number; y: number; items: Item[] } | null>(null);
	let done = $state<Task[]>([]);
	let root: HTMLElement, menuEl = $state<HTMLElement>(), opener: HTMLElement | null = null;

	const todo: Task[] = ['open a file', 'right-click the code', 'drag a divider', 'move the sidebar'];
	const doc = $derived(current ? docs[current] : null);
	const rows = $derived(tree.filter((n) => !closed.some((d) => n.path.startsWith(d + '/'))));
	const dirty = (p: string) => docs[p].lines.join('\n') !== docs[p].saved;
	const nameOf = (p: string) => p.slice(p.lastIndexOf('/') + 1);
	const tick = (t: Task) => { if (!done.includes(t)) done.push(t); };

	onMount(() => { if (root.clientWidth < 520) sideWidth = 138; });

	function open(path: string) {
		if (!tabs.includes(path)) tabs.push(path);
		current = path;
		said = '';
	}
	function close(paths: string[]) {
		const i = current ? tabs.indexOf(current) : 0;
		tabs = tabs.filter((t) => !paths.includes(t));
		if (!current || !tabs.includes(current)) current = tabs[Math.min(i, tabs.length - 1)] ?? null;
	}
	function click(n: Node) {
		if (!n.dir) { open(n.path); tick('open a file'); }
		else closed = closed.includes(n.path) ? closed.filter((p) => p !== n.path) : [...closed, n.path];
	}
	function edit(change: (lines: string[], at: number) => void) {
		if (!doc) return;
		doc.undo.push([...doc.lines]);
		doc.redo = [];
		change(doc.lines, doc.at);
		if (!doc.lines.length) doc.lines.push('');
		doc.at = Math.min(doc.at, doc.lines.length - 1);
	}
	function step(from: 'undo' | 'redo', to: 'undo' | 'redo') {
		const lines = doc?.[from].pop();
		if (!doc || !lines) { said = `Nothing to ${from}`; return; }
		doc[to].push([...doc.lines]);
		doc.lines = lines;
		doc.at = Math.min(doc.at, lines.length - 1);
	}
	function comment(lines: string[], i: number) {
		const [, pad, rest] = /^(\s*)(.*)$/.exec(lines[i])!;
		lines[i] = pad + (rest.startsWith('// ') ? rest.slice(3) : '// ' + rest);
	}

	const moveSide = (): Item => ({ label: `Move Sidebar to the ${sideRight ? 'Left' : 'Right'}`, run: () => { sideRight = !sideRight; sideOpen = true; tick('move the sidebar'); } });
	const mainItems = (): Item[] => [
		{ label: 'Show or Hide Sidebar', key: 'ctrl-b', run: () => (sideOpen = !sideOpen) },
		moveSide(),
		{ label: 'Show or Hide Terminal', key: 'ctrl-`', run: () => (shellOpen = !shellOpen) }
	];
	const codeItems = (): Item[] => [
		{ label: 'Cut', key: 'ctrl-x', run: () => edit((l, i) => { clip = l[i]; l.splice(i, 1); }) },
		{ label: 'Copy', key: 'ctrl-c', run: () => { clip = doc!.lines[doc!.at]; said = 'Copied'; } },
		{ label: 'Paste', key: 'ctrl-v', run: () => edit((l, i) => l.splice(i + 1, 0, clip)) },
		null,
		{ label: 'Undo', key: 'ctrl-z', run: () => step('undo', 'redo') },
		{ label: 'Redo', key: 'ctrl-y', run: () => step('redo', 'undo') },
		null,
		{ label: 'Toggle Comment', key: 'ctrl-/', run: () => edit(comment) },
		null,
		{ label: 'Save', key: 'ctrl-s', run: () => { doc!.saved = doc!.lines.join('\n'); said = 'Saved'; } },
		{ label: 'Reveal in Explorer', run: () => { sideOpen = true; closed = []; } }
	];
	const tabItems = (p: string): Item[] => [
		{ label: 'Close', key: 'ctrl-w', run: () => close([p]) },
		{ label: 'Close Others', run: () => { close(tabs.filter((t) => t !== p)); current = p; } },
		{ label: 'Close All', run: () => close([...tabs]) }
	];
	const rowItems = (n: Node): Item[] => [{ label: n.dir ? (closed.includes(n.path) ? 'Open Folder' : 'Close Folder') : 'Open', run: () => click(n) }, null, moveSide()];

	function show(e: MouseEvent, items: Item[]) {
		e.preventDefault();
		e.stopPropagation();
		opener = e.currentTarget as HTMLElement;
		const box = root.getBoundingClientRect();
		// A keyboard-opened menu has no pointer position, so it starts at its element.
		const from = opener.getBoundingClientRect();
		const byKey = e.clientX === 0 && e.clientY === 0;
		const x = (byKey ? from.left + 12 : e.clientX) - box.left, y = (byKey ? from.bottom : e.clientY) - box.top;
		const height = items.reduce((h, i) => h + (i ? 22 : 9), 10);
		menu = { x: Math.max(4, Math.min(x, box.width - 276)), y: Math.max(4, Math.min(y, box.height - height - 6)), items };
	}
	$effect(() => { if (menu && menuEl) menuEl.querySelector('button')?.focus({ preventScroll: true }); });

	function dismiss() { menu = null; if (opener?.isConnected) opener.focus({ preventScroll: true }); }
	function menuKey(e: KeyboardEvent) {
		if (e.key === 'Escape' || e.key === 'Tab') { e.preventDefault(); dismiss(); }
		if (e.key !== 'ArrowDown' && e.key !== 'ArrowUp') return;
		e.preventDefault();
		const all = [...menuEl!.querySelectorAll('button')];
		all[(all.indexOf(document.activeElement as HTMLButtonElement) + (e.key === 'ArrowDown' ? 1 : -1) + all.length) % all.length].focus();
	}

	const widest = () => Math.max(120, root.clientWidth * 0.6);
	const setSide = (w: number) => { sideWidth = Math.max(110, Math.min(widest(), w)); tick('drag a divider'); };
	const setShell = (h: number) => { shellHeight = Math.max(52, Math.min(280, h)); tick('drag a divider'); };

	function drag(e: PointerEvent, set: (dx: number, dy: number) => void) {
		if (e.button) return;
		e.preventDefault();
		const el = e.currentTarget as HTMLElement, x = e.clientX, y = e.clientY;
		el.setPointerCapture(e.pointerId);
		const move = (m: PointerEvent) => set(m.clientX - x, m.clientY - y);
		const end = () => { el.removeEventListener('pointermove', move); el.removeEventListener('pointerup', end); el.removeEventListener('pointercancel', end); };
		el.addEventListener('pointermove', move);
		el.addEventListener('pointerup', end);
		el.addEventListener('pointercancel', end);
	}
	function dragSide(e: PointerEvent) { const w = sideWidth, way = sideRight ? -1 : 1; drag(e, (dx) => setSide(w + dx * way)); }
	function dragShell(e: PointerEvent) { const h = shellHeight; drag(e, (_, dy) => setShell(h - dy)); }
	function keySide(e: KeyboardEvent) {
		const way = { ArrowLeft: -10, ArrowRight: 10 }[e.key];
		if (way) { e.preventDefault(); setSide(sideWidth + (sideRight ? -way : way)); }
	}
	function keyShell(e: KeyboardEvent) {
		const way = { ArrowUp: 10, ArrowDown: -10 }[e.key];
		if (way) { e.preventDefault(); setShell(shellHeight + way); }
	}
</script>

<svelte:window onpointerdown={(e) => { if (menu && !menuEl?.contains(e.target as globalThis.Node)) menu = null; }} />

<ul class="mb-5 flex flex-wrap gap-x-7 gap-y-1" aria-label="Things to try">
	{#each todo as t}
		<li class="flex items-center gap-2.5 {done.includes(t) ? 'text-skin' : 'text-dust'}">
			<span class={['box', done.includes(t) && 'on']} aria-hidden="true"></span>{t}<span class="sr-only">{done.includes(t) ? ', done' : ''}</span>
		</li>
	{/each}
</ul>

<!-- svelte-ignore a11y_no_static_element_interactions -->
<div bind:this={root} class="mini" style={cssOf(pageTheme)} oncontextmenu={(e) => show(e, mainItems())}>
	<div class="flex h-6 shrink-0 bg-(--bar)">
		<button class="w-8 shrink-0 text-(--accent)" aria-label="Menu" aria-haspopup="menu" onclick={(e) => show(e, mainItems())}>≡</button>
		<div class="flex min-w-0 overflow-hidden">
			{#each tabs as p (p)}
				<div class="flex min-w-0 border-r border-(--border) {p === current ? 'bg-(--bg) text-(--fg)' : 'text-(--muted) hover:text-(--fg)'}">
					<button class="truncate pl-3 pr-1" onclick={() => open(p)} oncontextmenu={(e) => show(e, tabItems(p))}>{nameOf(p)}</button>
					<button class="shrink-0 px-2 text-(--muted) hover:text-(--fg)" aria-label="Close {nameOf(p)}" onclick={() => close([p])}>{dirty(p) ? '●' : '×'}</button>
				</div>
			{/each}
		</div>
	</div>

	<div class={['flex min-h-0 flex-1', sideRight && 'flex-row-reverse']}>
		{#if sideOpen}
			<div class="shrink-0 overflow-hidden bg-(--panel)" style="width:{sideWidth}px;max-width:60%">
				<div class="px-3 text-(--accent)">FILES</div>
				{#each rows as n (n.path)}
					<button onclick={() => click(n)} oncontextmenu={(e) => show(e, rowItems(n))} aria-expanded={n.dir ? !closed.includes(n.path) : undefined}
						class="flex w-full gap-2 whitespace-pre text-left hover:bg-(--hover) {n.path === current ? 'bg-(--line)' : ''} {n.dir ? 'text-(--fg)' : 'text-(--punct)'}"
						style="padding-left:{12 + n.depth * 16}px">
						<span class="w-2 text-(--accent)" aria-hidden="true">{n.dir ? (closed.includes(n.path) ? '▸' : '▾') : '·'}</span>{n.name}
					</button>
				{/each}
			</div>
			<!-- svelte-ignore a11y_no_noninteractive_tabindex, a11y_no_noninteractive_element_interactions -->
			<div role="separator" aria-orientation="vertical" aria-label="Sidebar width" aria-valuenow={Math.round(sideWidth)} aria-valuemin="110" aria-valuemax="600" tabindex="0"
				class="divider w-px cursor-col-resize before:-inset-x-1.5 before:inset-y-0" onpointerdown={dragSide} onkeydown={keySide}></div>
		{/if}
		<div class="flex min-w-0 flex-1 flex-col">
			<div class="min-h-0 flex-1 overflow-auto bg-(--bg) [scrollbar-width:thin]" style="scrollbar-color:var(--border) transparent">
				{#if doc}
					<div class="w-max min-w-full pb-2">
						{#each doc.lines as line, i}
							<!-- svelte-ignore a11y_click_events_have_key_events -->
							<div class="flex cursor-text whitespace-pre pr-4 {i === doc.at ? 'bg-(--line)' : ''}" onclick={() => (doc.at = i)}
								oncontextmenu={(e) => { doc.at = i; tick('right-click the code'); show(e, codeItems()); }}>
								<span class="mr-3 w-9 shrink-0 text-right select-none {i === doc.at ? 'text-(--activeNumber)' : 'text-(--lineNumber)'}">{i + 1}</span><span><Code {line} />&nbsp;</span>
							</div>
						{/each}
					</div>
				{:else}
					<p class="p-4 text-(--muted)">Click a file in the sidebar to open it.</p>
				{/if}
			</div>
			{#if shellOpen}
				<!-- svelte-ignore a11y_no_noninteractive_tabindex, a11y_no_noninteractive_element_interactions -->
				<div role="separator" aria-orientation="horizontal" aria-label="Terminal height" aria-valuenow={Math.round(shellHeight)} aria-valuemin="52" aria-valuemax="280" tabindex="0"
					class="divider h-px cursor-row-resize before:inset-x-0 before:-inset-y-1.5" onpointerdown={dragShell} onkeydown={keyShell}></div>
				<div class="shrink-0 overflow-hidden bg-(--panel) px-3" style="height:{shellHeight}px">
					<div class="text-(--accent)">TERMINAL</div>
					<div>$ ls src</div>
					<div class="truncate">app  desk  explorer  extensions  input  language  main.blood  text  view</div>
					<div>$ <span class="inline-block h-4 w-2 translate-y-0.5 bg-(--fg)"></span></div>
				</div>
			{/if}
		</div>
	</div>

	<div class="flex h-6 shrink-0 gap-5 overflow-hidden whitespace-nowrap bg-(--bar) px-3 text-(--muted)">
		{#if doc}<span>Ln {doc.at + 1}, Col 1</span><span class="max-sm:hidden">UTF-8</span><span class="max-sm:hidden">LF</span><span>{current?.endsWith('.md') ? 'markdown' : 'blood'}</span>{/if}
		<span class="ml-auto text-(--fg)" role="status">{said}</span>
	</div>

	{#if menu}
		<div bind:this={menuEl} role="menu" tabindex="-1" class="menu" style="left:{menu.x}px;top:{menu.y}px" onkeydown={menuKey} oncontextmenu={(e) => { e.preventDefault(); e.stopPropagation(); }}>
			{#each menu.items as item}
				{#if item}
					<button role="menuitem" onclick={() => { said = ''; dismiss(); item.run(); }} onpointerenter={(e) => e.currentTarget.focus({ preventScroll: true })}>
						<span>{item.label}</span><span class="text-(--muted)">{item.key ?? ''}</span>
					</button>
				{:else}
					<div class="my-1 h-px bg-(--border)" role="separator"></div>
				{/if}
			{/each}
		</div>
	{/if}
</div>

<style>
	.mini { --punct: var(--s-punctuation); position: relative; display: flex; flex-direction: column; height: 520px; overflow: hidden; background: var(--bg); color: var(--fg); font-size: 13.5px; line-height: 22px; border: 1px solid var(--border); }
	.mini :focus-visible { outline-offset: -2px; outline-color: var(--accent); }
	.divider { position: relative; z-index: 1; flex: none; background: var(--border); touch-action: none; }
	.divider::before { content: ''; position: absolute; }
	.divider:hover, .divider:active { background: var(--accent); box-shadow: 0 0 0 1px var(--accent); }
	.menu { position: absolute; z-index: 2; width: 270px; padding: 4px; background: var(--popup); border: 1px solid var(--border); }
	.menu button { display: flex; width: 100%; justify-content: space-between; padding-inline: 8px; }
	.menu button:focus { background: var(--selection); outline: none; }
	.box { width: 11px; height: 11px; border: 1px solid var(--color-stone); }
	.box.on { border-color: var(--color-red); background: var(--color-red); filter: url(#ink-a); }
</style>

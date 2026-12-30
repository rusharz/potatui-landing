<script lang="ts">
	import Backdrop from '#lib/Backdrop.svelte';
	import Bench from '#lib/Bench.svelte';
	import Install from '#lib/Install.svelte';
	import Mini from '#lib/Mini.svelte';
	import Potato from '#lib/Potato.svelte';
	import ThemePicker from '#lib/ThemePicker.svelte';
	import Wordmark from '#lib/Wordmark.svelte';

	const repo = 'https://github.com/rezzadtyp/potatui';
	const title = 'potatui: a mouse-first code editor for the terminal';
	const description = 'Click, drag, scroll and right-click as you would in a desktop editor, with the shortcuts you already know. About 8 MB of memory. Works with Zed extensions.';

	const keys = [
		['Ctrl+P', 'go to a file'], ['F1', 'command palette'],
		['Ctrl+S', 'save'], ['Ctrl+W', 'close the tab'],
		['Ctrl+F', 'find in this file'], ['Ctrl+Alt+F', 'find in all files'],
		['Ctrl+/', 'toggle comment'], ['Ctrl+Space', 'suggestions'],
		['F12', 'go to definition'], ['F2', 'rename symbol'],
		['Ctrl+B', 'sidebar'], ['Ctrl+`', 'terminal'],
		['Ctrl+\\', 'split the editor'], ['F5', 'build the project']
	];
	const servers = [
		['Rust', 'rust-analyzer'], ['C, C++', 'clangd'], ['Go', 'gopls'], ['Python', 'pyright-langserver'],
		['JavaScript, TypeScript', 'typescript-language-server'], ['Lua', 'lua-language-server'], ['Zig', 'zls'], ['TOML', 'taplo'], ['Blood', 'blood']
	];
</script>

<svelte:head>
	<title>{title}</title>
	<meta name="description" content={description} />
	<meta property="og:type" content="website" />
	<meta property="og:title" content={title} />
	<meta property="og:description" content={description} />
</svelte:head>

<!-- Rough edges for the stamps, tab lines and bars. -->
<svg width="0" height="0" class="absolute" aria-hidden="true">
	{#each [{ id: 'ink-a', seed: 7 }, { id: 'ink-b', seed: 23 }] as { id, seed }}
		<filter {id} x="-10%" y="-25%" width="120%" height="150%">
			<feTurbulence type="fractalNoise" baseFrequency="0.06 0.09" numOctaves="2" {seed} result="n" />
			<feDisplacementMap in="SourceGraphic" in2="n" scale="4" xChannelSelector="R" yChannelSelector="G" />
		</filter>
	{/each}
</svg>

<div class="relative isolate">
<Backdrop />
<div class="mx-auto max-w-[1248px] px-6">
	<nav class="flex justify-end gap-6 pt-6 text-dust" aria-label="Project">
		<a class="hover:text-skin" href="{repo}#readme">docs</a>
		<a class="hover:text-skin" href="{repo}/releases">releases</a>
		<a class="hover:text-skin" href={repo}>GitHub</a>
	</nav>

	<main>
		<header class="pt-8 pb-10 lg:pt-10">
			<div class="grid items-center gap-x-10 gap-y-8 lg:grid-cols-[minmax(0,1fr)_400px]">
				<div class="order-2 lg:order-1">
					<h1><Wordmark /></h1>
					<p class="mt-11 max-w-[64ch] leading-[1.75]">
						a <span class="stamp">mouse-first</span> code editor for the terminal.<br class="max-sm:hidden" />
						click, drag, scroll and <span class="stamp">right-click</span> anything.<br class="max-sm:hidden" />
						about <span class="stamp">8 MB</span> of memory. takes <span class="stamp">Zed extensions</span>.<br class="max-sm:hidden" />
						no modes to learn.
					</p>
					<p class="mt-6 max-w-[80ch] text-pretty text-dust"><span class="text-ember">young, version 0.1.0.</span> keep your work in Git, and expect rough edges.</p>
				</div>
				<div class="order-1 mx-auto w-full max-w-[260px] lg:order-2 lg:max-w-none"><Potato /></div>
			</div>
			<div class="mt-9"><Install /></div>
			<a class="star mt-7" href={repo}>
				<svg viewBox="0 0 11 11" width="22" height="22" fill="currentColor" shape-rendering="crispEdges" aria-hidden="true">
					<path d="M5 0h1v2h1v2h4v1h-1v1h-1v1h-1v2h1v2h-2v-1h-1v-1h-1v1h-1v1h-2v-2h1v-2h-1v-1h-1v-1h-1v-1h4v-2h1z" />
				</svg>
				Star on GitHub
			</a>
			<p class="mt-6 text-dust">64-bit Linux on Intel or AMD. no builds for macOS, Windows or ARM yet.</p>
		</header>

		<section class="band">
			<div>
				<h2>Made for the mouse</h2>
				<p class="mt-3 max-w-[60ch] text-dust">everything you can see, you can click. dividers drag, tabs close, and a right-click shows what a thing can do.</p>
				<p class="mt-4 max-w-[60ch] text-dust">this is a small copy that runs in the page. the real one runs in your terminal.</p>
			</div>
			<div class="min-w-0"><Mini /></div>
		</section>

		<section class="band">
			<div>
				<h2>Light and quick</h2>
				<p class="mt-3 max-w-[60ch] text-dust"><span class="stamp">4.7×</span> faster than Zed from key press to screen, in a 40 KB file.</p>
				<p class="mt-4 max-w-[60ch] text-dust">by itself, potatui uses about 8 MB with a small file open and 30 MB with a 20 MB file. your terminal's memory comes on top.</p>
			</div>
			<div class="min-w-0"><Bench /></div>
		</section>

		<section class="band">
			<div>
				<h2>Themes</h2>
				<p class="mt-3 max-w-[60ch] text-dust">six come with it. <span class="text-skin">Alt+T</span> tries them on.</p>
				<p class="mt-4 max-w-[60ch] text-dust">for more, press <span class="text-skin">Ctrl+Shift+X</span> and install themes, languages and snippets from <a class="link" href="https://zed.dev/extensions">Zed's marketplace</a>.</p>
			</div>
			<div class="min-w-0"><ThemePicker /></div>
		</section>

		<section class="band">
			<div>
				<h2>Keys you know</h2>
				<p class="mt-3 max-w-[60ch] text-dust">the mouse is optional. <span class="text-skin">Alt+/</span> lists every shortcut, and you can change any of them or bring your Zed keymap.</p>
			</div>
			<dl class="grid lg:-mt-2 gap-x-12 sm:grid-cols-2">
				{#each keys as [key, what]}
					<div class="flex justify-between gap-4 border-b border-crust/70 py-2"><dt class="order-2 text-ember">{key}</dt><dd>{what}</dd></div>
				{/each}
			</dl>
		</section>

		<section class="band">
			<div>
				<h2>Language servers</h2>
				<p class="mt-3 max-w-[60ch] text-dust">completions, errors, go to definition and rename. install the server for your language, and potatui starts it when you open a file.</p>
			</div>
			<dl class="grid lg:-mt-2 content-start gap-x-12 sm:grid-cols-2">
				{#each servers as [language, server]}
					<div class="flex flex-wrap justify-between gap-x-4 border-b border-crust/70 py-2"><dt>{language}</dt><dd class="text-dust">{server}</dd></div>
				{/each}
			</dl>
		</section>

		<section class="band">
			<div><h2>Before you start</h2></div>
			<ul class="grid max-w-[76ch] gap-4 text-dust">
				<li><span class="text-skin">deleting a file is permanent.</span> it doesn't go to the trash.</li>
				<li><span class="text-skin">extensions can run programs and download files</span> unless you turn that off. install only what you trust.</li>
				<li><span class="text-skin">some terminals keep shortcuts for themselves.</span> if one does nothing, press F1 and type what you want.</li>
				<li><span class="text-skin">images look best in kitty or Ghostty.</span> other terminals show them as coloured blocks.</li>
			</ul>
		</section>
	</main>

	<footer class="flex flex-wrap justify-between gap-x-10 gap-y-3 border-t border-crust py-8 text-dust">
		<p>MIT licensed. written in <a class="link" href="https://blood-lang.org">Blood</a>.</p>
		<p>found a bug? <a class="link" href="{repo}/issues">open an issue</a></p>
	</footer>
</div>
</div>

<style>
	.star { position: relative; z-index: 0; display: inline-flex; align-items: center; gap: 12px; padding: 10px 20px; font-weight: 700; color: var(--color-soil); }
	.star::before { content: ''; position: absolute; inset: 0; z-index: -1; background: var(--color-red); filter: url(#ink-a); transition: background-color 0.15s; }
	.star:hover::before { background: var(--color-ember); }
	.star:active { translate: 0 1px; }
</style>

<script lang="ts">
	import Copy from './Copy.svelte';
	import Tabs from './Tabs.svelte';

	const url = 'https://raw.githubusercontent.com/rezzadtyp/potatui/main/install.sh';
	const ways: Record<string, { lines: string[]; note: string }> = {
		install: { lines: [`curl -fsSL ${url} | bash`], note: 'goes in ~/.local/bin, without sudo. run it again to update.' },
		uninstall: { lines: [`curl -fsSL ${url} | bash -s -- --uninstall`], note: 'keeps your settings and extensions in ~/.config/potatui.' },
		'from source': {
			lines: ['git clone https://github.com/rezzadtyp/potatui.git', 'cd potatui', 'blood build -o ./potatui'],
			note: 'needs Git, Clang 16 or newer, and Blood 0.0.26.'
		}
	};
	let way = $state('install');
	const now = $derived(ways[way]);
</script>

<Tabs items={Object.keys(ways)} bind:value={way} label="Ways to install" />
<div class="mt-4 flex max-w-[1000px] items-start justify-between gap-6 bg-pit px-5 py-4">
	<code class="min-w-0 wrap-anywhere">
		{#each now.lines as line}
			<span class="block">{#each line.split(/(https:\S+)/) as part}<span class={part.startsWith('https:') ? 'text-ember' : ''}>{part}</span>{/each}</span>
		{/each}
	</code>
	<Copy text={now.lines.join('\n')} />
</div>
<p class="mt-3 text-dust">{now.note}</p>

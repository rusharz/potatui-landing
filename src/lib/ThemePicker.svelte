<script lang="ts">
	import Code from './Code.svelte';
	import Tabs from './Tabs.svelte';
	import { cssOf, themes } from './themes';

	const short = (n: string) => n.replace('Potatui ', '');
	let pick = $state('Rose');
	const theme = $derived(themes.find((t) => short(t.name) === pick)!);
	const sample = [
		'/// What a click on the potato does.',
		'pub fn Potato.poke(mut p: Potato, times: u64) -> str {',
		'    let mood = if times > 3 { "mashed" } else { "fine" }',
		'    p.eyes.push(Eye { open: true, size: 2 })',
		'    return mood',
		'}'
	];
</script>

<Tabs items={themes.map((t) => short(t.name))} bind:value={pick} label="Themes" />
<div class="mt-6 overflow-x-auto bg-(--bg) py-4 text-(--fg) transition-colors" style={cssOf(theme)} role="region" aria-label="Code in {theme.name}">
	{#each sample as line, i}
		<div class="flex w-max min-w-full whitespace-pre pr-5 {i === 2 ? 'bg-(--line)' : ''}">
			<span class="mr-5 w-10 shrink-0 text-right select-none {i === 2 ? 'text-(--activeNumber)' : 'text-(--lineNumber)'}">{i + 1}</span><span><Code {line} /></span>
		</div>
	{/each}
</div>
<p class="mt-5 text-dust">or in <span class="text-skin">~/.config/potatui/settings.toml</span>, which applies when you save:</p>
<pre class="mt-3 overflow-x-auto"><code>theme <span class="text-stone">=</span> <span class="text-straw">"{theme.name}"</span>

<span class="text-stone">[colors]</span>
accent <span class="text-stone">=</span> <span class="text-straw">"#ff8800"</span>  <span class="text-stone"># your own, on top of the theme</span></code></pre>

<script lang="ts">
	let { items, value = $bindable(), label }: { items: string[]; value: string; label: string } = $props();
</script>

<div role="group" aria-label={label} class="flex flex-wrap gap-x-6 gap-y-3">
	{#each items as item}
		<button type="button" aria-pressed={value === item} onclick={() => (value = item)}
			class="tab relative pb-1.5 text-[15px] uppercase tracking-wide {value === item ? 'text-skin' : 'text-dust hover:text-skin'}">
			{item}
		</button>
	{/each}
</div>

<style>
	.tab::after { content: ''; position: absolute; inset: auto 0 0; height: 1px; background: var(--color-stone); }
	.tab[aria-pressed='true']::after { height: 3px; background: var(--color-red); filter: url(#ink-b); }
</style>

<script lang="ts">
	let { text }: { text: string } = $props();
	let state = $state<'copy' | 'copied' | 'select it to copy'>('copy');
	let timer: ReturnType<typeof setTimeout>;
	async function copy() {
		try { await navigator.clipboard.writeText(text); state = 'copied'; } catch { state = 'select it to copy'; }
		clearTimeout(timer);
		timer = setTimeout(() => (state = 'copy'), 1800);
	}
</script>

<button type="button" onclick={copy} class="shrink-0 hover:text-skin {state === 'copied' ? 'text-ember' : 'text-dust'}">
	<span aria-live="polite">{state}</span>
</button>

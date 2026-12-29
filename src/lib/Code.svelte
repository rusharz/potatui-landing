<script lang="ts">
	import { highlight } from './highlight';
	let { line }: { line: string } = $props();
</script>

{#each highlight(line) as t}<span style="color:var(--s-{t.kind})" class={{ italic: t.kind === 'comment' }}>{t.text}</span>{/each}

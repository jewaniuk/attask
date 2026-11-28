<script lang="ts">
    import { splitCode } from "../lib/title";

    /** A task or project title with its backtick runs shown as in-line code. Args: title: the raw title. */
    let { title }: { title: string } = $props();

    let parts = $derived(splitCode(title));
</script>

{#each parts as part, i (i)}{#if part.code}<code>{part.text}</code>{:else}{part.text}{/if}{/each}

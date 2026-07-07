<script lang="ts">
	let {
		items
	}: {
		items: { label: string; href?: string }[];
	} = $props();
</script>

<nav class="breadcrumb" aria-label="Breadcrumb">
	{#each items as item, i}
		{#if i > 0}
			<span class="separator">›</span>
		{/if}

		{#if item.href && i < items.length - 1}
			<a href={item.href} class="crumb-link">{item.label}</a>
		{:else}
			<span class="crumb-current">{item.label}</span>
		{/if}
	{/each}
</nav>

<style>
	.breadcrumb {
		display: flex;
		align-items: center;
		gap: 6px;
		font-size: 0.8rem;
		color: var(--text-secondary);
	}

	.separator {
		color: var(--text-secondary);
		user-select: none;
	}

	.crumb-link {
		color: var(--text-secondary);
		text-decoration: none;
	}

	.crumb-link:hover {
		color: var(--primary);
		text-decoration: underline;
	}

	.crumb-current {
		color: var(--text);
		font-weight: 500;
	}
</style>

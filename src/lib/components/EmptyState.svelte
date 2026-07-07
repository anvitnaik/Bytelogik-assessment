<script lang="ts">
	let {
		title,
		message = '',
		icon = '📭'
	}: {
		title: string;
		message?: string;
		icon?: string;
	} = $props();
</script>

<div class="empty-state">
	<span class="empty-icon">{icon}</span>
	<h3 class="empty-title">{title}</h3>
	{#if message}
		<p class="empty-msg">{message}</p>
	{/if}
</div>

<style>
	.empty-state {
		display: flex;
		flex-direction: column;
		align-items: center;
		justify-content: center;
		padding: 48px 24px;
		text-align: center;
		background: var(--bg);
		border-radius: var(--radius);
		border: 1px dashed var(--border);
	}

	.empty-icon {
		font-size: 3rem;
		margin-bottom: 12px;
	}

	.empty-title {
		font-size: 1.05rem;
		font-weight: 600;
		margin-bottom: 4px;
	}

	.empty-msg {
		font-size: 0.875rem;
		color: var(--text-secondary);
		max-width: 320px;
	}
</style>

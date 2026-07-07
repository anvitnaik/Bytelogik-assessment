<script lang="ts">
	let {
		title,
		value,
		icon = '',
		trend = ''
	}: {
		title: string;
		value: string | number;
		icon?: string;
		trend?: string;
	} = $props();
</script>

<div class="stat-card">
	{#if icon}
		<span class="stat-icon">{icon}</span>
	{/if}
	<div class="stat-value">{value}</div>
	<div class="stat-title">{title}</div>
	{#if trend}
		<div class="stat-trend">{trend}</div>
	{/if}
</div>

<style>
	.stat-card {
		background: var(--surface);
		border: 1px solid var(--border);
		border-radius: var(--radius);
		padding: 20px;
		box-shadow: var(--shadow);
		display: flex;
		flex-direction: column;
		gap: 2px;
		transition: transform 0.2s ease, box-shadow 0.2s ease;
	}

	.stat-card:hover {
		transform: translateY(-2px);
		box-shadow: var(--shadow-md);
	}

	.stat-icon {
		font-size: 1.6rem;
		margin-bottom: 4px;
	}

	.stat-value {
		font-size: 1.8rem;
		font-weight: 700;
		line-height: 1.2;
	}

	.stat-title {
		font-size: 0.85rem;
		color: var(--text-secondary);
		font-weight: 500;
	}

	.stat-trend {
		font-size: 0.8rem;
		color: var(--success);
		font-weight: 500;
		margin-top: 4px;
	}
</style>

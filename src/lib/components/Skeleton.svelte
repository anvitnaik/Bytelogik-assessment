<script lang="ts">
	let { lines = 3, height = '16px' }: { lines?: number; height?: string } = $props();

	const widths = ['100%', '85%', '70%', '92%', '60%', '78%', '95%', '65%'];
</script>

<div class="skeleton-group">
	{#each Array(lines) as _, i}
		<div
			class="skeleton-line"
			style="height: {height}; width: {widths[i % widths.length]};"
		></div>
	{/each}
</div>

<style>
	.skeleton-group {
		display: flex;
		flex-direction: column;
		gap: 12px;
	}

	.skeleton-line {
		background: var(--border);
		border-radius: 4px;
		position: relative;
		overflow: hidden;
	}

	.skeleton-line::after {
		content: '';
		position: absolute;
		inset: 0;
		background: linear-gradient(
			90deg,
			transparent 0%,
			rgba(255, 255, 255, 0.15) 50%,
			transparent 100%
		);
		animation: shimmer 1.5s infinite;
	}

	@keyframes shimmer {
		0% {
			transform: translateX(-100%);
		}
		100% {
			transform: translateX(100%);
		}
	}
</style>

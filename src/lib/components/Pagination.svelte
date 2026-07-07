<script lang="ts">
	let {
		currentPage,
		totalPages,
		onchange
	}: {
		currentPage: number;
		totalPages: number;
		onchange: (page: number) => void;
	} = $props();

	let pages = $derived.by(() => {
		const result: number[] = [];
		let start = Math.max(1, currentPage - 2);
		let end = Math.min(totalPages, start + 4);
		start = Math.max(1, end - 4);

		for (let i = start; i <= end; i++) {
			result.push(i);
		}
		return result;
	});
</script>

{#if totalPages > 1}
	<div class="pagination">
		<button
			class="page-btn"
			disabled={currentPage === 1}
			onclick={() => onchange(currentPage - 1)}
		>
			‹ Prev
		</button>

		{#each pages as p}
			<button
				class="page-btn"
				class:active={p === currentPage}
				onclick={() => onchange(p)}
			>
				{p}
			</button>
		{/each}

		<button
			class="page-btn"
			disabled={currentPage === totalPages}
			onclick={() => onchange(currentPage + 1)}
		>
			Next ›
		</button>
	</div>
{/if}

<style>
	.pagination {
		display: flex;
		align-items: center;
		justify-content: center;
		gap: 4px;
		padding: 16px 0;
	}

	.page-btn {
		padding: 6px 12px;
		font-family: var(--font);
		font-size: 0.85rem;
		font-weight: 500;
		border: 1px solid var(--border);
		border-radius: var(--radius-sm);
		background: var(--surface);
		color: var(--text);
		cursor: pointer;
	}

	.page-btn:hover:not(:disabled):not(.active) {
		background: var(--bg);
	}

	.page-btn:disabled {
		opacity: 0.4;
		cursor: not-allowed;
	}

	.page-btn.active {
		background: var(--primary);
		color: #fff;
		border-color: var(--primary);
	}
</style>

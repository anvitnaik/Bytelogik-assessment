<script lang="ts">
	let {
		value,
		placeholder = 'Search...',
		oninput
	}: {
		value: string;
		placeholder?: string;
		oninput: (value: string) => void;
	} = $props();

	function handleInput(e: Event) {
		const target = e.target as HTMLInputElement;
		oninput(target.value);
	}

	function clear() {
		oninput('');
	}
</script>

<div class="search-bar">
	<span class="search-icon">🔍</span>
	<input
		type="text"
		{value}
		{placeholder}
		oninput={handleInput}
		class="search-input"
	/>
	{#if value}
		<button class="clear-btn" onclick={clear} aria-label="Clear search">×</button>
	{/if}
</div>

<style>
	.search-bar {
		position: relative;
		display: flex;
		align-items: center;
	}

	.search-icon {
		position: absolute;
		left: 12px;
		font-size: 0.85rem;
		pointer-events: none;
	}

	.search-input {
		padding-left: 36px;
		padding-right: 36px;
		border-radius: 20px;
		width: 100%;
	}

	.clear-btn {
		position: absolute;
		right: 8px;
		background: none;
		border: none;
		font-size: 1.2rem;
		color: var(--text-secondary);
		cursor: pointer;
		padding: 4px;
		line-height: 1;
		display: flex;
		align-items: center;
		justify-content: center;
	}

	.clear-btn:hover {
		color: var(--text);
	}
</style>

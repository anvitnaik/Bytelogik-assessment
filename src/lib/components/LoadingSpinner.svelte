<script lang="ts">
	let { size = '40px' }: { size?: string } = $props();
</script>

<div class="spinner-wrapper">
	<div class="spinner" style="width: {size}; height: {size};"></div>
</div>

<style>
	.spinner-wrapper {
		display: flex;
		align-items: center;
		justify-content: center;
		padding: 24px;
	}

	.spinner {
		border: 3px solid var(--border);
		border-top-color: var(--primary);
		border-radius: 50%;
		animation: spin 0.7s linear infinite;
	}

	@keyframes spin {
		to {
			transform: rotate(360deg);
		}
	}
</style>

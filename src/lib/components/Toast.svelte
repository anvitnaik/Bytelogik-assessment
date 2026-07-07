<script lang="ts">
	import { toasts } from '$lib/stores/toast';

	const colorMap: Record<string, string> = {
		success: 'var(--success)',
		error: 'var(--danger)',
		info: 'var(--primary)'
	};
</script>

<div class="toast-container">
	{#each $toasts as toast (toast.id)}
		<div class="toast" style="border-left-color: {colorMap[toast.type] || colorMap.info}">
			<span class="toast-msg">{toast.message}</span>
			<button class="toast-dismiss" onclick={() => toasts.dismiss(toast.id)}>×</button>
		</div>
	{/each}
</div>

<style>
	.toast-container {
		position: fixed;
		bottom: 20px;
		right: 20px;
		z-index: 1000;
		display: flex;
		flex-direction: column;
		gap: 10px;
		max-width: 380px;
	}

	.toast {
		display: flex;
		align-items: flex-start;
		gap: 10px;
		background: var(--surface);
		border: 1px solid var(--border);
		border-left: 4px solid var(--primary);
		border-radius: var(--radius-sm);
		padding: 12px 16px;
		box-shadow: var(--shadow-md);
		animation: slideIn 0.25s ease;
	}

	.toast-msg {
		flex: 1;
		font-size: 0.875rem;
		line-height: 1.4;
	}

	.toast-dismiss {
		background: none;
		border: none;
		font-size: 1.2rem;
		color: var(--text-secondary);
		cursor: pointer;
		padding: 0;
		line-height: 1;
		flex-shrink: 0;
	}

	.toast-dismiss:hover {
		color: var(--text);
	}

	@keyframes slideIn {
		from {
			opacity: 0;
			transform: translateX(40px);
		}
		to {
			opacity: 1;
			transform: translateX(0);
		}
	}

	@media (max-width: 480px) {
		.toast-container {
			left: 12px;
			right: 12px;
			max-width: none;
		}
	}
</style>

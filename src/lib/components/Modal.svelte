<script lang="ts">
	import type { Snippet } from 'svelte';

	let {
		show,
		title,
		onclose,
		onconfirm,
		confirmText = 'Confirm',
		danger = false,
		children
	}: {
		show: boolean;
		title: string;
		onclose: () => void;
		onconfirm?: () => void;
		confirmText?: string;
		danger?: boolean;
		children: Snippet;
	} = $props();

	function handleKeydown(e: KeyboardEvent) {
		if (e.key === 'Escape') onclose();
	}

	function handleBackdrop() {
		onclose();
	}
</script>

<svelte:window onkeydown={show ? handleKeydown : undefined} />

{#if show}
	<div class="modal-backdrop" onclick={handleBackdrop} role="presentation">
		<div class="modal-card" onclick={(e) => e.stopPropagation()} role="dialog" aria-modal="true">
			<div class="modal-header">
				<h3 class="modal-title">{title}</h3>
				<button class="modal-close" onclick={onclose} aria-label="Close">×</button>
			</div>

			<div class="modal-body">
				{@render children()}
			</div>

			<div class="modal-footer">
				<button class="btn btn-secondary" onclick={onclose}>Cancel</button>
				{#if onconfirm}
					<button
						class="btn {danger ? 'btn-danger' : 'btn-primary'}"
						onclick={onconfirm}
					>
						{confirmText}
					</button>
				{/if}
			</div>
		</div>
	</div>
{/if}

<style>
	.modal-backdrop {
		position: fixed;
		inset: 0;
		background: rgba(0, 0, 0, 0.5);
		display: flex;
		align-items: center;
		justify-content: center;
		z-index: 200;
		padding: 20px;
		animation: fadeIn 0.15s ease;
	}

	.modal-card {
		background: var(--surface);
		border: 1px solid var(--border);
		border-radius: var(--radius);
		box-shadow: var(--shadow-md);
		width: 100%;
		max-width: 480px;
		max-height: 85vh;
		display: flex;
		flex-direction: column;
		animation: scaleIn 0.15s ease;
	}

	.modal-header {
		display: flex;
		align-items: center;
		justify-content: space-between;
		padding: 20px 24px 0;
	}

	.modal-title {
		font-size: 1.1rem;
		font-weight: 600;
	}

	.modal-close {
		background: none;
		border: none;
		font-size: 1.4rem;
		color: var(--text-secondary);
		cursor: pointer;
		padding: 0;
		line-height: 1;
	}

	.modal-close:hover {
		color: var(--text);
	}

	.modal-body {
		padding: 20px 24px;
		overflow-y: auto;
	}

	.modal-footer {
		display: flex;
		justify-content: flex-end;
		gap: 10px;
		padding: 0 24px 20px;
	}

	@keyframes fadeIn {
		from { opacity: 0; }
		to { opacity: 1; }
	}

	@keyframes scaleIn {
		from {
			opacity: 0;
			transform: scale(0.95);
		}
		to {
			opacity: 1;
			transform: scale(1);
		}
	}
</style>

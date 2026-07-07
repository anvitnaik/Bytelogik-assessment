<script lang="ts">
	import { page } from '$app/stores';
</script>

<div class="error-page">
	<span class="emoji">♟️</span>
	<h1>{$page.status}</h1>
	<p class="message">
		{#if $page.status === 404}
			Page not found
		{:else}
			{$page.error?.message || 'Something went wrong'}
		{/if}
	</p>
	<p class="hint">The page you're looking for doesn't exist or has been moved.</p>
	<a href="/" class="btn">Back to Dashboard</a>
</div>

<style>
	.error-page {
		display: flex;
		flex-direction: column;
		align-items: center;
		justify-content: center;
		min-height: 60vh;
		text-align: center;
		padding: 2rem;
	}

	.emoji {
		font-size: 4rem;
		margin-bottom: 1rem;
	}

	h1 {
		font-size: 4rem;
		margin: 0;
		color: var(--text);
	}

	.message {
		font-size: 1.3rem;
		color: var(--text);
		margin: 0.5rem 0;
		font-weight: 500;
	}

	.hint {
		color: var(--text-secondary);
		margin: 0.25rem 0 1.5rem;
		font-size: 0.95rem;
	}

	.btn {
		display: inline-block;
		padding: 0.65rem 1.5rem;
		background: var(--primary);
		color: #fff;
		text-decoration: none;
		border-radius: var(--radius);
		font-weight: 500;
		font-size: 0.9rem;
		transition: background 0.15s;
	}

	.btn:hover {
		background: var(--primary-hover);
	}
</style>

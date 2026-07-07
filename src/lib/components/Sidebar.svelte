<script lang="ts">
	import { page } from '$app/stores';

	let { open, onclose }: { open: boolean; onclose: () => void } = $props();

	const links = [
		{ href: '/', label: 'Dashboard', icon: '📊' },
		{ href: '/players', label: 'Players', icon: '👥' },
		{ href: '/tournaments', label: 'Tournaments', icon: '🏆' }
	];

	function isActive(href: string, pathname: string) {
		if (href === '/') return pathname === '/';
		return pathname.startsWith(href);
	}

	function handleLinkClick() {
		if (window.innerWidth <= 768) {
			onclose();
		}
	}
</script>


{#if open}
	<div class="backdrop" onclick={onclose} role="presentation"></div>
{/if}

<aside class="sidebar" class:open>
	<nav class="sidebar-nav">
		{#each links as link}
			<a
				href={link.href}
				class="sidebar-link"
				class:active={isActive(link.href, $page.url.pathname)}
				onclick={handleLinkClick}
			>
				<span class="sidebar-icon">{link.icon}</span>
				{link.label}
			</a>
		{/each}
	</nav>
</aside>

<style>
	.sidebar {
		position: fixed;
		top: 60px;
		left: 0;
		bottom: 0;
		width: 240px;
		background: var(--surface);
		border-right: 1px solid var(--border);
		padding: 16px 12px;
		z-index: 90;
		overflow-y: auto;
		transition: transform 0.2s ease;
	}

	.sidebar-nav {
		display: flex;
		flex-direction: column;
		gap: 4px;
	}

	.sidebar-link {
		display: flex;
		align-items: center;
		gap: 10px;
		padding: 10px 14px;
		border-radius: var(--radius-sm);
		font-size: 0.9rem;
		font-weight: 500;
		color: var(--text-secondary);
		text-decoration: none;
	}

	.sidebar-link:hover {
		color: var(--text);
		background: var(--bg);
		text-decoration: none;
	}

	.sidebar-link.active {
		color: var(--primary);
		background: var(--primary-light);
		font-weight: 600;
	}

	.sidebar-icon {
		font-size: 1.1rem;
		width: 24px;
		text-align: center;
	}

	.backdrop {
		display: none;
	}

	@media (max-width: 768px) {
		.sidebar {
			transform: translateX(-100%);
			box-shadow: var(--shadow-md);
		}

		.sidebar.open {
			transform: translateX(0);
		}

		.backdrop {
			display: block;
			position: fixed;
			inset: 0;
			background: rgba(0, 0, 0, 0.4);
			z-index: 85;
		}
	}
</style>

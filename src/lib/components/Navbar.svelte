<script lang="ts">
	import { page } from '$app/stores';
	import { theme, toggleTheme } from '$lib/stores/theme';

	let { sidebarOpen, ontogglesidebar }: { sidebarOpen: boolean; ontogglesidebar: () => void } =
		$props();

	const links = [
		{ href: '/', label: 'Dashboard' },
		{ href: '/players', label: 'Players' },
		{ href: '/tournaments', label: 'Tournaments' }
	];

	function isActive(href: string, pathname: string) {
		if (href === '/') return pathname === '/';
		return pathname.startsWith(href);
	}
</script>

<nav class="navbar">
	<div class="navbar-left">
		<button class="hamburger" onclick={ontogglesidebar} aria-label="Toggle menu">
			{#if sidebarOpen}✕{:else}☰{/if}
		</button>
		<a href="/" class="logo">♔ Chess Manager</a>
	</div>

	<div class="navbar-center">
		{#each links as link}
			<a
				href={link.href}
				class="nav-link"
				class:active={isActive(link.href, $page.url.pathname)}
			>
				{link.label}
			</a>
		{/each}
	</div>

	<div class="navbar-right">
		<button class="theme-toggle" onclick={toggleTheme} aria-label="Toggle dark mode">
			{$theme === 'light' ? '🌙' : '☀️'}
		</button>
	</div>
</nav>

<style>
	.navbar {
		position: fixed;
		top: 0;
		left: 0;
		right: 0;
		height: 60px;
		z-index: 100;
		display: flex;
		align-items: center;
		justify-content: space-between;
		padding: 0 20px;
		background: var(--surface);
		border-bottom: 1px solid var(--border);
		box-shadow: var(--shadow);
	}

	.navbar-left {
		display: flex;
		align-items: center;
		gap: 12px;
	}

	.logo {
		font-size: 1.15rem;
		font-weight: 700;
		color: var(--text);
		text-decoration: none;
	}

	.logo:hover {
		text-decoration: none;
		color: var(--primary);
	}

	.hamburger {
		display: none;
		background: none;
		border: none;
		font-size: 1.3rem;
		cursor: pointer;
		padding: 4px;
		color: var(--text);
	}

	.navbar-center {
		display: flex;
		gap: 4px;
	}

	.nav-link {
		padding: 8px 16px;
		border-radius: var(--radius-sm);
		font-size: 0.875rem;
		font-weight: 500;
		color: var(--text-secondary);
		text-decoration: none;
	}

	.nav-link:hover {
		color: var(--text);
		background: var(--bg);
		text-decoration: none;
	}

	.nav-link.active {
		color: var(--primary);
		background: var(--primary-light);
	}

	.navbar-right {
		display: flex;
		align-items: center;
	}

	.theme-toggle {
		background: none;
		border: 1px solid var(--border);
		border-radius: var(--radius-sm);
		padding: 6px 10px;
		font-size: 1.1rem;
		cursor: pointer;
		line-height: 1;
	}

	.theme-toggle:hover {
		background: var(--bg);
	}

	@media (max-width: 768px) {
		.hamburger {
			display: block;
		}

		.navbar-center {
			display: none;
		}
	}
</style>

<script lang="ts">
	import type { Snippet } from 'svelte';
	import '../app.css';
	import Navbar from '$lib/components/Navbar.svelte';
	import Sidebar from '$lib/components/Sidebar.svelte';
	import Toast from '$lib/components/Toast.svelte';

	let { children }: { children: Snippet } = $props();

	let sidebarOpen = $state(false);

	function toggleSidebar() {
		sidebarOpen = !sidebarOpen;
	}

	function closeSidebar() {
		sidebarOpen = false;
	}
</script>

<div class="app-layout">
	<Navbar sidebarOpen={sidebarOpen} ontogglesidebar={toggleSidebar} />
	<Sidebar open={sidebarOpen} onclose={closeSidebar} />

	<main class="main-content" class:sidebar-open={sidebarOpen}>
		{@render children()}
	</main>
</div>

<Toast />

<style>
	.app-layout {
		min-height: 100vh;
		background: var(--bg);
	}

	.main-content {
		margin-left: 240px;
		padding: 2rem;
		padding-top: calc(60px + 2rem);
		min-height: 100vh;
		transition: margin-left 0.2s ease;
	}

	@media (max-width: 768px) {
		.main-content {
			margin-left: 0;
			padding: 1rem;
			padding-top: calc(60px + 1rem);
		}
	}
</style>

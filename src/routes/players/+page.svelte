<script lang="ts">
	import type { Player } from '$lib/types';
	import Breadcrumb from '$lib/components/Breadcrumb.svelte';
	import SearchBar from '$lib/components/SearchBar.svelte';
	import Pagination from '$lib/components/Pagination.svelte';
	import EmptyState from '$lib/components/EmptyState.svelte';
	import Modal from '$lib/components/Modal.svelte';
	import { goto, invalidateAll } from '$app/navigation';
	import { toasts } from '$lib/stores/toast';
	import { exportToCsv, formatDate } from '$lib/utils/format';

	let { data } = $props();

	let showDeleteModal = $state(false);
	let playerToDelete = $state<Player | null>(null);
	let deleting = $state(false);

	function handleSearch(value: string) {
		const params = new URLSearchParams();
		if (value) params.set('search', value);
		params.set('sort', data.sort);
		params.set('order', data.order);
		goto(`/players?${params.toString()}`);
	}

	function handleSort(e: Event) {
		const select = e.target as HTMLSelectElement;
		const params = new URLSearchParams();
		if (data.search) params.set('search', data.search);
		params.set('sort', select.value);
		params.set('order', data.order);
		goto(`/players?${params.toString()}`);
	}

	function handlePageChange(page: number) {
		const params = new URLSearchParams();
		if (data.search) params.set('search', data.search);
		params.set('sort', data.sort);
		params.set('order', data.order);
		params.set('page', String(page));
		goto(`/players?${params.toString()}`);
	}

	function confirmDelete(player: Player) {
		playerToDelete = player;
		showDeleteModal = true;
	}

	async function deletePlayer() {
		if (!playerToDelete) return;
		deleting = true;
		try {
			const res = await fetch(`/api/players/${playerToDelete.id}`, { method: 'DELETE' });
			if (res.ok) {
				toasts.success(`${playerToDelete.name} has been removed`);
				showDeleteModal = false;
				playerToDelete = null;
				await invalidateAll();
			} else {
				const err = await res.json();
				toasts.error(err.error || 'Failed to delete player');
			}
		} catch {
			toasts.error('Something went wrong');
		} finally {
			deleting = false;
		}
	}

	function handleExport() {
		if (!data.players?.length) return;
		const rows = data.players.map((p: Player) => ({
			Name: p.name,
			Email: p.email,
			Rating: p.rating,
			Country: p.country,
			Age: p.age,
			'Date Added': formatDate(p.created_at)
		}));
		exportToCsv(rows, 'players');
		toasts.info('CSV exported');
	}
</script>

<Breadcrumb items={[{ label: 'Dashboard', href: '/' }, { label: 'Players' }]} />

<div class="players-page">
	<div class="page-header">
		<div>
			<h1>Players</h1>
			<p class="subtitle">{data.total} player{data.total !== 1 ? 's' : ''} total</p>
		</div>
		<button class="btn btn-primary" onclick={() => goto('/players/new')}>+ Add Player</button>
	</div>

	<div class="toolbar">
		<SearchBar value={data.search} placeholder="Search players..." oninput={handleSearch} />
		<div class="toolbar-right">
			<select class="sort-select" value={data.sort} onchange={handleSort}>
				<option value="created_at">Date Added</option>
				<option value="name">Name</option>
				<option value="rating">Rating</option>
				<option value="age">Age</option>
			</select>
			<button class="btn btn-outline" onclick={handleExport} title="Export CSV">📥 Export</button>
		</div>
	</div>

	{#if data.players && data.players.length > 0}
		<div class="table-wrapper">
			<table>
				<thead>
					<tr>
						<th>Name</th>
						<th>Email</th>
						<th>Rating</th>
						<th>Country</th>
						<th>Age</th>
						<th>Actions</th>
					</tr>
				</thead>
				<tbody>
					{#each data.players as player (player.id)}
						<tr>
							<td class="name-cell">{player.name}</td>
							<td>{player.email}</td>
							<td><span class="rating-badge">{player.rating}</span></td>
							<td>{player.country}</td>
							<td>{player.age}</td>
							<td class="actions-cell">
								<button
									class="btn-icon"
									onclick={() => goto(`/players/${player.id}/edit`)}
									title="Edit"
								>✏️</button>
								<button
									class="btn-icon danger"
									onclick={() => confirmDelete(player)}
									title="Delete"
								>🗑️</button>
							</td>
						</tr>
					{/each}
				</tbody>
			</table>
		</div>

		{#if data.totalPages > 1}
			<Pagination
				currentPage={data.page}
				totalPages={data.totalPages}
				onchange={handlePageChange}
			/>
		{/if}
	{:else}
		<EmptyState
			title="No players found"
			message={data.search ? 'Try a different search term.' : 'Add your first player to get started.'}
		/>
	{/if}
</div>

<Modal
	show={showDeleteModal}
	title="Delete Player"
	onclose={() => { showDeleteModal = false; playerToDelete = null; }}
	onconfirm={deletePlayer}
>
	<p>Are you sure you want to delete <strong>{playerToDelete?.name}</strong>? This action cannot be undone.</p>
</Modal>

<style>
	.players-page {
		max-width: 1100px;
	}

	.page-header {
		display: flex;
		justify-content: space-between;
		align-items: flex-start;
		margin-bottom: 1.25rem;
		flex-wrap: wrap;
		gap: 1rem;
	}

	.page-header h1 {
		margin: 0;
		font-size: 1.75rem;
		color: var(--text);
	}

	.subtitle {
		margin: 0.25rem 0 0;
		color: var(--text-secondary);
		font-size: 0.9rem;
	}

	.toolbar {
		display: flex;
		gap: 0.75rem;
		margin-bottom: 1.25rem;
		align-items: center;
		flex-wrap: wrap;
	}

	.toolbar-right {
		display: flex;
		gap: 0.5rem;
		margin-left: auto;
	}

	.sort-select {
		padding: 0.5rem 0.75rem;
		border: 1px solid var(--border);
		border-radius: var(--radius-sm);
		background: var(--surface);
		color: var(--text);
		font-size: 0.85rem;
		font-family: var(--font);
	}

	.table-wrapper {
		background: var(--surface);
		border-radius: var(--radius);
		box-shadow: var(--shadow);
		overflow-x: auto;
		margin-bottom: 1.25rem;
	}

	table {
		width: 100%;
		border-collapse: collapse;
	}

	th, td {
		padding: 0.75rem 1rem;
		text-align: left;
		font-size: 0.9rem;
	}

	th {
		background: var(--bg);
		color: var(--text-secondary);
		font-weight: 600;
		font-size: 0.8rem;
		text-transform: uppercase;
		letter-spacing: 0.03em;
		border-bottom: 1px solid var(--border);
	}

	td {
		border-bottom: 1px solid var(--border);
		color: var(--text);
	}

	tr:last-child td {
		border-bottom: none;
	}

	.name-cell {
		font-weight: 500;
	}

	.rating-badge {
		background: var(--primary-light);
		color: var(--primary);
		padding: 0.15rem 0.5rem;
		border-radius: 999px;
		font-size: 0.85rem;
		font-weight: 600;
	}

	.actions-cell {
		display: flex;
		gap: 0.25rem;
	}

	.btn-icon {
		background: none;
		border: none;
		cursor: pointer;
		padding: 0.35rem;
		border-radius: var(--radius-sm);
		font-size: 0.95rem;
		transition: background 0.15s;
	}

	.btn-icon:hover {
		background: var(--border);
	}

	.btn-icon.danger:hover {
		background: var(--danger-light);
	}

	.btn {
		padding: 0.55rem 1.1rem;
		border: none;
		border-radius: var(--radius);
		font-size: 0.9rem;
		font-weight: 500;
		cursor: pointer;
		font-family: var(--font);
		transition: background 0.15s;
	}

	.btn-primary {
		background: var(--primary);
		color: #fff;
	}

	.btn-primary:hover {
		background: var(--primary-hover);
	}

	.btn-outline {
		background: var(--surface);
		color: var(--text);
		border: 1px solid var(--border);
	}

	.btn-outline:hover {
		background: var(--border);
	}
</style>

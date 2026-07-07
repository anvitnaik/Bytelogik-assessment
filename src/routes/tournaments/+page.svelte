<script lang="ts">
	import type { Tournament } from '$lib/types';
	import Breadcrumb from '$lib/components/Breadcrumb.svelte';
	import EmptyState from '$lib/components/EmptyState.svelte';
	import Modal from '$lib/components/Modal.svelte';
	import { goto, invalidateAll } from '$app/navigation';
	import { toasts } from '$lib/stores/toast';
	import { formatDate, getStatusColor } from '$lib/utils/format';

	let { data }: { data: { tournaments: Tournament[] } } = $props();

	let showDeleteModal = $state(false);
	let tournamentToDelete = $state<Tournament | null>(null);

	function confirmDelete(tournament: Tournament) {
		tournamentToDelete = tournament;
		showDeleteModal = true;
	}

	async function deleteTournament() {
		if (!tournamentToDelete) return;
		try {
			const res = await fetch(`/api/tournaments/${tournamentToDelete.id}`, { method: 'DELETE' });
			if (res.ok) {
				toasts.success(`${tournamentToDelete.name} deleted`);
				showDeleteModal = false;
				tournamentToDelete = null;
				await invalidateAll();
			} else {
				const err = await res.json();
				toasts.error(err.error || 'Failed to delete tournament');
			}
		} catch {
			toasts.error('Something went wrong');
		}
	}
</script>

<Breadcrumb items={[{ label: 'Dashboard', href: '/' }, { label: 'Tournaments' }]} />

<div class="tournaments-page">
	<div class="page-header">
		<div>
			<h1>Tournaments</h1>
			<p class="subtitle">{data.tournaments?.length || 0} tournament{(data.tournaments?.length || 0) !== 1 ? 's' : ''}</p>
		</div>
		<button class="btn btn-primary" onclick={() => goto('/tournaments/new')}>+ Create Tournament</button>
	</div>

	{#if data.tournaments && data.tournaments.length > 0}
		<div class="cards-grid">
			{#each data.tournaments as tournament (tournament.id)}
				<div class="tournament-card">
					<div class="card-header">
						<h3>{tournament.name}</h3>
						<span class="status-badge" style="background: {getStatusColor(tournament.status)}20; color: {getStatusColor(tournament.status)}">
							{tournament.status}
						</span>
					</div>
					<div class="card-body">
						<p class="location">📍 {tournament.location}</p>
						<p class="dates">📅 {formatDate(tournament.start_date)} — {formatDate(tournament.end_date)}</p>
						<p class="player-count">👥 {tournament.player_count ?? 0} / {tournament.max_players} players</p>
					</div>
					<div class="card-actions">
						<a href="/tournaments/{tournament.id}" class="btn btn-view">View Details</a>
						<button class="btn-icon danger" onclick={() => confirmDelete(tournament)} title="Delete">🗑️</button>
					</div>
				</div>
			{/each}
		</div>
	{:else}
		<EmptyState title="No tournaments yet" message="Create your first tournament to get started." />
	{/if}
</div>

<Modal
	show={showDeleteModal}
	title="Delete Tournament"
	onclose={() => { showDeleteModal = false; tournamentToDelete = null; }}
	onconfirm={deleteTournament}
>
	<p>Delete <strong>{tournamentToDelete?.name}</strong>? This will also remove all associated matches and player enrollments.</p>
</Modal>

<style>
	.tournaments-page {
		max-width: 1100px;
	}

	.page-header {
		display: flex;
		justify-content: space-between;
		align-items: flex-start;
		margin-bottom: 1.5rem;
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

	.cards-grid {
		display: grid;
		grid-template-columns: repeat(auto-fill, minmax(320px, 1fr));
		gap: 1rem;
	}

	.tournament-card {
		background: var(--surface);
		border-radius: var(--radius);
		box-shadow: var(--shadow);
		padding: 1.25rem;
		display: flex;
		flex-direction: column;
		transition: box-shadow 0.15s;
	}

	.tournament-card:hover {
		box-shadow: var(--shadow-md);
	}

	.card-header {
		display: flex;
		justify-content: space-between;
		align-items: flex-start;
		gap: 0.5rem;
		margin-bottom: 0.75rem;
	}

	.card-header h3 {
		margin: 0;
		font-size: 1.1rem;
		color: var(--text);
	}

	.status-badge {
		padding: 0.2rem 0.6rem;
		border-radius: 999px;
		font-size: 0.75rem;
		font-weight: 600;
		text-transform: capitalize;
		white-space: nowrap;
	}

	.card-body {
		flex: 1;
		margin-bottom: 0.75rem;
	}

	.card-body p {
		margin: 0.3rem 0;
		font-size: 0.88rem;
		color: var(--text-secondary);
	}

	.card-actions {
		display: flex;
		justify-content: space-between;
		align-items: center;
		padding-top: 0.75rem;
		border-top: 1px solid var(--border);
	}

	.btn {
		padding: 0.5rem 1.1rem;
		border: none;
		border-radius: var(--radius);
		font-size: 0.9rem;
		font-weight: 500;
		cursor: pointer;
		font-family: var(--font);
		text-decoration: none;
		transition: background 0.15s;
	}

	.btn-primary {
		background: var(--primary);
		color: #fff;
	}

	.btn-primary:hover {
		background: var(--primary-hover);
	}

	.btn-view {
		background: var(--primary-light);
		color: var(--primary);
		font-size: 0.85rem;
	}

	.btn-view:hover {
		background: var(--primary);
		color: #fff;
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

	.btn-icon.danger:hover {
		background: var(--danger-light);
	}
</style>

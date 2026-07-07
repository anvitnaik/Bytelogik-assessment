<script lang="ts">
	import type { DashboardStats } from '$lib/types';
	import Breadcrumb from '$lib/components/Breadcrumb.svelte';
	import StatCard from '$lib/components/StatCard.svelte';
	import EmptyState from '$lib/components/EmptyState.svelte';
	import { formatDateTime } from '$lib/utils/format';
	import { goto } from '$app/navigation';

	let { data }: { data: { stats: DashboardStats } } = $props();
</script>

<Breadcrumb items={[{ label: 'Dashboard' }]} />

<div class="dashboard">
	<div class="page-header">
		<h1>Dashboard</h1>
		<p class="subtitle">Overview of your chess tournament system</p>
	</div>

	<div class="stats-grid">
		<StatCard title="Total Players" value={String(data.stats.total_players)} icon="👥" />
		<StatCard title="Total Tournaments" value={String(data.stats.total_tournaments)} icon="🏆" />
		<StatCard title="Completed Matches" value={String(data.stats.completed_matches)} icon="♟️" />
		<StatCard
			title="Active Tournament"
			value={data.stats.active_tournament?.name || 'None'}
			icon="⚡"
		/>
	</div>

	<div class="quick-actions">
		<h2>Quick Actions</h2>
		<div class="actions-row">
			<button class="btn btn-primary" onclick={() => goto('/players/new')}>
				+ Add Player
			</button>
			<button class="btn btn-secondary" onclick={() => goto('/tournaments/new')}>
				+ Create Tournament
			</button>
		</div>
	</div>

	<div class="recent-matches">
		<h2>Recent Matches</h2>
		{#if data.stats.recent_matches && data.stats.recent_matches.length > 0}
			<div class="table-wrapper">
				<table>
					<thead>
						<tr>
							<th>Round</th>
							<th>Player 1</th>
							<th>Player 2</th>
							<th>Winner</th>
							<th>Date</th>
						</tr>
					</thead>
					<tbody>
						{#each data.stats.recent_matches as match}
							<tr>
								<td>{match.round}</td>
								<td class:winner={match.winner_id === match.player1_id}>
									{match.player1_name || '—'}
								</td>
								<td class:winner={match.winner_id === match.player2_id}>
									{match.is_bye ? 'BYE' : match.player2_name || '—'}
								</td>
								<td>{match.winner_name || (match.is_bye ? 'BYE' : 'Pending')}</td>
								<td>{formatDateTime(match.created_at)}</td>
							</tr>
						{/each}
					</tbody>
				</table>
			</div>
		{:else}
			<EmptyState title="No matches yet" message="Generate matches from a tournament to see them here." />
		{/if}
	</div>
</div>

<style>
	.dashboard {
		max-width: 1100px;
	}

	.page-header {
		margin-bottom: 1.5rem;
	}

	.page-header h1 {
		margin: 0 0 0.25rem;
		font-size: 1.75rem;
		color: var(--text);
	}

	.subtitle {
		margin: 0;
		color: var(--text-secondary);
		font-size: 0.95rem;
	}

	.stats-grid {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
		gap: 1rem;
		margin-bottom: 2rem;
	}

	.quick-actions {
		margin-bottom: 2rem;
	}

	.quick-actions h2,
	.recent-matches h2 {
		font-size: 1.2rem;
		margin: 0 0 1rem;
		color: var(--text);
	}

	.actions-row {
		display: flex;
		gap: 0.75rem;
		flex-wrap: wrap;
	}

	.btn {
		padding: 0.6rem 1.25rem;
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

	.btn-secondary {
		background: var(--surface);
		color: var(--text);
		border: 1px solid var(--border);
	}

	.btn-secondary:hover {
		background: var(--border);
	}

	.table-wrapper {
		background: var(--surface);
		border-radius: var(--radius);
		box-shadow: var(--shadow);
		overflow-x: auto;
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

	.winner {
		font-weight: 600;
		color: var(--success);
	}
</style>

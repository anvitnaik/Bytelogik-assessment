<script lang="ts">
	import type { Tournament, Standing } from '$lib/types';
	import Breadcrumb from '$lib/components/Breadcrumb.svelte';
	import EmptyState from '$lib/components/EmptyState.svelte';
	import { exportToCsv } from '$lib/utils/format';
	import { toasts } from '$lib/stores/toast';

	let { data }: { data: {
		tournament: Tournament;
		standings: Standing[];
	}} = $props();

	let top3 = $derived((data.standings || []).slice(0, 3));
	let medals = ['🥇', '🥈', '🥉'];
	let podiumColors = ['#FFD700', '#C0C0C0', '#CD7F32'];

	function handleExport() {
		if (!data.standings?.length) return;
		const rows = data.standings.map((s, i) => ({
			Rank: i + 1,
			Player: s.player_name,
			Wins: s.wins,
			Losses: s.losses,
			Byes: s.byes,
			Points: s.points,
			'Win %': s.win_percentage.toFixed(1) + '%'
		}));
		exportToCsv(rows, `rankings-${data.tournament.name.toLowerCase().replace(/\s+/g, '-')}`);
		toasts.info('Rankings exported');
	}
</script>

<Breadcrumb items={[
	{ label: 'Dashboard', href: '/' },
	{ label: 'Tournaments', href: '/tournaments' },
	{ label: data.tournament.name, href: `/tournaments/${data.tournament.id}` },
	{ label: 'Rankings' }
]} />

<div class="rankings-page">
	<div class="page-header">
		<div>
			<h1>Rankings — {data.tournament.name}</h1>
		</div>
		<div class="header-actions">
			{#if data.standings?.length}
				<button class="btn btn-outline" onclick={handleExport}>📥 Export CSV</button>
			{/if}
			<a href="/tournaments/{data.tournament.id}" class="btn btn-outline">← Back to Tournament</a>
		</div>
	</div>

	{#if data.standings && data.standings.length > 0}
		<div class="podium">
			{#each top3 as standing, i}
				<div class="podium-card" style="border-top: 4px solid {podiumColors[i]}">
					<span class="medal">{medals[i]}</span>
					<h3 class="podium-name">{standing.player_name}</h3>
					<div class="podium-stats">
						<span class="stat-value">{standing.points}</span>
						<span class="stat-label">points</span>
					</div>
					<p class="podium-record">{standing.wins}W - {standing.losses}L</p>
				</div>
			{/each}
		</div>

		<div class="table-wrapper">
			<table>
				<thead>
					<tr>
						<th>#</th>
						<th>Player</th>
						<th>Wins</th>
						<th>Losses</th>
						<th>Byes</th>
						<th>Points</th>
						<th>Win %</th>
					</tr>
				</thead>
				<tbody>
					{#each data.standings as standing, i (standing.player_id)}
						<tr class:top-three={i < 3}>
							<td class="rank">
								{#if i < 3}
									{medals[i]}
								{:else}
									{i + 1}
								{/if}
							</td>
							<td class="player-name">{standing.player_name}</td>
							<td>{standing.wins}</td>
							<td>{standing.losses}</td>
							<td>{standing.byes}</td>
							<td class="points">{standing.points}</td>
							<td>{standing.win_percentage.toFixed(1)}%</td>
						</tr>
					{/each}
				</tbody>
			</table>
		</div>
	{:else}
		<EmptyState title="No matches played yet" message="Rankings will appear after matches are generated and completed." />
	{/if}
</div>

<style>
	.rankings-page {
		max-width: 900px;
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
		font-size: 1.5rem;
		color: var(--text);
	}

	.header-actions {
		display: flex;
		gap: 0.5rem;
		flex-wrap: wrap;
	}

	.podium {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
		gap: 1rem;
		margin-bottom: 2rem;
	}

	.podium-card {
		background: var(--surface);
		border-radius: var(--radius);
		box-shadow: var(--shadow);
		padding: 1.25rem;
		text-align: center;
	}

	.medal {
		font-size: 2.5rem;
	}

	.podium-name {
		margin: 0.5rem 0 0.25rem;
		font-size: 1.1rem;
		color: var(--text);
	}

	.podium-stats {
		margin: 0.5rem 0;
	}

	.stat-value {
		font-size: 1.5rem;
		font-weight: 700;
		color: var(--primary);
	}

	.stat-label {
		display: block;
		font-size: 0.8rem;
		color: var(--text-secondary);
		text-transform: uppercase;
		letter-spacing: 0.04em;
	}

	.podium-record {
		margin: 0;
		font-size: 0.85rem;
		color: var(--text-secondary);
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

	.top-three {
		background: var(--primary-light);
	}

	.rank {
		font-weight: 600;
		width: 50px;
	}

	.player-name {
		font-weight: 500;
	}

	.points {
		font-weight: 700;
		color: var(--primary);
	}

	.btn {
		padding: 0.5rem 1rem;
		border: none;
		border-radius: var(--radius);
		font-size: 0.9rem;
		font-weight: 500;
		cursor: pointer;
		font-family: var(--font);
		text-decoration: none;
		display: inline-flex;
		align-items: center;
		gap: 0.3rem;
		transition: background 0.15s;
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

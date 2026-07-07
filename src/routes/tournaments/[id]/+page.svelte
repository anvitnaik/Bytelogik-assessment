<script lang="ts">
	import type { Tournament, TournamentPlayer, Match, Player } from '$lib/types';
	import Breadcrumb from '$lib/components/Breadcrumb.svelte';
	import EmptyState from '$lib/components/EmptyState.svelte';
	import Modal from '$lib/components/Modal.svelte';
	import { goto, invalidateAll } from '$app/navigation';
	import { toasts } from '$lib/stores/toast';
	import { formatDate, getStatusColor } from '$lib/utils/format';

	let { data }: { data: {
		tournament: Tournament;
		enrolledPlayers: TournamentPlayer[];
		matches: Match[];
	}} = $props();

	let showDeleteModal = $state(false);
	let deleting = $state(false);

	let allPlayers = $state<Player[]>([]);
	let selectedPlayerId = $state('');
	let loadingPlayers = $state(false);
	let addingPlayer = $state(false);
	let showAddPlayer = $state(false);

	let showRemoveModal = $state(false);
	let playerToRemove = $state<TournamentPlayer | null>(null);

	let generating = $state(false);

	let matchesByRound = $derived(() => {
		const grouped = new Map<number, Match[]>();
		for (const match of data.matches || []) {
			const round = match.round;
			if (!grouped.has(round)) grouped.set(round, []);
			grouped.get(round)!.push(match);
		}
		return grouped;
	});

	let enrolledIds = $derived(new Set((data.enrolledPlayers || []).map(p => p.player_id)));

	let availablePlayers = $derived(allPlayers.filter(p => !enrolledIds.has(p.id)));

	async function loadAllPlayers() {
		if (allPlayers.length > 0) return;
		loadingPlayers = true;
		try {
			const res = await fetch('/api/players?limit=999');
			const result = await res.json();
			allPlayers = result.data || [];
		} catch {
			toasts.error('Failed to load players');
		} finally {
			loadingPlayers = false;
		}
	}

	function toggleAddPlayer() {
		showAddPlayer = !showAddPlayer;
		if (showAddPlayer) loadAllPlayers();
	}

	async function addPlayer() {
		if (!selectedPlayerId) return;
		addingPlayer = true;
		try {
			const res = await fetch(`/api/tournaments/${data.tournament.id}/players`, {
				method: 'POST',
				headers: { 'Content-Type': 'application/json' },
				body: JSON.stringify({ player_id: Number(selectedPlayerId) })
			});
			if (res.ok) {
				toasts.success('Player added to tournament');
				selectedPlayerId = '';
				await invalidateAll();
				await loadAllPlayers();
			} else {
				const err = await res.json();
				toasts.error(err.error || 'Failed to add player');
			}
		} catch {
			toasts.error('Something went wrong');
		} finally {
			addingPlayer = false;
		}
	}

	function confirmRemove(player: TournamentPlayer) {
		playerToRemove = player;
		showRemoveModal = true;
	}

	async function removePlayer() {
		if (!playerToRemove) return;
		try {
			const res = await fetch(
				`/api/tournaments/${data.tournament.id}/players/${playerToRemove.player_id}`,
				{ method: 'DELETE' }
			);
			if (res.ok) {
				toasts.success(`${playerToRemove.name} removed`);
				showRemoveModal = false;
				playerToRemove = null;
				await invalidateAll();
			} else {
				const err = await res.json();
				toasts.error(err.error || 'Failed to remove player');
			}
		} catch {
			toasts.error('Something went wrong');
		}
	}

	async function generateRound() {
		generating = true;
		try {
			const res = await fetch(`/api/tournaments/${data.tournament.id}/matches/generate`, {
				method: 'POST'
			});
			if (res.ok) {
				toasts.success('Next round generated');
				await invalidateAll();
			} else {
				const err = await res.json();
				toasts.error(err.error || 'Failed to generate round');
			}
		} catch {
			toasts.error('Something went wrong');
		} finally {
			generating = false;
		}
	}

	async function deleteTournament() {
		deleting = true;
		try {
			const res = await fetch(`/api/tournaments/${data.tournament.id}`, { method: 'DELETE' });
			if (res.ok) {
				toasts.success('Tournament deleted');
				goto('/tournaments');
			} else {
				const err = await res.json();
				toasts.error(err.error || 'Failed to delete');
			}
		} catch {
			toasts.error('Something went wrong');
		} finally {
			deleting = false;
		}
	}
</script>

<Breadcrumb items={[
	{ label: 'Dashboard', href: '/' },
	{ label: 'Tournaments', href: '/tournaments' },
	{ label: data.tournament.name }
]} />

<div class="detail-page">
	<div class="tournament-header">
		<div class="header-info">
			<div class="title-row">
				<h1>{data.tournament.name}</h1>
				<span class="status-badge" style="background: {getStatusColor(data.tournament.status)}20; color: {getStatusColor(data.tournament.status)}">
					{data.tournament.status}
				</span>
			</div>
			<div class="meta">
				<span>📍 {data.tournament.location}</span>
				<span>📅 {formatDate(data.tournament.start_date)} — {formatDate(data.tournament.end_date)}</span>
			</div>
			{#if data.tournament.description}
				<p class="description">{data.tournament.description}</p>
			{/if}
		</div>
		<div class="header-actions">
			<a href="/tournaments/{data.tournament.id}/edit" class="btn btn-outline">✏️ Edit</a>
			<a href="/tournaments/{data.tournament.id}/rankings" class="btn btn-outline">🏆 Rankings</a>
			<button class="btn btn-danger" onclick={() => showDeleteModal = true}>🗑️ Delete</button>
		</div>
	</div>

	<section class="section">
		<div class="section-header">
			<h2>
				Enrolled Players
				<span class="count">{data.enrolledPlayers?.length || 0} / {data.tournament.max_players}</span>
			</h2>
			<button class="btn btn-sm" onclick={toggleAddPlayer}>
				{showAddPlayer ? 'Cancel' : '+ Add Player'}
			</button>
		</div>

		{#if showAddPlayer}
			<div class="add-player-row">
				{#if loadingPlayers}
					<span class="loading-text">Loading players...</span>
				{:else if availablePlayers.length === 0}
					<span class="loading-text">No available players to add</span>
				{:else}
					<select bind:value={selectedPlayerId} class="player-select">
						<option value="">Select a player...</option>
						{#each availablePlayers as player}
							<option value={String(player.id)}>{player.name} ({player.rating})</option>
						{/each}
					</select>
					<button class="btn btn-primary btn-sm" onclick={addPlayer} disabled={!selectedPlayerId || addingPlayer}>
						{addingPlayer ? 'Adding...' : 'Add'}
					</button>
				{/if}
			</div>
		{/if}

		{#if data.enrolledPlayers && data.enrolledPlayers.length > 0}
			<div class="players-list">
				{#each data.enrolledPlayers as player (player.player_id)}
					<div class="player-row">
						<div class="player-info">
							<span class="player-name">{player.name}</span>
							<span class="player-rating">{player.rating}</span>
							<span class="player-country">{player.country}</span>
						</div>
						<button class="btn-icon danger" onclick={() => confirmRemove(player)} title="Remove">✕</button>
					</div>
				{/each}
			</div>
		{:else}
			<EmptyState title="No players enrolled" message="Add players to this tournament to get started." />
		{/if}
	</section>

	<section class="section">
		<div class="section-header">
			<h2>Matches</h2>
			<button class="btn btn-primary btn-sm" onclick={generateRound} disabled={generating}>
				{generating ? 'Generating...' : '⚡ Generate Next Round'}
			</button>
		</div>

		{#if data.matches && data.matches.length > 0}
			{#each [...matchesByRound().entries()].sort((a, b) => a[0] - b[0]) as [round, roundMatches]}
				<div class="round-block">
					<h3 class="round-title">Round {round}</h3>
					<div class="matches-grid">
						{#each roundMatches as match (match.id)}
							<div class="match-card" class:bye={match.is_bye}>
								<div class="match-players">
									<span class="p1" class:winner={match.winner_id === match.player1_id}>
										{match.player1_name || 'Player 1'}
									</span>
									<span class="vs">vs</span>
									{#if match.is_bye}
										<span class="p2 bye-text">BYE</span>
									{:else}
										<span class="p2" class:winner={match.winner_id === match.player2_id}>
											{match.player2_name || 'Player 2'}
										</span>
									{/if}
								</div>
								{#if match.winner_name}
									<span class="winner-label">🏆 {match.winner_name}</span>
								{:else if match.is_bye}
									<span class="winner-label bye-label">Automatic win</span>
								{/if}
							</div>
						{/each}
					</div>
				</div>
			{/each}
		{:else}
			<EmptyState title="No matches yet" message="Generate the first round to start the tournament." />
		{/if}
	</section>
</div>

<Modal
	show={showDeleteModal}
	title="Delete Tournament"
	onclose={() => showDeleteModal = false}
	onconfirm={deleteTournament}
>
	<p>Are you sure you want to delete <strong>{data.tournament.name}</strong>? This will remove all matches and enrollments.</p>
</Modal>

<Modal
	show={showRemoveModal}
	title="Remove Player"
	onclose={() => { showRemoveModal = false; playerToRemove = null; }}
	onconfirm={removePlayer}
>
	<p>Remove <strong>{playerToRemove?.name}</strong> from this tournament?</p>
</Modal>

<style>
	.detail-page {
		max-width: 1000px;
	}

	.tournament-header {
		background: var(--surface);
		border-radius: var(--radius);
		box-shadow: var(--shadow);
		padding: 1.5rem;
		margin-bottom: 1.5rem;
		display: flex;
		justify-content: space-between;
		gap: 1.5rem;
		flex-wrap: wrap;
	}

	.title-row {
		display: flex;
		align-items: center;
		gap: 0.75rem;
		flex-wrap: wrap;
	}

	.title-row h1 {
		margin: 0;
		font-size: 1.6rem;
		color: var(--text);
	}

	.status-badge {
		padding: 0.2rem 0.65rem;
		border-radius: 999px;
		font-size: 0.8rem;
		font-weight: 600;
		text-transform: capitalize;
	}

	.meta {
		display: flex;
		gap: 1.25rem;
		margin-top: 0.5rem;
		color: var(--text-secondary);
		font-size: 0.9rem;
		flex-wrap: wrap;
	}

	.description {
		margin: 0.75rem 0 0;
		color: var(--text-secondary);
		font-size: 0.9rem;
		line-height: 1.5;
	}

	.header-actions {
		display: flex;
		gap: 0.5rem;
		align-items: flex-start;
		flex-shrink: 0;
	}

	.section {
		background: var(--surface);
		border-radius: var(--radius);
		box-shadow: var(--shadow);
		padding: 1.25rem;
		margin-bottom: 1.5rem;
	}

	.section-header {
		display: flex;
		justify-content: space-between;
		align-items: center;
		margin-bottom: 1rem;
		flex-wrap: wrap;
		gap: 0.5rem;
	}

	.section-header h2 {
		margin: 0;
		font-size: 1.15rem;
		color: var(--text);
	}

	.count {
		font-size: 0.85rem;
		color: var(--text-secondary);
		font-weight: 400;
		margin-left: 0.5rem;
	}

	.add-player-row {
		display: flex;
		gap: 0.5rem;
		margin-bottom: 1rem;
		align-items: center;
	}

	.player-select {
		flex: 1;
		max-width: 350px;
		padding: 0.5rem 0.75rem;
		border: 1px solid var(--border);
		border-radius: var(--radius-sm);
		font-size: 0.9rem;
		font-family: var(--font);
		background: var(--bg);
		color: var(--text);
	}

	.loading-text {
		color: var(--text-secondary);
		font-size: 0.9rem;
	}

	.players-list {
		display: flex;
		flex-direction: column;
	}

	.player-row {
		display: flex;
		justify-content: space-between;
		align-items: center;
		padding: 0.6rem 0;
		border-bottom: 1px solid var(--border);
	}

	.player-row:last-child {
		border-bottom: none;
	}

	.player-info {
		display: flex;
		gap: 0.75rem;
		align-items: center;
	}

	.player-name {
		font-weight: 500;
		color: var(--text);
	}

	.player-rating {
		background: var(--primary-light);
		color: var(--primary);
		padding: 0.1rem 0.45rem;
		border-radius: 999px;
		font-size: 0.8rem;
		font-weight: 600;
	}

	.player-country {
		color: var(--text-secondary);
		font-size: 0.85rem;
	}

	.round-block {
		margin-bottom: 1.25rem;
	}

	.round-title {
		font-size: 0.95rem;
		color: var(--text-secondary);
		margin: 0 0 0.5rem;
		font-weight: 600;
		text-transform: uppercase;
		letter-spacing: 0.03em;
	}

	.matches-grid {
		display: grid;
		grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
		gap: 0.5rem;
	}

	.match-card {
		background: var(--bg);
		border-radius: var(--radius-sm);
		padding: 0.75rem 1rem;
		border: 1px solid var(--border);
	}

	.match-card.bye {
		opacity: 0.7;
	}

	.match-players {
		display: flex;
		align-items: center;
		gap: 0.5rem;
		font-size: 0.9rem;
	}

	.vs {
		color: var(--text-secondary);
		font-size: 0.75rem;
		font-weight: 600;
	}

	.p1, .p2 {
		color: var(--text);
	}

	.winner {
		font-weight: 600;
		color: var(--success);
	}

	.bye-text {
		color: var(--text-secondary);
		font-style: italic;
	}

	.winner-label {
		display: block;
		margin-top: 0.35rem;
		font-size: 0.8rem;
		color: var(--success);
	}

	.bye-label {
		color: var(--text-secondary);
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

	.btn-sm {
		padding: 0.4rem 0.8rem;
		font-size: 0.85rem;
	}

	.btn-primary {
		background: var(--primary);
		color: #fff;
	}

	.btn-primary:hover:not(:disabled) {
		background: var(--primary-hover);
	}

	.btn-primary:disabled {
		opacity: 0.6;
		cursor: not-allowed;
	}

	.btn-outline {
		background: var(--surface);
		color: var(--text);
		border: 1px solid var(--border);
	}

	.btn-outline:hover {
		background: var(--border);
	}

	.btn-danger {
		background: var(--danger);
		color: #fff;
	}

	.btn-danger:hover {
		opacity: 0.9;
	}

	.btn-icon {
		background: none;
		border: none;
		cursor: pointer;
		padding: 0.3rem 0.5rem;
		border-radius: var(--radius-sm);
		font-size: 0.9rem;
		color: var(--text-secondary);
		transition: all 0.15s;
	}

	.btn-icon.danger:hover {
		background: var(--danger-light);
		color: var(--danger);
	}
</style>

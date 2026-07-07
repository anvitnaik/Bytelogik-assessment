<script lang="ts">
	import type { ValidationError } from '$lib/types';
	import Breadcrumb from '$lib/components/Breadcrumb.svelte';
	import { goto } from '$app/navigation';
	import { toasts } from '$lib/stores/toast';
	import { validateTournament } from '$lib/utils/validation';

	let name = $state('');
	let location = $state('');
	let start_date = $state('');
	let end_date = $state('');
	let max_players = $state('16');
	let description = $state('');
	let status = $state<'upcoming' | 'active' | 'completed'>('upcoming');

	let errors = $state<ValidationError[]>([]);
	let submitting = $state(false);

	function fieldError(field: string): string {
		return errors.find(e => e.field === field)?.message || '';
	}

	async function handleSubmit(e: Event) {
		e.preventDefault();

		const formData = { name, location, start_date, end_date, max_players };
		errors = validateTournament(formData);
		if (errors.length > 0) return;

		submitting = true;
		try {
			const res = await fetch('/api/tournaments', {
				method: 'POST',
				headers: { 'Content-Type': 'application/json' },
				body: JSON.stringify({
					name: name.trim(),
					location: location.trim(),
					start_date,
					end_date,
					max_players: Number(max_players),
					description: description.trim(),
					status
				})
			});

			if (res.ok) {
				toasts.success('Tournament created successfully');
				goto('/tournaments');
			} else {
				const data = await res.json();
				if (data.errors) {
					errors = data.errors;
				} else {
					toasts.error(data.error || 'Failed to create tournament');
				}
			}
		} catch {
			toasts.error('Something went wrong');
		} finally {
			submitting = false;
		}
	}
</script>

<Breadcrumb items={[
	{ label: 'Dashboard', href: '/' },
	{ label: 'Tournaments', href: '/tournaments' },
	{ label: 'New Tournament' }
]} />

<div class="form-page">
	<h1>Create Tournament</h1>

	<form onsubmit={handleSubmit}>
		<div class="form-grid">
			<div class="form-group full-width">
				<label for="name">Tournament Name *</label>
				<input id="name" type="text" bind:value={name} placeholder="Spring Open 2026" class:error={fieldError('name')} />
				{#if fieldError('name')}<span class="field-error">{fieldError('name')}</span>{/if}
			</div>

			<div class="form-group full-width">
				<label for="location">Location *</label>
				<input id="location" type="text" bind:value={location} placeholder="City, Country" class:error={fieldError('location')} />
				{#if fieldError('location')}<span class="field-error">{fieldError('location')}</span>{/if}
			</div>

			<div class="form-group">
				<label for="start_date">Start Date *</label>
				<input id="start_date" type="date" bind:value={start_date} class:error={fieldError('start_date')} />
				{#if fieldError('start_date')}<span class="field-error">{fieldError('start_date')}</span>{/if}
			</div>

			<div class="form-group">
				<label for="end_date">End Date *</label>
				<input id="end_date" type="date" bind:value={end_date} class:error={fieldError('end_date')} />
				{#if fieldError('end_date')}<span class="field-error">{fieldError('end_date')}</span>{/if}
			</div>

			<div class="form-group">
				<label for="max_players">Max Players *</label>
				<input id="max_players" type="number" bind:value={max_players} min="2" max="256" class:error={fieldError('max_players')} />
				{#if fieldError('max_players')}<span class="field-error">{fieldError('max_players')}</span>{/if}
			</div>

			<div class="form-group">
				<label for="status">Status</label>
				<select id="status" bind:value={status}>
					<option value="upcoming">Upcoming</option>
					<option value="active">Active</option>
					<option value="completed">Completed</option>
				</select>
			</div>

			<div class="form-group full-width">
				<label for="description">Description</label>
				<textarea id="description" bind:value={description} rows="3" placeholder="Tournament details..."></textarea>
			</div>
		</div>

		<div class="form-actions">
			<a href="/tournaments" class="btn btn-cancel">Cancel</a>
			<button type="submit" class="btn btn-primary" disabled={submitting}>
				{submitting ? 'Creating...' : 'Create Tournament'}
			</button>
		</div>
	</form>
</div>

<style>
	.form-page {
		max-width: 700px;
	}

	h1 {
		font-size: 1.5rem;
		color: var(--text);
		margin: 0 0 1.5rem;
	}

	form {
		background: var(--surface);
		border-radius: var(--radius);
		box-shadow: var(--shadow);
		padding: 1.5rem;
	}

	.form-grid {
		display: grid;
		grid-template-columns: 1fr 1fr;
		gap: 1rem;
	}

	.full-width {
		grid-column: 1 / -1;
	}

	@media (max-width: 600px) {
		.form-grid {
			grid-template-columns: 1fr;
		}
	}

	.form-group {
		display: flex;
		flex-direction: column;
		gap: 0.3rem;
	}

	label {
		font-size: 0.85rem;
		font-weight: 500;
		color: var(--text);
	}

	input, select, textarea {
		padding: 0.55rem 0.75rem;
		border: 1px solid var(--border);
		border-radius: var(--radius-sm);
		font-size: 0.9rem;
		font-family: var(--font);
		background: var(--bg);
		color: var(--text);
		transition: border-color 0.15s;
	}

	textarea {
		resize: vertical;
	}

	input:focus, select:focus, textarea:focus {
		outline: none;
		border-color: var(--primary);
		box-shadow: 0 0 0 2px var(--primary-light);
	}

	input.error, select.error {
		border-color: var(--danger);
	}

	.field-error {
		font-size: 0.8rem;
		color: var(--danger);
	}

	.form-actions {
		display: flex;
		justify-content: flex-end;
		gap: 0.75rem;
		margin-top: 1.5rem;
		padding-top: 1rem;
		border-top: 1px solid var(--border);
	}

	.btn {
		padding: 0.55rem 1.25rem;
		border: none;
		border-radius: var(--radius);
		font-size: 0.9rem;
		font-weight: 500;
		cursor: pointer;
		font-family: var(--font);
		text-decoration: none;
		display: inline-flex;
		align-items: center;
		transition: background 0.15s;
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

	.btn-cancel {
		background: var(--surface);
		color: var(--text);
		border: 1px solid var(--border);
	}

	.btn-cancel:hover {
		background: var(--border);
	}
</style>

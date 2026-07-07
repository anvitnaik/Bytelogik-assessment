<script lang="ts">
	import type { Player, ValidationError } from '$lib/types';
	import Breadcrumb from '$lib/components/Breadcrumb.svelte';
	import { goto } from '$app/navigation';
	import { toasts } from '$lib/stores/toast';
	import { validatePlayer } from '$lib/utils/validation';

	let { data }: { data: { player: Player } } = $props();

	let name = $state(data.player.name);
	let email = $state(data.player.email);
	let age = $state(String(data.player.age));
	let rating = $state(String(data.player.rating));
	let country = $state(data.player.country);
	let phone = $state(data.player.phone || '');

	let errors = $state<ValidationError[]>([]);
	let submitting = $state(false);

	function fieldError(field: string): string {
		return errors.find(e => e.field === field)?.message || '';
	}

	async function handleSubmit(e: Event) {
		e.preventDefault();

		const formData = { name, email, age, rating, country, phone };
		errors = validatePlayer(formData);
		if (errors.length > 0) return;

		submitting = true;
		try {
			const res = await fetch(`/api/players/${data.player.id}`, {
				method: 'PUT',
				headers: { 'Content-Type': 'application/json' },
				body: JSON.stringify({
					name: name.trim(),
					email: email.trim(),
					age: Number(age),
					rating: Number(rating),
					country: country.trim(),
					phone: phone.trim() || null
				})
			});

			if (res.ok) {
				toasts.success('Player updated successfully');
				goto('/players');
			} else {
				const result = await res.json();
				if (result.errors) {
					errors = result.errors;
				} else {
					toasts.error(result.error || 'Failed to update player');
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
	{ label: 'Players', href: '/players' },
	{ label: data.player.name }
]} />

<div class="form-page">
	<h1>Edit Player</h1>

	<form onsubmit={handleSubmit}>
		<div class="form-grid">
			<div class="form-group">
				<label for="name">Name *</label>
				<input id="name" type="text" bind:value={name} class:error={fieldError('name')} />
				{#if fieldError('name')}<span class="field-error">{fieldError('name')}</span>{/if}
			</div>

			<div class="form-group">
				<label for="email">Email *</label>
				<input id="email" type="email" bind:value={email} class:error={fieldError('email')} />
				{#if fieldError('email')}<span class="field-error">{fieldError('email')}</span>{/if}
			</div>

			<div class="form-group">
				<label for="age">Age *</label>
				<input id="age" type="number" bind:value={age} min="5" max="120" class:error={fieldError('age')} />
				{#if fieldError('age')}<span class="field-error">{fieldError('age')}</span>{/if}
			</div>

			<div class="form-group">
				<label for="rating">Rating *</label>
				<input id="rating" type="number" bind:value={rating} min="0" max="3000" class:error={fieldError('rating')} />
				{#if fieldError('rating')}<span class="field-error">{fieldError('rating')}</span>{/if}
			</div>

			<div class="form-group">
				<label for="country">Country *</label>
				<input id="country" type="text" bind:value={country} class:error={fieldError('country')} />
				{#if fieldError('country')}<span class="field-error">{fieldError('country')}</span>{/if}
			</div>

			<div class="form-group">
				<label for="phone">Phone <span class="optional">(optional)</span></label>
				<input id="phone" type="tel" bind:value={phone} class:error={fieldError('phone')} />
				{#if fieldError('phone')}<span class="field-error">{fieldError('phone')}</span>{/if}
			</div>
		</div>

		<div class="form-actions">
			<a href="/players" class="btn btn-cancel">Cancel</a>
			<button type="submit" class="btn btn-primary" disabled={submitting}>
				{submitting ? 'Saving...' : 'Save Changes'}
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

	.optional {
		color: var(--text-secondary);
		font-weight: 400;
	}

	input {
		padding: 0.55rem 0.75rem;
		border: 1px solid var(--border);
		border-radius: var(--radius-sm);
		font-size: 0.9rem;
		font-family: var(--font);
		background: var(--bg);
		color: var(--text);
		transition: border-color 0.15s;
	}

	input:focus {
		outline: none;
		border-color: var(--primary);
		box-shadow: 0 0 0 2px var(--primary-light);
	}

	input.error {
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

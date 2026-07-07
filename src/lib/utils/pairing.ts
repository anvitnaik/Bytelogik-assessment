export function shuffle<T>(array: T[]): T[] {
	const arr = [...array];
	for (let i = arr.length - 1; i > 0; i--) {
		const j = Math.floor(Math.random() * (i + 1));
		[arr[i], arr[j]] = [arr[j], arr[i]];
	}
	return arr;
}

export function generatePairings(playerIds: number[]): {
	pairs: [number, number][];
	bye: number | null;
} {
	const shuffled = shuffle(playerIds);
	let bye: number | null = null;

	if (shuffled.length % 2 !== 0) {
		bye = shuffled.pop()!;
	}

	const pairs: [number, number][] = [];
	for (let i = 0; i < shuffled.length; i += 2) {
		pairs.push([shuffled[i], shuffled[i + 1]]);
	}

	return { pairs, bye };
}

export function randomWinner(player1Id: number, player2Id: number): number {
	return Math.random() < 0.5 ? player1Id : player2Id;
}

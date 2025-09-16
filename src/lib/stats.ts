import type { Student, DatasetSummary, Correlation } from "@/types/student";

export function summarize(students: Student[]): DatasetSummary {
	const count = students.length;
	const avg = (arr: number[]) => (arr.reduce((a, b) => a + b, 0) / Math.max(arr.length, 1));
	return {
		count,
		avgAssessment: avg(students.map((s) => s.assessment_score)),
		avgComprehension: avg(students.map((s) => s.comprehension)),
		avgAttention: avg(students.map((s) => s.attention)),
		avgFocus: avg(students.map((s) => s.focus)),
		avgRetention: avg(students.map((s) => s.retention)),
		avgEngagementMins: avg(students.map((s) => s.engagement_time)),
	};
}

export function pearsonCorrelation(xs: number[], ys: number[]): number {
	const n = Math.min(xs.length, ys.length);
	if (n === 0) return 0;
	const mx = xs.reduce((a, b) => a + b, 0) / n;
	const my = ys.reduce((a, b) => a + b, 0) / n;
	let num = 0;
	let dx = 0;
	let dy = 0;
	for (let i = 0; i < n; i++) {
		const vx = xs[i] - mx;
		const vy = ys[i] - my;
		num += vx * vy;
		dx += vx * vx;
		dy += vy * vy;
	}
	const den = Math.sqrt(dx * dy) || 1;
	return num / den;
}

export function correlationsWithScore(students: Student[]): Correlation[] {
	const ks: (keyof Student)[] = ["comprehension", "attention", "focus", "retention", "engagement_time"];
	const y = students.map((s) => s.assessment_score);
	return ks.map((k) => ({
		variableX: k,
		variableY: "assessment_score",
		pearsonR: pearsonCorrelation(students.map((s) => s[k] as number), y),
	}));
}

export function kMeans(students: Student[], k = 3, iters = 25): { labels: number[]; centroids: number[][] } {
	// features: comprehension, attention, focus, retention, assessment_score, engagement_time (scaled)
	const feats = students.map((s) => [
		s.comprehension,
		s.attention,
		s.focus,
		s.retention,
		s.assessment_score,
		s.engagement_time / 4, // scale time to be ~0-100 range
	]);
	const n = feats.length;
	if (n === 0) return { labels: [], centroids: [] };
	const d = feats[0].length;
	const randIdx = (max: number) => Math.floor(Math.random() * max);
	const centroids: number[][] = Array.from({ length: k }, () => feats[randIdx(n)].slice());
	const labels = new Array(n).fill(0);
	for (let iter = 0; iter < iters; iter++) {
		// assign
		for (let i = 0; i < n; i++) {
			let best = 0;
			let bestDist = Infinity;
			for (let c = 0; c < k; c++) {
				let dist = 0;
				for (let j = 0; j < d; j++) {
					const diff = feats[i][j] - centroids[c][j];
					dist += diff * diff;
				}
				if (dist < bestDist) {
					bestDist = dist;
					best = c;
				}
			}
			labels[i] = best;
		}
		// update
		const sums: number[][] = Array.from({ length: k }, () => new Array(d).fill(0));
		const counts = new Array(k).fill(0);
		for (let i = 0; i < n; i++) {
			counts[labels[i]]++;
			for (let j = 0; j < d; j++) sums[labels[i]][j] += feats[i][j];
		}
		for (let c = 0; c < k; c++) {
			if (counts[c] === 0) continue;
			for (let j = 0; j < d; j++) centroids[c][j] = sums[c][j] / counts[c];
		}
	}
	return { labels, centroids };
}




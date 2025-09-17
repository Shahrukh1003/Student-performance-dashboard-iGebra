import type { Student } from "@/types/student";

const seededRandom = (seed: number) => {
	let state = seed % 2147483647;
	if (state <= 0) state += 2147483646;
	return () => (state = (state * 16807) % 2147483647) / 2147483647;
};

const clamp = (value: number, min: number, max: number) => Math.max(min, Math.min(max, value));

export function generateStudents(count = 120, seed = 42): Student[] {
	const rand = seededRandom(seed);
	const classes = ["Grade 6A", "Grade 6B", "Grade 7A", "Grade 7B", "Grade 8A", "Grade 8B"];
	const firstNames = [
		"Liam",
		"Olivia",
		"Noah",
		"Emma",
		"Oliver",
		"Ava",
		"Elijah",
		"Sophia",
		"James",
		"Isabella",
		"Benjamin",
		"Mia",
	];
	const lastNames = [
		"Smith",
		"Johnson",
		"Williams",
		"Brown",
		"Jones",
		"Miller",
		"Davis",
		"Garcia",
		"Rodriguez",
		"Wilson",
		"Martinez",
		"Anderson",
	];

	// Build a pool of unique full names where any single name appears at most twice
	const fullNames: string[] = [];
	const nameCount = new Map<string, number>();
	while (fullNames.length < count) {
		const fn = firstNames[Math.floor(rand() * firstNames.length)];
		const ln = lastNames[Math.floor(rand() * lastNames.length)];
		const full = `${fn} ${ln}`;
		const used = nameCount.get(full) ?? 0;
		if (used < 2) {
			fullNames.push(full);
			nameCount.set(full, used + 1);
		}
	}

	// Three personas with plausible relationships (higher skills tend to study more)
	const personas = [
		{ comp: 82, attn: 70, focus: 72, reten: 84, engage: 240 },
		{ comp: 68, attn: 78, focus: 76, reten: 68, engage: 210 },
		{ comp: 50, attn: 58, focus: 56, reten: 54, engage: 150 },
	];

	const jitter = (v: number, spread = 8) => clamp(v + (rand() - 0.5) * spread * 2, 0, 100);
	const timeJitter = (v: number, spread = 40) => clamp(v + (rand() - 0.5) * spread * 2, 40, 360);

	const raw: Omit<Student, "student_id" | "class">[] = [];
	const classSize = Math.ceil(count / classes.length);
	for (let i = 0; i < count; i++) {
		const name = fullNames[i];

		const p = personas[Math.floor(rand() * personas.length)];

		const comprehension = jitter(p.comp, 10);
		const attention = jitter(p.attn, 10);
		const focus = jitter(p.focus, 10);
		const retention = jitter(p.reten, 10);
		const engagement_time = Math.round(timeJitter(p.engage, 60));

		// Weighted assessment to enforce realistic, moderate correlations
		const weighted =
			comprehension * 0.33 +
			attention * 0.17 +
			focus * 0.17 +
			retention * 0.25 +
			Math.sqrt(engagement_time) * 0.6;
		const assessment_score = clamp(weighted + (rand() - 0.5) * 8, 0, 100);

		raw.push({
			name,
			comprehension: Math.round(comprehension),
			attention: Math.round(attention),
			focus: Math.round(focus),
			retention: Math.round(retention),
			assessment_score: Math.round(assessment_score),
			engagement_time: Math.round(engagement_time),
		});
	}

	// Sort alphabetically by name and assign serial IDs, grouping IDs by class chunks
	raw.sort((a, b) => a.name.localeCompare(b.name));
	const students: Student[] = raw.map((r, idx) => ({
		student_id: `S${(1000 + idx).toString()}`,
		name: r.name,
		class: classes[Math.floor(idx / classSize) % classes.length],
		comprehension: r.comprehension,
		attention: r.attention,
		focus: r.focus,
		retention: r.retention,
		assessment_score: r.assessment_score,
		engagement_time: r.engagement_time,
	}));
	return students;
}

export function toCSV(rows: Student[]): string {
	const header = [
		"student_id",
		"name",
		"class",
		"comprehension",
		"attention",
		"focus",
		"retention",
		"assessment_score",
		"engagement_time",
	].join(",");
	const lines = rows.map((r) =>
		[
			r.student_id,
			r.name,
			r.class,
			r.comprehension,
			r.attention,
			r.focus,
			r.retention,
			r.assessment_score,
			r.engagement_time,
		].join(",")
	);
	return [header, ...lines].join("\n");
}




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
		"Aarav",
		"Isha",
		"Vihaan",
		"Anaya",
		"Kabir",
		"Mira",
		"Advait",
		"Zara",
		"Arjun",
		"Riya",
		"Ibrahim",
		"Fatima",
	];
	const lastNames = ["Sharma", "Khan", "Patel", "Gupta", "Singh", "Das", "Iyer", "Nair", "Reddy", "Malik"];

	const students: Student[] = [];
	for (let i = 0; i < count; i++) {
		const name = `${firstNames[Math.floor(rand() * firstNames.length)]} ${lastNames[Math.floor(rand() * lastNames.length)]}`;
		const cls = classes[Math.floor(rand() * classes.length)];

		// latent ability and study habits
		const ability = rand() * 0.6 + 0.2; // 0.2 - 0.8
		const habits = rand() * 0.7 + 0.15; // 0.15 - 0.85
		const noise = () => (rand() - 0.5) * 0.2; // +/-0.1 range

		const comprehension = clamp((ability * 0.65 + habits * 0.25 + noise()) * 100, 0, 100);
		const attention = clamp((habits * 0.7 + ability * 0.2 + noise()) * 100, 0, 100);
		const focus = clamp((habits * 0.6 + ability * 0.25 + noise()) * 100, 0, 100);
		const retention = clamp((ability * 0.55 + habits * 0.3 + noise()) * 100, 0, 100);
		const engagement_time = clamp((habits * 220 + ability * 60 + (rand() - 0.5) * 30), 30, 360);

		// assessment influenced by skills + small idiosyncratic variation
		const assessment_score = clamp(
			(
				comprehension * 0.35 +
				attention * 0.15 +
				focus * 0.15 +
				retention * 0.25 +
				Math.sqrt(engagement_time) * 1.2 +
				(rand() - 0.5) * 8
			) /
			1.0,
			0,
			100
		);

		students.push({
			student_id: `S${(1000 + i).toString()}`,
			name,
			class: cls,
			comprehension: Math.round(comprehension),
			attention: Math.round(attention),
			focus: Math.round(focus),
			retention: Math.round(retention),
			assessment_score: Math.round(assessment_score),
			engagement_time: Math.round(engagement_time),
		});
	}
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




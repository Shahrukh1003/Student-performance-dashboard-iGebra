import { generateStudents } from "@/lib/data";
import type { Student } from "@/types/student";

export async function loadStudents(): Promise<Student[]> {
	try {
		const res = await fetch("/students.json", { cache: "no-store" });
		if (res.ok) {
			const data = (await res.json()) as Student[];
			if (Array.isArray(data) && data.length) return data;
		}
	} catch {}
	return generateStudents(120, 42);
}



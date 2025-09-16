export type Student = {
	student_id: string;
	name: string;
	class: string;
	comprehension: number; // 0-100
	attention: number; // 0-100
	focus: number; // 0-100
	retention: number; // 0-100
	assessment_score: number; // 0-100
	engagement_time: number; // minutes per week
};

export type DatasetSummary = {
	count: number;
	avgAssessment: number;
	avgComprehension: number;
	avgAttention: number;
	avgFocus: number;
	avgRetention: number;
	avgEngagementMins: number;
};

export type Correlation = {
	variableX: keyof Student;
	variableY: keyof Student;
	pearsonR: number;
};

export type Persona = {
	id: number;
	name: string;
	centroid: Pick<Student, "comprehension" | "attention" | "focus" | "retention" | "assessment_score" | "engagement_time">;
	studentIds: string[];
};




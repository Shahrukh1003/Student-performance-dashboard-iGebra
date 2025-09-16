"use client";

import { useMemo, useState } from "react";
import { generateStudents } from "@/lib/data";
import { loadStudents } from "@/lib/load";
import { summarize, correlationsWithScore } from "@/lib/stats";
import type { Student } from "@/types/student";
import {
	BarChart,
	Bar,
	ResponsiveContainer,
	XAxis,
	YAxis,
	Tooltip,
	CartesianGrid,
	ScatterChart,
	Scatter,
	RadarChart,
	PolarGrid,
	PolarAngleAxis,
	PolarRadiusAxis,
	Radar,
} from "recharts";

export default function Home() {
	const [seed] = useState(42);
	const [students, setStudents] = useState<Student[]>([]);

	// load from public/students.json if available; otherwise use synthetic
	useMemo(() => {
		loadStudents().then(setStudents);
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [seed]);
	const summary = useMemo(() => summarize(students), [students]);
	const corrs = useMemo(() => correlationsWithScore(students), [students]);
	const [query, setQuery] = useState("");
	const filtered = students.filter(
		(s) =>
			s.name.toLowerCase().includes(query.toLowerCase()) ||
			s.student_id.toLowerCase().includes(query.toLowerCase()) ||
			s.class.toLowerCase().includes(query.toLowerCase())
	);

	const radarData = (s: Student) => [
		{ metric: "Comprehension", value: s.comprehension },
		{ metric: "Attention", value: s.attention },
		{ metric: "Focus", value: s.focus },
		{ metric: "Retention", value: s.retention },
		{ metric: "Assessment", value: s.assessment_score },
	];

	return (
		<div className="space-y-8 p-6">
			<h1 className="text-2xl font-bold">Cognitive Skills & Student Performance</h1>
			{/* Overview */}
			<div className="grid grid-cols-1 md:grid-cols-3 gap-4">
				<Card title="Avg Assessment" value={summary.avgAssessment.toFixed(1)} suffix="/100" />
				<Card title="Avg Skills" value={((summary.avgComprehension + summary.avgAttention + summary.avgFocus + summary.avgRetention) / 4).toFixed(1)} suffix="/100" />
				<Card title="Avg Engagement" value={summary.avgEngagementMins.toFixed(0)} suffix=" mins/wk" />
			</div>

			{/* Correlation bar chart */}
			<div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
				<div className="rounded border p-4">
					<h2 className="font-semibold mb-2">Correlation with Assessment</h2>
					<div className="h-64">
						<ResponsiveContainer>
							<BarChart data={corrs.map((c) => ({ name: String(c.variableX), r: Number(c.pearsonR.toFixed(2)) }))}>
								<CartesianGrid strokeDasharray="3 3" />
								<XAxis dataKey="name" />
								<YAxis domain={[-1, 1]} />
								<Tooltip />
								<Bar dataKey="r" fill="#3b82f6" />
							</BarChart>
						</ResponsiveContainer>
					</div>
				</div>

				{/* Attention vs Performance scatter */}
				<div className="rounded border p-4">
					<h2 className="font-semibold mb-2">Attention vs Assessment</h2>
					<div className="h-64">
						<ResponsiveContainer>
							<ScatterChart>
								<CartesianGrid strokeDasharray="3 3" />
								<XAxis type="number" dataKey="attention" name="Attention" domain={[0, 100]} />
								<YAxis type="number" dataKey="assessment_score" name="Assessment" domain={[0, 100]} />
								<Tooltip />
								<Scatter data={students} fill="#22c55e" />
							</ScatterChart>
						</ResponsiveContainer>
					</div>
				</div>
			</div>

			{/* Student profile radar (first student) */}
			<div className="rounded border p-4">
				<h2 className="font-semibold mb-2">Sample Student Profile</h2>
				<div className="h-72">
					<ResponsiveContainer>
						<RadarChart data={radarData(students[0])} outerRadius={90}>
							<PolarGrid />
							<PolarAngleAxis dataKey="metric" />
							<PolarRadiusAxis angle={30} domain={[0, 100]} />
							<Radar name="Score" dataKey="value" stroke="#ef4444" fill="#ef4444" fillOpacity={0.5} />
						</RadarChart>
					</ResponsiveContainer>
				</div>
			</div>

			{/* Table */}
			<div className="rounded border p-4">
				<div className="flex items-center justify-between mb-3">
					<h2 className="font-semibold">Students</h2>
					<input className="border rounded px-2 py-1" placeholder="Search by name, id, class" value={query} onChange={(e) => setQuery(e.target.value)} />
				</div>
				<div className="overflow-auto">
					<table className="min-w-[700px] w-full text-sm">
						<thead>
							<tr className="text-left border-b">
								<th className="p-2">ID</th>
								<th className="p-2">Name</th>
								<th className="p-2">Class</th>
								<th className="p-2">Comp</th>
								<th className="p-2">Attn</th>
								<th className="p-2">Focus</th>
								<th className="p-2">Retention</th>
								<th className="p-2">Engage (m)</th>
								<th className="p-2">Assessment</th>
							</tr>
						</thead>
						<tbody>
							{filtered.map((s) => (
								<tr key={s.student_id} className="border-b hover:bg-gray-50">
									<td className="p-2">{s.student_id}</td>
									<td className="p-2">{s.name}</td>
									<td className="p-2">{s.class}</td>
									<td className="p-2">{s.comprehension}</td>
									<td className="p-2">{s.attention}</td>
									<td className="p-2">{s.focus}</td>
									<td className="p-2">{s.retention}</td>
									<td className="p-2">{s.engagement_time}</td>
									<td className="p-2 font-medium">{s.assessment_score}</td>
								</tr>
							))}
						</tbody>
					</table>
				</div>
			</div>

			{/* Insights */}
			<div className="rounded border p-4">
				<h2 className="font-semibold mb-2">Insights</h2>
				<ul className="list-disc pl-6 space-y-1">
					<li>
						Average assessment is <strong>{summary.avgAssessment.toFixed(1)}</strong>. Skills average about {((summary.avgComprehension + summary.avgAttention + summary.avgFocus + summary.avgRetention) / 4).toFixed(1)}.
					</li>
					<li>
						Top correlation with assessment: <strong>{corrs.slice().sort((a, b) => b.pearsonR - a.pearsonR)[0]?.variableX}</strong> ({corrs.slice().sort((a, b) => b.pearsonR - a.pearsonR)[0]?.pearsonR.toFixed(2)}).
					</li>
					<li>Engagement time shows a positive relationship with performance.</li>
				</ul>
			</div>
		</div>
	);
}

function Card({ title, value, suffix = "" }: { title: string; value: string | number; suffix?: string }) {
	return (
		<div className="rounded border p-4">
			<div className="text-gray-500 text-sm">{title}</div>
			<div className="text-2xl font-semibold">{value}{suffix}</div>
		</div>
	);
}

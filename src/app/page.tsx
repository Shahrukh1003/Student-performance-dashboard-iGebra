"use client";

import { useMemo, useState, useEffect } from "react";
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
	const [students, setStudents] = useState<Student[]>(() => generateStudents(120, 42));

	// Load from public/students.json if available; otherwise keep synthetic
	useEffect(() => {
		let alive = true;
		loadStudents().then((data) => {
			if (alive && Array.isArray(data) && data.length) setStudents(data);
		});
		return () => {
			alive = false;
		};
	}, []);
	const summary = useMemo(() => summarize(students), [students]);
	const corrs = useMemo(() => correlationsWithScore(students), [students]);
	const [query, setQuery] = useState("");
	const filtered = students.filter(
		(s) =>
			s.name.toLowerCase().includes(query.toLowerCase()) ||
			s.student_id.toLowerCase().includes(query.toLowerCase()) ||
			s.class.toLowerCase().includes(query.toLowerCase())
	);

	// sorting
	type SortKey = keyof Student;
	const [sortKey, setSortKey] = useState<SortKey>("student_id");
	const [sortDir, setSortDir] = useState<"asc" | "desc">("asc");
	const sorted = useMemo(() => {
		const copy = [...filtered];
		copy.sort((a, b) => {
			const va = a[sortKey] as unknown as number | string;
			const vb = b[sortKey] as unknown as number | string;
			let cmp = 0;
			if (typeof va === "number" && typeof vb === "number") cmp = va - vb;
			else cmp = String(va).localeCompare(String(vb));
			return sortDir === "asc" ? cmp : -cmp;
		});
		return copy;
	}, [filtered, sortKey, sortDir]);

	function toggleSort(key: SortKey) {
		if (sortKey === key) setSortDir((d) => (d === "asc" ? "desc" : "asc"));
		else {
			setSortKey(key);
			setSortDir("asc");
		}
	}

	// simple client-side pagination
	const [page, setPage] = useState(0);
	const pageSize = 10;
	const pageCount = Math.max(1, Math.ceil(filtered.length / pageSize));
	const currentPage = Math.min(page, pageCount - 1);
	const start = currentPage * pageSize;
	const end = start + pageSize;
	const paged = sorted.slice(start, end);

	const radarData = (s: Student) => [
		{ metric: "Comprehension", value: s.comprehension },
		{ metric: "Attention", value: s.attention },
		{ metric: "Focus", value: s.focus },
		{ metric: "Retention", value: s.retention },
		{ metric: "Assessment", value: s.assessment_score },
	];

	useEffect(() => {
		const io = new IntersectionObserver((entries) => {
			entries.forEach((e) => {
				if (e.isIntersecting) e.target.classList.add("in");
			});
		}, { threshold: 0.15 });
		const els = document.querySelectorAll<HTMLElement>(".reveal");
		requestAnimationFrame(() => els.forEach((el) => io.observe(el)));
		return () => io.disconnect();
	}, []);

  return (
		<div className="space-y-8 p-6">
			<h1 className="text-2xl font-bold reveal">Cognitive Skills & Student Performance</h1>
			{/* Overview */}
			<div className="grid grid-cols-1 md:grid-cols-3 gap-4">
				<Card title="Avg Assessment" value={summary.avgAssessment.toFixed(1)} suffix="/100" />
				<Card title="Avg Skills" value={((summary.avgComprehension + summary.avgAttention + summary.avgFocus + summary.avgRetention) / 4).toFixed(1)} suffix="/100" />
				<Card title="Avg Engagement" value={summary.avgEngagementMins.toFixed(0)} suffix=" mins/wk" />
			</div>

			{/* Correlation bar chart */}
			<div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
				<div className="rounded border p-4 reveal">
					<h2 className="font-semibold mb-2">Correlation with Assessment</h2>
					<div className="h-64">
						<ResponsiveContainer>
							<BarChart data={corrs.map((c) => ({ name: String(c.variableX), r: Number(c.pearsonR.toFixed(2)) }))}>
								<CartesianGrid strokeDasharray="3 3" stroke="#6b7280" />
								<XAxis dataKey="name" tick={{ fill: '#e5e7eb', fontSize: 14 }} stroke="#9ca3af" />
								<YAxis domain={[0, 1]} tick={{ fill: '#e5e7eb', fontSize: 14 }} stroke="#9ca3af" />
								<Tooltip contentStyle={{ background: '#111827', color: '#e5e7eb', borderColor: '#374151', fontSize: 14 }} labelStyle={{ color: '#e5e7eb' }} itemStyle={{ color: '#e5e7eb' }} />
								<Bar dataKey="r" fill="#3b82f6" />
							</BarChart>
						</ResponsiveContainer>
					</div>
				</div>

				{/* Attention vs Performance scatter */}
				<div className="rounded border p-4 reveal">
					<h2 className="font-semibold mb-2">Attention vs Assessment</h2>
					<div className="h-64">
						<ResponsiveContainer>
							<ScatterChart>
								<CartesianGrid strokeDasharray="3 3" stroke="#6b7280" />
								<XAxis type="number" dataKey="attention" name="Attention" domain={[0, 100]} tick={{ fill: '#e5e7eb', fontSize: 14 }} stroke="#9ca3af" />
								<YAxis type="number" dataKey="assessment_score" name="Assessment" domain={[0, 100]} tick={{ fill: '#e5e7eb', fontSize: 14 }} stroke="#9ca3af" />
								<Tooltip contentStyle={{ background: '#111827', color: '#e5e7eb', borderColor: '#374151', fontSize: 14 }} labelStyle={{ color: '#e5e7eb' }} itemStyle={{ color: '#e5e7eb' }} />
								<Scatter data={students} fill="#22c55e" />
							</ScatterChart>
						</ResponsiveContainer>
					</div>
				</div>
			</div>

			{/* Student profile radar (first student) */}
			<div className="rounded border p-4 reveal">
				<h2 className="font-semibold mb-2">Sample Student Profile</h2>
				{students.length > 0 ? (
					<div className="h-80">
						<ResponsiveContainer>
							<RadarChart data={radarData(students[0])} outerRadius={110}>
								<PolarGrid />
								<PolarAngleAxis dataKey="metric" tick={{ fill: '#e5e7eb', fontSize: 14 }} />
								<PolarRadiusAxis angle={30} domain={[0, 100]} tick={{ fill: '#e5e7eb', fontSize: 12 }} />
								<Tooltip contentStyle={{ background: '#111827', color: '#e5e7eb', borderColor: '#374151', fontSize: 14 }} labelStyle={{ color: '#e5e7eb' }} itemStyle={{ color: '#e5e7eb' }} formatter={(v:number)=>[String(v),'Value']} labelFormatter={(l)=>String(l)} />
								<Radar name="Score" dataKey="value" stroke="#ef4444" fill="#ef4444" fillOpacity={0.5} activeDot={{ r: 7, fill: '#fff', stroke: '#ef4444', strokeWidth: 2 }} dot={{ r: 3 }} />
							</RadarChart>
						</ResponsiveContainer>
					</div>
				) : null}
			</div>

			{/* Table */}
			<div className="rounded border p-4 reveal">
				<div className="flex items-center justify-between mb-3">
					<h2 className="font-semibold">Students</h2>
					<input className="border rounded px-2 py-1 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 hover:border-gray-400 transition" placeholder="Search by name, id, class" value={query} onChange={(e) => setQuery(e.target.value)} />
				</div>
				<div className="overflow-auto">
					<table className="min-w-[700px] w-full text-sm">
						<thead>
							<tr className="text-left border-b select-none">
								<th className="p-2 cursor-pointer" onClick={() => toggleSort("student_id")}>ID {sortKey==="student_id" ? (sortDir==="asc"?"▲":"▼") : ""}</th>
								<th className="p-2 cursor-pointer" onClick={() => toggleSort("name")}>Name {sortKey==="name" ? (sortDir==="asc"?"▲":"▼") : ""}</th>
								<th className="p-2 cursor-pointer" onClick={() => toggleSort("class")}>Class {sortKey==="class" ? (sortDir==="asc"?"▲":"▼") : ""}</th>
								<th className="p-2 cursor-pointer" onClick={() => toggleSort("comprehension")}>Comp {sortKey==="comprehension" ? (sortDir==="asc"?"▲":"▼") : ""}</th>
								<th className="p-2 cursor-pointer" onClick={() => toggleSort("attention")}>Attn {sortKey==="attention" ? (sortDir==="asc"?"▲":"▼") : ""}</th>
								<th className="p-2 cursor-pointer" onClick={() => toggleSort("focus")}>Focus {sortKey==="focus" ? (sortDir==="asc"?"▲":"▼") : ""}</th>
								<th className="p-2 cursor-pointer" onClick={() => toggleSort("retention")}>Retention {sortKey==="retention" ? (sortDir==="asc"?"▲":"▼") : ""}</th>
								<th className="p-2 cursor-pointer" onClick={() => toggleSort("engagement_time")}>Engage (m) {sortKey==="engagement_time" ? (sortDir==="asc"?"▲":"▼") : ""}</th>
								<th className="p-2 cursor-pointer" onClick={() => toggleSort("assessment_score")}>Assessment {sortKey==="assessment_score" ? (sortDir==="asc"?"▲":"▼") : ""}</th>
							</tr>
						</thead>
						<tbody>
							{paged.map((s) => (
								<tr key={s.student_id} className="border-b hover:bg-indigo-50/60 transition-colors cursor-pointer">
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
				<div className="flex items-center justify-between mt-3 text-sm">
					<div className="text-gray-500">Showing {filtered.length ? start + 1 : 0}-{Math.min(end, filtered.length)} of {filtered.length}</div>
					<div className="flex gap-2">
						<button
							className="px-3 py-1 rounded border border-gray-400 text-gray-900 dark:text-gray-100 bg-white dark:bg-gray-800 hover:bg-gray-100 dark:hover:bg-gray-700 disabled:opacity-50 disabled:cursor-not-allowed"
							onClick={() => setPage((p) => Math.max(0, p - 1))}
							disabled={currentPage === 0}
							aria-label="Previous page"
							title="Previous"
						>
							<svg width="18" height="18" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
								<path d="M15 18l-6-6 6-6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
							</svg>
						</button>
						<button
							className="px-3 py-1 rounded border border-gray-400 text-gray-900 dark:text-gray-100 bg-white dark:bg-gray-800 hover:bg-gray-100 dark:hover:bg-gray-700 disabled:opacity-50 disabled:cursor-not-allowed"
							onClick={() => setPage((p) => Math.min(pageCount - 1, p + 1))}
							disabled={currentPage >= pageCount - 1}
							aria-label="Next page"
							title="Next"
						>
							<svg width="18" height="18" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
								<path d="M9 6l6 6-6 6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
							</svg>
						</button>
					</div>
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
		<div className="rounded border p-4 reveal transition-transform hover:-translate-y-0.5">
			<div className="text-gray-500 text-sm">{title}</div>
			<div className="text-2xl font-semibold">{value}{suffix}</div>
    </div>
  );
}

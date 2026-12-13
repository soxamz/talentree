"use client";
import { useId, useState } from "react";
import {
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { day } from "@/config/dashboard";

export function ProgressChart({
  series,
  now,
  zone,
}: {
  series: {
    id: string;
    skill: string;
    history: { date: number; score: number }[];
  }[];
  now: number;
  zone: string;
}) {
  const uid = useId();
  const [weeks, setWeeks] = useState(4);
  const [skill, setSkill] = useState(series[0]?.id);
  const format = (date: number) =>
    new Intl.DateTimeFormat("en", {
      month: "short",
      day: "numeric",
      timeZone: zone,
    }).format(date);
  const data = (series.find((entry) => entry.id === skill)?.history ?? [])
    .filter((point) => point.date >= now - weeks * 7 * day)
    .map((point) => ({ ...point, label: format(point.date) }));
  return (
    <>
      <div className="tt-chart-controls">
        <label htmlFor={uid}>Skill</label>
        <select
          id={uid}
          value={skill}
          onChange={(e) => setSkill(e.target.value)}
        >
          {series.map((entry) => (
            <option key={entry.id} value={entry.id}>
              {entry.skill}
            </option>
          ))}
        </select>
        <fieldset className="tt-switch" aria-label="Chart range">
          {[4, 12].map((n) => (
            <button
              type="button"
              key={n}
              aria-pressed={weeks === n}
              onClick={() => setWeeks(n)}
            >
              {n} weeks
            </button>
          ))}
        </fieldset>
      </div>
      {data.length ? (
        <>
          <div className="tt-chart">
            <ResponsiveContainer width="100%" height={218} minWidth={0}>
              <LineChart
                data={data}
                margin={{ top: 12, right: 16, bottom: 0, left: 0 }}
              >
                <CartesianGrid
                  stroke="var(--tt-rule)"
                  vertical={false}
                  strokeDasharray="3 5"
                />
                <XAxis
                  dataKey="label"
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: "var(--tt-muted)", fontSize: 11 }}
                  minTickGap={18}
                />
                <YAxis
                  domain={[0, 100]}
                  ticks={[0, 25, 50, 75, 100]}
                  width={39}
                  axisLine={false}
                  tickLine={false}
                  tickFormatter={(n) => `${n}%`}
                  tick={{ fill: "var(--tt-muted)", fontSize: 11 }}
                />
                <Tooltip
                  formatter={(score) => [`${score}%`, "Progress"]}
                  contentStyle={{
                    background: "var(--tt-card)",
                    color: "var(--tt-ink)",
                    border: "1px solid var(--tt-rule)",
                  }}
                />
                <Line
                  type="monotone"
                  dataKey="score"
                  stroke="var(--tt-green)"
                  fill="var(--tt-green)"
                  strokeWidth={2.5}
                  dot={{ r: 3.5 }}
                  isAnimationActive={false}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
          <details className="tt-data">
            <summary>View chart data</summary>
            <table>
              <caption>Progress in the last {weeks} weeks</caption>
              <thead>
                <tr>
                  <th scope="col">Date</th>
                  <th scope="col">Progress</th>
                </tr>
              </thead>
              <tbody>
                {data.map((point) => (
                  <tr key={`${point.date}-${point.score}`}>
                    <td>{point.label}</td>
                    <td>{point.score}%</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </details>
        </>
      ) : (
        <p className="tt-muted">No recorded progress in this period.</p>
      )}
    </>
  );
}

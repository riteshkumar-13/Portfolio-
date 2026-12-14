import { BarChart3 } from 'lucide-react';
import { SemesterResult } from '@/types/portfolio';
import { Card, EmptyState } from '@/components/ui/Primitives';

export function SemesterChart({ semesters }: { semesters: SemesterResult[] }) {
  if (semesters.length === 0) {
    return (
      <EmptyState
        title="No Semester Results Published Yet"
        description="Semester-wise SGPA/CGPA results are never fabricated. Add verified semester results from the Admin Dashboard to display the performance chart."
      />
    );
  }

  const maxScale = 10;
  const chartHeight = 190;
  const barWidth = 44;
  const gap = 36;
  const svgWidth = Math.max(420, semesters.length * (barWidth + gap) + 70);

  return (
    <Card className="p-6">
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <BarChart3 className="h-5 w-5 text-accent" aria-hidden="true" />
          <h3 className="text-base font-bold text-ink">
            Semester-Wise SGPA Performance
          </h3>
        </div>
        <span className="font-mono text-xs text-ink-muted">Scale: 0 – 10.0</span>
      </div>

      <div className="mt-5 overflow-x-auto">
        <svg
          viewBox={`0 0 ${svgWidth} ${chartHeight + 48}`}
          className="h-60 w-full min-w-[420px]"
          role="img"
          aria-label="Semester-wise SGPA performance bar chart"
        >
          <defs>
            <linearGradient id="sgpaGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#3B82F6" />
              <stop offset="55%" stopColor="#8B5CF6" />
              <stop offset="100%" stopColor="#06B6D4" />
            </linearGradient>
          </defs>

          {[2, 4, 6, 8, 10].map((tick) => {
            const y = chartHeight - (tick / maxScale) * (chartHeight - 20);
            return (
              <g key={tick}>
                <line
                  x1={38}
                  y1={y}
                  x2={svgWidth - 16}
                  y2={y}
                  stroke="currentColor"
                  className="text-borderc"
                  strokeDasharray="3 4"
                />
                <text
                  x={10}
                  y={y + 4}
                  fontSize="11"
                  className="fill-ink-muted font-mono"
                >
                  {tick}
                </text>
              </g>
            );
          })}

          {semesters.map((sem, idx) => {
            const x = 56 + idx * (barWidth + gap);
            const ratio = Math.min(1, Math.max(0, sem.sgpa / maxScale));
            const h = ratio * (chartHeight - 20);
            const y = chartHeight - h;

            return (
              <g key={sem.id}>
                <rect
                  x={x}
                  y={y}
                  width={barWidth}
                  height={h}
                  rx={8}
                  fill="url(#sgpaGrad)"
                />
                <text
                  x={x + barWidth / 2}
                  y={y - 7}
                  textAnchor="middle"
                  fontSize="11"
                  fontWeight="700"
                  className="fill-ink font-mono"
                >
                  {sem.sgpa.toFixed(2)}
                </text>
                <text
                  x={x + barWidth / 2}
                  y={chartHeight + 22}
                  textAnchor="middle"
                  fontSize="11"
                  className="fill-ink-muted"
                >
                  {sem.semester_label}
                </text>
              </g>
            );
          })}
        </svg>
      </div>
    </Card>
  );
}

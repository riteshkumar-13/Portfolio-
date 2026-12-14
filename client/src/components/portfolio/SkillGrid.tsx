import { Cpu, Code2, Database, Globe, Sparkles, Wrench } from 'lucide-react';
import { Skill } from '@/types/portfolio';
import { Badge, Card } from '@/components/ui/Primitives';

const categoryIcons: Record<string, typeof Code2> = {
  Programming: Code2,
  'Data Science': Database,
  'AI/ML': Cpu,
  'Web Development': Globe,
  Tools: Wrench,
};

export function SkillGrid({ skills }: { skills: Skill[] }) {
  const established = skills.filter((s) => s.status === 'established');
  const learning = skills.filter((s) => s.status === 'learning');

  const grouped = new Map<string, Skill[]>();
  for (const s of established) {
    const list = grouped.get(s.category) ?? [];
    list.push(s);
    grouped.set(s.category, list);
  }

  return (
    <div className="space-y-6">
      <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
        {Array.from(grouped.entries()).map(([category, items]) => {
          const Icon = categoryIcons[category] ?? Code2;
          return (
            <Card key={category} className="p-5">
              <div className="flex items-center gap-2.5">
                <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-500/10 text-blue-500">
                  <Icon className="h-4 w-4" aria-hidden="true" />
                </span>
                <h3 className="text-sm font-bold uppercase tracking-wider text-ink">
                  {category}
                </h3>
              </div>

              <div className="mt-4 flex flex-wrap gap-2">
                {items.map((skill) => (
                  <span
                    key={skill.id}
                    className="rounded-xl border border-borderc bg-surface px-3 py-1.5 text-xs font-medium text-ink"
                  >
                    {skill.name}
                  </span>
                ))}
              </div>
            </Card>
          );
        })}
      </div>

      {/* Separate Current Learning Goals from Established Skills (per PDF requirement) */}
      {learning.length > 0 && (
        <Card className="border-violet-500/25 bg-gradient-to-r from-violet-500/5 via-blue-500/5 to-cyan-500/5 p-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Sparkles className="h-4 w-4 text-accent-violet" aria-hidden="true" />
              <h3 className="text-sm font-bold uppercase tracking-wider text-ink">
                Current Learning Goals &amp; Skills In Progress
              </h3>
            </div>
            <Badge variant="violet">Active Learning</Badge>
          </div>
          <div className="mt-3 flex flex-wrap gap-2">
            {learning.map((skill) => (
              <span
                key={skill.id}
                className="inline-flex items-center gap-1.5 rounded-xl border border-violet-500/30 bg-surface px-3 py-1.5 text-xs font-medium text-ink"
              >
                <span>{skill.name}</span>
                <span className="font-mono text-[10px] text-accent-violet">
                  ({skill.notes || 'In Progress'})
                </span>
              </span>
            ))}
          </div>
        </Card>
      )}
    </div>
  );
}

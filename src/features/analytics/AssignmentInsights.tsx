import { clsx } from 'clsx';
import type { Assignment } from '@domain';
import { AssignmentStatus, AssignmentPriority } from '@domain';

interface AssignmentInsightsProps {
  assignments: Assignment[];
}

export function AssignmentInsights({ assignments }: AssignmentInsightsProps) {
  const total = assignments.length;

  const statuses = [
    { key: AssignmentStatus.Draft, label: 'Draft', color: 'bg-surface-muted' },
    { key: AssignmentStatus.Assigned, label: 'Assigned', color: 'bg-blue-500' },
    { key: AssignmentStatus.Accepted, label: 'Accepted', color: 'bg-indigo-500' },
    { key: AssignmentStatus.InProgress, label: 'In Progress', color: 'bg-amber-500' },
    {
      key: [
        AssignmentStatus.Submitted,
        AssignmentStatus.UnderReview,
        AssignmentStatus.Resubmitted,
      ],
      label: 'Under Review',
      color: 'bg-purple-500',
    },
    { key: AssignmentStatus.Completed, label: 'Completed', color: 'bg-green-500' },
  ];

  const statusDistribution = statuses.map((s) => {
    const count = assignments.filter((a) =>
      Array.isArray(s.key) ? s.key.includes(a.status) : a.status === s.key
    ).length;
    const pct = total > 0 ? Math.round((count / total) * 100) : 0;
    return { ...s, count, pct };
  });

  const priorities = [
    { key: AssignmentPriority.Critical, label: 'Critical', textClass: 'text-red-600' },
    { key: AssignmentPriority.High, label: 'High', textClass: 'text-orange-600' },
    { key: AssignmentPriority.Medium, label: 'Medium', textClass: 'text-amber-600' },
    { key: AssignmentPriority.Low, label: 'Low', textClass: 'text-green-600' },
  ];

  const priorityDistribution = priorities.map((p) => {
    const count = assignments.filter((a) => a.priority === p.key).length;
    const pct = total > 0 ? Math.round((count / total) * 100) : 0;
    return { ...p, count, pct };
  });

  const now = new Date();
  const ages = assignments.map((a) => {
    const created = new Date(a.createdAt);
    return (now.getTime() - created.getTime()) / (1000 * 60 * 60 * 24);
  });

  const avgAge = ages.length > 0 ? Math.round(ages.reduce((sum, age) => sum + age, 0) / ages.length) : 0;

  const ageBuckets = [
    { label: '< 7 Days', filter: (age: number) => age < 7 },
    { label: '7–30 Days', filter: (age: number) => age >= 7 && age <= 30 },
    { label: '> 30 Days', filter: (age: number) => age > 30 },
  ];

  const bucketCounts = ageBuckets.map((b) => {
    const count = ages.filter(b.filter).length;
    const pct = total > 0 ? Math.round((count / total) * 100) : 0;
    return { ...b, count, pct };
  });

  const overdueCount = assignments.filter(
    (a) =>
      ![AssignmentStatus.Completed, AssignmentStatus.Archived].includes(a.status) &&
      new Date(a.deadline) < now
  ).length;
  const onTimeCount = total - overdueCount;

  return (
    <div className="card bg-surface space-y-6">
      <div className="border-b border-border pb-3">
        <h3 className="text-sm font-semibold text-text-primary">Assignment Insights</h3>
        <p className="text-[11px] text-text-muted mt-0.5">Visual distribution of tasks.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-xs">
        <div className="space-y-3">
          <h4 className="font-semibold text-text-primary border-b border-border/50 pb-1">Status Distribution</h4>
          <div className="space-y-2">
            {statusDistribution.map((s, idx) => (
              <div key={idx} className="space-y-1">
                <div className="flex justify-between text-[11px]">
                  <span className="font-medium text-text-secondary">{s.label}</span>
                  <span className="text-text-muted">
                    {s.count} ({s.pct}%)
                  </span>
                </div>
                <div className="w-full bg-surface-secondary rounded-full h-1.5 overflow-hidden border border-border/40">
                  <div className={clsx('h-full rounded-full', s.color)} style={{ width: `${s.pct}%` }} />
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="space-y-6">
          <div className="space-y-2">
            <h4 className="font-semibold text-text-primary border-b border-border/50 pb-1">Priority Distribution</h4>
            <div className="grid grid-cols-2 gap-3">
              {priorityDistribution.map((p, idx) => (
                <div key={idx} className="bg-surface-secondary rounded border border-border p-2">
                  <div className="flex items-center justify-between text-[11px]">
                    <span className={clsx('font-semibold', p.textClass)}>{p.label}</span>
                    <span className="text-text-primary font-bold">{p.count}</span>
                  </div>
                  <div className="text-[10px] text-text-muted mt-1">{p.pct}% of total</div>
                </div>
              ))}
            </div>
          </div>

          <div className="space-y-3">
            <h4 className="font-semibold text-text-primary border-b border-border/50 pb-1">Duration Metrics</h4>
            <div className="grid grid-cols-2 gap-4">
              <div className="bg-surface-secondary rounded border border-border p-3 flex flex-col justify-between">
                <span className="text-[10px] text-text-muted font-bold uppercase tracking-wider">
                  Avg Active Task Age
                </span>
                <span className="text-lg font-bold text-text-primary mt-1">{avgAge} Days</span>
              </div>

              <div className="bg-surface-secondary rounded border border-border p-3 flex flex-col justify-between">
                <span className="text-[10px] text-text-muted font-bold uppercase tracking-wider">Status Ratio</span>
                <div className="flex items-center justify-between mt-1 text-[11px]">
                  <div>
                    <span className="text-red-500 font-bold">{overdueCount}</span> Overdue
                  </div>
                  <div>
                    <span className="text-green-600 font-bold">{onTimeCount}</span> Active/Done
                  </div>
                </div>
              </div>
            </div>

            <div className="space-y-1.5 pt-1">
              <span className="text-[10px] font-semibold text-text-muted uppercase tracking-wide">Age Distribution</span>
              <div className="grid grid-cols-3 gap-2">
                {bucketCounts.map((b, idx) => (
                  <div key={idx} className="text-center bg-surface-secondary p-1 border border-border/50 rounded">
                    <span className="block text-[10px] text-text-secondary">{b.label}</span>
                    <span className="text-xs font-bold text-text-primary">
                      {b.count} ({b.pct}%)
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

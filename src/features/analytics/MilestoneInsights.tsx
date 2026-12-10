import { clsx } from 'clsx';
import type { Assignment, Milestone } from '@domain';
import { AssignmentStatus } from '@domain';
import { ProgressBar } from '@shared/components/ProgressBar';

function formatDate(iso: string): string {
  return new Date(iso).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
}

interface MilestoneInsightsProps {
  milestones: Milestone[];
  assignments: Assignment[];
}

export function MilestoneInsights({ milestones, assignments }: MilestoneInsightsProps) {
  const activeMilestones = milestones.filter((m) => m.status !== 'Archived');

  const getMilestoneHealth = (m: Milestone, total: number, completed: number, remaining: number) => {
    const now = new Date();
    const deadline = new Date(m.deadline);
    const completionPct = total > 0 ? (completed / total) * 100 : 0;

    if (completionPct === 100) {
      return { label: 'Completed', className: 'bg-green-50 text-green-700 ring-green-600/20' };
    }
    if (deadline < now) {
      return { label: 'At Risk (Overdue)', className: 'bg-red-50 text-red-700 ring-red-600/20' };
    }
    const daysLeft = (deadline.getTime() - now.getTime()) / (1000 * 60 * 60 * 24);
    if (daysLeft < 3 && completionPct < 50 && remaining > 0) {
      return { label: 'At Risk', className: 'bg-red-50 text-red-700 ring-red-600/20' };
    }
    return { label: 'On Track', className: 'bg-indigo-50 text-indigo-700 ring-indigo-600/20' };
  };

  return (
    <div className="card bg-surface space-y-4">
      <div className="border-b border-border pb-3">
        <h3 className="text-sm font-semibold text-text-primary">Milestone Insights</h3>
        <p className="text-[11px] text-text-muted mt-0.5">Real-time status of active milestones.</p>
      </div>

      <div className="space-y-4">
        {activeMilestones.length === 0 ? (
          <div className="text-xs text-text-muted py-6 text-center">
            No active milestones in this workspace.
          </div>
        ) : (
          activeMilestones.map((m) => {
            const mAssignments = assignments.filter((a) => a.milestoneId === m.id);
            const total = mAssignments.length;
            const completed = mAssignments.filter((a) => a.status === AssignmentStatus.Completed).length;
            const remaining = total - completed;
            const progress = total > 0 ? Math.round((completed / total) * 100) : 0;
            const health = getMilestoneHealth(m, total, completed, remaining);

            return (
              <div key={m.id} className="space-y-2 border-b border-border/40 pb-3 last:border-0 last:pb-0">
                <div className="flex justify-between items-start flex-wrap gap-2 text-xs">
                  <div>
                    <h4 className="font-semibold text-text-primary leading-tight">{m.title}</h4>
                    <p className="text-[10px] text-text-muted mt-0.5">
                      Deadline: {formatDate(m.deadline)} · {remaining} remaining
                    </p>
                  </div>
                  <span className={clsx('rounded px-1.5 py-0.5 text-[10px] font-semibold ring-1 ring-inset', health.className)}>
                    {health.label}
                  </span>
                </div>
                <div className="space-y-1">
                  <ProgressBar value={completed} max={total} />
                  <div className="flex justify-between text-[10px] text-text-secondary">
                    <span>{progress}% complete</span>
                    <span>
                      {completed} / {total} Tasks
                    </span>
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}

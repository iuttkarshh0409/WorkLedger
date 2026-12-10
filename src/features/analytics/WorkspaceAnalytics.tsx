import { clsx } from 'clsx';
import { Link } from 'react-router-dom';
import { assignmentsWithFilter } from '@shared/constants/routes';

interface WorkspaceSnapshotProps {
  workspaceName: string;
  totalContributors: number;
  activeAssignments: number;
  activeMilestones: number;
  completionRate: number;
  lastUpdated: string;
}

export function WorkspaceSnapshot({
  workspaceName,
  totalContributors,
  activeAssignments,
  activeMilestones,
  completionRate,
  lastUpdated,
}: WorkspaceSnapshotProps) {
  return (
    <div className="card bg-surface flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-border">
      <div className="space-y-1">
        <h2 className="text-lg font-bold text-text-primary">Workspace Snapshot</h2>
        <h3 className="text-sm font-semibold text-accent">{workspaceName}</h3>
      </div>
      <div className="flex flex-wrap items-center gap-6 text-sm">
        <div className="flex flex-col">
          <span className="text-text-muted text-[10px] uppercase font-bold tracking-wider">Contributors</span>
          <span className="text-text-primary font-bold text-base">{totalContributors}</span>
        </div>
        <div className="flex flex-col">
          <span className="text-text-muted text-[10px] uppercase font-bold tracking-wider">Active Tasks</span>
          <span className="text-text-primary font-bold text-base">{activeAssignments}</span>
        </div>
        <div className="flex flex-col">
          <span className="text-text-muted text-[10px] uppercase font-bold tracking-wider">Active Milestones</span>
          <span className="text-text-primary font-bold text-base">{activeMilestones}</span>
        </div>
        <div className="flex flex-col">
          <span className="text-text-muted text-[10px] uppercase font-bold tracking-wider">Completion Rate</span>
          <span className="text-text-primary font-bold text-base">{completionRate}%</span>
        </div>
        <div className="flex flex-col text-right border-l border-border pl-4">
          <span className="text-text-muted text-[10px] uppercase font-bold tracking-wider">Last Updated</span>
          <span className="text-text-secondary text-xs font-medium">{lastUpdated}</span>
        </div>
      </div>
    </div>
  );
}

interface WorkspaceHealthProps {
  totalContributors: number;
  activeContributors: number;
  totalAssignments: number;
  completionRate: number;
  avgReviewScore: number;
  pendingReviews: number;
  overdueAssignments: number;
  activeMilestones: number;
}

export function WorkspaceHealth({
  totalContributors,
  activeContributors,
  totalAssignments,
  completionRate,
  avgReviewScore,
  pendingReviews,
  overdueAssignments,
  activeMilestones,
}: WorkspaceHealthProps) {
  const cards = [
    { label: 'Total Contributors', value: totalContributors, to: '/contributors' },
    { label: 'Active Contributors', value: activeContributors, to: '/contributors', success: true },
    { label: 'Total Assignments', value: totalAssignments, to: '/assignments' },
    { label: 'Completion Rate', value: `${completionRate}%` },
    { label: 'Avg Review Score', value: avgReviewScore > 0 ? `${avgReviewScore} / 10` : '—' },
    { label: 'Pending Reviews', value: pendingReviews, warning: pendingReviews > 0, to: assignmentsWithFilter('Submitted') },
    { label: 'Overdue Assignments', value: overdueAssignments, danger: overdueAssignments > 0 },
    { label: 'Active Milestones', value: activeMilestones, to: '/milestones' },
  ];

  return (
    <div className="space-y-3">
      <h3 className="text-xs font-bold text-text-muted uppercase tracking-wider">Workspace Health</h3>
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        {cards.map((c, idx) => {
          const content = (
            <>
              <span
                className={clsx(
                  'text-lg font-bold',
                  c.success && 'text-green-600',
                  c.warning && 'text-amber-500',
                  c.danger && 'text-red-500'
                )}
              >
                {c.value}
              </span>
              <span className="text-[11px] text-text-secondary leading-tight mt-1">{c.label}</span>
            </>
          );
          if (c.to) {
            return (
              <Link
                key={idx}
                to={c.to}
                className="card bg-surface flex flex-col justify-between hover:border-accent-hover hover:shadow-sm transition-all duration-150"
              >
                {content}
              </Link>
            );
          }
          return (
            <div key={idx} className="card bg-surface flex flex-col justify-between">
              {content}
            </div>
          );
        })}
      </div>
    </div>
  );
}

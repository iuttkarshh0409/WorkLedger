import { useState } from 'react';
import { clsx } from 'clsx';
import { Link } from 'react-router-dom';
import type { Assignment, Contributor, Review } from '@domain';
import { AssignmentStatus } from '@domain';
import { calculateOverallScore, getPerformanceRating } from '@lib/scoring';
import { contributorProfilePath } from '@shared/constants/routes';

interface ContributorInsightsProps {
  contributors: Contributor[];
  assignments: Assignment[];
  reviews: Review[];
}

export function ContributorInsights({
  contributors,
  assignments,
  reviews,
}: ContributorInsightsProps) {
  const [sortKey, setSortKey] = useState<'completed' | 'avgScore' | 'completionRate'>('completed');

  const contributorData = contributors.map((c) => {
    const cAssignments = assignments.filter((a) => a.contributorId === c.id);
    const completed = cAssignments.filter((a) => a.status === AssignmentStatus.Completed).length;
    const active = cAssignments.filter((a) =>
      [
        AssignmentStatus.Assigned,
        AssignmentStatus.Accepted,
        AssignmentStatus.InProgress,
        AssignmentStatus.RevisionRequested,
      ].includes(a.status)
    ).length;

    const cReviews = reviews.filter((r) => {
      const assignment = assignments.find((a) => a.id === r.assignmentId);
      return assignment?.contributorId === c.id;
    });
    const scores = cReviews
      .map((r) => calculateOverallScore(r.scores).value)
      .filter((v) => v > 0);
    const avgScore =
      scores.length > 0
        ? Math.round((scores.reduce((sum, v) => sum + v, 0) / scores.length) * 10) / 10
        : 0;

    const completionRate =
      cAssignments.length > 0 ? Math.round((completed / cAssignments.length) * 100) : 0;

    return {
      id: c.id,
      name: c.name,
      role: c.role,
      completed,
      active,
      avgScore,
      completionRate,
      workload: active,
    };
  });

  const sortedData = [...contributorData].sort((a, b) => {
    if (sortKey === 'avgScore') {
      return b.avgScore - a.avgScore || b.completed - a.completed;
    }
    if (sortKey === 'completionRate') {
      return b.completionRate - a.completionRate || b.completed - a.completed;
    }
    return b.completed - a.completed || b.avgScore - a.avgScore;
  });

  return (
    <div className="card bg-surface space-y-4">
      <div className="flex items-center justify-between border-b border-border pb-3">
        <div>
          <h3 className="text-sm font-semibold text-text-primary">Contributor Insights</h3>
          <p className="text-[11px] text-text-muted mt-0.5">Performance overview of active members.</p>
        </div>
        <div className="flex items-center gap-2 text-xs">
          <span className="text-text-muted">Sort by:</span>
          {(['completed', 'avgScore', 'completionRate'] as const).map((key) => (
            <button
              key={key}
              onClick={() => setSortKey(key)}
              className={clsx(
                'px-2 py-1 rounded transition-colors',
                sortKey === key
                  ? 'bg-accent text-white font-semibold'
                  : 'text-text-secondary hover:bg-surface-muted'
              )}
            >
              {key === 'completed'
                ? `Completed Tasks${sortKey === 'completed' ? ' ▼' : ''}`
                : key === 'avgScore'
                ? `Avg Score${sortKey === 'avgScore' ? ' ▼' : ''}`
                : `Completion Rate${sortKey === 'completionRate' ? ' ▼' : ''}`}
            </button>
          ))}
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-left text-xs border-collapse">
          <thead>
            <tr className="border-b border-border text-text-muted font-semibold">
              <th className="py-2 pr-4 font-semibold">Contributor</th>
              <th className="py-2 px-2 text-center font-semibold">Completed</th>
              <th className="py-2 px-2 text-center font-semibold">Active</th>
              <th className="py-2 px-2 text-center font-semibold">Avg Score</th>
              <th className="py-2 px-2 text-center font-semibold">Completion Rate</th>
              <th className="py-2 pl-4 text-center font-semibold">Current Workload</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border/60">
            {sortedData.map((d) => (
              <tr key={d.id} className="hover:bg-surface-muted/40">
                <td className="py-3 pr-4 font-medium text-text-primary">
                  <Link
                    to={contributorProfilePath(d.id)}
                    className="hover:text-accent hover:underline font-semibold block"
                  >
                    {d.name}
                  </Link>
                  {d.avgScore > 0 && (
                    <div className="mt-0.5 flex">
                      <span className={clsx("inline-flex items-center gap-1 rounded-full px-1.5 py-0.5 text-[9px] font-semibold ring-1 ring-inset", getPerformanceRating(d.avgScore).colorClass)}>
                        <span className={clsx("h-1 w-1 rounded-full", getPerformanceRating(d.avgScore).dotColorClass)} />
                        <span>{getPerformanceRating(d.avgScore).label}</span>
                      </span>
                    </div>
                  )}
                  <span className="block text-[10px] text-text-muted font-normal mt-0.5">{d.role}</span>
                </td>
                <td className="py-3 px-2 text-center text-text-primary font-medium">{d.completed}</td>
                <td className="py-3 px-2 text-center text-text-secondary">{d.active}</td>
                <td className="py-3 px-2 text-center font-semibold text-text-primary">
                  {d.avgScore > 0 ? `${d.avgScore} / 10` : '—'}
                </td>
                <td
                  className={clsx(
                    'py-3 px-2 text-center',
                    d.completionRate === 100
                      ? 'text-green-600 font-medium'
                      : d.completionRate >= 75
                      ? 'text-blue-600 font-medium'
                      : d.completionRate >= 50
                      ? 'text-amber-600 font-medium'
                      : 'text-red-500 font-medium'
                  )}
                >
                  {d.completionRate}%
                </td>
                <td className="py-3 pl-4 text-center">
                  <span
                    className={clsx(
                      'inline-flex items-center rounded-full px-2 py-0.5 text-[10px] font-semibold',
                      d.workload > 3
                        ? 'bg-red-50 text-red-700 ring-1 ring-inset ring-red-600/20'
                        : d.workload > 1
                        ? 'bg-amber-50 text-amber-700 ring-1 ring-inset ring-amber-600/20'
                        : 'bg-green-50 text-green-700 ring-1 ring-inset ring-green-600/20'
                    )}
                  >
                    {d.workload === 0 ? 'Available' : `${d.workload} active`}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

import { clsx } from 'clsx';
import type { Activity, Assignment, Contributor, Review } from '@domain';
import { ActivityType } from '@domain';
import { calculateOverallScore, getPerformanceRating } from '@lib/scoring';

interface ReviewInsightsProps {
  reviews: Review[];
  contributors: Contributor[];
  activities: Activity[];
  assignments: Assignment[];
}

export function ReviewInsights({
  reviews,
  contributors,
  activities,
  assignments,
}: ReviewInsightsProps) {
  const publishedCount = reviews.length;

  const validScores = reviews
    .map((r) => calculateOverallScore(r.scores).value)
    .filter((v) => v > 0);

  const avgWorkspaceScore =
    validScores.length > 0
      ? Math.round((validScores.reduce((sum, v) => sum + v, 0) / validScores.length) * 10) / 10
      : 0;

  const submissionEvents = activities.filter((a) => a.type === ActivityType.SubmissionUploaded);
  const reviewEvents = activities.filter((a) => a.type === ActivityType.ReviewPublished);

  const turnaroundTimes = reviewEvents
    .map((r) => {
      const matchingSubmissions = submissionEvents.filter(
        (s) => s.assignmentId === r.assignmentId && new Date(s.timestamp) < new Date(r.timestamp)
      );
      if (matchingSubmissions.length === 0) return null;
      const latestSub = matchingSubmissions.reduce((latest, current) =>
        new Date(current.timestamp) > new Date(latest.timestamp) ? current : latest
      );

      const reviewTime = new Date(r.timestamp).getTime();
      const subTime = new Date(latestSub.timestamp).getTime();
      return (reviewTime - subTime) / (1000 * 60 * 60 * 24);
    })
    .filter((t): t is number => t !== null && t >= 0);

  const avgTurnaround =
    turnaroundTimes.length > 0
      ? Math.round((turnaroundTimes.reduce((sum, t) => sum + t, 0) / turnaroundTimes.length) * 10) / 10
      : 0;

  const contributorStats = contributors
    .map((c) => {
      const cAssignments = assignments.filter((a) => a.contributorId === c.id);
      const cReviews = reviews.filter((r) =>
        cAssignments.some((a) => a.id === r.assignmentId)
      );
      const scores = cReviews
        .map((r) => calculateOverallScore(r.scores).value)
        .filter((v) => v > 0);

      const avg =
        scores.length > 0
          ? Math.round((scores.reduce((sum, v) => sum + v, 0) / scores.length) * 10) / 10
          : 0;

      return { name: c.name, avg, count: scores.length };
    })
    .filter((c) => c.count > 0);

  const highestContributor =
    contributorStats.length > 0
      ? [...contributorStats].reduce((max, current) => (current.avg > max.avg ? current : max))
      : null;

  const lowestContributor =
    contributorStats.length > 0
      ? [...contributorStats].reduce((min, current) => (current.avg < min.avg ? current : min))
      : null;

  const revisionRequests = activities.filter((a) => a.type === ActivityType.RevisionRequested).length;

  const scoreBuckets = [
    { label: 'Outstanding (9.0–10.0)', filter: (s: number) => s >= 9.0 && s <= 10.0 },
    { label: 'Excellent (8.0–8.9)', filter: (s: number) => s >= 8.0 && s < 9.0 },
    { label: 'Good (7.0–7.9)', filter: (s: number) => s >= 7.0 && s < 8.0 },
    { label: 'Satisfactory (6.0–6.9)', filter: (s: number) => s >= 6.0 && s < 7.0 },
    { label: 'Needs Improvement (< 6.0)', filter: (s: number) => s < 6.0 },
  ];

  const distribution = scoreBuckets.map((b) => {
    const count = validScores.filter(b.filter).length;
    const pct = validScores.length > 0 ? Math.round((count / validScores.length) * 100) : 0;
    return { ...b, count, pct };
  });

  return (
    <div className="card bg-surface space-y-6">
      <div className="border-b border-border pb-3">
        <h3 className="text-sm font-semibold text-text-primary">Review Insights</h3>
        <p className="text-[11px] text-text-muted mt-0.5">Derived code review metrics.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
        <div className="space-y-4 md:col-span-1">
          <div className="bg-surface-secondary border border-border rounded p-3">
            <span className="block text-[10px] text-text-muted font-bold uppercase tracking-wider">
              Workspace Avg Score
            </span>
            <div className="flex flex-col items-start gap-2.5 mt-1">
              <span className="text-xl font-bold text-text-primary">
                {avgWorkspaceScore > 0 ? `${avgWorkspaceScore} / 10` : '—'}
              </span>
              {avgWorkspaceScore > 0 && (
                <span className={clsx("inline-flex items-center gap-1 rounded-full px-1.5 py-0.5 text-[9px] font-semibold ring-1 ring-inset", getPerformanceRating(avgWorkspaceScore).colorClass)}>
                  <span className={clsx("h-1 w-1 rounded-full", getPerformanceRating(avgWorkspaceScore).dotColorClass)} />
                  <span>{getPerformanceRating(avgWorkspaceScore).label}</span>
                </span>
              )}
            </div>
          </div>

          <div className="bg-surface-secondary border border-border rounded p-3">
            <span className="block text-[10px] text-text-muted font-bold uppercase tracking-wider">
              Avg Turnaround Time
            </span>
            <span className="text-lg font-bold text-text-primary mt-1">
              {avgTurnaround > 0 ? `${avgTurnaround} Days` : '—'}
            </span>
            <span className="block text-[9px] text-text-muted mt-0.5">Submission &rarr; Review published</span>
          </div>
        </div>

        <div className="space-y-3 bg-surface-secondary border border-border rounded p-3 md:col-span-1">
          <h4 className="font-semibold text-text-primary border-b border-border/50 pb-1">Evaluations Summary</h4>
          <div className="space-y-2 leading-relaxed">
            <div>
              <span className="block text-[10px] text-text-muted font-semibold">Total Reviews Published</span>
              <span className="text-text-primary font-bold">{publishedCount}</span>
            </div>
            <div>
              <span className="block text-[10px] text-text-muted font-semibold">Revision Requests</span>
              <span className="text-text-primary font-bold text-orange-600">{revisionRequests}</span>
            </div>
            {highestContributor && (
              <div className="space-y-1">
                <span className="block text-[10px] text-text-muted font-semibold">🏆 Highest Rated</span>
                <span className="block text-text-primary font-bold text-xs">{highestContributor.name}</span>
                <div className="flex items-center gap-2 mt-0.5">
                  <span className="text-text-secondary font-semibold text-[11px]">{highestContributor.avg} / 10</span>
                  <span className={clsx("inline-flex items-center gap-1 rounded-full px-1.5 py-0.5 text-[9px] font-semibold ring-1 ring-inset", getPerformanceRating(highestContributor.avg).colorClass)}>
                    <span className={clsx("h-1 w-1 rounded-full", getPerformanceRating(highestContributor.avg).dotColorClass)} />
                    <span>{getPerformanceRating(highestContributor.avg).label}</span>
                  </span>
                </div>
              </div>
            )}
            {lowestContributor && (
              <div className="space-y-1">
                <span className="block text-[10px] text-text-muted font-semibold">📉 Lowest Rated</span>
                <span className="block text-text-primary font-bold text-xs">{lowestContributor.name}</span>
                <div className="flex items-center gap-2 mt-0.5">
                  <span className="text-text-secondary font-semibold text-[11px]">{lowestContributor.avg} / 10</span>
                  <span className={clsx("inline-flex items-center gap-1 rounded-full px-1.5 py-0.5 text-[9px] font-semibold ring-1 ring-inset", getPerformanceRating(lowestContributor.avg).colorClass)}>
                    <span className={clsx("h-1 w-1 rounded-full", getPerformanceRating(lowestContributor.avg).dotColorClass)} />
                    <span>{getPerformanceRating(lowestContributor.avg).label}</span>
                  </span>
                </div>
              </div>
            )}
          </div>
        </div>

        <div className="space-y-3 md:col-span-1">
          <h4 className="font-semibold text-text-primary border-b border-border/50 pb-1">Score Distribution</h4>
          <div className="space-y-2.5">
            {distribution.map((d, idx) => (
              <div key={idx} className={clsx("space-y-1", d.count === 0 && 'opacity-40')}>
                <div className="flex justify-between text-[10px]">
                  <span className="text-text-secondary font-medium">{d.label}</span>
                  <span className="text-text-muted">{d.count}</span>
                </div>
                <div className="w-full bg-surface-secondary rounded-full h-1 overflow-hidden">
                  <div className="h-full bg-accent rounded-full" style={{ width: `${d.pct}%` }} />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

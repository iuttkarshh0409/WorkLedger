import type { Activity, Contributor } from '@domain';

interface ActivityInsightsProps {
  activities: Activity[];
  contributors: Contributor[];
}

export function ActivityInsights({ activities, contributors }: ActivityInsightsProps) {
  const now = new Date();

  const countLastH = (hours: number) => {
    const cutoff = now.getTime() - hours * 60 * 60 * 1000;
    return activities.filter((a) => new Date(a.timestamp).getTime() >= cutoff).length;
  };

  const count24h = countLastH(24);
  const count7d = countLastH(24 * 7);
  const count30d = countLastH(24 * 30);

  const typeCounts: Record<string, number> = {};
  activities.forEach((a) => {
    typeCounts[a.type] = (typeCounts[a.type] || 0) + 1;
  });

  let mostCommonType = '—';
  let maxTypeCount = 0;
  Object.entries(typeCounts).forEach(([type, count]) => {
    if (count > maxTypeCount) {
      maxTypeCount = count;
      mostCommonType = type;
    }
  });

  const contributorCounts: Record<string, number> = {};
  activities.forEach((a) => {
    const actorId = a.performedBy || a.contributorId;
    if (actorId) {
      contributorCounts[actorId] = (contributorCounts[actorId] || 0) + 1;
    }
  });

  let mostActiveContributorName = '—';
  let maxContrCount = 0;
  Object.entries(contributorCounts).forEach(([cId, count]) => {
    if (count > maxContrCount) {
      const found = contributors.find((c) => c.id === cId);
      if (found) {
        maxContrCount = count;
        mostActiveContributorName = found.name;
      }
    }
  });

  const countDayOffset = (offset: number) => {
    const start = new Date();
    start.setDate(start.getDate() - offset);
    start.setHours(0, 0, 0, 0);

    const end = new Date();
    end.setDate(end.getDate() - offset);
    end.setHours(23, 59, 59, 999);

    return activities.filter((a) => {
      const time = new Date(a.timestamp).getTime();
      return time >= start.getTime() && time <= end.getTime();
    }).length;
  };

  const todayCount = countDayOffset(0);
  const yesterdayCount = countDayOffset(1);
  const twoDaysAgoCount = countDayOffset(2);

  const maxDaily = Math.max(todayCount, yesterdayCount, twoDaysAgoCount, 1);

  return (
    <div className="card bg-surface space-y-6">
      <div className="border-b border-border pb-3">
        <h3 className="text-sm font-semibold text-text-primary">Activity Insights</h3>
        <p className="text-[11px] text-text-muted mt-0.5">Workspace event stream indicators.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-xs">
        <div className="grid grid-cols-3 md:grid-cols-1 gap-2 md:col-span-1">
          <div className="bg-surface-secondary border border-border rounded p-2.5">
            <span className="block text-[10px] text-text-muted uppercase font-bold">Last 24 Hours</span>
            <span className="text-base font-bold text-text-primary mt-1">{count24h} Events</span>
          </div>
          <div className="bg-surface-secondary border border-border rounded p-2.5">
            <span className="block text-[10px] text-text-muted uppercase font-bold">Last 7 Days</span>
            <span className="text-base font-bold text-text-primary mt-1">{count7d} Events</span>
          </div>
          <div className="bg-surface-secondary border border-border rounded p-2.5">
            <span className="block text-[10px] text-text-muted uppercase font-bold">Last 30 Days</span>
            <span className="text-base font-bold text-text-primary mt-1">{count30d} Events</span>
          </div>
        </div>

        <div className="space-y-3 bg-surface-secondary border border-border rounded p-3 md:col-span-1">
          <h4 className="font-semibold text-text-primary border-b border-border/50 pb-1">Activity Highlights</h4>
          <div className="space-y-2 leading-relaxed">
            <div>
              <span className="block text-[10px] text-text-muted font-semibold">Most Common Activity Type</span>
              <span className="text-text-primary font-bold text-xs">{mostCommonType}</span>
              {maxTypeCount > 0 && <span className="block text-[10px] text-text-muted">{maxTypeCount} events</span>}
            </div>
            <div>
              <span className="block text-[10px] text-text-muted font-semibold">Most Active Member</span>
              <span className="text-text-primary font-bold text-xs">{mostActiveContributorName}</span>
              {maxContrCount > 0 && <span className="block text-[10px] text-text-muted">{maxContrCount} interactions</span>}
            </div>
          </div>
        </div>

        <div className="space-y-3 md:col-span-1">
          <h4 className="font-semibold text-text-primary border-b border-border/50 pb-1">Recent 3-Day Trend</h4>
          <div className="space-y-2.5 pt-1">
            <div className="space-y-1">
              <div className="flex justify-between text-[10px]">
                <span className="text-text-secondary font-medium">Today</span>
                <span className="font-bold text-text-primary">{todayCount}</span>
              </div>
              <div className="w-full bg-surface-secondary rounded h-2.5 overflow-hidden">
                <div
                  className="h-full bg-accent transition-all duration-300"
                  style={{ width: `${(todayCount / maxDaily) * 100}%` }}
                />
              </div>
            </div>

            <div className="space-y-1">
              <div className="flex justify-between text-[10px]">
                <span className="text-text-secondary font-medium">Yesterday</span>
                <span className="font-bold text-text-primary">{yesterdayCount}</span>
              </div>
              <div className="w-full bg-surface-secondary rounded h-2.5 overflow-hidden">
                <div
                  className="h-full bg-accent/70 transition-all duration-300"
                  style={{ width: `${(yesterdayCount / maxDaily) * 100}%` }}
                />
              </div>
            </div>

            <div className="space-y-1">
              <div className="flex justify-between text-[10px]">
                <span className="text-text-secondary font-medium">2 Days Ago</span>
                <span className="font-bold text-text-primary">{twoDaysAgoCount}</span>
              </div>
              <div className="w-full bg-surface-secondary rounded h-2.5 overflow-hidden">
                <div
                  className="h-full bg-accent/40 transition-all duration-300"
                  style={{ width: `${(twoDaysAgoCount / maxDaily) * 100}%` }}
                />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

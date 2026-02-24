import { useMemo } from 'react';
import { formatDistanceToNow } from 'date-fns';
import { Activity, Keyboard, Mouse, AppWindow, Monitor } from 'lucide-react';
import { useAgents } from '@/hooks/useAgents';
import { cn } from '@/lib/utils';

export function ActivityPage() {
  const { agents } = useAgents();
  
  const allActivities = useMemo(() => {
    return agents
      .flatMap((agent) =>
        agent.activityLogs.map((log) => ({
          ...log,
          agentId: agent.id,
          hostname: agent.hostname,
        }))
      )
      .sort((a, b) => b.timestamp.getTime() - a.timestamp.getTime())
      .slice(0, 50);
  }, [agents]);

  const getIcon = (type: string) => {
    switch (type) {
      case 'keyboard':
        return Keyboard;
      case 'mouse':
        return Mouse;
      case 'application':
        return AppWindow;
      case 'system':
        return Monitor;
      default:
        return Activity;
    }
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h1 className="text-2xl font-bold text-foreground">Activity Feed</h1>
        <p className="text-muted-foreground">Real-time activity across all agents</p>
      </div>

      <div className="rounded-xl border border-border bg-gradient-card">
        <div className="border-b border-border p-4">
          <div className="flex items-center gap-2">
            <div className="h-2 w-2 rounded-full bg-success pulse-active" />
            <span className="text-sm font-medium text-foreground">Live Activity Feed</span>
          </div>
        </div>

        <div className="divide-y divide-border">
          {allActivities.map((activity) => {
            const Icon = getIcon(activity.type);
            return (
              <div
                key={activity.id}
                className="flex items-center gap-4 p-4 transition-colors hover:bg-secondary/30"
              >
                <div
                  className={cn(
                    'flex h-10 w-10 items-center justify-center rounded-lg',
                    activity.type === 'keyboard' && 'bg-primary/10 text-primary',
                    activity.type === 'mouse' && 'bg-accent/10 text-accent',
                    activity.type === 'application' && 'bg-success/10 text-success',
                    activity.type === 'system' && 'bg-warning/10 text-warning'
                  )}
                >
                  <Icon className="h-5 w-5" />
                </div>
                <div className="flex-1">
                  <div className="flex items-center gap-2">
                    <span className="font-medium text-foreground">{activity.hostname}</span>
                    <span className="rounded bg-secondary px-2 py-0.5 text-xs text-muted-foreground capitalize">
                      {activity.type}
                    </span>
                  </div>
                  <p className="text-sm text-muted-foreground">{activity.action}</p>
                </div>
                <span className="text-sm text-muted-foreground">
                  {formatDistanceToNow(activity.timestamp, { addSuffix: true })}
                </span>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

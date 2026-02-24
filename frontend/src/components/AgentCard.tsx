import { Agent } from '@/types/agent';
import { StatusBadge } from './StatusBadge';
import { cn } from '@/lib/utils';
import { MapPin, Monitor, Clock, ChevronRight, Network, Camera, Image } from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';

interface AgentCardProps {
  agent: Agent;
  onClick?: () => void;
  className?: string;
}

export function AgentCard({ agent, onClick, className }: AgentCardProps) {
  return (
    <div
      onClick={onClick}
      className={cn(
        'group relative cursor-pointer overflow-hidden rounded-xl border border-border bg-gradient-card p-5 card-hover',
        className
      )}
    >
      <div className="flex items-start justify-between">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10">
            <Monitor className="h-5 w-5 text-primary" />
          </div>
          <div>
            <h3 className="font-semibold text-foreground group-hover:text-primary transition-colors">
              {agent.hostname}
            </h3>
            <StatusBadge status={agent.status} size="sm" />
          </div>
        </div>
        <ChevronRight className="h-5 w-5 text-muted-foreground opacity-0 transition-all group-hover:opacity-100 group-hover:translate-x-1" />
      </div>

      <div className="mt-4 space-y-2">
        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          <Network className="h-4 w-4" />
          <span className="font-mono">{agent.ipAddress}</span>
        </div>
        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          <MapPin className="h-4 w-4" />
          <span>{agent.location.city}, {agent.location.country}</span>
        </div>
        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          <Clock className="h-4 w-4" />
          <span>{formatDistanceToNow(agent.lastActivity, { addSuffix: true })}</span>
        </div>
      </div>

      <div className="mt-4 flex items-center gap-4 border-t border-border pt-4">
        <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
          <Image className="h-3.5 w-3.5" />
          <span>{agent.screenshots.length}</span>
        </div>
        <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
          <Camera className="h-3.5 w-3.5" />
          <span>{agent.cameraCaptures.length}</span>
        </div>
        <div className="ml-auto">
          <span className="rounded bg-secondary px-2 py-1 text-xs font-medium text-secondary-foreground">
            {agent.systemInfo.os}
          </span>
        </div>
      </div>

      <div className="absolute bottom-0 left-0 h-1 w-full">
        <div
          className={cn(
            'h-full transition-all duration-300',
            agent.status === 'active' ? 'bg-success' : 'bg-destructive',
            'w-0 group-hover:w-full'
          )}
        />
      </div>
    </div>
  );
}

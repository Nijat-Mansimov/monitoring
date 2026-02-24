import { useMemo, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { format, formatDistanceToNow } from 'date-fns';
import {
  ArrowLeft,
  Monitor,
  Network,
  MapPin,
  Clock,
  Cpu,
  HardDrive,
  Globe,
  Image,
  Camera,
  Activity,
  Settings,
  ChevronRight,
  Wifi,
} from 'lucide-react';
import { useAgents } from '@/hooks/useAgents';
import { StatusBadge } from '@/components/StatusBadge';
import { NetworkAlertsCard } from '@/components/NetworkAlertsCard';
import { cn } from '@/lib/utils';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Button } from '@/components/ui/button';

export function AgentDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { agents } = useAgents();
  const [selectedTab, setSelectedTab] = useState('overview');

  const agent = useMemo(() => agents.find((a) => a.id === id), [agents, id]);

  if (!agent) {
    return (
      <div className="flex flex-col items-center justify-center py-16 animate-fade-in">
        <h2 className="text-xl font-semibold text-foreground">Agent not found</h2>
        <p className="mt-2 text-muted-foreground">The requested agent does not exist.</p>
        <Button onClick={() => navigate('/agents')} className="mt-4">
          Back to Agents
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Back Button & Header */}
      <div className="flex items-center gap-4">
        <button
          onClick={() => navigate('/agents')}
          className="flex h-10 w-10 items-center justify-center rounded-lg border border-border bg-card text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground"
        >
          <ArrowLeft className="h-5 w-5" />
        </button>
        <div className="flex flex-1 items-center justify-between">
          <div className="flex items-center gap-4">
            <div className="flex h-14 w-14 items-center justify-center rounded-xl bg-primary/10">
              <Monitor className="h-7 w-7 text-primary" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-foreground">{agent.hostname}</h1>
              <StatusBadge status={agent.status} size="lg" showPulse />
            </div>
          </div>
          <div className="text-right">
            <p className="text-sm text-muted-foreground">Last Activity</p>
            <p className="font-medium text-foreground">
              {formatDistanceToNow(agent.lastActivity, { addSuffix: true })}
            </p>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <Tabs value={selectedTab} onValueChange={setSelectedTab} className="space-y-6">
        <TabsList className="bg-secondary/50 p-1">
          <TabsTrigger value="overview" className="gap-2">
            <Monitor className="h-4 w-4" />
            Overview
          </TabsTrigger>
          <TabsTrigger value="screenshots" className="gap-2">
            <Image className="h-4 w-4" />
            Screenshots
          </TabsTrigger>
          <TabsTrigger value="camera" className="gap-2">
            <Camera className="h-4 w-4" />
            Camera
          </TabsTrigger>
          <TabsTrigger value="activity" className="gap-2">
            <Activity className="h-4 w-4" />
            Activity
          </TabsTrigger>
          <TabsTrigger value="network" className="gap-2">
            <Wifi className="h-4 w-4" />
            Network
          </TabsTrigger>
          <TabsTrigger value="settings" className="gap-2">
            <Settings className="h-4 w-4" />
            Settings
          </TabsTrigger>
        </TabsList>

        {/* Overview Tab */}
        <TabsContent value="overview" className="space-y-6">
          <div className="grid gap-6 lg:grid-cols-2">
            {/* System Info */}
            <div className="rounded-xl border border-border bg-gradient-card p-6">
              <h3 className="mb-4 text-lg font-semibold text-foreground">System Information</h3>
              <div className="space-y-4">
                <InfoRow icon={Cpu} label="Operating System" value={`${agent.systemInfo.os} ${agent.systemInfo.osVersion}`} />
                <InfoRow icon={Cpu} label="CPU" value={agent.systemInfo.cpu} />
                <InfoRow icon={HardDrive} label="RAM" value={agent.systemInfo.ram} />
                <InfoRow icon={Cpu} label="Architecture" value={agent.systemInfo.architecture} />
              </div>
            </div>

            {/* Network Info */}
            <div className="rounded-xl border border-border bg-gradient-card p-6">
              <h3 className="mb-4 text-lg font-semibold text-foreground">Network Information</h3>
              <div className="space-y-4">
                <InfoRow icon={Network} label="IP Address" value={agent.ipAddress} mono />
                {agent.macAddresses.map((mac, i) => (
                  <InfoRow key={i} icon={Network} label={`MAC Address ${i + 1}`} value={mac} mono />
                ))}
              </div>
            </div>

            {/* Location Info */}
            <div className="rounded-xl border border-border bg-gradient-card p-6">
              <h3 className="mb-4 text-lg font-semibold text-foreground">Location</h3>
              <div className="space-y-4">
                <InfoRow icon={MapPin} label="City" value={agent.location.city} />
                <InfoRow icon={Globe} label="Country" value={agent.location.country} />
                <InfoRow icon={Globe} label="Region" value={agent.location.region} />
                <InfoRow icon={Clock} label="Timezone" value={agent.location.timezone} />
              </div>
            </div>

            {/* Activity Summary */}
            <div className="rounded-xl border border-border bg-gradient-card p-6">
              <h3 className="mb-4 text-lg font-semibold text-foreground">Activity Summary</h3>
              <div className="space-y-4">
                <div className="flex items-center justify-between rounded-lg bg-secondary/50 p-3">
                  <div className="flex items-center gap-3">
                    <Image className="h-5 w-5 text-primary" />
                    <span className="text-muted-foreground">Screenshots</span>
                  </div>
                  <span className="font-semibold text-foreground">{agent.screenshots.length}</span>
                </div>
                <div className="flex items-center justify-between rounded-lg bg-secondary/50 p-3">
                  <div className="flex items-center gap-3">
                    <Camera className="h-5 w-5 text-primary" />
                    <span className="text-muted-foreground">Camera Captures</span>
                  </div>
                  <span className="font-semibold text-foreground">{agent.cameraCaptures.length}</span>
                </div>
                <div className="flex items-center justify-between rounded-lg bg-secondary/50 p-3">
                  <div className="flex items-center gap-3">
                    <Activity className="h-5 w-5 text-primary" />
                    <span className="text-muted-foreground">Activity Logs</span>
                  </div>
                  <span className="font-semibold text-foreground">{agent.activityLogs.length}</span>
                </div>
              </div>
            </div>
          </div>
        </TabsContent>

        {/* Screenshots Tab */}
        <TabsContent value="screenshots">
          <div className="rounded-xl border border-border bg-gradient-card p-6">
            <h3 className="mb-4 text-lg font-semibold text-foreground">Recent Screenshots</h3>
            {agent.screenshots.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-12">
                <Image className="h-12 w-12 text-muted-foreground/50 mb-4" />
                <p className="text-muted-foreground">No screenshots yet</p>
                <p className="text-sm text-muted-foreground/70 mt-1">Screenshots will appear when the agent captures them</p>
              </div>
            ) : (
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {agent.screenshots.map((screenshot) => (
                  <div
                    key={screenshot.id}
                    className="group relative cursor-pointer overflow-hidden rounded-lg border border-border"
                  >
                    <img
                      src={screenshot.thumbnail}
                      alt="Screenshot"
                      className="aspect-video w-full object-cover transition-transform group-hover:scale-105"
                    />
                    <div className="absolute inset-0 flex items-end bg-gradient-to-t from-black/80 to-transparent p-3 opacity-0 transition-opacity group-hover:opacity-100">
                      <span className="text-sm text-white">
                        {format(screenshot.timestamp, 'MMM d, yyyy HH:mm')}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </TabsContent>

        {/* Camera Tab */}
        <TabsContent value="camera">
          <div className="rounded-xl border border-border bg-gradient-card p-6">
            <h3 className="mb-4 text-lg font-semibold text-foreground">Camera Captures</h3>
            {agent.cameraCaptures.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-12">
                <Camera className="h-12 w-12 text-muted-foreground/50 mb-4" />
                <p className="text-muted-foreground">No camera captures yet</p>
                <p className="text-sm text-muted-foreground/70 mt-1">Camera captures will appear when available</p>
              </div>
            ) : (
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                {agent.cameraCaptures.map((capture) => (
                  <div
                    key={capture.id}
                    className="group relative cursor-pointer overflow-hidden rounded-lg border border-border"
                  >
                    <img
                      src={capture.thumbnail}
                      alt="Camera capture"
                      className="aspect-square w-full object-cover transition-transform group-hover:scale-105"
                    />
                    <div className="absolute inset-0 flex items-end bg-gradient-to-t from-black/80 to-transparent p-3 opacity-0 transition-opacity group-hover:opacity-100">
                      <span className="text-sm text-white">
                        {format(capture.timestamp, 'MMM d, yyyy HH:mm')}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </TabsContent>

        {/* Activity Tab */}
        <TabsContent value="activity">
          <div className="rounded-xl border border-border bg-gradient-card p-6">
            <h3 className="mb-4 text-lg font-semibold text-foreground">Activity Logs</h3>
            {agent.activityLogs.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-12">
                <Activity className="h-12 w-12 text-muted-foreground/50 mb-4" />
                <p className="text-muted-foreground">No activity logs yet</p>
                <p className="text-sm text-muted-foreground/70 mt-1">Activity logs will be recorded when agent is running</p>
              </div>
            ) : (
              <div className="space-y-2">
                {agent.activityLogs.map((log) => (
                  <div
                    key={log.id}
                    className="flex items-center justify-between rounded-lg border border-border bg-secondary/30 p-3 transition-colors hover:bg-secondary/50"
                  >
                    <div className="flex items-center gap-3">
                      <div
                        className={cn(
                          'flex h-8 w-8 items-center justify-center rounded-lg',
                          log.type === 'keyboard' && 'bg-primary/10 text-primary',
                          log.type === 'mouse' && 'bg-accent/10 text-accent',
                          log.type === 'application' && 'bg-success/10 text-success',
                          log.type === 'system' && 'bg-warning/10 text-warning'
                        )}
                      >
                        <Activity className="h-4 w-4" />
                      </div>
                      <div>
                        <p className="font-medium text-foreground">{log.action}</p>
                        <p className="text-sm text-muted-foreground capitalize">{log.type}</p>
                      </div>
                    </div>
                    <span className="text-sm text-muted-foreground">
                      {formatDistanceToNow(log.timestamp, { addSuffix: true })}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </TabsContent>

        {/* Network Tab */}
        <TabsContent value="network">
          <NetworkAlertsCard hostname={agent.id} />
        </TabsContent>

        {/* Settings Tab */}
        <TabsContent value="settings">
          <div className="rounded-xl border border-border bg-gradient-card p-6">
            <h3 className="mb-4 text-lg font-semibold text-foreground">Agent Settings</h3>
            <div className="space-y-4">
              <SettingItem
                title="Screenshot Capture"
                description="Automatically capture screenshots at regular intervals"
                enabled
              />
              <SettingItem
                title="Camera Capture"
                description="Enable webcam captures on suspicious activity"
                enabled={false}
              />
              <SettingItem
                title="Keystroke Logging"
                description="Log keyboard activity for security monitoring"
                enabled
              />
              <SettingItem
                title="Real-time Alerts"
                description="Send immediate notifications for critical events"
                enabled
              />
            </div>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}

function InfoRow({
  icon: Icon,
  label,
  value,
  mono = false,
}: {
  icon: any;
  label: string;
  value: string;
  mono?: boolean;
}) {
  return (
    <div className="flex items-center justify-between">
      <div className="flex items-center gap-3 text-muted-foreground">
        <Icon className="h-4 w-4" />
        <span>{label}</span>
      </div>
      <span className={cn('font-medium text-foreground', mono && 'font-mono text-sm')}>
        {value}
      </span>
    </div>
  );
}

function SettingItem({
  title,
  description,
  enabled,
}: {
  title: string;
  description: string;
  enabled: boolean;
}) {
  return (
    <div className="flex items-center justify-between rounded-lg border border-border bg-secondary/30 p-4">
      <div>
        <p className="font-medium text-foreground">{title}</p>
        <p className="text-sm text-muted-foreground">{description}</p>
      </div>
      <div
        className={cn(
          'relative h-6 w-11 cursor-pointer rounded-full transition-colors',
          enabled ? 'bg-primary' : 'bg-muted'
        )}
      >
        <div
          className={cn(
            'absolute top-1 h-4 w-4 rounded-full bg-white transition-transform',
            enabled ? 'left-6' : 'left-1'
          )}
        />
      </div>
    </div>
  );
}

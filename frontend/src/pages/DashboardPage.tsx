import { useMemo } from 'react';
import { Monitor, Zap, AlertCircle, Activity, TrendingUp, Clock } from 'lucide-react';
import { StatCard } from '@/components/StatCard';
import { AgentCard } from '@/components/AgentCard';
import { NetworkAlertsCard } from '@/components/NetworkAlertsCard';
import { useAgents } from '@/hooks/useAgents';
import { useNavigate } from 'react-router-dom';
import { PieChart, Pie, Cell, ResponsiveContainer, AreaChart, Area, XAxis, YAxis, Tooltip, CartesianGrid } from 'recharts';

export function DashboardPage() {
  const navigate = useNavigate();
  const { agents, getDashboardStats, getActivityData, getStatusDistribution, isLoading } = useAgents();
  
  const stats = useMemo(() => getDashboardStats(), [getDashboardStats]);
  const activityData = useMemo(() => getActivityData(), [getActivityData]);
  const statusDistribution = useMemo(() => getStatusDistribution(), [getStatusDistribution]);
  const recentAgents = useMemo(() => 
    [...agents]
      .sort((a, b) => b.lastActivity.getTime() - a.lastActivity.getTime())
      .slice(0, 4),
    [agents]
  );

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-foreground">Dashboard</h1>
        <p className="text-muted-foreground">Monitor and manage your endpoint agents</p>
      </div>

      {/* Stats Grid */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          title="Total Agents"
          value={stats.totalAgents}
          icon={Monitor}
          trend={{ value: 12, isPositive: true }}
        />
        <StatCard
          title="Active Agents"
          value={stats.activeAgents}
          icon={Zap}
          variant="success"
          trend={{ value: 8, isPositive: true }}
        />
        <StatCard
          title="Inactive Agents"
          value={stats.inactiveAgents}
          icon={AlertCircle}
          variant="danger"
          trend={{ value: 3, isPositive: false }}
        />
        <StatCard
          title="Recent Activity"
          value={stats.recentActivity}
          icon={Activity}
          trend={{ value: 15, isPositive: true }}
        />
      </div>

      {/* Charts Row */}
      <div className="grid gap-6 lg:grid-cols-3">
        {/* Activity Timeline */}
        <div className="lg:col-span-2 rounded-xl border border-border bg-gradient-card p-6">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h2 className="text-lg font-semibold text-foreground">Activity Timeline</h2>
              <p className="text-sm text-muted-foreground">Agent activity over the last 24 hours</p>
            </div>
            <div className="flex items-center gap-2">
              <TrendingUp className="h-4 w-4 text-success" />
              <span className="text-sm font-medium text-success">+12%</span>
            </div>
          </div>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={activityData}>
                <defs>
                  <linearGradient id="activeGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="hsl(160, 84%, 39%)" stopOpacity={0.3} />
                    <stop offset="100%" stopColor="hsl(160, 84%, 39%)" stopOpacity={0} />
                  </linearGradient>
                  <linearGradient id="inactiveGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="hsl(0, 84%, 60%)" stopOpacity={0.3} />
                    <stop offset="100%" stopColor="hsl(0, 84%, 60%)" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(220, 15%, 18%)" />
                <XAxis 
                  dataKey="hour" 
                  stroke="hsl(220, 10%, 55%)" 
                  fontSize={12}
                  tickLine={false}
                  axisLine={false}
                />
                <YAxis 
                  stroke="hsl(220, 10%, 55%)" 
                  fontSize={12}
                  tickLine={false}
                  axisLine={false}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: 'hsl(220, 18%, 12%)',
                    border: '1px solid hsl(220, 15%, 18%)',
                    borderRadius: '8px',
                    color: 'hsl(220, 13%, 95%)',
                  }}
                />
                <Area
                  type="monotone"
                  dataKey="active"
                  stroke="hsl(160, 84%, 39%)"
                  fill="url(#activeGradient)"
                  strokeWidth={2}
                />
                <Area
                  type="monotone"
                  dataKey="inactive"
                  stroke="hsl(0, 84%, 60%)"
                  fill="url(#inactiveGradient)"
                  strokeWidth={2}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Status Distribution */}
        <div className="rounded-xl border border-border bg-gradient-card p-6">
          <div className="mb-4">
            <h2 className="text-lg font-semibold text-foreground">Status Distribution</h2>
            <p className="text-sm text-muted-foreground">Current agent status breakdown</p>
          </div>
          <div className="h-48">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={statusDistribution}
                  cx="50%"
                  cy="50%"
                  innerRadius={50}
                  outerRadius={70}
                  paddingAngle={5}
                  dataKey="value"
                >
                  {statusDistribution.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.fill} />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{
                    backgroundColor: 'hsl(220, 18%, 12%)',
                    border: '1px solid hsl(220, 15%, 18%)',
                    borderRadius: '8px',
                    color: 'hsl(220, 13%, 95%)',
                  }}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="flex justify-center gap-6">
            <div className="flex items-center gap-2">
              <div className="h-3 w-3 rounded-full bg-success" />
              <span className="text-sm text-muted-foreground">Active ({statusDistribution[0].value})</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="h-3 w-3 rounded-full bg-destructive" />
              <span className="text-sm text-muted-foreground">Inactive ({statusDistribution[1].value})</span>
            </div>
          </div>
        </div>
      </div>

      {/* Recent Agents */}
      <div>
        <div className="mb-4 flex items-center justify-between">
          <div>
            <h2 className="text-lg font-semibold text-foreground">Recent Activity</h2>
            <p className="text-sm text-muted-foreground">Agents with most recent activity</p>
          </div>
          <button
            onClick={() => navigate('/agents')}
            className="text-sm font-medium text-primary hover:underline"
          >
            View all agents →
          </button>
        </div>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {recentAgents.map((agent) => (
            <AgentCard
              key={agent.id}
              agent={agent}
              onClick={() => navigate(`/agents/${agent.id}`)}
            />
          ))}
        </div>
      </div>

      {/* Network Alerts */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-semibold text-foreground">First-Time Network Connections</h2>
        </div>
        <NetworkAlertsCard hostname="dashboard" />
      </div>
    </div>
  );
}

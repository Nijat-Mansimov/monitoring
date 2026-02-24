import { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { Grid3X3, List, Download } from 'lucide-react';
import { AgentCard } from '@/components/AgentCard';
import { AgentFilters } from '@/components/AgentFilters';
import { useAgents } from '@/hooks/useAgents';
import { FilterState } from '@/types/agent';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';

export function AgentsPage() {
  const navigate = useNavigate();
  const { agents, isLoading } = useAgents();
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [filters, setFilters] = useState<FilterState>({
    status: 'all',
    location: { city: [], country: [], region: [] },
    search: '',
    dateRange: { from: null, to: null },
    timezone: [],
  });

  const availableLocations = useMemo(() => {
    const cities = [...new Set(agents.map((a) => a.location.city))];
    const countries = [...new Set(agents.map((a) => a.location.country))];
    const regions = [...new Set(agents.map((a) => a.location.region))];
    const timezones = [...new Set(agents.map((a) => a.location.timezone))];
    return { cities, countries, regions, timezones };
  }, [agents]);

  const filteredAgents = useMemo(() => {
    return agents.filter((agent) => {
      // Status filter
      if (filters.status !== 'all' && agent.status !== filters.status) {
        return false;
      }

      // Search filter
      if (filters.search) {
        const search = filters.search.toLowerCase();
        const matchesSearch =
          agent.hostname.toLowerCase().includes(search) ||
          agent.ipAddress.toLowerCase().includes(search) ||
          agent.macAddresses.some((mac) => mac.toLowerCase().includes(search));
        if (!matchesSearch) return false;
      }

      // Location filters
      if (filters.location.city.length > 0 && !filters.location.city.includes(agent.location.city)) {
        return false;
      }
      if (filters.location.country.length > 0 && !filters.location.country.includes(agent.location.country)) {
        return false;
      }

      return true;
    });
  }, [filters, agents]);

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Agents</h1>
          <p className="text-muted-foreground">
            {filteredAgents.length} of {agents.length} agents
          </p>
        </div>
        <div className="flex items-center gap-3">
          <Button variant="outline" size="sm" className="gap-2">
            <Download className="h-4 w-4" />
            Export
          </Button>
          <div className="flex rounded-lg border border-border bg-secondary/50 p-1">
            <button
              onClick={() => setViewMode('grid')}
              className={cn(
                'rounded-md p-2 transition-all',
                viewMode === 'grid'
                  ? 'bg-primary text-primary-foreground'
                  : 'text-muted-foreground hover:text-foreground'
              )}
            >
              <Grid3X3 className="h-4 w-4" />
            </button>
            <button
              onClick={() => setViewMode('list')}
              className={cn(
                'rounded-md p-2 transition-all',
                viewMode === 'list'
                  ? 'bg-primary text-primary-foreground'
                  : 'text-muted-foreground hover:text-foreground'
              )}
            >
              <List className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Filters */}
      <AgentFilters
        filters={filters}
        onFiltersChange={setFilters}
        availableLocations={availableLocations}
      />

      {/* Agent Grid/List */}
      {filteredAgents.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-xl border border-border bg-gradient-card py-16">
          <div className="flex h-16 w-16 items-center justify-center rounded-full bg-muted">
            <Grid3X3 className="h-8 w-8 text-muted-foreground" />
          </div>
          <h3 className="mt-4 text-lg font-semibold text-foreground">No agents found</h3>
          <p className="mt-2 text-sm text-muted-foreground">
            Try adjusting your filters or search query
          </p>
        </div>
      ) : viewMode === 'grid' ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {filteredAgents.map((agent) => (
            <AgentCard
              key={agent.id}
              agent={agent}
              onClick={() => navigate(`/agents/${agent.id}`)}
            />
          ))}
        </div>
      ) : (
        <div className="space-y-2">
          {filteredAgents.map((agent) => (
            <AgentCard
              key={agent.id}
              agent={agent}
              onClick={() => navigate(`/agents/${agent.id}`)}
              className="flex-row items-center"
            />
          ))}
        </div>
      )}
    </div>
  );
}

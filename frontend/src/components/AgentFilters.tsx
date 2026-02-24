import { useState } from 'react';
import { FilterState } from '@/types/agent';
import { Search, Filter, X, ChevronDown } from 'lucide-react';
import { cn } from '@/lib/utils';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuCheckboxItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Button } from '@/components/ui/button';

interface AgentFiltersProps {
  filters: FilterState;
  onFiltersChange: (filters: FilterState) => void;
  availableLocations: {
    cities: string[];
    countries: string[];
    regions: string[];
    timezones: string[];
  };
}

export function AgentFilters({ filters, onFiltersChange, availableLocations }: AgentFiltersProps) {
  const [isExpanded, setIsExpanded] = useState(false);

  const activeFilterCount = [
    filters.status !== 'all' ? 1 : 0,
    filters.location.city.length,
    filters.location.country.length,
    filters.search ? 1 : 0,
  ].reduce((a, b) => a + b, 0);

  const clearFilters = () => {
    onFiltersChange({
      status: 'all',
      location: { city: [], country: [], region: [] },
      search: '',
      dateRange: { from: null, to: null },
      timezone: [],
    });
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-3">
        {/* Search */}
        <div className="relative flex-1 min-w-[280px]">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <input
            type="text"
            value={filters.search}
            onChange={(e) => onFiltersChange({ ...filters, search: e.target.value })}
            placeholder="Search by hostname, IP, or MAC address..."
            className="h-10 w-full rounded-lg border border-border bg-secondary/50 pl-10 pr-4 text-sm text-foreground placeholder:text-muted-foreground focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
          />
        </div>

        {/* Status Filter */}
        <div className="flex rounded-lg border border-border bg-secondary/50 p-1">
          {(['all', 'active', 'inactive'] as const).map((status) => (
            <button
              key={status}
              onClick={() => onFiltersChange({ ...filters, status })}
              className={cn(
                'rounded-md px-4 py-1.5 text-sm font-medium transition-all',
                filters.status === status
                  ? 'bg-primary text-primary-foreground'
                  : 'text-muted-foreground hover:text-foreground'
              )}
            >
              {status.charAt(0).toUpperCase() + status.slice(1)}
            </button>
          ))}
        </div>

        {/* Location Filter */}
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="outline" className="h-10 gap-2">
              <Filter className="h-4 w-4" />
              Location
              {(filters.location.city.length > 0 || filters.location.country.length > 0) && (
                <span className="flex h-5 w-5 items-center justify-center rounded-full bg-primary text-xs text-primary-foreground">
                  {filters.location.city.length + filters.location.country.length}
                </span>
              )}
              <ChevronDown className="h-4 w-4" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent className="w-56">
            <DropdownMenuLabel>Countries</DropdownMenuLabel>
            {availableLocations.countries.map((country) => (
              <DropdownMenuCheckboxItem
                key={country}
                checked={filters.location.country.includes(country)}
                onCheckedChange={(checked) => {
                  const newCountries = checked
                    ? [...filters.location.country, country]
                    : filters.location.country.filter((c) => c !== country);
                  onFiltersChange({
                    ...filters,
                    location: { ...filters.location, country: newCountries },
                  });
                }}
              >
                {country}
              </DropdownMenuCheckboxItem>
            ))}
            <DropdownMenuSeparator />
            <DropdownMenuLabel>Cities</DropdownMenuLabel>
            {availableLocations.cities.map((city) => (
              <DropdownMenuCheckboxItem
                key={city}
                checked={filters.location.city.includes(city)}
                onCheckedChange={(checked) => {
                  const newCities = checked
                    ? [...filters.location.city, city]
                    : filters.location.city.filter((c) => c !== city);
                  onFiltersChange({
                    ...filters,
                    location: { ...filters.location, city: newCities },
                  });
                }}
              >
                {city}
              </DropdownMenuCheckboxItem>
            ))}
          </DropdownMenuContent>
        </DropdownMenu>

        {/* Clear Filters */}
        {activeFilterCount > 0 && (
          <Button
            variant="ghost"
            size="sm"
            onClick={clearFilters}
            className="h-10 gap-2 text-muted-foreground hover:text-foreground"
          >
            <X className="h-4 w-4" />
            Clear ({activeFilterCount})
          </Button>
        )}
      </div>
    </div>
  );
}

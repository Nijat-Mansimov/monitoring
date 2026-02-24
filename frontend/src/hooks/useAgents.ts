import { useEffect, useState, useCallback } from 'react';
import { Agent, DashboardStats, ActivityLog } from '@/types/agent';

const API_BASE_URL = (() => {
  if (typeof window !== 'undefined') {
    const hostname = window.location.hostname;
    // Always use port 5000 for API backend
    return `http://${hostname}:5000`;
  }
  return 'http://localhost:5000';
})();

interface HostInfo {
  timestamp: string;
  hostname: string;
  ip_address: string;
  mac_addresses?: Array<{
    adapter: string;
    mac: string;
    ipv4: string;
  }>;
  location?: {
    city: string;
    country: string;
    region: string;
    timezone: string;
    latitude?: number;
    longitude?: number;
  };
}

interface ApiStatus {
  hosts: string[];
  screenshots?: Record<string, string[]>;
  cameraCaptures?: Record<string, string[]>;
}

const INACTIVE_THRESHOLD = 10 * 1000; // 10 seconds in milliseconds

const extractTimestampFromFilename = (filename: string): Date | null => {
  // Try format: YYYY-MM-DD_HH-MM-SS (screenshots)
  let match = filename.match(/(\d{4})-(\d{2})-(\d{2})_(\d{2})-(\d{2})-(\d{2})/);
  if (match) {
    try {
      const [, year, month, day, hours, minutes, seconds] = match;
      return new Date(`${year}-${month}-${day}T${hours}:${minutes}:${seconds}`);
    } catch {
      return null;
    }
  }
  
  // Try format: YYYYMMDD_HHMMSS (camera files)
  match = filename.match(/(\d{4})(\d{2})(\d{2})_(\d{2})(\d{2})(\d{2})/);
  if (match) {
    try {
      const [, year, month, day, hours, minutes, seconds] = match;
      return new Date(`${year}-${month}-${day}T${hours}:${minutes}:${seconds}`);
    } catch {
      return null;
    }
  }
  
  return null;
};

const isAgentActive = (lastActivityTime: Date | null): boolean => {
  if (!lastActivityTime) return false;
  const now = new Date().getTime();
  const lastActivity = lastActivityTime.getTime();
  return now - lastActivity < INACTIVE_THRESHOLD;
};

const fetchHostInfo = async (hostname: string): Promise<HostInfo | null> => {
  const paths = [
    `/server_data/logs/${hostname}_hostinfo.json`,
    `${API_BASE_URL}/server_data/logs/${hostname}_hostinfo.json`,
  ];

  for (const path of paths) {
    try {
      const response = await fetch(path, {
        method: 'GET',
        headers: { 'Accept': 'application/json' },
      });

      if (!response.ok) continue;

      const text = await response.text();
      const lines = text.trim().split('\n').filter(line => line.trim());
      if (lines.length === 0) return null;

      const lastLine = lines[lines.length - 1];
      const hostInfo = JSON.parse(lastLine) as HostInfo;
      return hostInfo;
    } catch {
      continue;
    }
  }

  return null;
};

const fetchActivityLogs = async (hostname: string): Promise<ActivityLog[]> => {
  try {
    const response = await fetch(`${API_BASE_URL}/api/activity-logs/${hostname}`);
    if (!response.ok) return [];

    const data = await response.json();
    if (!data.logs || !Array.isArray(data.logs)) return [];

    return data.logs.map((log: any, index: number) => ({
      id: `${hostname}-log-${index}`,
      timestamp: new Date(log.timestamp),
      type: log.type as 'keyboard' | 'mouse',
      action: log.action,
    }));
  } catch (err) {
    console.error(`Error fetching activity logs for ${hostname}:`, err);
    return [];
  }
};

const generateAgentFromHostInfo = async (
  hostname: string,
  hostInfo: HostInfo,
  screenshots: string[],
  cameraCaptures: string[]
): Promise<Agent> => {
  // Extract last activity from screenshots or hostInfo
  let lastActivityTime: Date | null = null;

  if (screenshots.length > 0) {
    const lastScreenshot = screenshots[screenshots.length - 1];
    lastActivityTime = extractTimestampFromFilename(lastScreenshot);
  }

  if (hostInfo.timestamp) {
    const hostInfoTime = new Date(hostInfo.timestamp);
    if (!lastActivityTime || hostInfoTime > lastActivityTime) {
      lastActivityTime = hostInfoTime;
    }
  }

  // If still no activity time, use current time
  if (!lastActivityTime) {
    lastActivityTime = new Date();
  }

  const status = isAgentActive(lastActivityTime) ? 'active' : 'inactive';

  // Parse MAC addresses
  const macAddresses = hostInfo.mac_addresses
    ? hostInfo.mac_addresses.map(m => m.mac)
    : [];

  // Fetch activity logs
  const activityLogs = await fetchActivityLogs(hostname);

  return {
    id: `agent-${hostname}`,
    hostname,
    ipAddress: hostInfo.ip_address || 'Unknown',
    macAddresses,
    location: hostInfo.location || {
      city: 'Unknown',
      country: 'Unknown',
      region: 'Unknown',
      timezone: 'UTC',
    },
    lastActivity: lastActivityTime,
    status,
    systemInfo: {
      os: 'Windows',
      osVersion: 'Unknown',
      cpu: 'Unknown',
      ram: 'Unknown',
      architecture: 'x64',
    },
    screenshots: screenshots.map((filename, index) => ({
      id: `${hostname}-screenshot-${index}`,
      timestamp: extractTimestampFromFilename(filename) || new Date(),
      url: `${API_BASE_URL}/server_data/screenshots/${hostname}/${filename}`,
      thumbnail: `${API_BASE_URL}/server_data/screenshots/${hostname}/${filename}`,
    })),
    cameraCaptures: cameraCaptures.map((filename, index) => ({
      id: `${hostname}-camera-${index}`,
      timestamp: extractTimestampFromFilename(filename) || new Date(),
      url: `${API_BASE_URL}/server_data/screenshots/${hostname}/camera/${filename}`,
      thumbnail: `${API_BASE_URL}/server_data/screenshots/${hostname}/camera/${filename}`,
    })),
    activityLogs,
  };
};

export const useAgents = () => {
  const [agents, setAgents] = useState<Agent[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [lastUpdated, setLastUpdated] = useState<Date>(new Date());

  const fetchAgents = useCallback(async () => {
    try {
      setIsLoading(true);
      setError(null);

      // Fetch status from API
      const statusResponse = await fetch(`${API_BASE_URL}/api/status`);
      if (!statusResponse.ok) throw new Error('Failed to fetch status');

      const status: ApiStatus = await statusResponse.json();
      const hostnames = status.hosts || [];
      const screenshotsMap = status.screenshots || {};
      const cameraMap = (status as any).camera_files || {};

      // Fetch host info for each hostname
      const agentPromises = hostnames.map(async (hostname) => {
        try {
          const hostInfo = await fetchHostInfo(hostname);
          if (!hostInfo) return null;

          const screenshots = screenshotsMap[hostname] || [];
          const cameras = cameraMap[hostname] || [];

          return generateAgentFromHostInfo(hostname, hostInfo, screenshots, cameras);
        } catch (err) {
          console.error(`Error fetching agent ${hostname}:`, err);
          return null;
        }
      });

      const agentResults = await Promise.all(agentPromises);
      const validAgents = agentResults.filter((agent): agent is Agent => agent !== null);

      setAgents(validAgents);
      setLastUpdated(new Date());
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Unknown error';
      console.error('Error fetching agents:', errorMessage);
      setError(errorMessage);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchAgents();

    // Auto-refresh every 10 seconds
    const interval = setInterval(fetchAgents, 10000);
    return () => clearInterval(interval);
  }, [fetchAgents]);

  const getDashboardStats = useCallback((): DashboardStats => {
    const totalAgents = agents.length;
    const activeAgents = agents.filter(a => a.status === 'active').length;
    const inactiveAgents = totalAgents - activeAgents;
    const now = new Date().getTime();
    const recentActivity = agents.filter(
      a => now - a.lastActivity.getTime() < 15 * 60 * 1000 // Last 15 minutes
    ).length;

    return {
      totalAgents,
      activeAgents,
      inactiveAgents,
      recentActivity,
    };
  }, [agents]);

  const getActivityData = useCallback(() => {
    const hours = Array.from({ length: 24 }, (_, i) => i);
    return hours.map(hour => {
      const hourStart = new Date();
      hourStart.setHours(hour, 0, 0, 0);
      const hourEnd = new Date(hourStart);
      hourEnd.setHours(hour + 1, 0, 0, 0);

      const active = agents.filter(a => {
        const time = a.lastActivity.getTime();
        return time >= hourStart.getTime() && time < hourEnd.getTime() && a.status === 'active';
      }).length;

      const inactive = agents.filter(a => {
        const time = a.lastActivity.getTime();
        return time >= hourStart.getTime() && time < hourEnd.getTime() && a.status === 'inactive';
      }).length;

      return {
        hour: `${hour.toString().padStart(2, '0')}:00`,
        active: active,
        inactive: inactive,
      };
    });
  }, [agents]);

  const getStatusDistribution = useCallback(() => {
    const active = agents.filter(a => a.status === 'active').length;
    const inactive = agents.length - active;
    return [
      { name: 'Active', value: active, fill: 'hsl(160, 84%, 39%)' },
      { name: 'Inactive', value: inactive, fill: 'hsl(0, 84%, 60%)' },
    ];
  }, [agents]);

  return {
    agents,
    isLoading,
    error,
    lastUpdated,
    refresh: fetchAgents,
    getDashboardStats,
    getActivityData,
    getStatusDistribution,
  };
};

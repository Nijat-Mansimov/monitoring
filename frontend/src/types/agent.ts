export interface Agent {
  id: string;
  hostname: string;
  ipAddress: string;
  macAddresses: string[];
  location: {
    city: string;
    country: string;
    region: string;
    timezone: string;
  };
  lastActivity: Date;
  status: 'active' | 'inactive';
  systemInfo: {
    os: string;
    osVersion: string;
    cpu: string;
    ram: string;
    architecture: string;
  };
  screenshots: Screenshot[];
  cameraCaptures: CameraCapture[];
  activityLogs: ActivityLog[];
}

export interface Screenshot {
  id: string;
  timestamp: Date;
  url: string;
  thumbnail: string;
}

export interface CameraCapture {
  id: string;
  timestamp: Date;
  url: string;
  thumbnail: string;
}

export interface ActivityLog {
  id: string;
  timestamp: Date;
  type: 'keyboard' | 'mouse' | 'application' | 'system';
  action: string;
  details?: string;
}

export interface FilterState {
  status: 'all' | 'active' | 'inactive';
  location: {
    city: string[];
    country: string[];
    region: string[];
  };
  search: string;
  dateRange: {
    from: Date | null;
    to: Date | null;
  };
  timezone: string[];
}

export interface DashboardStats {
  totalAgents: number;
  activeAgents: number;
  inactiveAgents: number;
  recentActivity: number;
}

import { Agent, DashboardStats } from '@/types/agent';

const generateMockAgents = (): Agent[] => {
  const hostnames = [
    'WORKSTATION-001', 'WORKSTATION-002', 'LAPTOP-DEV-01', 'SERVER-PROD-01',
    'DESKTOP-ADMIN', 'LAPTOP-SALES-03', 'WORKSTATION-HR-02', 'SERVER-DB-01',
    'LAPTOP-EXEC-01', 'DESKTOP-IT-05', 'WORKSTATION-FIN-01', 'LAPTOP-MKT-02'
  ];

  const locations = [
    { city: 'New York', country: 'United States', region: 'North America', timezone: 'America/New_York' },
    { city: 'London', country: 'United Kingdom', region: 'Europe', timezone: 'Europe/London' },
    { city: 'Tokyo', country: 'Japan', region: 'Asia Pacific', timezone: 'Asia/Tokyo' },
    { city: 'Berlin', country: 'Germany', region: 'Europe', timezone: 'Europe/Berlin' },
    { city: 'Sydney', country: 'Australia', region: 'Asia Pacific', timezone: 'Australia/Sydney' },
    { city: 'Toronto', country: 'Canada', region: 'North America', timezone: 'America/Toronto' },
    { city: 'Singapore', country: 'Singapore', region: 'Asia Pacific', timezone: 'Asia/Singapore' },
    { city: 'Paris', country: 'France', region: 'Europe', timezone: 'Europe/Paris' },
  ];

  const operatingSystems = [
    { os: 'Windows 11', osVersion: '23H2', architecture: 'x64' },
    { os: 'Windows 10', osVersion: '22H2', architecture: 'x64' },
    { os: 'macOS', osVersion: 'Sonoma 14.2', architecture: 'ARM64' },
    { os: 'Ubuntu', osVersion: '22.04 LTS', architecture: 'x64' },
  ];

  const cpus = ['Intel Core i7-13700K', 'Intel Core i9-13900K', 'AMD Ryzen 9 7950X', 'Apple M3 Pro', 'Intel Xeon E-2388G'];
  const rams = ['16 GB', '32 GB', '64 GB', '128 GB'];

  return hostnames.map((hostname, index) => {
    const location = locations[index % locations.length];
    const osInfo = operatingSystems[index % operatingSystems.length];
    const lastActivity = new Date(Date.now() - Math.random() * 7200000); // Random time within last 2 hours
    const isActive = (Date.now() - lastActivity.getTime()) < 3600000; // Active if within 1 hour

    return {
      id: `agent-${index + 1}`,
      hostname,
      ipAddress: `192.168.${Math.floor(Math.random() * 255)}.${Math.floor(Math.random() * 255)}`,
      macAddresses: [
        `${['00', '1A', '2B', '3C', '4D', '5E'][Math.floor(Math.random() * 6)]}:${Array(5).fill(0).map(() => Math.floor(Math.random() * 256).toString(16).padStart(2, '0').toUpperCase()).join(':')}`,
      ],
      location,
      lastActivity,
      status: isActive ? 'active' : 'inactive',
      systemInfo: {
        ...osInfo,
        cpu: cpus[Math.floor(Math.random() * cpus.length)],
        ram: rams[Math.floor(Math.random() * rams.length)],
      },
      screenshots: Array(5).fill(null).map((_, i) => ({
        id: `screenshot-${index}-${i}`,
        timestamp: new Date(Date.now() - Math.random() * 86400000),
        url: `https://picsum.photos/seed/${index}-${i}/1920/1080`,
        thumbnail: `https://picsum.photos/seed/${index}-${i}/320/180`,
      })),
      cameraCaptures: Array(3).fill(null).map((_, i) => ({
        id: `camera-${index}-${i}`,
        timestamp: new Date(Date.now() - Math.random() * 86400000),
        url: `https://picsum.photos/seed/cam-${index}-${i}/640/480`,
        thumbnail: `https://picsum.photos/seed/cam-${index}-${i}/160/120`,
      })),
      activityLogs: Array(20).fill(null).map((_, i) => {
        const types: Array<'keyboard' | 'mouse' | 'application' | 'system'> = ['keyboard', 'mouse', 'application', 'system'];
        const type = types[Math.floor(Math.random() * types.length)];
        const actions: Record<string, string[]> = {
          keyboard: ['Key press detected', 'Text input captured', 'Shortcut used: Ctrl+C', 'Shortcut used: Ctrl+V'],
          mouse: ['Left click', 'Right click', 'Scroll event', 'Mouse movement'],
          application: ['Chrome opened', 'VS Code focused', 'Slack notification', 'Excel file saved'],
          system: ['Screen locked', 'Screen unlocked', 'USB device connected', 'Network change detected'],
        };
        return {
          id: `log-${index}-${i}`,
          timestamp: new Date(Date.now() - Math.random() * 3600000),
          type,
          action: actions[type][Math.floor(Math.random() * actions[type].length)],
        };
      }).sort((a, b) => b.timestamp.getTime() - a.timestamp.getTime()),
    };
  });
};

export const mockAgents = generateMockAgents();

export const getDashboardStats = (agents: Agent[]): DashboardStats => {
  const activeAgents = agents.filter(a => a.status === 'active').length;
  return {
    totalAgents: agents.length,
    activeAgents,
    inactiveAgents: agents.length - activeAgents,
    recentActivity: agents.filter(a => (Date.now() - a.lastActivity.getTime()) < 900000).length, // Activity in last 15 mins
  };
};

export const getActivityData = () => {
  const hours = Array.from({ length: 24 }, (_, i) => i);
  return hours.map(hour => ({
    hour: `${hour.toString().padStart(2, '0')}:00`,
    active: Math.floor(Math.random() * 10) + 2,
    inactive: Math.floor(Math.random() * 5),
  }));
};

export const getStatusDistribution = (agents: Agent[]) => {
  const active = agents.filter(a => a.status === 'active').length;
  const inactive = agents.length - active;
  return [
    { name: 'Active', value: active, fill: 'hsl(160, 84%, 39%)' },
    { name: 'Inactive', value: inactive, fill: 'hsl(0, 84%, 60%)' },
  ];
};

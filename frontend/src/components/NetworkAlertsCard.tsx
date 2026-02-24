import { useEffect, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { AlertTriangle, Wifi, ChevronDown, ChevronUp, Copy, CheckCircle } from 'lucide-react';

const API_BASE_URL = (() => {
  if (typeof window !== 'undefined') {
    const hostname = window.location.hostname;
    return `http://${hostname}:5000`;
  }
  return 'http://localhost:5000';
})();

interface NetworkAlert {
  hostname: string;
  alertType: string;
  severity: string;
  protocol: string;
  remoteAddress: string;
  processName: string;
  detectedAt: string;
  message: string;
  firstSeen?: string;
}

interface NetworkAlertsCardProps {
  hostname?: string;
}

export function NetworkAlertsCard({ hostname }: NetworkAlertsCardProps) {
  const [alerts, setAlerts] = useState<NetworkAlert[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [expandedAlertKey, setExpandedAlertKey] = useState<string | null>(null);
  const [copiedIndex, setCopiedIndex] = useState<number | null>(null);
  const [viewMode, setViewMode] = useState<'list' | 'details'>('list');

  useEffect(() => {
    const fetchAlerts = async () => {
      try {
        setLoading(true);
        
        if (!hostname) {
          setAlerts([]);
          setError(null);
          setLoading(false);
          return;
        }

        let url = '';
        let actualHostname = hostname;

        // Extract actual hostname from agent ID (remove "agent-" prefix if present)
        if (hostname.startsWith('agent-')) {
          actualHostname = hostname.substring(6); // Remove "agent-" prefix
        }
        
        // Use different endpoints based on context
        if (actualHostname === 'dashboard' || actualHostname === 'all') {
          // Fetch all alerts from all hosts
          url = `${API_BASE_URL}/api/network-alerts`;
        } else {
          // Fetch alerts for specific hostname
          url = `${API_BASE_URL}/api/network-alerts/${encodeURIComponent(actualHostname)}`;
        }

        console.log('[NetworkAlertsCard] Fetching from:', url, 'Hostname:', actualHostname);

        const response = await fetch(url);
        
        // Check if response is HTML (error page)
        const contentType = response.headers.get('content-type');
        if (contentType && contentType.includes('text/html')) {
          console.error('[NetworkAlertsCard] Got HTML response instead of JSON');
          setAlerts([]);
          setLoading(false);
          return;
        }
        
        let data;
        try {
          data = await response.json();
        } catch (jsonError) {
          // If JSON parsing fails, it's likely HTML or invalid response
          console.error('[NetworkAlertsCard] Failed to parse response as JSON:', jsonError);
          setAlerts([]);
          setError(null);
          setLoading(false);
          return;
        }
        
        if (!response.ok) {
          console.error('[NetworkAlertsCard] Response not OK:', response.status, data);
          if (response.status === 404) {
            setAlerts([]);
            setError(null);
            setLoading(false);
            return;
          }
        }
        
        const newAlerts = data.alerts || [];
        console.log('[NetworkAlertsCard] Fetched alerts:', newAlerts.length);
        
        // Only update alerts if they've changed to prevent losing expanded state
        setAlerts(prevAlerts => {
          const prevJson = JSON.stringify(prevAlerts);
          const newJson = JSON.stringify(newAlerts);
          const hasChanged = prevJson !== newJson;
          if (hasChanged) {
            console.log('[NetworkAlertsCard] Alerts changed, updating');
          }
          return hasChanged ? newAlerts : prevAlerts;
        });
        setError(null);
      } catch (err) {
        console.error('[NetworkAlertsCard] Error fetching alerts:', err);
        setError(null);  // Don't show error, just show empty state
        setAlerts([]);
      } finally {
        setLoading(false);
      }
    };

    // Only fetch if hostname is provided
    if (!hostname) {
      setLoading(false);
      return;
    }

    // Initial fetch
    fetchAlerts();

    // Set up interval - but with a longer interval to reduce noise
    const interval = setInterval(fetchAlerts, 10000); // Refresh every 10 seconds instead of 5
    
    return () => clearInterval(interval);
  }, [hostname]);

  const getSeverityColor = (severity: string) => {
    switch (severity?.toLowerCase()) {
      case 'critical':
        return 'destructive';
      case 'warning':
        return 'secondary';
      case 'info':
        return 'default';
      default:
        return 'outline';
    }
  };

  const getAlertTypeInfo = (alertType: string) => {
    if (alertType === 'INITIAL_SETUP_CONNECTION') {
      return {
        label: 'Setup Connection',
        color: 'secondary',
        icon: '⚙️',
        message: 'This is the first connection after domain setup. No incident required.'
      };
    }
    return {
      label: 'New Connection',
      color: 'destructive',
      icon: '⚠️',
      message: 'A new connection pattern detected. Incident may be required.'
    };
  };

  // Generate unique key for each alert for persistent expanded state
  const getAlertKey = (alert: NetworkAlert, index: number): string => {
    return `${alert.processName}:${alert.remoteAddress}:${alert.detectedAt}`;
  };

  const copyToClipboard = (text: string, index: number) => {
    navigator.clipboard.writeText(text);
    setCopiedIndex(index);
    setTimeout(() => setCopiedIndex(null), 2000);
  };

  const displayAlerts = viewMode === 'list' ? alerts.slice(0, 10) : alerts;

  return (
    <Card className="w-full">
      <CardHeader className="flex flex-row items-center justify-between pb-2">
        <CardTitle className="text-sm font-medium flex items-center gap-2">
          <Wifi className="h-4 w-4" />
          First-Time Network Connections
          <Badge variant="secondary" className="ml-2">{alerts.length}</Badge>
        </CardTitle>
        <div className="flex gap-2">
          <button
            onClick={() => setViewMode('list')}
            className={`px-3 py-1 rounded text-xs font-medium transition-colors ${
              viewMode === 'list'
                ? 'bg-primary text-primary-foreground'
                : 'bg-secondary text-secondary-foreground hover:bg-secondary/80'
            }`}
          >
            List View
          </button>
          <button
            onClick={() => setViewMode('details')}
            className={`px-3 py-1 rounded text-xs font-medium transition-colors ${
              viewMode === 'details'
                ? 'bg-primary text-primary-foreground'
                : 'bg-secondary text-secondary-foreground hover:bg-secondary/80'
            }`}
          >
            All Details
          </button>
        </div>
      </CardHeader>
      <CardContent>
        {loading ? (
          <div className="flex items-center justify-center py-8">
            <div className="text-muted-foreground">Loading network alerts...</div>
          </div>
        ) : error ? (
          <div className="flex items-center justify-center py-8">
            <div className="text-sm text-muted-foreground">Unable to load network alerts</div>
          </div>
        ) : alerts.length === 0 ? (
          <div className="flex items-center justify-center py-8">
            <div className="text-sm text-muted-foreground">No first-time connections detected yet</div>
          </div>
        ) : (
          <div className="space-y-2 max-h-[600px] overflow-y-auto">
            {displayAlerts.map((alert, idx) => {
              const alertKey = getAlertKey(alert, idx);
              const isExpanded = expandedAlertKey === alertKey;
              return (
              <div key={alertKey} className="border rounded-lg bg-card hover:bg-accent/50 transition-colors">
                {/* Collapsed View */}
                <button
                  onClick={() => setExpandedAlertKey(isExpanded ? null : alertKey)}
                  className="w-full text-left p-3 flex items-start justify-between hover:bg-accent/30 transition-colors"
                >
                  <div className="flex items-start gap-3 flex-1 min-w-0">
                    <AlertTriangle className="h-4 w-4 text-yellow-600 mt-0.5 flex-shrink-0" />
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="font-medium text-sm break-words">
                          {alert.processName}
                        </span>
                        <Badge variant={getAlertTypeInfo(alert.alertType).color} className="text-xs whitespace-nowrap">
                          {getAlertTypeInfo(alert.alertType).label}
                        </Badge>
                      </div>
                      <div className="text-xs text-muted-foreground mt-1 break-words">
                        {alert.remoteAddress}
                      </div>
                      <div className="text-xs text-muted-foreground mt-0.5">
                        First detected: {new Date(alert.firstSeen || alert.detectedAt).toLocaleString()}
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 ml-2 flex-shrink-0">
                    <Badge variant={getSeverityColor(alert.severity)} className="whitespace-nowrap">
                      {alert.protocol}
                    </Badge>
                    {isExpanded ? (
                      <ChevronUp className="h-4 w-4 text-muted-foreground" />
                    ) : (
                      <ChevronDown className="h-4 w-4 text-muted-foreground" />
                    )}
                  </div>
                </button>

                {/* Expanded View */}
                {isExpanded && (
                  <div className="border-t bg-muted/30 p-4 space-y-4">
                    {/* Alert Type Banner */}
                    {alert.alertType === 'INITIAL_SETUP_CONNECTION' ? (
                      <div className="bg-blue-50 border border-blue-200 rounded-lg p-3 flex items-center gap-3">
                        <span className="text-xl flex-shrink-0">⚙️</span>
                        <div>
                          <div className="font-semibold text-sm text-blue-900">Initial Setup Connection</div>
                          <div className="text-xs text-blue-800">This is the first network connection after domain setup. This is expected behavior.</div>
                          <div className="text-xs text-blue-700 mt-1 font-medium">✓ No incident required</div>
                          <div className="text-xs text-blue-700 mt-1">
                            First detected: {new Date(alert.firstSeen || alert.detectedAt).toLocaleString()}
                          </div>
                        </div>
                      </div>
                    ) : (
                      <div className="bg-destructive/10 border border-destructive rounded-lg p-3 flex items-center gap-3">
                        <AlertTriangle className="h-5 w-5 text-destructive flex-shrink-0" />
                        <div>
                          <div className="font-semibold text-sm text-destructive">New Network Connection</div>
                          <div className="text-xs text-destructive/80">A new connection pattern detected. This may require investigation.</div>
                          <div className="text-xs text-destructive/70 mt-1 font-medium">⚠️ Incident may be required</div>
                          <div className="text-xs text-destructive/70 mt-1">
                            First detected: {new Date(alert.firstSeen || alert.detectedAt).toLocaleString()}
                          </div>
                        </div>
                      </div>
                    )}

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {/* Left Column */}
                      <div className="space-y-3">
                        <div>
                          <div className="text-xs font-semibold text-muted-foreground uppercase">Process Name</div>
                          <div className="text-sm font-mono bg-background p-2 rounded mt-1 break-all">
                            {alert.processName}
                          </div>
                        </div>
                        <div>
                          <div className="text-xs font-semibold text-muted-foreground uppercase">Remote Address</div>
                          <div className="text-sm font-mono bg-background p-2 rounded mt-1 break-all flex items-center justify-between gap-2">
                            <span>{alert.remoteAddress}</span>
                            <button
                              onClick={() => copyToClipboard(alert.remoteAddress, idx)}
                              className="text-xs text-primary hover:text-primary/80 transition-colors"
                            >
                              {copiedIndex === idx ? (
                                <CheckCircle className="h-4 w-4" />
                              ) : (
                                <Copy className="h-4 w-4" />
                              )}
                            </button>
                          </div>
                        </div>
                        <div>
                          <div className="text-xs font-semibold text-muted-foreground uppercase">Protocol</div>
                          <div className="mt-1">
                            <Badge className="text-xs">{alert.protocol}</Badge>
                          </div>
                        </div>
                      </div>

                      {/* Right Column */}
                      <div className="space-y-3">
                        <div>
                          <div className="text-xs font-semibold text-muted-foreground uppercase">Alert Type</div>
                          <div className="text-sm font-mono bg-background p-2 rounded mt-1">
                            {alert.alertType}
                          </div>
                        </div>
                        <div>
                          <div className="text-xs font-semibold text-muted-foreground uppercase">Severity</div>
                          <div className="mt-1">
                            <Badge variant={getSeverityColor(alert.severity)}>
                              {alert.severity}
                            </Badge>
                          </div>
                        </div>
                        <div>
                          <div className="text-xs font-semibold text-muted-foreground uppercase">Hostname</div>
                          <div className="text-sm font-mono bg-background p-2 rounded mt-1 break-all">
                            {alert.hostname}
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Full Width Sections */}
                    <div>
                      <div className="text-xs font-semibold text-muted-foreground uppercase">Detected At</div>
                      <div className="text-sm font-mono bg-background p-2 rounded mt-1">
                        {new Date(alert.detectedAt).toLocaleString()}
                      </div>
                    </div>

                    <div>
                      <div className="text-xs font-semibold text-muted-foreground uppercase">Message</div>
                      <div className="text-sm bg-background p-2 rounded mt-1 break-words whitespace-pre-wrap">
                        {alert.message}
                      </div>
                    </div>

                    {/* JSON Raw Data */}
                    <div>
                      <div className="text-xs font-semibold text-muted-foreground uppercase">Raw JSON</div>
                      <div className="text-xs bg-background p-2 rounded mt-1 font-mono break-all whitespace-pre-wrap max-h-[200px] overflow-y-auto">
{JSON.stringify(alert, null, 2)}
                      </div>
                    </div>
                  </div>
                )}
              </div>
            );
            })}
            {viewMode === 'list' && alerts.length > 10 && (
              <div className="text-xs text-muted-foreground text-center py-2 border-t">
                +{alerts.length - 10} more alerts - Click "All Details" to see all
              </div>
            )}
          </div>
        )}
      </CardContent>
    </Card>
  );
}

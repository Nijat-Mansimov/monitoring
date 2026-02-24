# Network Connection Monitoring - First-Time Detection

## Overview
This feature detects and alerts when a computer makes a **first-time network connection** to a remote address. This helps you avoid opening incidents for normal, expected network activity like initial connections to known services.

## How It Works

### 1. **Network Connection Monitoring (PowerShell - collector.ps1)**
- The collector continuously monitors active network connections on the system
- Every 30 seconds, it captures all established TCP connections using `netstat`
- For each connection, it extracts:
  - Protocol (TCP/UDP)
  - Remote Address (IP:Port)
  - Process Name (which application is connecting)
  - Local Address (originating port)

### 2. **First-Time Detection Database**
- A JSON database (`network_connections.json`) is maintained locally on the monitored computer
- This database tracks all seen network connections
- When a new connection is detected (not in database), it's flagged as a **first-time connection**

### 3. **Alert System**
- When a first-time connection is detected, an alert is generated with:
  - Process name
  - Remote IP/Port
  - Protocol type
  - Detection timestamp
  - Hostname
  - Alert severity

### 4. **API Integration**
- Alerts are sent to the monitoring server via: `POST /api/network-alert`
- Alerts are stored in: `server_data/network_alerts/<hostname>/`

### 5. **Dashboard Visualization**
- **Dashboard Page**: Shows recent first-time connections from all monitored hosts
- **Agent Detail Page**: New "Network" tab displays all first-time connections for that specific agent
- Shows connection details including process name, destination IP, protocol, and timestamp

## API Endpoints

### Send Network Alert
```
POST /api/network-alert
Content-Type: application/json

{
  "hostname": "COMPUTER-NAME",
  "alertType": "FIRST_TIME_CONNECTION",
  "severity": "INFO",
  "protocol": "TCP",
  "remoteAddress": "1.2.3.4:443",
  "processName": "chrome.exe",
  "detectedAt": "2024-02-23 14:30:45.123",
  "message": "First-time network connection detected: chrome.exe connecting to 1.2.3.4:443 via TCP"
}
```

### Get Network Alerts for Host
```
GET /api/network-alerts/<hostname>

Response:
{
  "status": "success",
  "hostname": "COMPUTER-NAME",
  "alerts": [
    {
      "hostname": "COMPUTER-NAME",
      "alertType": "FIRST_TIME_CONNECTION",
      "severity": "INFO",
      "protocol": "TCP",
      "remoteAddress": "1.2.3.4:443",
      "processName": "chrome.exe",
      "detectedAt": "2024-02-23 14:30:45.123",
      "message": "..."
    }
  ],
  "count": 5
}
```

## Configuration

### In collector.ps1:
```powershell
# Network monitoring check interval (in seconds)
$checkInterval = 30  # Adjust as needed for more/less frequent checks

# API Endpoint
$apiNetworkAlertEndpoint = "$apiServer/api/network-alert"

# Database location
$networkDatabasePath = Join-Path $baseFolder "network_connections.json"
```

## Database Structure

The `network_connections.json` file contains:

```json
{
  "createdAt": "2024-02-23 14:00:00.000",
  "connections": [
    {
      "hash": "sha256hash...",
      "protocol": "TCP",
      "remoteAddress": "1.2.3.4:443",
      "processName": "chrome.exe",
      "localAddress": "192.168.1.100:54321",
      "firstSeen": "2024-02-23 14:15:32.123",
      "lastSeen": "2024-02-23 14:30:45.678",
      "hostname": "WORKSTATION-01"
    }
  ],
  "firstTimeAlerts": [
    {
      "connectionHash": "sha256hash...",
      "protocol": "TCP",
      "remoteAddress": "1.2.3.4:443",
      "processName": "chrome.exe",
      "detectedAt": "2024-02-23 14:15:32.123",
      "hostname": "WORKSTATION-01",
      "alertType": "FIRST_TIME_CONNECTION",
      "severity": "INFO"
    }
  ]
}
```

## Files Modified/Created

### New Files:
1. **network_monitor.ps1** - Network monitoring module (included in collector.ps1)
2. **frontend/src/components/NetworkAlertsCard.tsx** - React component for displaying alerts

### Modified Files:
1. **collector.ps1**
   - Added network monitoring functions
   - Added network monitoring job to main loop
   - Added cleanup for network monitoring job
   - Added network alert API endpoint configuration

2. **api_server.py**
   - Added `NETWORK_ALERTS_FOLDER` and `NETWORK_CONNECTIONS_FOLDER` configurations
   - Added `/api/network-alert` endpoint to receive alerts
   - Added `/api/network-alerts/<hostname>` endpoint to retrieve alerts

3. **frontend/src/pages/DashboardPage.tsx**
   - Imported NetworkAlertsCard component
   - Added NetworkAlertsCard to dashboard display

4. **frontend/src/pages/AgentDetailPage.tsx**
   - Added "Network" tab to agent detail view
   - Displays first-time connections for specific agent

## Usage

### Starting Monitoring:
1. Run `collector.ps1` on the monitored computer
2. The script automatically initializes network monitoring
3. Check logs at `C:\Monitoring\input_log.txt` for network monitoring activity

### Viewing Alerts:
1. Open the dashboard in your browser
2. Scroll to "First-Time Network Connections" section to see recent alerts
3. Click on an agent to view its detailed network connections in the "Network" tab

### Understanding Alerts:
- Each alert shows the **process name** that initiated the connection
- The **remote address** where the connection was made
- The **protocol** used (TCP/UDP)
- The **exact timestamp** when detected

## Troubleshooting

### Network monitoring not working:
- Check if PowerShell has admin privileges
- Verify API server is running (check `/health` endpoint)
- Check `C:\Monitoring\input_log.txt` for error messages

### Alerts not appearing in dashboard:
- Verify network connection was made from a running process
- Check that the collector is running
- Ensure API server is receiving POST requests to `/api/network-alert`
- Check `server_data/network_alerts/<hostname>/` for alert JSON files

### High number of alerts:
- This is normal during initial setup as it records all current connections
- After stabilization, should only see new connection types
- Consider whitelisting known/expected connections if needed

## Performance Notes

- Network monitoring checks every 30 seconds by default
- Uses `netstat` command (minimal performance impact)
- Each connection hash calculation uses SHA256
- Database file grows over time; consider archival for long-term monitoring

## Security Considerations

- First-time connections from legitimate software (Windows updates, installers) will be flagged
- Review alerts regularly to establish baseline of normal connections
- Can be used to detect unauthorized outbound connections from malware
- Monitor for suspicious remote addresses and unexpected processes

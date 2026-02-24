"""
Flask API Server for Monitoring Data Collection
Receives keyboard logs, mouse activity, and screenshots from monitoring clients
"""

from flask import Flask, request, jsonify, send_from_directory
from flask_cors import CORS
from werkzeug.utils import secure_filename
import os
import json
import base64
from datetime import datetime
import logging

app = Flask(__name__, static_folder='frontend/dist', static_url_path='')
CORS(app)  # Enable CORS for all routes

# Configuration
UPLOAD_FOLDER = os.path.join(os.getcwd(), 'server_data')
SCREENSHOTS_FOLDER = os.path.join(UPLOAD_FOLDER, 'screenshots')
LOGS_FOLDER = os.path.join(UPLOAD_FOLDER, 'logs')
NETWORK_CONNECTIONS_FOLDER = os.path.join(UPLOAD_FOLDER, 'network_connections')
NETWORK_ALERTS_FOLDER = os.path.join(UPLOAD_FOLDER, 'network_alerts')
ALLOWED_EXTENSIONS = {'png', 'jpg', 'jpeg'}
MAX_FILE_SIZE = 50 * 1024 * 1024  # 50MB

# Create directories if they don't exist
os.makedirs(SCREENSHOTS_FOLDER, exist_ok=True)
os.makedirs(LOGS_FOLDER, exist_ok=True)
os.makedirs(NETWORK_CONNECTIONS_FOLDER, exist_ok=True)
os.makedirs(NETWORK_ALERTS_FOLDER, exist_ok=True)

# Setup logging
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(levelname)s - %(message)s',
    handlers=[
        logging.FileHandler(os.path.join(UPLOAD_FOLDER, 'server.log')),
        logging.StreamHandler()
    ]
)
logger = logging.getLogger(__name__)

app.config['UPLOAD_FOLDER'] = UPLOAD_FOLDER
app.config['MAX_CONTENT_LENGTH'] = MAX_FILE_SIZE


def allowed_file(filename):
    """Check if file extension is allowed"""
    return '.' in filename and filename.rsplit('.', 1)[1].lower() in ALLOWED_EXTENSIONS


@app.route('/', methods=['GET'])
def index():
    """Serve the React app index or dashboard HTML"""
    # Try to serve React app first
    react_index = os.path.join(os.getcwd(), 'frontend', 'dist', 'index.html')
    if os.path.exists(react_index):
        return send_from_directory(os.path.join(os.getcwd(), 'frontend', 'dist'), 'index.html')
    # Fallback to old dashboard
    return send_from_directory('.', 'dashboard.html')


@app.route('/health', methods=['GET'])
def health_check():
    """Health check endpoint"""
    return jsonify({'status': 'OK', 'timestamp': datetime.now().isoformat()}), 200


@app.route('/server_data/<path:filepath>', methods=['GET'])
def serve_server_data(filepath):
    """Serve files from server_data directory for dashboard access"""
    try:
        return send_from_directory(UPLOAD_FOLDER, filepath)
    except Exception as e:
        logger.error(f"Error serving file {filepath}: {str(e)}")
        return jsonify({'status': 'error', 'message': 'File not found'}), 404


@app.route('/api/log', methods=['POST'])
def receive_log():
    """
    Receive keyboard/mouse activity logs
    Expected JSON: {
        'hostname': 'COMPUTER-NAME',
        'timestamp': 'timestamp',
        'type': 'keyboard' or 'mouse',
        'data': 'log entry content'
    }
    """
    try:
        data = request.get_json()
        
        if not data or 'hostname' not in data or 'data' not in data:
            return jsonify({'status': 'error', 'message': 'Missing required fields'}), 400
        
        hostname = secure_filename(data.get('hostname', 'unknown'))
        log_type = data.get('type', 'activity')
        timestamp = data.get('timestamp', datetime.now().isoformat())
        log_data = data.get('data', '')
        
        # Create hostname-specific log file
        log_file = os.path.join(LOGS_FOLDER, f'{hostname}_{log_type}_log.txt')
        
        # Append log entry with timestamp
        with open(log_file, 'a', encoding='utf-8') as f:
            f.write(f"{timestamp}\t{log_data}\n")
        
        logger.info(f"Log received from {hostname}: {log_type}")
        
        return jsonify({'status': 'success', 'message': 'Log received'}), 200
    
    except Exception as e:
        logger.error(f"Error receiving log: {str(e)}")
        return jsonify({'status': 'error', 'message': str(e)}), 500


@app.route('/api/screenshot-base64', methods=['POST'])
def receive_screenshot_base64():
    """
    Receive screenshot as base64-encoded image in JSON
    Expected JSON: {
        'hostname': 'COMPUTER-NAME',
        'timestamp': 'timestamp',
        'filename': 'screenshot.png',
        'data': 'base64-encoded-image-data'
    }
    """
    try:
        data = request.get_json()
        
        if not data or 'hostname' not in data or 'data' not in data:
            logger.warning("Missing required fields in screenshot-base64 request")
            return jsonify({'status': 'error', 'message': 'Missing required fields'}), 400
        
        hostname = secure_filename(data.get('hostname', 'unknown'))
        timestamp = data.get('timestamp', datetime.now().isoformat())
        filename = secure_filename(data.get('filename', 'screenshot.png'))
        image_data = data.get('data', '')
        
        # Decode base64 data
        try:
            image_bytes = base64.b64decode(image_data)
        except Exception as e:
            logger.warning(f"Failed to decode base64 image data: {str(e)}")
            return jsonify({'status': 'error', 'message': 'Invalid base64 data'}), 400
        
        # Create hostname-specific screenshot subfolder
        hostname_screenshot_folder = os.path.join(SCREENSHOTS_FOLDER, hostname)
        os.makedirs(hostname_screenshot_folder, exist_ok=True)
        
        # Ensure file has .png extension
        if not filename.lower().endswith(('.png', '.jpg', '.jpeg')):
            filename = filename + '.png'
        
        filepath = os.path.join(hostname_screenshot_folder, filename)
        
        # Ensure unique filename if it exists
        counter = 1
        base, ext = os.path.splitext(filename)
        while os.path.exists(filepath):
            filepath = os.path.join(hostname_screenshot_folder, f"{base}_{counter}{ext}")
            counter += 1
        
        # Write image to disk
        with open(filepath, 'wb') as f:
            f.write(image_bytes)
        
        file_size = len(image_bytes)
        logger.info(f"Screenshot received and saved from {hostname}: {os.path.basename(filepath)} (size: {file_size} bytes)")
        
        return jsonify({
            'status': 'success',
            'message': 'Screenshot received',
            'filename': os.path.basename(filepath),
            'size': file_size
        }), 200
    
    except Exception as e:
        logger.error(f"Error receiving screenshot-base64: {str(e)}", exc_info=True)
        return jsonify({'status': 'error', 'message': str(e)}), 500


@app.route('/api/screenshot', methods=['POST'])
def receive_screenshot():
    """
    Receive screenshot files
    Expected multipart form data with:
    - 'file': screenshot image file
    - 'hostname': client hostname
    - 'timestamp': timestamp of capture
    """
    try:
        logger.info(f"Screenshot request received. Files: {request.files.keys()}, Form: {request.form.keys()}")
        
        if 'file' not in request.files:
            logger.warning("No file provided in request")
            return jsonify({'status': 'error', 'message': 'No file provided'}), 400
        
        file = request.files['file']
        hostname = request.form.get('hostname', 'unknown')
        timestamp = request.form.get('timestamp', datetime.now().isoformat())
        
        if file.filename == '':
            logger.warning("Empty filename in request")
            return jsonify({'status': 'error', 'message': 'No file selected'}), 400
        
        if not allowed_file(file.filename):
            logger.warning(f"File type not allowed: {file.filename}")
            return jsonify({'status': 'error', 'message': 'File type not allowed'}), 400
        
        # Create hostname-specific screenshot subfolder
        hostname_screenshot_folder = os.path.join(SCREENSHOTS_FOLDER, secure_filename(hostname))
        os.makedirs(hostname_screenshot_folder, exist_ok=True)
        
        # Save file with sanitized name
        filename = secure_filename(file.filename)
        filepath = os.path.join(hostname_screenshot_folder, filename)
        
        # Ensure unique filename if it exists
        counter = 1
        base, ext = os.path.splitext(filename)
        while os.path.exists(filepath):
            filepath = os.path.join(hostname_screenshot_folder, f"{base}_{counter}{ext}")
            counter += 1
        
        file.save(filepath)
        logger.info(f"Screenshot received and saved from {hostname}: {os.path.basename(filepath)} (size: {os.path.getsize(filepath)} bytes)")
        
        return jsonify({
            'status': 'success',
            'message': 'Screenshot received',
            'filename': os.path.basename(filepath)
        }), 200
    
    except Exception as e:
        logger.error(f"Error receiving screenshot: {str(e)}", exc_info=True)
        return jsonify({'status': 'error', 'message': str(e)}), 500


@app.route('/api/batch', methods=['POST'])
def receive_batch():
    """
    Receive batch data (logs and/or screenshots metadata)
    Expected JSON: {
        'hostname': 'COMPUTER-NAME',
        'timestamp': 'timestamp',
        'logs': [{'type': 'keyboard', 'data': '...'}, ...],
        'metadata': {'cpu_usage': '...', 'memory': '...', ...}
    }
    """
    try:
        data = request.get_json()
        
        if not data or 'hostname' not in data:
            return jsonify({'status': 'error', 'message': 'Missing hostname'}), 400
        
        hostname = secure_filename(data.get('hostname', 'unknown'))
        timestamp = data.get('timestamp', datetime.now().isoformat())
        logs = data.get('logs', [])
        metadata = data.get('metadata', {})
        
        # Process logs
        if logs:
            log_file = os.path.join(LOGS_FOLDER, f'{hostname}_batch_log.txt')
            with open(log_file, 'a', encoding='utf-8') as f:
                for log_entry in logs:
                    log_type = log_entry.get('type', 'unknown')
                    log_data = log_entry.get('data', '')
                    f.write(f"{timestamp}\t[{log_type}]\t{log_data}\n")
        
        # Process metadata
        if metadata:
            metadata_file = os.path.join(LOGS_FOLDER, f'{hostname}_metadata.json')
            with open(metadata_file, 'a', encoding='utf-8') as f:
                metadata['timestamp'] = timestamp
                f.write(json.dumps(metadata) + '\n')
        
        logger.info(f"Batch received from {hostname}: {len(logs)} logs, metadata={'yes' if metadata else 'no'}")
        
        return jsonify({
            'status': 'success',
            'message': 'Batch received',
            'logs_processed': len(logs)
        }), 200
    
    except Exception as e:
        logger.error(f"Error receiving batch: {str(e)}")
        return jsonify({'status': 'error', 'message': str(e)}), 500


@app.route('/api/host-info', methods=['POST'])
def receive_host_info():
    """
    Receive host information (IP, location, MAC addresses, etc.)
    Expected JSON: {
        'hostname': 'COMPUTER-NAME',
        'ip_address': 'x.x.x.x',
        'mac_addresses': [
            {'adapter': 'Ethernet', 'mac': 'AA:BB:CC:DD:EE:FF', 'ipv4': 'x.x.x.x'},
            ...
        ],
        'location': {
            'city': 'City',
            'region': 'Region',
            'country': 'Country',
            'latitude': 0.0,
            'longitude': 0.0,
            'timezone': 'Timezone'
        },
        'timestamp': 'ISO timestamp'
    }
    """
    try:
        data = request.get_json()
        
        if not data or 'hostname' not in data:
            return jsonify({'status': 'error', 'message': 'Missing required fields'}), 400
        
        hostname = secure_filename(data.get('hostname', 'unknown'))
        timestamp = data.get('timestamp', datetime.now().isoformat())
        ip_address = data.get('ip_address', 'Unknown')
        mac_addresses = data.get('mac_addresses', [])
        location = data.get('location', {})
        
        # Save host info to JSON file
        host_info_file = os.path.join(LOGS_FOLDER, f'{hostname}_hostinfo.json')
        host_info = {
            'timestamp': timestamp,
            'hostname': hostname,
            'ip_address': ip_address,
            'mac_addresses': mac_addresses,
            'location': location
        }
        
        # Append to file (one JSON object per line)
        with open(host_info_file, 'a', encoding='utf-8') as f:
            f.write(json.dumps(host_info) + '\n')
        
        mac_list = '; '.join([f"{m.get('mac', 'unknown')} ({m.get('adapter', 'unknown')})" for m in mac_addresses]) if mac_addresses else 'None'
        logger.info(f"Host info received from {hostname}: IP={ip_address}, MACs={mac_list}, Location={location.get('city', 'Unknown')}")
        
        return jsonify({
            'status': 'success',
            'message': 'Host information received',
            'mac_count': len(mac_addresses)
        }), 200
    
    except Exception as e:
        logger.error(f"Error receiving host info: {str(e)}")
        return jsonify({'status': 'error', 'message': str(e)}), 500


@app.route('/api/camera-screenshot-base64', methods=['POST'])
def receive_camera_screenshot():
    """
    Receive camera screenshot as base64-encoded image in JSON
    Expected JSON: {
        'hostname': 'COMPUTER-NAME',
        'timestamp': 'timestamp',
        'filename': 'camera.jpg',
        'data': 'base64-encoded-image-data'
    }
    """
    try:
        data = request.get_json()
        
        if not data or 'hostname' not in data or 'data' not in data:
            return jsonify({'status': 'error', 'message': 'Missing required fields'}), 400
        
        hostname = secure_filename(data.get('hostname', 'unknown'))
        timestamp = data.get('timestamp', datetime.now().isoformat())
        filename = secure_filename(data.get('filename', f'camera_{timestamp}.jpg'))
        base64_data = data.get('data', '')
        
        # Decode base64 image
        try:
            image_data = base64.b64decode(base64_data)
        except Exception as e:
            return jsonify({'status': 'error', 'message': f'Invalid base64 data: {str(e)}'}), 400
        
        # Create camera folder for this hostname
        camera_folder = os.path.join(SCREENSHOTS_FOLDER, hostname, 'camera')
        os.makedirs(camera_folder, exist_ok=True)
        
        # Save image file
        filepath = os.path.join(camera_folder, filename)
        with open(filepath, 'wb') as f:
            f.write(image_data)
        
        file_size = len(image_data)
        logger.info(f"Camera screenshot received from {hostname}: {filename} (size: {file_size} bytes)")
        
        return jsonify({
            'status': 'success',
            'message': 'Camera screenshot received',
            'filename': filename,
            'size': file_size
        }), 200
    
    except Exception as e:
        logger.error(f"Error receiving camera screenshot: {str(e)}", exc_info=True)
        return jsonify({'status': 'error', 'message': str(e)}), 500


@app.route('/api/status', methods=['GET'])
def server_status():
    """Get server statistics and list of hosts with their files"""
    try:
        hosts = set()
        screenshots = {}
        camera_files = {}
        
        # Get list of hosts from logs folder - using consistent extraction method
        if os.path.exists(LOGS_FOLDER):
            for filename in os.listdir(LOGS_FOLDER):
                hostname = None
                if '_hostinfo.json' in filename:
                    hostname = filename.replace('_hostinfo.json', '')
                elif '_keyboard_log.txt' in filename:
                    hostname = filename.replace('_keyboard_log.txt', '')
                elif '_mouse_log.txt' in filename:
                    hostname = filename.replace('_mouse_log.txt', '')
                
                if hostname:
                    hosts.add(hostname)
        
        # Get screenshot files for each host
        for hostname in hosts:
            host_screenshots_dir = os.path.join(SCREENSHOTS_FOLDER, hostname)
            if os.path.exists(host_screenshots_dir):
                screenshots[hostname] = sorted([f for f in os.listdir(host_screenshots_dir) if f.endswith(('.png', '.jpg', '.jpeg')) and not os.path.isdir(os.path.join(host_screenshots_dir, f))])
                
                # Get camera files
                camera_dir = os.path.join(host_screenshots_dir, 'camera')
                if os.path.exists(camera_dir):
                    camera_files[hostname] = sorted([f for f in os.listdir(camera_dir) if f.endswith(('.jpg', '.jpeg', '.png'))])
        
        return jsonify({
            'status': 'OK',
            'timestamp': datetime.now().isoformat(),
            'hosts': list(hosts),
            'screenshots': screenshots,
            'camera_files': camera_files,
            'keyboard_logs': sum(1 for f in os.listdir(LOGS_FOLDER) if '_keyboard_log.txt' in f) if os.path.exists(LOGS_FOLDER) else 0,
            'mouse_logs': sum(1 for f in os.listdir(LOGS_FOLDER) if '_mouse_log.txt' in f) if os.path.exists(LOGS_FOLDER) else 0,
            'upload_folder': UPLOAD_FOLDER
        }), 200
    except Exception as e:
        logger.error(f"Error getting status: {str(e)}")
        return jsonify({'status': 'error', 'message': str(e)}), 500


@app.route('/api/files/<hostname>/screenshots', methods=['GET'])
def get_screenshots(hostname):
    """Get list of screenshot files for a specific host"""
    try:
        hostname = secure_filename(hostname)
        host_screenshots_dir = os.path.join(SCREENSHOTS_FOLDER, hostname)
        
        if not os.path.exists(host_screenshots_dir):
            return jsonify({'status': 'error', 'message': 'Host not found'}), 404
        
        screenshots = sorted([f for f in os.listdir(host_screenshots_dir) if f.endswith('.png') and f.startswith('S_')])
        
        return jsonify({
            'status': 'success',
            'hostname': hostname,
            'screenshots': screenshots,
            'count': len(screenshots)
        }), 200
    except Exception as e:
        logger.error(f"Error listing screenshots: {str(e)}")
        return jsonify({'status': 'error', 'message': str(e)}), 500


@app.route('/api/files/<hostname>/camera', methods=['GET'])
def get_camera_files(hostname):
    """Get list of camera files for a specific host"""
    try:
        hostname = secure_filename(hostname)
        camera_dir = os.path.join(SCREENSHOTS_FOLDER, hostname, 'camera')
        
        if not os.path.exists(camera_dir):
            return jsonify({'status': 'success', 'camera_files': [], 'count': 0}), 200
        
        camera_files = sorted([f for f in os.listdir(camera_dir) if f.endswith('.jpg')])
        
        return jsonify({
            'status': 'success',
            'hostname': hostname,
            'camera_files': camera_files,
            'count': len(camera_files)
        }), 200
    except Exception as e:
        logger.error(f"Error listing camera files: {str(e)}")
        return jsonify({'status': 'error', 'message': str(e)}), 500


@app.route('/api/network-alert', methods=['POST'])
def receive_network_alert():
    """
    Receive first-time network connection alerts
    Expected JSON: {
        'hostname': 'COMPUTER-NAME',
        'alertType': 'FIRST_TIME_CONNECTION',
        'severity': 'INFO',
        'protocol': 'TCP',
        'remoteAddress': '1.2.3.4:443',
        'processName': 'chrome.exe',
        'detectedAt': 'timestamp',
        'message': 'description'
    }
    """
    try:
        data = request.get_json()
        
        if not data or 'hostname' not in data:
            return jsonify({'status': 'error', 'message': 'Missing required fields'}), 400
        
        hostname = secure_filename(data.get('hostname', 'unknown'))
        alert_type = data.get('alertType', 'NETWORK_ALERT')
        severity = data.get('severity', 'INFO')
        timestamp = data.get('detectedAt', datetime.now().isoformat())
        
        # Create hostname-specific alerts folder
        hostname_alerts_folder = os.path.join(NETWORK_ALERTS_FOLDER, hostname)
        os.makedirs(hostname_alerts_folder, exist_ok=True)
        
        # Save alert to JSON file
        alert_filename = datetime.now().strftime('%Y%m%d_%H%M%S_%f') + '.json'
        alert_filepath = os.path.join(hostname_alerts_folder, alert_filename)
        
        with open(alert_filepath, 'w', encoding='utf-8') as f:
            json.dump(data, f, indent=2)
        
        logger.info(f"Network alert received from {hostname}: {data.get('message', 'N/A')}")
        
        return jsonify({
            'status': 'success',
            'message': 'Network alert received',
            'alertType': alert_type,
            'severity': severity
        }), 200
    
    except Exception as e:
        logger.error(f"Error receiving network alert: {str(e)}")
        return jsonify({'status': 'error', 'message': str(e)}), 500


@app.route('/api/network-alerts', methods=['GET'])
def get_all_network_alerts():
    """
    Get all first-time network connection alerts from all hosts
    """
    try:
        all_alerts = []
        
        if os.path.exists(NETWORK_ALERTS_FOLDER):
            # Iterate through all hostname folders
            for hostname_folder in os.listdir(NETWORK_ALERTS_FOLDER):
                hostname_path = os.path.join(NETWORK_ALERTS_FOLDER, hostname_folder)
                
                if os.path.isdir(hostname_path):
                    alert_files = sorted([f for f in os.listdir(hostname_path) if f.endswith('.json')], reverse=True)
                    
                    for alert_file in alert_files:
                        alert_path = os.path.join(hostname_path, alert_file)
                        try:
                            with open(alert_path, 'r', encoding='utf-8') as f:
                                alert_data = json.load(f)
                                all_alerts.append(alert_data)
                        except Exception as e:
                            logger.warning(f"Error reading alert file {alert_file}: {str(e)}")
        
        return jsonify({
            'status': 'success',
            'alerts': all_alerts,
            'count': len(all_alerts)
        }), 200
    
    except Exception as e:
        logger.error(f"Error getting all network alerts: {str(e)}")
        return jsonify({'status': 'error', 'message': str(e)}), 500


@app.route('/api/network-alerts/<hostname>', methods=['GET'])
def get_network_alerts(hostname):
    """
    Get all first-time network connection alerts for a specific hostname
    """
    try:
        # Don't use secure_filename as it modifies the hostname string
        # Just use it as-is, but clean up any path traversal attempts
        clean_hostname = hostname.replace('..', '').replace('/', '').replace('\\', '')
        hostname_alerts_folder = os.path.join(NETWORK_ALERTS_FOLDER, clean_hostname)
        
        logger.info(f"Fetching network alerts for hostname: {clean_hostname}")
        logger.info(f"Looking in folder: {hostname_alerts_folder}")
        logger.info(f"Folder exists: {os.path.exists(hostname_alerts_folder)}")
        
        alerts = []
        
        if os.path.exists(hostname_alerts_folder):
            alert_files = sorted([f for f in os.listdir(hostname_alerts_folder) if f.endswith('.json')], reverse=True)
            logger.info(f"Found {len(alert_files)} alert files")
            
            for alert_file in alert_files:
                alert_path = os.path.join(hostname_alerts_folder, alert_file)
                try:
                    with open(alert_path, 'r', encoding='utf-8') as f:
                        alert_data = json.load(f)
                        alerts.append(alert_data)
                except Exception as e:
                    logger.warning(f"Error reading alert file {alert_file}: {str(e)}")
        else:
            logger.warning(f"Alerts folder does not exist: {hostname_alerts_folder}")
        
        logger.info(f"Returning {len(alerts)} alerts")
        return jsonify({
            'status': 'success',
            'hostname': clean_hostname,
            'alerts': alerts,
            'count': len(alerts)
        }), 200
    
    except Exception as e:
        logger.error(f"Error getting network alerts: {str(e)}")
        return jsonify({'status': 'error', 'message': str(e)}), 500


@app.route('/api/activity-logs/<hostname>', methods=['GET'])
def get_activity_logs(hostname):
    """
    Get activity logs for a specific hostname
    Returns keyboard and mouse logs
    """
    try:
        hostname = secure_filename(hostname)
        logs = []
        
        # Get keyboard logs
        keyboard_log_file = os.path.join(LOGS_FOLDER, f'{hostname}_keyboard_log.txt')
        if os.path.exists(keyboard_log_file):
            with open(keyboard_log_file, 'r', encoding='utf-8', errors='ignore') as f:
                for line in f.readlines()[-50:]:  # Get last 50 entries
                    if line.strip():
                        parts = line.split('\t', 1)
                        if len(parts) == 2:
                            logs.append({
                                'timestamp': parts[0],
                                'type': 'keyboard',
                                'action': parts[1].strip()
                            })
        
        # Get mouse logs
        mouse_log_file = os.path.join(LOGS_FOLDER, f'{hostname}_mouse_log.txt')
        if os.path.exists(mouse_log_file):
            with open(mouse_log_file, 'r', encoding='utf-8', errors='ignore') as f:
                for line in f.readlines()[-50:]:  # Get last 50 entries
                    if line.strip():
                        parts = line.split('\t', 1)
                        if len(parts) == 2:
                            logs.append({
                                'timestamp': parts[0],
                                'type': 'mouse',
                                'action': parts[1].strip()
                            })
        
        # Sort by timestamp (newest first)
        logs.sort(key=lambda x: x['timestamp'], reverse=True)
        
        return jsonify({
            'status': 'success',
            'hostname': hostname,
            'logs': logs[:50],  # Return latest 50
            'count': len(logs)
        }), 200
    
    except Exception as e:
        logger.error(f"Error getting activity logs for {hostname}: {str(e)}")
        return jsonify({'status': 'error', 'message': str(e)}), 500


@app.errorhandler(413)
def request_entity_too_large(error):
    """Handle file size limit exceeded"""
    return jsonify({
        'status': 'error',
        'message': f'File too large. Maximum size: {MAX_FILE_SIZE / (1024*1024):.0f}MB'
    }), 413


@app.errorhandler(404)
def not_found(error):
    """Handle 404 errors"""
    return jsonify({'status': 'error', 'message': 'Endpoint not found'}), 404


@app.errorhandler(500)
def internal_error(error):
    """Handle 500 errors"""
    logger.error(f"Internal server error: {str(error)}")
    return jsonify({'status': 'error', 'message': 'Internal server error'}), 500


@app.route('/<path:path>', methods=['GET'])
def serve_static(path):
    """Serve static files from React dist folder, with SPA fallback for client-side routing"""
    react_dist = os.path.join(os.getcwd(), 'frontend', 'dist')
    file_path = os.path.join(react_dist, path)
    
    # Check if file exists (assets, CSS, JS, etc.)
    if os.path.exists(file_path) and os.path.isfile(file_path):
        return send_from_directory(react_dist, path)
    
    # For all other routes, serve index.html (React Router handles them)
    # This allows client-side routing to work (/agents, /dashboard, etc.)
    index_path = os.path.join(react_dist, 'index.html')
    if os.path.exists(index_path):
        return send_from_directory(react_dist, 'index.html')
    
    return jsonify({'status': 'error', 'message': 'Frontend not found'}), 404


if __name__ == '__main__':
    logger.info("Starting Monitoring Data Collection API Server...")
    logger.info(f"Data will be stored in: {UPLOAD_FOLDER}")
    
    # Run Flask app
    # For production, use a production WSGI server like gunicorn
    app.run(
        host='0.0.0.0',  # Listen on all interfaces
        port=5000,
        debug=False,     # Set to True for development only
        threaded=True    # Enable multithreading
    )

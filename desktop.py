import webview
import threading
import time
import sys
import os
import socket
from flask import Flask, send_from_directory
from flask_cors import CORS

# Get base path for bundled app
def get_base_path():
    if getattr(sys, 'frozen', False):
        return sys._MEIPASS
    return os.path.dirname(__file__)

sys.path.insert(0, get_base_path())

# Import backend app
from backend.app import app as backend_app

# Create new Flask app for production
production_app = Flask(__name__)
CORS(production_app, resources={r"/api/*": {"origins": "*"}})

@production_app.after_request
def after_request(response):
    response.headers['Access-Control-Allow-Origin'] = '*'
    response.headers['Access-Control-Allow-Headers'] = 'Content-Type,Authorization'
    response.headers['Access-Control-Allow-Methods'] = 'GET,POST,DELETE,OPTIONS'
    return response

# Copy all backend routes
for rule in backend_app.url_map.iter_rules():
    if rule.endpoint != 'static':
        production_app.add_url_rule(
            rule.rule,
            rule.endpoint,
            backend_app.view_functions[rule.endpoint],
            methods=rule.methods
        )

# Serve static files (CSS, JS)
@production_app.route('/static/css/<path:filename>')
def serve_css(filename):
    build_dir = os.path.join(get_base_path(), 'frontend', 'build', 'static', 'css')
    print(f'Serving CSS: {filename} from {build_dir}')
    return send_from_directory(build_dir, filename)

@production_app.route('/static/js/<path:filename>')
def serve_js(filename):
    build_dir = os.path.join(get_base_path(), 'frontend', 'build', 'static', 'js')
    print(f'Serving JS: {filename} from {build_dir}')
    return send_from_directory(build_dir, filename)

# Serve React build files
@production_app.route('/', defaults={'path': ''})
@production_app.route('/<path:path>')
def serve(path):
    build_dir = os.path.join(get_base_path(), 'frontend', 'build')
    
    if path != "" and os.path.exists(os.path.join(build_dir, path)):
        return send_from_directory(build_dir, path)
    else:
        return send_from_directory(build_dir, 'index.html')

def is_port_in_use(port):
    with socket.socket(socket.AF_INET, socket.SOCK_STREAM) as s:
        return s.connect_ex(('localhost', port)) == 0

def wait_for_react():
    print('Waiting for React to start...')
    for i in range(40):
        for port in [3000, 3001, 3002, 3003, 3004, 3005]:
            if is_port_in_use(port):
                print(f'React started on port {port}')
                return port
        time.sleep(0.5)
    return None

def start_flask():
    if getattr(sys, 'frozen', False):
        print('Starting production Flask server...')
        print(f'Base path: {get_base_path()}')
        production_app.run(port=5002, debug=False, use_reloader=False, host='127.0.0.1', threaded=True)
    else:
        backend_app.run(port=5002, debug=False, use_reloader=False, host='127.0.0.1')

if __name__ == '__main__':
    flask_thread = threading.Thread(target=start_flask, daemon=True)
    flask_thread.start()
    
    # Check if running from source (dev mode) or bundled (exe)
    if getattr(sys, 'frozen', False):
        # Production mode - serve built React files
        time.sleep(2)
        url = 'http://127.0.0.1:5002'
    else:
        # Development mode - wait for React dev server
        port = wait_for_react()
        if port:
            url = f'http://localhost:{port}'
        else:
            url = 'http://127.0.0.1:5002'
    
    webview.create_window(
        'Crypt Lock', 
        url, 
        width=1200, 
        height=800
    )
    
    webview.start(debug=False)

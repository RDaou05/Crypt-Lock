import webview
import threading
import time
import sys
import os
import socket

sys.path.insert(0, os.path.dirname(__file__))
from backend.app import app

def start_flask():
    app.run(port=5002, debug=False, use_reloader=False, host='127.0.0.1')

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
    return 3000

if __name__ == '__main__':
    flask_thread = threading.Thread(target=start_flask, daemon=True)
    flask_thread.start()
    
    port = wait_for_react()
    
    window = webview.create_window(
        'Crypt Lock', 
        f'http://localhost:{port}', 
        width=1200, 
        height=800
    )
    
    webview.start(debug=False)

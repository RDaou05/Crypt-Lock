import webview
import threading
import time
import sys
import os

sys.path.insert(0, os.path.dirname(__file__))
from backend.app import app

def start_flask():
    app.run(port=5000, debug=False, use_reloader=False)

if __name__ == '__main__':
    flask_thread = threading.Thread(target=start_flask, daemon=True)
    flask_thread.start()
    time.sleep(2)
    
    webview.create_window('Crypt Lock', 'http://localhost:3000', width=1200, height=800)
    webview.start()

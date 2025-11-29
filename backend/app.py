from flask import Flask, request, jsonify
from flask_cors import CORS
from cryptography.fernet import Fernet
import firebase_admin
from firebase_admin import credentials, firestore
import base64
import os
import hashlib

app = Flask(__name__)

# Complete CORS setup
CORS(app, 
     origins=["http://localhost:3000", "http://127.0.0.1:3000"],
     methods=["GET", "POST", "DELETE", "OPTIONS"],
     allow_headers=["Content-Type", "Authorization"],
     supports_credentials=True)

@app.before_request
def handle_preflight():
    if request.method == "OPTIONS":
        response = jsonify({})
        origin = request.headers.get('Origin')
        if origin in ['http://localhost:3000', 'http://127.0.0.1:3000']:
            response.headers['Access-Control-Allow-Origin'] = origin
        response.headers['Access-Control-Allow-Headers'] = 'Content-Type,Authorization'
        response.headers['Access-Control-Allow-Methods'] = 'GET,POST,DELETE,OPTIONS'
        response.headers['Access-Control-Allow-Credentials'] = 'true'
        return response

@app.after_request
def after_request(response):
    origin = request.headers.get('Origin')
    if origin in ['http://localhost:3000', 'http://127.0.0.1:3000']:
        response.headers['Access-Control-Allow-Origin'] = origin
    response.headers['Access-Control-Allow-Headers'] = 'Content-Type,Authorization'
    response.headers['Access-Control-Allow-Methods'] = 'GET,POST,DELETE,OPTIONS'
    response.headers['Access-Control-Allow-Credentials'] = 'true'
    return response

# Initialize Firebase (skip if no valid key)
try:
    firebase_key_path = os.path.join(os.path.dirname(__file__), 'firebase-key.json')
    cred = credentials.Certificate(firebase_key_path)
    firebase_admin.initialize_app(cred)
    db = firestore.client()
except:
    db = None

def get_cipher(user_key):
    key = base64.urlsafe_b64encode(user_key.encode().ljust(32)[:32])
    return Fernet(key)

@app.route('/api/encrypt', methods=['POST'])
def encrypt_password():
    data = request.json
    cipher = get_cipher(data['userKey'])
    encrypted = cipher.encrypt(data['password'].encode()).decode()
    return jsonify({'encrypted': encrypted})

@app.route('/api/decrypt', methods=['POST'])
def decrypt_password():
    data = request.json
    cipher = get_cipher(data['userKey'])
    decrypted = cipher.decrypt(data['encrypted'].encode()).decode()
    return jsonify({'decrypted': decrypted})

@app.route('/api/passwords', methods=['POST'])
def save_password():
    if not db:
        return jsonify({'error': 'Firebase not configured'}), 500
    data = request.json
    doc_ref = db.collection('passwords').document()
    doc_ref.set({
        'userId': data['userId'],
        'website': data['website'],
        'username': data['username'],
        'password': data['password'],
        'createdAt': firestore.SERVER_TIMESTAMP
    })
    return jsonify({'id': doc_ref.id, 'success': True})

@app.route('/api/passwords/<user_id>', methods=['GET'])
def get_passwords(user_id):
    if not db:
        return jsonify([])
    passwords = []
    docs = db.collection('passwords').where('userId', '==', user_id).stream()
    for doc in docs:
        password_data = doc.to_dict()
        password_data['id'] = doc.id
        passwords.append(password_data)
    return jsonify(passwords)

@app.route('/api/passwords/<password_id>', methods=['DELETE'])
def delete_password(password_id):
    if not db:
        return jsonify({'error': 'Firebase not configured'}), 500
    db.collection('passwords').document(password_id).delete()
    return jsonify({'success': True})

@app.route('/api/set-master-key', methods=['POST'])
def set_master_key():
    if not db:
        return jsonify({'error': 'Firebase not configured'}), 500
    data = request.json
    user_id = data['userId']
    master_key = data['masterKey']
    
    hashed = hashlib.sha256(master_key.encode()).hexdigest()
    
    db.collection('master_keys').document(user_id).set({
        'hash': hashed
    })
    return jsonify({'success': True})

@app.route('/api/verify-master-key', methods=['POST'])
def verify_master_key():
    if not db:
        return jsonify({'valid': False}), 500
    data = request.json
    user_id = data['userId']
    master_key = data['masterKey']
    
    hashed = hashlib.sha256(master_key.encode()).hexdigest()
    
    doc = db.collection('master_keys').document(user_id).get()
    if doc.exists:
        stored_hash = doc.to_dict().get('hash')
        return jsonify({'valid': hashed == stored_hash})
    return jsonify({'valid': False})

@app.route('/api/master-key-exists/<user_id>', methods=['GET'])
def master_key_exists(user_id):
    if not db:
        return jsonify({'exists': False})
    doc = db.collection('master_keys').document(user_id).get()
    return jsonify({'exists': doc.exists})

if __name__ == '__main__':
    app.run(debug=True, port=5002, host='127.0.0.1')
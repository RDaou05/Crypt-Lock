import React, { useState, useEffect } from 'react';
import axios from 'axios';
import PasswordForm from './PasswordForm';
import PasswordList from './PasswordList';
import './Dashboard.css';

const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000';

function Dashboard({ user, onLogout }) {
  const [passwords, setPasswords] = useState([]);
  const [masterKey, setMasterKey] = useState('');
  const [showForm, setShowForm] = useState(false);

  useEffect(() => {
    if (masterKey) {
      loadPasswords();
    }
  }, [masterKey]);

  const loadPasswords = async () => {
    try {
      const response = await axios.get(`${API_URL}/api/passwords/${user.uid}`);
      setPasswords(response.data);
    } catch (error) {
      console.error('Error loading passwords:', error);
    }
  };

  const handleAddPassword = async (website, username, password) => {
    try {
      const encrypted = await axios.post(`${API_URL}/api/encrypt`, {
        password,
        userKey: masterKey
      });

      await axios.post(`${API_URL}/api/passwords`, {
        userId: user.uid,
        website,
        username,
        password: encrypted.data.encrypted
      });

      loadPasswords();
      setShowForm(false);
    } catch (error) {
      console.error('Error adding password:', error);
    }
  };

  const handleDeletePassword = async (id) => {
    try {
      await axios.delete(`${API_URL}/api/passwords/${id}`);
      loadPasswords();
    } catch (error) {
      console.error('Error deleting password:', error);
    }
  };

  const handleDecrypt = async (encrypted) => {
    try {
      const response = await axios.post(`${API_URL}/api/decrypt`, {
        encrypted,
        userKey: masterKey
      });
      return response.data.decrypted;
    } catch (error) {
      return 'Decryption failed';
    }
  };

  if (!masterKey) {
    return (
      <div className="master-key-container">
        <div className="master-key-box">
          <h2>🔑 Enter Master Key</h2>
          <p>This key encrypts your passwords</p>
          <input
            type="password"
            placeholder="Master Key"
            onKeyPress={(e) => {
              if (e.key === 'Enter' && e.target.value) {
                setMasterKey(e.target.value);
              }
            }}
          />
          <button onClick={onLogout}>Logout</button>
        </div>
      </div>
    );
  }

  return (
    <div className="dashboard">
      <div className="header">
        <h1>🔐 Crypt Lock</h1>
        <div className="header-actions">
          <span>{user.email}</span>
          <button onClick={onLogout}>Logout</button>
        </div>
      </div>

      <div className="content">
        <div className="actions">
          <button className="add-btn" onClick={() => setShowForm(!showForm)}>
            {showForm ? 'Cancel' : '+ Add Password'}
          </button>
        </div>

        {showForm && <PasswordForm onSubmit={handleAddPassword} />}
        <PasswordList
          passwords={passwords}
          onDelete={handleDeletePassword}
          onDecrypt={handleDecrypt}
        />
      </div>
    </div>
  );
}

export default Dashboard;

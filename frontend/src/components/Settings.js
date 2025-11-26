import React, { useState } from 'react';
import { MdClose, MdEmail, MdLock, MdVpnKey, MdDeleteForever } from 'react-icons/md';
import './Settings.css';

function Settings({ user, onClose, onLogout }) {
  const [activeTab, setActiveTab] = useState('account');

  return (
    <div className="settings-overlay">
      <div className="settings-modal">
        <div className="settings-header">
          <h2>Settings</h2>
          <button className="close-btn" onClick={onClose}>
            <MdClose />
          </button>
        </div>

        <div className="settings-tabs">
          <button 
            className={activeTab === 'account' ? 'active' : ''} 
            onClick={() => setActiveTab('account')}
          >
            <MdEmail /> Account
          </button>
          <button 
            className={activeTab === 'security' ? 'active' : ''} 
            onClick={() => setActiveTab('security')}
          >
            <MdLock /> Security
          </button>
        </div>

        <div className="settings-content">
          {activeTab === 'account' && (
            <div className="settings-section">
              <div className="setting-item">
                <label>Email</label>
                <input type="email" value={user.email} disabled />
              </div>
              <div className="setting-item danger-zone">
                <h3><MdDeleteForever /> Danger Zone</h3>
                <button className="danger-btn">Delete Account</button>
              </div>
            </div>
          )}

          {activeTab === 'security' && (
            <div className="settings-section">
              <div className="setting-item">
                <label><MdVpnKey /> Change Master Password</label>
                <button className="secondary-btn">Update Master Password</button>
              </div>
              <div className="setting-item">
                <label><MdLock /> Change Account Password</label>
                <button className="secondary-btn">Update Password</button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default Settings;

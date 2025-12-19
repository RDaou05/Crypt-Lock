import React, { useState } from 'react';
import { MdClose, MdEmail, MdLock, MdVpnKey, MdDeleteForever } from 'react-icons/md';
import { deleteUser } from 'firebase/auth';
import axios from 'axios';
import './Settings.css';

function Settings({ user, onClose, onLogout }) {
  const [activeTab, setActiveTab] = useState('account');
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [deleteError, setDeleteError] = useState('');

  const handleDeleteAccount = async () => {
    try {
      // Delete all passwords from Firestore
      const response = await axios.delete(`${process.env.REACT_APP_API_URL}/api/user/${user.uid}`);
      
      // Delete Firebase Auth account
      await deleteUser(user);
      
      // Logout
      onLogout();
    } catch (error) {
      console.error('Delete account error:', error);
      setDeleteError('Failed to delete account. Please try again.');
    }
  };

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
                {!showDeleteConfirm ? (
                  <button className="danger-btn" onClick={() => setShowDeleteConfirm(true)}>
                    Delete Account
                  </button>
                ) : (
                  <div className="delete-confirm">
                    <p>Are you sure? This will permanently delete all your passwords and account data.</p>
                    {deleteError && <p className="error">{deleteError}</p>}
                    <div className="delete-actions">
                      <button className="cancel-btn" onClick={() => { setShowDeleteConfirm(false); setDeleteError(''); }}>
                        Cancel
                      </button>
                      <button className="danger-btn" onClick={handleDeleteAccount}>
                        Yes, Delete Everything
                      </button>
                    </div>
                  </div>
                )}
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

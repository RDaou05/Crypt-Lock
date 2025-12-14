import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { MdLock, MdAdd, MdSearch, MdSettings, MdLogout, MdKey, MdShield, MdSecurity, MdDashboard } from 'react-icons/md';
import PasswordForm from './PasswordForm';
import PasswordList from './PasswordList';
import Settings from './Settings';
import SecurityDashboard from './SecurityDashboard';
import './Dashboard.css';
import './DeleteModal.css';

const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:5001';

function Dashboard({ user, onLogout }) {
  const [passwords, setPasswords] = useState([]);
  const [masterKey, setMasterKey] = useState('');
  const [tempMasterKey, setTempMasterKey] = useState('');
  const [isSettingMasterKey, setIsSettingMasterKey] = useState(false);
  const [confirmKey, setConfirmKey] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [editingPassword, setEditingPassword] = useState(null);
  const [deleteConfirm, setDeleteConfirm] = useState(null);
  const [error, setError] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [showSettings, setShowSettings] = useState(false);
  const [currentView, setCurrentView] = useState('passwords');
  const [securityStats, setSecurityStats] = useState({ weak: 0, reused: 0, breached: 0 });

  useEffect(() => {
    checkMasterKeyExists();
  }, []);

  useEffect(() => {
    if (masterKey) {
      loadPasswords();
    }
  }, [masterKey]);

  useEffect(() => {
    if (passwords.length > 0 && masterKey) {
      updateSecurityStats();
    }
  }, [passwords, masterKey]);

  const updateSecurityStats = async () => {
    const weak = await getWeakPasswords();
    const reused = checkPasswordReuse();
    setSecurityStats({ weak, reused, breached: 0 });
  };

  const checkMasterKeyExists = async () => {
    try {
      console.log('Checking master key for user:', user.uid);
      const response = await axios.get(`${API_URL}/api/master-key-exists/${user.uid}`);
      console.log('Master key exists response:', response.data);
      setIsSettingMasterKey(!response.data.exists);
    } catch (error) {
      console.error('Error checking master key:', error);
      setIsSettingMasterKey(true);
    }
  };

  const handleSetMasterKey = async () => {
    if (tempMasterKey.length < 8) {
      setError('Master password must be at least 8 characters');
      return;
    }
    if (tempMasterKey !== confirmKey) {
      setError('Passwords do not match');
      return;
    }

    try {
      await axios.post(`${API_URL}/api/set-master-key`, {
        userId: user.uid,
        masterKey: tempMasterKey
      });
      setMasterKey(tempMasterKey);
      setIsSettingMasterKey(false);
      setError('');
    } catch (error) {
      setError('Failed to set master password');
    }
  };

  const handleVerifyMasterKey = async () => {
    try {
      const response = await axios.post(`${API_URL}/api/verify-master-key`, {
        userId: user.uid,
        masterKey: tempMasterKey
      });
      if (response.data.valid) {
        setMasterKey(tempMasterKey);
        setError('');
      } else {
        setError('Invalid master password');
      }
    } catch (error) {
      setError('Invalid master password');
    }
  };

  const loadPasswords = async () => {
    try {
      const response = await axios.get(`${API_URL}/api/passwords/${user.uid}`);
      const sorted = response.data.sort((a, b) => {
        const dateA = a.createdAt?.seconds || 0;
        const dateB = b.createdAt?.seconds || 0;
        return dateB - dateA;
      });
      setPasswords(sorted);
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

      if (editingPassword) {
        await axios.delete(`${API_URL}/api/passwords/${editingPassword.id}`);
      }

      const response = await axios.post(`${API_URL}/api/passwords`, {
        userId: user.uid,
        website,
        username,
        password: encrypted.data.encrypted
      });

      // Add new password to top of list immediately
      const newPassword = {
        id: response.data.id,
        userId: user.uid,
        website,
        username,
        password: encrypted.data.encrypted,
        createdAt: { seconds: Date.now() / 1000 }
      };
      
      setPasswords([newPassword, ...passwords.filter(p => p.id !== editingPassword?.id)]);
      
      // Clear validation cache if website URL changed
      if (editingPassword && editingPassword.website !== website) {
        setDecryptedCache({});
      }
      
      setShowForm(false);
      setEditingPassword(null);
    } catch (error) {
      console.error('Error saving password:', error);
      alert('Failed to save password');
    }
  };

  const handleEditPassword = async (item) => {
    try {
      const decrypted = await handleDecrypt(item.password);
      setEditingPassword({ ...item, decryptedPassword: decrypted });
      setShowForm(true);
    } catch (error) {
      alert('Failed to decrypt password for editing');
    }
  };

  const handleDeletePassword = async (id) => {
    try {
      await axios.delete(`${API_URL}/api/passwords/${id}`);
      setPasswords(passwords.filter(p => p.id !== id));
      setDeleteConfirm(null);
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
      return 'Wrong master password';
    }
  };

  const calculatePasswordStrength = (password) => {
    let strength = 0;
    if (password.length >= 8) strength++;
    if (password.length >= 12) strength++;
    if (/[a-z]/.test(password) && /[A-Z]/.test(password)) strength++;
    if (/\d/.test(password)) strength++;
    if (/[^a-zA-Z0-9]/.test(password)) strength++;
    return strength;
  };

  const checkPasswordReuse = () => {
    const passwordMap = {};
    passwords.forEach(p => {
      if (passwordMap[p.password]) {
        passwordMap[p.password]++;
      } else {
        passwordMap[p.password] = 1;
      }
    });
    return Object.values(passwordMap).filter(count => count > 1).length;
  };

  const getWeakPasswords = async () => {
    const weak = [];
    for (const item of passwords) {
      try {
        const decrypted = await handleDecrypt(item.password);
        const strength = calculatePasswordStrength(decrypted);
        if (strength < 3) {
          weak.push(item);
        }
      } catch (e) {}
    }
    return weak.length;
  };

  const [decryptedCache, setDecryptedCache] = useState({});

  const filteredPasswords = passwords.filter(p => {
    const searchLower = searchTerm.toLowerCase();
    
    // Search by website and username
    if (p.website?.toLowerCase().includes(searchLower) ||
        p.username?.toLowerCase().includes(searchLower)) {
      return true;
    }
    
    // Search by decrypted password
    if (decryptedCache[p.id]) {
      return decryptedCache[p.id].toLowerCase().includes(searchLower);
    }
    
    return false;
  });

  useEffect(() => {
    if (searchTerm && masterKey) {
      const decryptForSearch = async () => {
        const cache = {};
        for (const p of passwords) {
          try {
            const decrypted = await handleDecrypt(p.password);
            cache[p.id] = decrypted;
          } catch (e) {}
        }
        setDecryptedCache(cache);
      };
      decryptForSearch();
    }
  }, [searchTerm, passwords, masterKey]);

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.ctrlKey && e.key === 'l') {
        e.preventDefault();
        handleLock();
      }
    };

    const handleMouseButtons = (e) => {
      if (e.button === 3 || e.button === 4) {
        e.preventDefault();
        return false;
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('mousedown', handleMouseButtons);
    window.addEventListener('mouseup', handleMouseButtons);

    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('mousedown', handleMouseButtons);
      window.removeEventListener('mouseup', handleMouseButtons);
    };
  }, []);

  const handleLock = () => {
    setMasterKey('');
    setPasswords([]);
    setDecryptedCache({});
    setSearchTerm('');
    setCurrentView('passwords');
  };

  if (!masterKey) {
    return (
      <div className="master-key-container">
        <div className="master-key-box">
          <h2><MdKey /> {isSettingMasterKey ? 'Create Master Password' : 'Enter Master Password'}</h2>
          <p>{isSettingMasterKey ? 'This encrypts all your passwords' : 'Unlock your vault'}</p>
          
          {error && <div className="error">{error}</div>}
          
          <input
            type="password"
            placeholder="Master Password"
            value={tempMasterKey}
            onChange={(e) => setTempMasterKey(e.target.value)}
            onKeyPress={(e) => {
              if (e.key === 'Enter' && tempMasterKey) {
                isSettingMasterKey ? (confirmKey && handleSetMasterKey()) : handleVerifyMasterKey();
              }
            }}
          />
          
          {isSettingMasterKey && (
            <input
              type="password"
              placeholder="Confirm Master Password"
              value={confirmKey}
              onChange={(e) => setConfirmKey(e.target.value)}
              onKeyPress={(e) => {
                if (e.key === 'Enter' && confirmKey) {
                  handleSetMasterKey();
                }
              }}
            />
          )}
          
          <button onClick={isSettingMasterKey ? handleSetMasterKey : handleVerifyMasterKey}>
            {isSettingMasterKey ? 'Create' : 'Unlock'}
          </button>
          <button className="logout-btn" onClick={onLogout}>Logout</button>
        </div>
      </div>
    );
  }

  return (
    <div className="dashboard">
      <div className="topbar">
        <div className="topbar-left">
          <div className="logo">
            <MdLock />
            Crypt Lock
          </div>
          {currentView === 'passwords' && (
            <div className="topbar-search">
              <MdSearch />
              <input
                type="text"
                placeholder="Search passwords..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
          )}
        </div>
        
        <div className="topbar-right">
          <div className="user-info">
            <div className="user-avatar">{user.email[0].toUpperCase()}</div>
            <span className="user-email">{user.email}</span>
          </div>
          <button className="icon-btn" onClick={() => setCurrentView('security')} title="Security Dashboard">
            <MdSecurity />
          </button>
          <button className="icon-btn" onClick={() => setShowSettings(true)}>
            <MdSettings />
          </button>
          <button className="icon-btn" onClick={onLogout}>
            <MdLogout />
          </button>
        </div>
      </div>

      <div className="main-container">
        <div className="sidebar-nav">
          <div className="nav-items">
            <button 
              className={currentView === 'passwords' ? 'nav-item active' : 'nav-item'}
              onClick={() => setCurrentView('passwords')}
            >
              <MdKey /> Passwords
            </button>
            <button 
              className={currentView === 'security' ? 'nav-item active' : 'nav-item'}
              onClick={() => setCurrentView('security')}
            >
              <MdSecurity /> Security
            </button>
          </div>
          <div className="sidebar-footer">
            <button className="sidebar-lock" onClick={handleLock} title="Lock (Ctrl+L)">
              <MdLock />
            </button>
          </div>
        </div>

        <div className="content-area">
          {currentView === 'passwords' ? (
            <>
              <div className="content-header">
                <h1>My Passwords</h1>
                <button className="add-btn" onClick={() => setShowForm(!showForm)}>
                  <MdAdd /> {showForm ? 'Cancel' : 'New Password'}
                </button>
              </div>

              <div className="stats-grid">
                <div className="stat-card">
                  <div className="stat-header">
                    <MdKey />
                    Total Passwords
                  </div>
                  <div className="stat-value">{passwords.length}</div>
                </div>
                <div className="stat-card">
                  <div className="stat-header">
                    <MdShield />
                    Weak Passwords
                  </div>
                  <div className="stat-value" style={{color: securityStats.weak > 0 ? '#ff6b6b' : '#4ade80'}}>{securityStats.weak}</div>
                </div>
                <div className="stat-card">
                  <div className="stat-header">
                    <MdShield />
                    Reused Passwords
                  </div>
                  <div className="stat-value" style={{color: securityStats.reused > 0 ? '#ff6b6b' : '#4ade80'}}>{securityStats.reused}</div>
                </div>
              </div>

              {showForm && <PasswordForm onSubmit={handleAddPassword} onCancel={() => { setShowForm(false); setEditingPassword(null); }} editData={editingPassword} />}
              
              <PasswordList
                passwords={filteredPasswords}
                onDelete={(item) => setDeleteConfirm(item)}
                onDecrypt={handleDecrypt}
                onEdit={handleEditPassword}
              />
            </>
          ) : (
            <SecurityDashboard passwords={passwords} onDecrypt={handleDecrypt} />
          )}
        </div>
      </div>

      {showSettings && <Settings user={user} onClose={() => setShowSettings(false)} onLogout={onLogout} />}
      
      {deleteConfirm && (
        <div className="delete-modal-overlay" onClick={() => setDeleteConfirm(null)}>
          <div className="delete-modal" onClick={(e) => e.stopPropagation()}>
            <h3>Delete Password?</h3>
            <p>Are you sure you want to delete the password for <strong>{deleteConfirm.website}</strong>?</p>
            <div className="delete-modal-actions">
              <button className="btn-cancel" onClick={() => setDeleteConfirm(null)}>Cancel</button>
              <button className="btn-delete" onClick={() => handleDeletePassword(deleteConfirm.id)}>Delete</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default Dashboard;

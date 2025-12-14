import React, { useState, useEffect } from 'react';
import { MdClose } from 'react-icons/md';
import './PasswordForm.css';

function PasswordForm({ onSubmit, onCancel, editData }) {
  const [website, setWebsite] = useState(editData?.website || '');
  const [username, setUsername] = useState(editData?.username || '');
  const [password, setPassword] = useState(editData?.decryptedPassword || '');

  useEffect(() => {
    if (editData) {
      setWebsite(editData.website || '');
      setUsername(editData.username || '');
      setPassword(editData.decryptedPassword || '');
    }
  }, [editData]);

  const handleSubmit = (e) => {
    e.preventDefault();
    onSubmit(website, username, password);
    setWebsite('');
    setUsername('');
    setPassword('');
  };

  return (
    <div className="password-form-overlay" onClick={onCancel}>
      <div className="password-form-modal" onClick={(e) => e.stopPropagation()}>
        <div className="password-form-header">
          <h2>{editData ? 'Edit Password' : 'Add New Password'}</h2>
          <button className="password-form-close" onClick={onCancel}>
            <MdClose />
          </button>
        </div>
        <form className="password-form" onSubmit={handleSubmit}>
          <div className="form-group">
            <label>Website</label>
            <input
              type="text"
              placeholder="e.g. google.com"
              value={website}
              onChange={(e) => setWebsite(e.target.value)}
              required
            />
          </div>
          <div className="form-group">
            <label>Username / Email</label>
            <input
              type="text"
              placeholder="your@email.com"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              required
            />
          </div>
          <div className="form-group">
            <label>Password</label>
            <input
              type="password"
              placeholder="Enter password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>
          <div className="form-actions">
            <button type="button" className="btn-secondary" onClick={onCancel}>Cancel</button>
            <button type="submit" className="btn-primary">{editData ? 'Update Password' : 'Save Password'}</button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default PasswordForm;

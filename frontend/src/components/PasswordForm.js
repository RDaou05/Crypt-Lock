import React, { useState } from 'react';
import './PasswordForm.css';

function PasswordForm({ onSubmit }) {
  const [website, setWebsite] = useState('');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    onSubmit(website, username, password);
    setWebsite('');
    setUsername('');
    setPassword('');
  };

  return (
    <form className="password-form" onSubmit={handleSubmit}>
      <input
        type="text"
        placeholder="Website"
        value={website}
        onChange={(e) => setWebsite(e.target.value)}
        required
      />
      <input
        type="text"
        placeholder="Username/Email"
        value={username}
        onChange={(e) => setUsername(e.target.value)}
        required
      />
      <input
        type="password"
        placeholder="Password"
        value={password}
        onChange={(e) => setPassword(e.target.value)}
        required
      />
      <button type="submit">Save Password</button>
    </form>
  );
}

export default PasswordForm;

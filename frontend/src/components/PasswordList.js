import React, { useState } from 'react';
import { MdVisibility, MdVisibilityOff, MdDelete, MdContentCopy } from 'react-icons/md';
import './PasswordList.css';

function PasswordList({ passwords, onDelete, onDecrypt }) {
  const [revealed, setRevealed] = useState({});

  const toggleReveal = async (id, encrypted) => {
    if (revealed[id]) {
      setRevealed({ ...revealed, [id]: null });
    } else {
      const decrypted = await onDecrypt(encrypted);
      setRevealed({ ...revealed, [id]: decrypted });
    }
  };

  if (passwords.length === 0) {
    return <div className="empty">No passwords saved yet</div>;
  }

  return (
    <div className="password-list">
      {passwords.map((item) => (
        <div key={item.id} className="password-item">
          <div className="password-info">
            <h3>{item.website}</h3>
            <p>{item.username}</p>
            <div className="password-field">
              <span>{revealed[item.id] || '••••••••'}</span>
              <button onClick={() => toggleReveal(item.id, item.password)}>
                {revealed[item.id] ? <MdVisibilityOff /> : <MdVisibility />}
              </button>
            </div>
          </div>
          <button className="delete-btn" onClick={() => onDelete(item.id)}>
            <MdDelete />
          </button>
        </div>
      ))}
    </div>
  );
}

export default PasswordList;

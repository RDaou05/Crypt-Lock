import React, { useState, useEffect } from 'react';
import { MdVisibility, MdVisibilityOff, MdDelete, MdContentCopy, MdLanguage, MdEdit } from 'react-icons/md';
import './PasswordList.css';

function PasswordList({ passwords, onDelete, onDecrypt, onEdit }) {
  const [revealed, setRevealed] = useState({});
  const [imageErrors, setImageErrors] = useState({});
  const [validDomains, setValidDomains] = useState({});

  useEffect(() => {
    passwords.forEach(async (item) => {
      const domain = getWebsiteDomain(item.website);
      if (domain) {
        // Check if we need to revalidate
        if (validDomains[item.id] === undefined) {
          try {
            const response = await fetch(`https://${domain}`, { 
              method: 'HEAD', 
              mode: 'no-cors',
              cache: 'no-cache'
            });
            setValidDomains(prev => ({ ...prev, [item.id]: true }));
          } catch {
            setValidDomains(prev => ({ ...prev, [item.id]: false }));
          }
        }
      } else {
        setValidDomains(prev => ({ ...prev, [item.id]: false }));
      }
    });
  }, [passwords]);

  const getWebsiteDomain = (website) => {
    try {
      let url = website;
      if (!url.startsWith('http')) {
        url = 'https://' + url;
      }
      const hostname = new URL(url).hostname.replace('www.', '');
      // Check if it's a valid domain (has a TLD)
      const validTLDs = ['.com', '.org', '.net', '.edu', '.gov', '.io', '.co', '.ai', '.app', '.dev'];
      const hasValidTLD = validTLDs.some(tld => hostname.endsWith(tld));
      return hasValidTLD ? hostname : null;
    } catch {
      return null;
    }
  };

  const getColorFromString = (str) => {
    let hash = 0;
    for (let i = 0; i < str.length; i++) {
      hash = str.charCodeAt(i) + ((hash << 5) - hash);
    }
    const colors = ['#667eea', '#764ba2', '#f093fb', '#4facfe', '#43e97b', '#fa709a', '#fee140', '#30cfd0'];
    return colors[Math.abs(hash) % colors.length];
  };

  const handleImageError = (id) => {
    setImageErrors(prev => ({ ...prev, [id]: true }));
  };

  const handleImageLoad = (e, id) => {
    // Check if it's Google's default globe icon (16x16 or very small)
    if (e.target.naturalWidth <= 16 && e.target.naturalHeight <= 16) {
      setImageErrors(prev => ({ ...prev, [id]: true }));
    }
  };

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
      {passwords.map((item) => {
        const domain = getWebsiteDomain(item.website);
        const firstLetter = (item.website || 'W')[0].toUpperCase();
        const bgColor = getColorFromString(item.website || '');
        
        return (
          <div key={item.id} className="password-item">
          <div className="website-logo">
            {domain && validDomains[item.id] !== false && !imageErrors[item.id] ? (
              <img 
                src={`https://www.google.com/s2/favicons?domain=${domain}&sz=64`}
                alt={item.website}
                onError={() => handleImageError(item.id)}
                onLoad={(e) => handleImageLoad(e, item.id)}
              />
            ) : (
              <div className="logo-fallback-globe">
                <MdLanguage />
              </div>
            )}
          </div>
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
          <div className="password-actions">
            <button className="edit-btn" onClick={() => onEdit(item)}>
              <MdEdit />
            </button>
            <button className="delete-btn" onClick={() => onDelete(item)}>
              <MdDelete />
            </button>
          </div>
        </div>
        );
      })}
    </div>
  );
}

export default PasswordList;

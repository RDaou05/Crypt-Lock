import React, { useState, useEffect } from 'react';
import { MdWarning, MdError, MdRefresh, MdContentCopy, MdExpandMore, MdExpandLess } from 'react-icons/md';
import './SecurityDashboard.css';

function SecurityDashboard({ passwords, onDecrypt }) {
  const [analysis, setAnalysis] = useState({
    weak: [],
    reused: [],
    old: [],
    breached: []
  });
  const [loading, setLoading] = useState(true);
  const [generatedPassword, setGeneratedPassword] = useState('');
  const [passwordLength, setPasswordLength] = useState(16);
  const [includeSymbols, setIncludeSymbols] = useState(true);
  const [includeNumbers, setIncludeNumbers] = useState(true);
  const [includeUppercase, setIncludeUppercase] = useState(true);
  const [includeLowercase, setIncludeLowercase] = useState(true);
  const [expandedCard, setExpandedCard] = useState(null);

  useEffect(() => {
    analyzePasswords();
  }, []);

  const calculatePasswordStrength = (password) => {
    let strength = 0;
    if (password.length >= 8) strength++;
    if (password.length >= 12) strength++;
    if (/[a-z]/.test(password) && /[A-Z]/.test(password)) strength++;
    if (/\d/.test(password)) strength++;
    if (/[^a-zA-Z0-9]/.test(password)) strength++;
    return strength;
  };

  const checkPasswordReuse = (decryptedPasswords) => {
    const passwordMap = {};
    const reused = [];
    
    decryptedPasswords.forEach(({ item, decrypted }) => {
      if (!passwordMap[decrypted]) {
        passwordMap[decrypted] = [];
      }
      passwordMap[decrypted].push(item);
    });

    Object.values(passwordMap).forEach(items => {
      if (items.length > 1) {
        reused.push(...items);
      }
    });

    return reused;
  };

  const checkBreached = async (password) => {
    try {
      const crypto = window.crypto || window.msCrypto;
      const encoder = new TextEncoder();
      const data = encoder.encode(password);
      const hashBuffer = await crypto.subtle.digest('SHA-1', data);
      const hashArray = Array.from(new Uint8Array(hashBuffer));
      const hashHex = hashArray.map(b => b.toString(16).padStart(2, '0')).join('').toUpperCase();
      
      const prefix = hashHex.substring(0, 5);
      const suffix = hashHex.substring(5);
      
      const response = await fetch(`https://api.pwnedpasswords.com/range/${prefix}`);
      const text = await response.text();
      
      return text.split('\n').some(line => line.startsWith(suffix));
    } catch (error) {
      return false;
    }
  };

  const analyzePasswords = async () => {
    setLoading(true);
    const weak = [];
    const old = [];
    const breached = [];
    const decryptedPasswords = [];

    for (const item of passwords) {
      try {
        const decrypted = await onDecrypt(item.password);
        decryptedPasswords.push({ item, decrypted });
        
        const strength = calculatePasswordStrength(decrypted);
        if (strength < 3) {
          weak.push(item);
        }

        const createdDate = item.createdAt?.toDate ? item.createdAt.toDate() : new Date();
        const daysSinceCreated = (Date.now() - createdDate) / (1000 * 60 * 60 * 24);
        if (daysSinceCreated > 90) {
          old.push(item);
        }

        const isBreached = await checkBreached(decrypted);
        if (isBreached) {
          breached.push(item);
        }
      } catch (e) {}
    }

    const reused = checkPasswordReuse(decryptedPasswords);

    setAnalysis({ weak, reused, old, breached });
    setLoading(false);
  };

  const getScoreColor = () => {
    const total = analysis.weak.length + analysis.reused.length + analysis.breached.length;
    if (total === 0) return '#4ade80';
    if (total <= 2) return '#ffd700';
    return '#ff6b6b';
  };

  const getScoreText = () => {
    const total = analysis.weak.length + analysis.reused.length + analysis.breached.length;
    if (total === 0) return 'Excellent';
    if (total <= 2) return 'Good';
    return 'Needs Attention';
  };

  const generatePassword = () => {
    let charset = '';
    if (includeLowercase) charset += 'abcdefghijklmnopqrstuvwxyz';
    if (includeUppercase) charset += 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
    if (includeNumbers) charset += '0123456789';
    if (includeSymbols) charset += '!@#$%^&*()_+-=[]{}|;:,.<>?';
    
    let password = '';
    for (let i = 0; i < passwordLength; i++) {
      password += charset.charAt(Math.floor(Math.random() * charset.length));
    }
    setGeneratedPassword(password);
  };

  const copyToClipboard = () => {
    navigator.clipboard.writeText(generatedPassword);
  };

  return (
    <>
      {loading ? (
        <div className="security-loading">Analyzing passwords...</div>
      ) : (
        <div className="security-page">
          <div className="security-header-page">
            <h1>Security Dashboard</h1>
            <p>Monitor your password security and generate strong passwords</p>
          </div>

          <div className="security-grid">
            <div className="security-left">
              <div className="security-score-card">
                <div className="score-circle" style={{ borderColor: getScoreColor() }}>
                  <span style={{ color: getScoreColor() }}>{getScoreText()}</span>
                </div>
                <p>Overall Security Score</p>
              </div>

              <div className="password-generator">
                <h3>Password Generator</h3>
                <div className="generated-password">
                  <input type="text" value={generatedPassword} readOnly />
                  <button onClick={copyToClipboard} disabled={!generatedPassword}>
                    <MdContentCopy />
                  </button>
                </div>
                <div className="generator-options">
                  <div className="option-row">
                    <label>Length: {passwordLength}</label>
                    <input 
                      type="range" 
                      min="8" 
                      max="32" 
                      value={passwordLength} 
                      onChange={(e) => setPasswordLength(e.target.value)}
                    />
                  </div>
                  <div className="option-row">
                    <label>
                      <input type="checkbox" checked={includeUppercase} onChange={(e) => setIncludeUppercase(e.target.checked)} />
                      Uppercase (A-Z)
                    </label>
                  </div>
                  <div className="option-row">
                    <label>
                      <input type="checkbox" checked={includeLowercase} onChange={(e) => setIncludeLowercase(e.target.checked)} />
                      Lowercase (a-z)
                    </label>
                  </div>
                  <div className="option-row">
                    <label>
                      <input type="checkbox" checked={includeNumbers} onChange={(e) => setIncludeNumbers(e.target.checked)} />
                      Numbers (0-9)
                    </label>
                  </div>
                  <div className="option-row">
                    <label>
                      <input type="checkbox" checked={includeSymbols} onChange={(e) => setIncludeSymbols(e.target.checked)} />
                      Symbols (!@#$%)
                    </label>
                  </div>
                </div>
                <button className="generate-btn" onClick={generatePassword}>
                  <MdRefresh /> Generate Password
                </button>
              </div>
            </div>

            <div className="security-issues">
              <div className="issue-card" onClick={() => setExpandedCard(expandedCard === 'weak' ? null : 'weak')}>
                <div className="issue-header">
                  <div className="issue-title">
                    <MdError style={{ color: '#ff6b6b' }} />
                    <span>Weak Passwords</span>
                  </div>
                  {analysis.weak.length > 0 && (
                    <div className="issue-expand">
                      {expandedCard === 'weak' ? <MdExpandLess /> : <MdExpandMore />}
                    </div>
                  )}
                </div>
                <div className="issue-count">{analysis.weak.length}</div>
                {analysis.weak.length > 0 && expandedCard === 'weak' && (
                  <div className="issue-list">
                    {analysis.weak.map(item => (
                      <div key={item.id} className="issue-item">{item.website}</div>
                    ))}
                  </div>
                )}
              </div>

              <div className="issue-card" onClick={() => setExpandedCard(expandedCard === 'reused' ? null : 'reused')}>
                <div className="issue-header">
                  <div className="issue-title">
                    <MdWarning style={{ color: '#ffd700' }} />
                    <span>Reused Passwords</span>
                  </div>
                  {analysis.reused.length > 0 && (
                    <div className="issue-expand">
                      {expandedCard === 'reused' ? <MdExpandLess /> : <MdExpandMore />}
                    </div>
                  )}
                </div>
                <div className="issue-count">{analysis.reused.length}</div>
                {analysis.reused.length > 0 && expandedCard === 'reused' && (
                  <div className="issue-list">
                    {analysis.reused.map(item => (
                      <div key={item.id} className="issue-item">{item.website}</div>
                    ))}
                  </div>
                )}
              </div>

              <div className="issue-card" onClick={() => setExpandedCard(expandedCard === 'breached' ? null : 'breached')}>
                <div className="issue-header">
                  <div className="issue-title">
                    <MdError style={{ color: '#ff6b6b' }} />
                    <span>Breached Services</span>
                  </div>
                  {analysis.breached.length > 0 && (
                    <div className="issue-expand">
                      {expandedCard === 'breached' ? <MdExpandLess /> : <MdExpandMore />}
                    </div>
                  )}
                </div>
                <div className="issue-count">{analysis.breached.length}</div>
                {analysis.breached.length > 0 && expandedCard === 'breached' && (
                  <div className="issue-list">
                    {analysis.breached.map(item => (
                      <div key={item.id} className="issue-item">{item.website}</div>
                    ))}
                  </div>
                )}
              </div>

              <div className="issue-card" onClick={() => setExpandedCard(expandedCard === 'old' ? null : 'old')}>
                <div className="issue-header">
                  <div className="issue-title">
                    <MdWarning style={{ color: '#ffd700' }} />
                    <span>Old Passwords (90+ days)</span>
                  </div>
                  {analysis.old.length > 0 && (
                    <div className="issue-expand">
                      {expandedCard === 'old' ? <MdExpandLess /> : <MdExpandMore />}
                    </div>
                  )}
                </div>
                <div className="issue-count">{analysis.old.length}</div>
                {analysis.old.length > 0 && expandedCard === 'old' && (
                  <div className="issue-list">
                    {analysis.old.map(item => (
                      <div key={item.id} className="issue-item">{item.website}</div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

export default SecurityDashboard;

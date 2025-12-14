import React, { useState } from 'react';
import { MdLock, MdEmail } from 'react-icons/md';
import { sendPasswordResetEmail, sendEmailVerification, signInWithEmailAndPassword } from 'firebase/auth';
import { auth } from '../firebase';
import './Login.css';

function Login({ onLogin, onSignup }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [isSignup, setIsSignup] = useState(false);
  const [isForgotPassword, setIsForgotPassword] = useState(false);
  const [isVerificationScreen, setIsVerificationScreen] = useState(false);
  const [pendingEmail, setPendingEmail] = useState('');
  const [pendingPassword, setPendingPassword] = useState('');
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setMessage('');
    
    if (isSignup && password !== confirmPassword) {
      setError('Passwords do not match');
      return;
    }
    
    try {
      if (isSignup) {
        await onSignup(email, password);
        console.log('Signup successful, showing verification screen');
        setPendingEmail(email);
        setPendingPassword(password);
        setIsSignup(false);
        setIsVerificationScreen(true);
        setEmail('');
        setPassword('');
        setConfirmPassword('');
      } else {
        await onLogin(email, password);
      }
    } catch (err) {
      console.log('Error caught:', err.message);
      if (err.message && err.message.toLowerCase().includes('verify')) {
        console.log('Verification error detected, showing verification screen');
        setPendingEmail(email);
        setPendingPassword(password);
        setEmail('');
        setPassword('');
        setIsVerificationScreen(true);
      } else {
        console.log('Other error, showing error message');
        setError(err.message);
      }
    }
  };

  const handleForgotPassword = async (e) => {
    e.preventDefault();
    setError('');
    setMessage('');
    if (!email) {
      setError('Please enter your email address');
      return;
    }
    try {
      await sendPasswordResetEmail(auth, email);
      setMessage('Password reset email sent! Check your inbox.');
    } catch (err) {
      setError(err.message);
    }
  };

  const handleResendVerification = async () => {
    setError('');
    setMessage('');
    try {
      const userCredential = await signInWithEmailAndPassword(auth, pendingEmail, pendingPassword);
      await sendEmailVerification(userCredential.user);
      await auth.signOut();
      setMessage('Verification email resent! Check your inbox.');
    } catch (err) {
      setError('Unable to resend. Please try signing up again.');
    }
  };

  if (isVerificationScreen) {
    return (
      <div className="login-container">
        <div className="login-box">
          <h1><MdEmail /> Verify Your Email</h1>
          <p className="subtitle">We've sent a verification link to</p>
          <p className="email-highlight">{pendingEmail}</p>
          <p className="verification-text">
            Please check your inbox (and spam folder) and click the verification link before logging in.
          </p>
          {error && <div className="error">{error}</div>}
          {message && <div className="success">{message}</div>}
          <button onClick={handleResendVerification} className="resend-btn">
            Resend Verification Email
          </button>
          <p className="toggle">
            Already verified?
            <span onClick={() => { setIsVerificationScreen(false); setError(''); setMessage(''); setPendingEmail(''); setPendingPassword(''); }}>
              {' '}Back to Login
            </span>
          </p>
        </div>
      </div>
    );
  }

  if (isForgotPassword) {
    return (
      <div className="login-container">
        <div className="login-box">
          <h1><MdLock /> Reset Password</h1>
          <p className="subtitle">Enter your email to receive a reset link</p>
          <form onSubmit={handleForgotPassword}>
            <input
              type="email"
              placeholder="Email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
            {error && <div className="error">{error}</div>}
            {message && <div className="success">{message}</div>}
            <button type="submit">Send Reset Link</button>
          </form>
          <p className="toggle">
            Remember your password?
            <span onClick={() => { setIsForgotPassword(false); setError(''); setMessage(''); }}>
              {' '}Back to Login
            </span>
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="login-container">
      <div className="login-box">
        <h1><MdLock /> Crypt Lock</h1>
        <p className="subtitle">Secure Password Manager</p>
        <form onSubmit={handleSubmit}>
          <input
            type="email"
            placeholder="Email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
          <input
            type="password"
            placeholder="Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />
          {isSignup && (
            <input
              type="password"
              placeholder="Confirm Password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              required
            />
          )}
          {error && <div className="error">{error}</div>}
          <button type="submit">{isSignup ? 'Sign Up' : 'Login'}</button>
        </form>
        {!isSignup && (
          <p className="forgot-password" onClick={() => { setIsForgotPassword(true); setError(''); }}>
            Forgot Password?
          </p>
        )}
        <p className="toggle">
          {isSignup ? 'Already have an account?' : "Don't have an account?"}
          <span onClick={() => { setIsSignup(!isSignup); setError(''); }}>
            {isSignup ? ' Login' : ' Sign Up'}
          </span>
        </p>
      </div>
    </div>
  );
}

export default Login;

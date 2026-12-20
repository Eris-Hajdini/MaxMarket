import React, { useState } from 'react';
import { X, Lock, ShieldAlert, LogIn } from 'lucide-react';
import { HouseMLogo } from './BrandLogo';
import { loginAdminApi } from '../services/api';

export default function AuthModal({ isOpen = true, onClose, onLoginSuccess }) {
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  if (!isOpen) return null;

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError('');
    setIsSubmitting(true);
    try {
      const user = await loginAdminApi(password);
      onLoginSuccess(user);
      onClose();
      setPassword('');
    } catch (loginError) {
      setError(loginError.message || 'Hyrja dështoi. Provoni përsëri.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="auth-modal-backdrop" onClick={onClose}>
      <div className="clean-auth-modal-card" onClick={(event) => event.stopPropagation()}>
        <button
          className="clean-auth-close-btn"
          onClick={onClose}
          aria-label="Mbyll"
        >
          <X size={20} />
        </button>

        <div className="clean-auth-header">
          <div className="clean-auth-logo-wrap">
            <HouseMLogo size={38} color="#1e473b" />
          </div>
          <h2 className="clean-auth-title">Hyrja e administratorit</h2>
          <p className="clean-auth-subtitle">
            Klientët mund të porosisin pa llogari. Kjo hyrje është vetëm për pronarin e dyqanit.
          </p>
        </div>

        {error && (
          <div className="clean-auth-alert error" role="alert">
            <ShieldAlert size={18} />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="clean-auth-form">
          <div className="clean-form-group">
            <label className="clean-form-label" htmlFor="admin-password">Fjalëkalimi</label>
            <div className="clean-input-wrap">
              <Lock size={18} className="clean-field-icon" />
              <input
                id="admin-password"
                type="password"
                className="clean-text-input"
                placeholder="Fjalëkalimi i administratorit"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                autoFocus
                autoComplete="current-password"
                required
              />
            </div>
          </div>

          <button type="submit" className="clean-auth-submit-btn" disabled={isSubmitting}>
            <LogIn size={18} />
            <span>{isSubmitting ? 'Duke u kyçur…' : 'Hyr në panel'}</span>
          </button>
        </form>
      </div>
    </div>
  );
}

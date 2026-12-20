import React, { useState } from 'react';
import { Lock, LogIn, Mail, ShieldAlert, UserRound, UserPlus, X } from 'lucide-react';
import { HouseMLogo } from './BrandLogo';
import { loginAdminApi, loginCustomerApi, registerCustomerApi } from '../services/api';

export default function AuthModal({ isOpen = true, onClose, onLoginSuccess }) {
  const [customerMode, setCustomerMode] = useState('login');
  const [name, setName] = useState('');
  const [surname, setSurname] = useState('');
  const [email, setEmail] = useState('');
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  if (!isOpen) return null;

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError('');
    if (customerMode === 'register' && password !== confirmPassword) {
      setError('Fjalëkalimet nuk përputhen.');
      return;
    }

    setIsSubmitting(true);
    try {
      const isAdminLogin = customerMode === 'login' && identifier.trim().toLowerCase() === 'admin';
      const user = customerMode === 'register'
        ? await registerCustomerApi({ name, surname, email, password })
        : isAdminLogin
          ? await loginAdminApi('Admin', password)
          : await loginCustomerApi(identifier.trim(), password);
      onLoginSuccess(user);
      onClose();
      setPassword('');
      setConfirmPassword('');
    } catch (loginError) {
      setError(loginError.message || 'Hyrja dështoi. Provoni përsëri.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const changeCustomerMode = (mode) => {
    setCustomerMode(mode);
    setError('');
  };
  const submitLabel = isSubmitting
    ? customerMode === 'register' ? 'Duke krijuar llogarinë…' : 'Duke u kyçur…'
    : customerMode === 'register' ? 'Krijo llogari' : 'Kyçu';

  return (
    <div className="auth-modal-backdrop" onClick={onClose}>
      <div className="clean-auth-modal-card" role="dialog" aria-modal="true" aria-labelledby="account-dialog-title" onClick={(event) => event.stopPropagation()}>
        <button
          type="button"
          className="clean-auth-close-btn"
          onClick={onClose}
          aria-label="Mbyll"
        >
          <X size={20} />
        </button>

        <div className="clean-auth-header">
          <div className="clean-auth-logo-wrap">
            <HouseMLogo size={38} />
          </div>
          <h2 className="clean-auth-title" id="account-dialog-title">
            {customerMode === 'register' ? 'Krijo llogari' : 'Mirë se u ktheve'}
          </h2>
          <p className="clean-auth-subtitle">
            {customerMode === 'register'
              ? 'Regjistrohu për të parë zbritjet dhe për të ndjekur porositë.'
              : 'Hyr në llogarinë tënde për zbritje dhe porosi.'}
          </p>
        </div>

        {error && (
          <div className="clean-auth-alert error" role="alert">
            <ShieldAlert size={18} />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="clean-auth-form">
          {customerMode === 'register' && (
            <div className="clean-auth-name-fields">
              <div className="clean-form-group">
                <label className="clean-form-label" htmlFor="customer-name">Emri</label>
                <input
                  id="customer-name"
                  type="text"
                  className="clean-text-input"
                  placeholder="Emri"
                  value={name}
                  onChange={(event) => setName(event.target.value)}
                  autoComplete="given-name"
                  maxLength={100}
                  required
                />
              </div>
              <div className="clean-form-group">
                <label className="clean-form-label" htmlFor="customer-surname">Mbiemri</label>
                <input
                  id="customer-surname"
                  type="text"
                  className="clean-text-input"
                  placeholder="Mbiemri"
                  value={surname}
                  onChange={(event) => setSurname(event.target.value)}
                  autoComplete="family-name"
                  maxLength={100}
                  required
                />
              </div>
            </div>
          )}

          <div className="clean-form-group">
            <label className="clean-form-label" htmlFor={customerMode === 'register' ? 'customer-email' : 'auth-identifier'}>
              {customerMode === 'register' ? 'Email' : 'Email ose përdoruesi'}
            </label>
            <div className="clean-input-wrap">
              {customerMode === 'register'
                ? <Mail size={18} className="clean-field-icon" />
                : <UserRound size={18} className="clean-field-icon" />}
              <input
                id={customerMode === 'register' ? 'customer-email' : 'auth-identifier'}
                type={customerMode === 'register' ? 'email' : 'text'}
                className="clean-text-input"
                placeholder={customerMode === 'register' ? 'ju@example.com' : 'Email ose emër përdoruesi'}
                value={customerMode === 'register' ? email : identifier}
                onChange={(event) => customerMode === 'register' ? setEmail(event.target.value) : setIdentifier(event.target.value)}
                autoComplete={customerMode === 'register' ? 'email' : 'username'}
                maxLength={254}
                required
              />
            </div>
          </div>

          <div className="clean-form-group">
            <label className="clean-form-label" htmlFor="auth-password">Fjalëkalimi</label>
            <div className="clean-input-wrap">
              <Lock size={18} className="clean-field-icon" />
              <input
                id="auth-password"
                type="password"
                className="clean-text-input"
                placeholder="Fjalëkalimi"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                autoComplete={customerMode === 'register' ? 'new-password' : 'current-password'}
                minLength={customerMode === 'register' ? 10 : undefined}
                maxLength={256}
                required
              />
            </div>
            {customerMode === 'register' && (
              <small className="clean-auth-field-hint">Përdorni të paktën 10 karaktere.</small>
            )}
          </div>

          {customerMode === 'register' && (
            <div className="clean-form-group">
              <label className="clean-form-label" htmlFor="customer-confirm-password">Përsërit fjalëkalimin</label>
              <div className="clean-input-wrap">
                <Lock size={18} className="clean-field-icon" />
                <input
                  id="customer-confirm-password"
                  type="password"
                  className="clean-text-input"
                  placeholder="Përsërit fjalëkalimin"
                  value={confirmPassword}
                  onChange={(event) => setConfirmPassword(event.target.value)}
                  autoComplete="new-password"
                  maxLength={256}
                  required
                />
              </div>
            </div>
          )}

          <button type="submit" className="clean-auth-submit-btn" disabled={isSubmitting}>
            {customerMode === 'register' ? <UserPlus size={18} /> : <LogIn size={18} />}
            <span>{submitLabel}</span>
          </button>
        </form>

        <div className="clean-auth-footer">
          <button type="button" className="clean-auth-mode-switch" onClick={() => changeCustomerMode(customerMode === 'register' ? 'login' : 'register')}>
            {customerMode === 'register' ? 'Ke llogari? Kyçu' : 'Krijo llogari për zbritje'}
          </button>
        </div>
      </div>
    </div>
  );
}

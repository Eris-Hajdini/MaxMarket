import React, { useState } from 'react';
import { Lock, LogIn, Mail, ShieldAlert, UserRound, UserPlus, X } from 'lucide-react';
import { HouseMLogo } from './BrandLogo';
import { loginAdminApi, loginCustomerApi, registerCustomerApi } from '../services/api';

export default function AuthModal({ isOpen = true, onClose, onLoginSuccess }) {
  const [accountType, setAccountType] = useState('customer');
  const [customerMode, setCustomerMode] = useState('login');
  const [name, setName] = useState('');
  const [surname, setSurname] = useState('');
  const [email, setEmail] = useState('');
  const [username, setUsername] = useState('Admin');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  if (!isOpen) return null;

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError('');
    if (accountType === 'customer' && customerMode === 'register' && password !== confirmPassword) {
      setError('Fjalëkalimet nuk përputhen.');
      return;
    }

    setIsSubmitting(true);
    try {
      const user = accountType === 'admin'
        ? await loginAdminApi(username, password)
        : customerMode === 'register'
          ? await registerCustomerApi({ name, surname, email, password })
          : await loginCustomerApi(email, password);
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

  const selectAccountType = (type) => {
    setAccountType(type);
    setError('');
  };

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
            <HouseMLogo size={38} color="#1e473b" />
          </div>
          <h2 className="clean-auth-title" id="account-dialog-title">
            {accountType === 'admin'
              ? 'Hyrja e pronarit'
              : customerMode === 'register' ? 'Krijo llogari' : 'Mirë se u ktheve'}
          </h2>
          <p className="clean-auth-subtitle">
            {accountType === 'admin'
              ? 'Hyr në panelin e menaxhimit të dyqanit.'
              : 'Krijo llogari për të parë zbritjet dhe për të ndjekur porositë.'}
          </p>
        </div>

        <div className="clean-auth-account-tabs" role="tablist" aria-label="Lloji i llogarisë">
          <button
            type="button"
            role="tab"
            aria-selected={accountType === 'customer'}
            className={accountType === 'customer' ? 'active' : ''}
            onClick={() => selectAccountType('customer')}
          >
            <UserRound size={15} /> Klient
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={accountType === 'admin'}
            className={accountType === 'admin' ? 'active' : ''}
            onClick={() => selectAccountType('admin')}
          >
            Pronari
          </button>
        </div>

        {accountType === 'customer' && (
          <div className="clean-auth-mode-tabs" aria-label="Hyrja ose regjistrimi">
            <button type="button" className={customerMode === 'login' ? 'active' : ''} onClick={() => { setCustomerMode('login'); setError(''); }}>
              Kyçu
            </button>
            <button type="button" className={customerMode === 'register' ? 'active' : ''} onClick={() => { setCustomerMode('register'); setError(''); }}>
              Krijo llogari
            </button>
          </div>
        )}

        {error && (
          <div className="clean-auth-alert error" role="alert">
            <ShieldAlert size={18} />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="clean-auth-form">
          {accountType === 'customer' && customerMode === 'register' && (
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

          {accountType === 'admin' ? (
            <div className="clean-form-group">
              <label className="clean-form-label" htmlFor="admin-username">Emri i përdoruesit</label>
              <div className="clean-input-wrap">
                <UserRound size={18} className="clean-field-icon" />
                <input
                  id="admin-username"
                  type="text"
                  className="clean-text-input"
                  value={username}
                  onChange={(event) => setUsername(event.target.value)}
                  autoComplete="username"
                  required
                />
              </div>
            </div>
          ) : (
            <div className="clean-form-group">
              <label className="clean-form-label" htmlFor="customer-email">Email</label>
              <div className="clean-input-wrap">
                <Mail size={18} className="clean-field-icon" />
                <input
                  id="customer-email"
                  type="email"
                  className="clean-text-input"
                  placeholder="ju@example.com"
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  autoComplete="email"
                  maxLength={254}
                  required
                />
              </div>
            </div>
          )}

          <div className="clean-form-group">
            <label className="clean-form-label" htmlFor={accountType === 'admin' ? 'admin-password' : 'customer-password'}>Fjalëkalimi</label>
            <div className="clean-input-wrap">
              <Lock size={18} className="clean-field-icon" />
              <input
                id={accountType === 'admin' ? 'admin-password' : 'customer-password'}
                type="password"
                className="clean-text-input"
                placeholder={accountType === 'admin' ? 'Fjalëkalimi i administratorit' : 'Fjalëkalimi'}
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                autoComplete={customerMode === 'register' && accountType === 'customer' ? 'new-password' : 'current-password'}
                minLength={customerMode === 'register' && accountType === 'customer' ? 10 : undefined}
                maxLength={256}
                required
              />
            </div>
            {accountType === 'customer' && customerMode === 'register' && (
              <small className="clean-auth-field-hint">Përdorni të paktën 10 karaktere.</small>
            )}
          </div>

          {accountType === 'customer' && customerMode === 'register' && (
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
            {accountType === 'customer' && customerMode === 'register' ? <UserPlus size={18} /> : <LogIn size={18} />}
            <span>
              {isSubmitting
                ? 'Duke u kyçur…'
                : accountType === 'admin'
                  ? 'Hyr në panel'
                  : customerMode === 'register' ? 'Krijo llogari' : 'Kyçu'}
            </span>
          </button>
        </form>
      </div>
    </div>
  );
}

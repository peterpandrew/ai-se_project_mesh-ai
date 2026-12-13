import type * as React from 'react';
import { useState } from 'react';
import { NavLink } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import useFormWithValidation from '../../hooks/useFormWithValidation';
import { loginUser } from '../../utils/api';

export default function Login() {
  const { login } = useAuth();
  const [submitError, setSubmitError] = useState('');

  function getNavLinkClass({ isActive }: { isActive: boolean }) {
    return isActive ? 'form-page__tab form-page__tab_active' : 'form-page__tab';
  }

  const { values, errors, handleChange, isValid } = useFormWithValidation({
    email: '',
    password: '',
  });

  async function handleSubmit(event: React.SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    setSubmitError('');

    try {
      const res = await loginUser(values.email, values.password);
      if (res.data) {
        login(res.data.token, res.data.user);
      } else {
        setSubmitError(res.error?.message ?? 'Login failed');
      }
    } catch (error) {
      setSubmitError(error instanceof Error ? error.message : 'Login failed');
    }
  }

  return (
    <main className="form-page">
      <header className="form-page__header">
        <span className="form-page__brand">Mesh AI</span>
        <img
          className="form-page__logo"
          src="/mesh-ai-logo-mark.png"
          alt="Mesh AI logo mark"
        />
      </header>
      <section className="form-page__content">
        <h1 className="form-page__title">Welcome back</h1>
        <p className="form-page__description">
          Log in to continue to your Mesh AI account.
        </p>

        <nav className="form-page__tabs" aria-label="Account">
          <NavLink to="/login" className={getNavLinkClass}>
            Login
          </NavLink>
          <NavLink to="/register" className={getNavLinkClass}>
            Register
          </NavLink>
        </nav>

        <form className="form-page__form" onSubmit={handleSubmit}>
          <label className="form-page__field">
            <span className="form-page__label">Email</span>
            <input
              className="form-page__input"
              type="email"
              name="email"
              autoComplete="email"
              required
              value={values.email}
              onChange={handleChange}
            />
          </label>

          <label className="form-page__field">
            <span className="form-page__label">Password</span>
            <input
              className="form-page__input"
              type="password"
              name="password"
              autoComplete="current-password"
              required
              minLength={8}
              value={values.password}
              onChange={handleChange}
            />
          </label>

          <p className="form-page__status" role="status" aria-live="polite">
            {submitError || errors.email || errors.password || ''}
          </p>
          <button
            className="form-page__submit"
            type="submit"
            disabled={!isValid}
          >
            Log in
          </button>
        </form>
      </section>
    </main>
  );
}

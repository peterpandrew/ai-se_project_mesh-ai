import type * as React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import useFormWithValidation from '../../hooks/useFormWithValidation';
import { registerUser } from '../../utils/api';
import { useState } from 'react';

export default function Register() {
  const navigate = useNavigate();
  const [submitError, setSubmitError] = useState('');

  function getNavLinkClass({ isActive }: { isActive: boolean }) {
    return isActive ? 'form-page__tab form-page__tab_active' : 'form-page__tab';
  }

  const { values, errors, handleChange, isValid } = useFormWithValidation({
    name: '',
    email: '',
    password: '',
  });

  async function handleSubmit(event: React.SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    setSubmitError('');

    try {
      const response = await registerUser(
        values.name,
        values.email,
        values.password,
      );

      if (!response.success || !response.data) {
        setSubmitError(response.error?.message ?? 'Registration failed');
        return;
      }

      navigate('/login');
    } catch (error) {
      setSubmitError(
        error instanceof Error ? error.message : 'Registration failed',
      );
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
        <h1 className="form-page__title">Create your account</h1>
        <p className="form-page__description">
          Sign up to get started with Mesh AI.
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
            <span className="form-page__label">Name</span>
            <input
              className="form-page__input"
              type="text"
              name="name"
              autoComplete="name"
              required
              minLength={2}
              maxLength={40}
              value={values.name}
              onChange={handleChange}
            />
          </label>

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
              autoComplete="new-password"
              required
              minLength={8}
              value={values.password}
              onChange={handleChange}
            />
          </label>

          <p className="form-page__status" role="status" aria-live="polite">
            {submitError ||
              errors.name ||
              errors.email ||
              errors.password ||
              ''}
          </p>
          <button
            className="form-page__submit"
            type="submit"
            disabled={!isValid}
          >
            Register
          </button>
        </form>
      </section>
    </main>
  );
}

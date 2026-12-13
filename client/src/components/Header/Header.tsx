import { useState } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import menuIcon from '../../assets/icon.png';
import { useAuth } from '../../contexts/AuthContext';
import './Header.css';

type Props = {
  onMenuOpen: () => void;
  onMenuClose: () => void;
  isMobileMenuOpen: boolean;
};

export default function Header({
  onMenuOpen,
  onMenuClose,
  isMobileMenuOpen,
}: Props) {
  const navigate = useNavigate();
  const { currentUser, logout } = useAuth();
  const [isUserMenuOpen, setIsUserMenuOpen] = useState(false);

  function getNavLinkClass(
    { isActive }: { isActive: boolean },
    page: 'knowledge' | 'chat',
  ) {
    const baseClass = `header__nav-link header__nav-link_${page}`;
    return isActive ? `${baseClass} header__nav-link_active` : baseClass;
  }

  function handleLogout() {
    setIsUserMenuOpen(false);
    logout();
    onMenuClose();
    navigate('/login');
  }

  return (
    <header className={isMobileMenuOpen ? 'header header_mobile' : 'header'}>
      <div className="header__content">
        <button
          className="header__menu-btn"
          type="button"
          aria-label="Open menu"
          aria-expanded={isMobileMenuOpen}
          onClick={onMenuOpen}
          style={{ backgroundImage: `url("${menuIcon}")` }}
        />
        <div className="header__logo" role="img" aria-label="Mesh AI">
          <span className="header__logo-text">Mesh AI</span>
          <img
            className="header__logo-mark"
            src="/mesh-ai-logo-mark.png"
            alt=""
          />
        </div>
        <nav
          className={`header__nav${isMobileMenuOpen ? ' header__nav_mobile' : ''}`}
          aria-label="Main navigation"
        >
          <NavLink
            to="/knowledge"
            className={(link) => getNavLinkClass(link, 'knowledge')}
            onClick={onMenuClose}
          >
            <span className="header__nav-link-label header__nav-link-label_knowledge">
              Knowledge Base
            </span>
          </NavLink>
          <NavLink
            to="/chat"
            className={(link) => getNavLinkClass(link, 'chat')}
            onClick={onMenuClose}
          >
            <span className="header__nav-link-label header__nav-link-label_chat">
              Chat
            </span>
          </NavLink>
          <div className="header__user-menu">
            <button
              className="header__nav-link header__user-trigger"
              type="button"
              aria-haspopup="menu"
              aria-expanded={isUserMenuOpen}
              onClick={() => setIsUserMenuOpen((isOpen) => !isOpen)}
            >
              {currentUser?.name ?? 'Account'}
            </button>
            {isUserMenuOpen && (
              <div className="header__user-menu-dropdown" role="menu">
                <button
                  className="header__user-menu-logout"
                  type="button"
                  role="menuitem"
                  onClick={handleLogout}
                >
                  Log out
                </button>
              </div>
            )}
          </div>
        </nav>
      </div>
    </header>
  );
}

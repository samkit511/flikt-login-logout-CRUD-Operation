import React from 'react';
import { Link, useLocation } from 'react-router-dom';

const NavBar = ({ user, onLogout }) => {
  const location = useLocation();

  return (
    <nav className="navbar">
      <div className="nav-brand">Login / Signup</div>
      <div className="nav-links">
        {!user ? (
          <>
            <Link
              to="/login"
              className={
                location.pathname === '/login' ? 'nav-link active' : 'nav-link'
              }
            >
              Login
            </Link>
            <Link
              to="/signup"
              className={
                location.pathname === '/signup' ? 'nav-link active' : 'nav-link'
              }
            >
              Signup
            </Link>
          </>
        ) : (
          <>
            <Link
              to="/dashboard"
              className={
                location.pathname === '/dashboard'
                  ? 'nav-link active'
                  : 'nav-link'
              }
            >
              Dashboard
            </Link>
            <button className="nav-btn logout" onClick={onLogout}>
              Logout
            </button>
          </>
        )}
      </div>
    </nav>
  );
};

export default NavBar;

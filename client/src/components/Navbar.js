import React, { useContext } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AuthContext } from '../App';

function Navbar() {
  const { user, logout } = useContext(AuthContext);
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <nav className="navbar">
      <div className="container">
        <div className="navbar-content">
          <Link to="/" className="logo">
            📧 TempGmail
          </Link>
          
          <div className="navbar-links">
            {!user ? (
              <>
                <Link to="/login" className="nav-link">Войти</Link>
                <Link to="/register" className="btn btn-primary">Регистрация</Link>
              </>
            ) : (
              <>
                <Link to="/dashboard" className="nav-link">Почта</Link>
                <Link to="/premium" className="nav-link">Премиум</Link>
                {user.role === 'admin' && (
                  <Link to="/admin" className="nav-link">Админка</Link>
                )}
                <span className="user-info">
                  {user.email}
                  {user.role === 'premium' && <span className="badge badge-premium">PRO</span>}
                </span>
                <button onClick={handleLogout} className="btn btn-secondary">
                  Выйти
                </button>
              </>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
}

export default Navbar;

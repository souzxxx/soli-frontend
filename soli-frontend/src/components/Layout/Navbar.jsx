import { Link, useNavigate } from 'react-router-dom';
import { FiUser, FiLogOut, FiMenu, FiX, FiHome, FiSettings } from 'react-icons/fi';
import { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import './Navbar.css';

export default function Navbar() {
  const { user, logout, isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);

  const handleLogout = () => {
    logout();
    navigate('/');
    setMenuOpen(false);
  };

  const toggleMenu = () => {
    setMenuOpen(!menuOpen);
  };

  const closeMenu = () => {
    setMenuOpen(false);
  };

  return (
    <nav className="navbar">
      <div className="navbar-container">
        <Link to="/" className="navbar-brand" onClick={closeMenu}>
          <span className="brand-icon">🌿</span>
          <span className="brand-text">SOLI</span>
          <span className="brand-subtitle">Cosméticos Sólidos</span>
        </Link>

        <button className="navbar-toggle" onClick={toggleMenu} aria-label="Menu">
          {menuOpen ? <FiX size={24} /> : <FiMenu size={24} />}
        </button>

        <div className={`navbar-menu ${menuOpen ? 'active' : ''}`}>
          <Link to="/" className="navbar-link" onClick={closeMenu}>
            <FiHome size={18} />
            <span>Início</span>
          </Link>

          {isAuthenticated ? (
            <>
              <Link to="/admin" className="navbar-link" onClick={closeMenu}>
                <FiSettings size={18} />
                <span>Painel Admin</span>
              </Link>
              <div className="navbar-user">
                <FiUser size={18} />
                <span>{user?.full_name || user?.email}</span>
              </div>
              <button className="navbar-logout" onClick={handleLogout}>
                <FiLogOut size={18} />
                <span>Sair</span>
              </button>
            </>
          ) : (
            <Link to="/login" className="navbar-link navbar-login" onClick={closeMenu}>
              <FiUser size={18} />
              <span>Admin</span>
            </Link>
          )}
        </div>
      </div>
    </nav>
  );
}

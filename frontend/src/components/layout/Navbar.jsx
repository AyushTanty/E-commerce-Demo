import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useCart } from '../../context/CartContext';
import { FiShoppingBag, FiUser, FiLogOut, FiMenu, FiX, FiActivity } from 'react-icons/fi';

const Navbar = ({ onCartToggle }) => {
  const { user, isAuthenticated, logout, isAdmin } = useAuth();
  const { itemsCount } = useCart();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  return (
    <nav className="glass-card" style={{
      position: 'sticky',
      top: 0,
      zIndex: 100,
      borderRadius: 0,
      borderTop: 'none',
      borderLeft: 'none',
      borderRight: 'none',
      background: 'rgba(8, 11, 20, 0.8)',
      backdropFilter: 'blur(20px)',
      boxShadow: '0 4px 30px rgba(0, 0, 0, 0.2)'
    }}>
      <div className="container" style={{
        height: '75px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between'
      }}>
        {/* LOGO */}
        <Link to="/" style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <FiActivity style={{ fontSize: '24px', color: 'var(--accent-purple)' }} />
          <span style={{
            fontSize: '22px',
            fontWeight: 800,
            letterSpacing: '0.05em',
            background: 'linear-gradient(135deg, #fff 0%, var(--accent-purple) 100%)',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent'
          }}>NEBULA</span>
        </Link>

        {/* DESKTOP NAV LINKS */}
        <div style={{ display: 'none', gap: '30px', alignItems: 'center', flex: 1, justifyContent: 'center' }} className="desktop-nav">
          <Link to="/" style={{ color: 'var(--text-secondary)', fontWeight: 500, transition: 'color 0.2s' }} onMouseEnter={e => e.target.style.color = '#fff'} onMouseLeave={e => e.target.style.color = 'var(--text-secondary)'}>Store</Link>
          {isAuthenticated && (
            <Link to="/orders" style={{ color: 'var(--text-secondary)', fontWeight: 500, transition: 'color 0.2s' }} onMouseEnter={e => e.target.style.color = '#fff'} onMouseLeave={e => e.target.style.color = 'var(--text-secondary)'}>My Orders</Link>
          )}
          {isAdmin && (
            <Link to="/admin" style={{ color: 'var(--accent-purple)', fontWeight: 600 }}>Admin Panel</Link>
          )}
        </div>

        {/* DESKTOP ACTIONS */}
        <div style={{ display: 'none', alignItems: 'center', gap: '20px' }} className="desktop-nav">
          {/* Cart trigger */}
          <button onClick={onCartToggle} style={{
            position: 'relative',
            cursor: 'pointer',
            padding: '8px',
            borderRadius: '50%',
            transition: 'background 0.2s'
          }} onMouseEnter={e => e.target.style.background = 'rgba(255,255,255,0.05)'} onMouseLeave={e => e.target.style.background = 'transparent'}>
            <FiShoppingBag style={{ fontSize: '22px' }} />
            {itemsCount > 0 && (
              <span style={{
                position: 'absolute',
                top: '-4px',
                right: '-4px',
                background: 'var(--accent-purple)',
                color: '#fff',
                borderRadius: '50%',
                width: '18px',
                height: '18px',
                fontSize: '11px',
                fontWeight: 'bold',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                boxShadow: '0 0 8px rgba(108, 63, 232, 0.6)'
              }}>{itemsCount}</span>
            )}
          </button>

          {/* User controls */}
          {isAuthenticated ? (
            <div style={{ position: 'relative' }}>
              <button onClick={() => setDropdownOpen(!dropdownOpen)} style={{
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                cursor: 'pointer',
                padding: '6px 12px',
                borderRadius: '9999px',
                background: 'var(--bg-secondary)',
                border: '1px solid var(--border-color)',
                transition: 'border 0.2s'
              }} onMouseEnter={e => e.target.style.borderColor = 'var(--accent-purple)'} onMouseLeave={e => e.target.style.borderColor = 'var(--border-color)'}>
                {user.avatar ? (
                  <img src={user.avatar} alt="profile" style={{ width: '24px', height: '24px', borderRadius: '50%', objectFit: 'cover' }} />
                ) : (
                  <FiUser style={{ fontSize: '16px' }} />
                )}
                <span style={{ fontSize: '14px', fontWeight: 500 }}>{user.name.split(' ')[0]}</span>
              </button>

              {dropdownOpen && (
                <div className="glass-card" style={{
                  position: 'absolute',
                  top: '48px',
                  right: 0,
                  width: '200px',
                  padding: '8px',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '4px',
                  background: 'var(--bg-secondary)',
                  zIndex: 200
                }}>
                  <Link to="/profile" onClick={() => setDropdownOpen(false)} style={{
                    padding: '10px 12px',
                    borderRadius: '6px',
                    fontSize: '14px',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '8px'
                  }} className="dropdown-item">
                    <FiUser /> Profile Settings
                  </Link>
                  <button onClick={handleLogout} style={{
                    padding: '10px 12px',
                    borderRadius: '6px',
                    fontSize: '14px',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '8px',
                    color: 'var(--accent-red)',
                    textAlign: 'left',
                    cursor: 'pointer'
                  }} className="dropdown-item">
                    <FiLogOut /> Logout
                  </button>
                </div>
              )}
            </div>
          ) : (
            <Link to="/login" className="btn btn-primary" style={{ padding: '8px 20px', borderRadius: '9999px' }}>
              Login
            </Link>
          )}
        </div>

        {/* MOBILE MENU TOGGLE */}
        <button onClick={() => setMobileMenuOpen(!mobileMenuOpen)} style={{ display: 'block', fontSize: '24px', cursor: 'pointer' }} className="mobile-toggle">
          {mobileMenuOpen ? <FiX /> : <FiMenu />}
        </button>
      </div>

      {/* MOBILE NAV LINKS CONTAINER */}
      {mobileMenuOpen && (
        <div className="glass-card animate-fade-in" style={{
          position: 'absolute',
          top: '75px',
          left: 0,
          right: 0,
          padding: '20px',
          background: 'var(--bg-secondary)',
          display: 'flex',
          flexDirection: 'column',
          gap: '16px',
          zIndex: 99,
          borderRadius: 0,
          borderLeft: 'none',
          borderRight: 'none'
        }}>
          <Link to="/" onClick={() => setMobileMenuOpen(false)} style={{ fontSize: '16px', padding: '8px 0' }}>Store</Link>
          {isAuthenticated && (
            <>
              <Link to="/orders" onClick={() => setMobileMenuOpen(false)} style={{ fontSize: '16px', padding: '8px 0' }}>My Orders</Link>
              <Link to="/profile" onClick={() => setMobileMenuOpen(false)} style={{ fontSize: '16px', padding: '8px 0' }}>Profile Settings</Link>
            </>
          )}
          {isAdmin && (
            <Link to="/admin" onClick={() => setMobileMenuOpen(false)} style={{ fontSize: '16px', padding: '8px 0', color: 'var(--accent-purple)', fontWeight: 'bold' }}>Admin Panel</Link>
          )}
          <button onClick={() => { onCartToggle(); setMobileMenuOpen(false); }} style={{
            fontSize: '16px',
            padding: '8px 0',
            textAlign: 'left',
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            cursor: 'pointer'
          }}>
            <FiShoppingBag /> Cart ({itemsCount})
          </button>
          
          {isAuthenticated ? (
            <button onClick={() => { handleLogout(); setMobileMenuOpen(false); }} style={{
              fontSize: '16px',
              padding: '12px',
              color: '#fff',
              background: 'rgba(239, 68, 68, 0.1)',
              border: '1px solid rgba(239, 68, 68, 0.3)',
              borderRadius: '8px',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '8px'
            }}>
              <FiLogOut /> Logout
            </button>
          ) : (
            <Link to="/login" onClick={() => setMobileMenuOpen(false)} className="btn btn-primary">
              Login
            </Link>
          )}
        </div>
      )}

      {/* Embedded CSS overrides for desktop/mobile responsive classes */}
      <style>{`
        @media (min-width: 768px) {
          .desktop-nav { display: flex !important; }
          .mobile-toggle { display: none !important; }
        }
        .dropdown-item:hover {
          background: rgba(255, 255, 255, 0.05);
        }
      `}</style>
    </nav>
  );
};

export default Navbar;

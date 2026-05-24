import React from 'react';
import { FiActivity } from 'react-icons/fi';

const Footer = () => {
  return (
    <footer className="glass-card" style={{
      borderRadius: 0,
      borderBottom: 'none',
      borderLeft: 'none',
      borderRight: 'none',
      background: 'var(--bg-secondary)',
      borderTop: '1px solid var(--border-color)',
      padding: '50px 0 30px 0',
      marginTop: 'auto'
    }}>
      <div className="container">
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))',
          gap: '40px',
          marginBottom: '40px'
        }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '16px' }}>
              <FiActivity style={{ fontSize: '24px', color: 'var(--accent-purple)' }} />
              <span style={{ fontSize: '22px', fontWeight: 800, letterSpacing: '0.05em' }}>NEBULA</span>
            </div>
            <p style={{ color: 'var(--text-muted)', fontSize: '14px', lineHeight: 1.6 }}>
              A premium, secure production-ready storefront built using the modern MERN Stack. Outfitted with high performance database indexing, Redis speed boosts, and Razorpay integrations.
            </p>
          </div>

          <div>
            <h4 style={{ fontSize: '16px', fontWeight: 600, marginBottom: '20px', color: '#fff' }}>Quick Links</h4>
            <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: '10px', fontSize: '14px', color: 'var(--text-secondary)' }}>
              <li><a href="/" style={{ transition: 'color 0.2s' }} onMouseEnter={e => e.target.style.color = '#fff'} onMouseLeave={e => e.target.style.color = 'var(--text-secondary)'}>Storefront</a></li>
              <li><a href="/orders" style={{ transition: 'color 0.2s' }} onMouseEnter={e => e.target.style.color = '#fff'} onMouseLeave={e => e.target.style.color = 'var(--text-secondary)'}>My Orders</a></li>
              <li><a href="/profile" style={{ transition: 'color 0.2s' }} onMouseEnter={e => e.target.style.color = '#fff'} onMouseLeave={e => e.target.style.color = 'var(--text-secondary)'}>Profile Settings</a></li>
            </ul>
          </div>

          <div>
            <h4 style={{ fontSize: '16px', fontWeight: 600, marginBottom: '20px', color: '#fff' }}>Secure checkout</h4>
            <p style={{ color: 'var(--text-muted)', fontSize: '14px', marginBottom: '16px', lineHeight: 1.6 }}>
              Payments processed securely using 256-bit SSL encryption provided by Razorpay SDK.
            </p>
            <div style={{ display: 'flex', gap: '10px' }}>
              <span style={{
                fontSize: '11px',
                fontWeight: 'bold',
                textTransform: 'uppercase',
                padding: '4px 8px',
                background: 'rgba(255,255,255,0.05)',
                border: '1px solid var(--border-color)',
                borderRadius: '4px',
                color: 'var(--text-secondary)'
              }}>UPI Accepted</span>
              <span style={{
                fontSize: '11px',
                fontWeight: 'bold',
                textTransform: 'uppercase',
                padding: '4px 8px',
                background: 'rgba(255,255,255,0.05)',
                border: '1px solid var(--border-color)',
                borderRadius: '4px',
                color: 'var(--text-secondary)'
              }}>Cards</span>
              <span style={{
                fontSize: '11px',
                fontWeight: 'bold',
                textTransform: 'uppercase',
                padding: '4px 8px',
                background: 'rgba(255,255,255,0.05)',
                border: '1px solid var(--border-color)',
                borderRadius: '4px',
                color: 'var(--text-secondary)'
              }}>Netbanking</span>
            </div>
          </div>
        </div>

        <div style={{
          borderTop: '1px solid var(--border-color)',
          paddingTop: '20px',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: '16px',
          fontSize: '13px',
          color: 'var(--text-muted)'
        }}>
          <span>&copy; {new Date().getFullYear()} Nebula E-Commerce. All rights reserved.</span>
          <span>Designed & Engineered for Production Excellence</span>
        </div>
      </div>
    </footer>
  );
};

export default Footer;

import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { FiUser, FiMail, FiPhone, FiLock, FiActivity } from 'react-icons/fi';

const Register = () => {
  const { register, loading } = useAuth();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await register(name, email, password, phone);
      navigate('/', { replace: true });
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="flex-center" style={{ minHeight: '85vh', padding: '40px 0' }}>
      <div className="container" style={{ maxWidth: '440px', width: '100%' }}>

        {/* HEADER BRAND */}
        <div style={{ textAlign: 'center', marginBottom: '32px' }}>
          <div style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', marginBottom: '12px' }}>
            <FiActivity style={{ fontSize: '28px', color: 'var(--accent-purple)' }} />
            <span style={{ fontSize: '24px', fontWeight: 800, letterSpacing: '0.05em' }}>NEBULA</span>
          </div>
          <p style={{ color: 'var(--text-muted)', fontSize: '14px' }}>Create an account to track orders and checkout securely.</p>
        </div>

        {/* SIGNUP FORM CARD */}
        <form onSubmit={handleSubmit} className="glass-card animate-fade-in" style={{
          padding: '32px',
          background: 'var(--bg-secondary)',
          display: 'flex',
          flexDirection: 'column',
          gap: '20px'
        }}>

          <div className="form-group" style={{ marginBottom: 0 }}>
            <span className="form-label">Full Name</span>
            <div style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
              <FiUser style={{ position: 'absolute', left: '16px', color: 'var(--text-muted)' }} />
              <input
                type="text"
                required
                className="form-control"
                placeholder="John Doe"
                value={name}
                onChange={(e) => setName(e.target.value)}
                style={{ paddingLeft: '44px' }}
              />
            </div>
          </div>

          <div className="form-group" style={{ marginBottom: 0 }}>
            <span className="form-label">Email Address</span>
            <div style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
              <FiMail style={{ position: 'absolute', left: '16px', color: 'var(--text-muted)' }} />
              <input
                type="email"
                required
                className="form-control"
                placeholder="you@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                style={{ paddingLeft: '44px' }}
              />
            </div>
          </div>

          <div className="form-group" style={{ marginBottom: 0 }}>
            <span className="form-label">Phone Number</span>
            <div style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
              <FiPhone style={{ position: 'absolute', left: '16px', color: 'var(--text-muted)' }} />
              <input
                type="tel"
                required
                pattern="[0-9]{10}"
                className="form-control"
                placeholder="10-digit number"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                style={{ paddingLeft: '44px' }}
              />
            </div>
          </div>

          <div className="form-group" style={{ marginBottom: 0 }}>
            <span className="form-label">Password</span>
            <div style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
              <FiLock style={{ position: 'absolute', left: '16px', color: 'var(--text-muted)' }} />
              <input
                type="password"
                required
                className="form-control"
                placeholder="Min 8 characters"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                style={{ paddingLeft: '44px' }}
              />
            </div>
          </div>

          <button type="submit" disabled={loading} className="btn btn-primary" style={{
            padding: '14px',
            fontSize: '15px',
            fontWeight: 600,
            borderRadius: '8px',
            marginTop: '10px'
          }}>
            {loading ? 'Registering details...' : 'Create Account'}
          </button>
        </form>

        <p style={{ textAlign: 'center', marginTop: '24px', fontSize: '14px', color: 'var(--text-secondary)' }}>
          Already have an account?{' '}
          <Link to="/login" style={{ color: 'var(--accent-purple)', fontWeight: 600 }}>Sign in here</Link>
        </p>

      </div>
    </div>
  );
};

export default Register;

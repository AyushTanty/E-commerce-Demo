import React from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { FiCheckCircle, FiArrowRight, FiShoppingBag } from 'react-icons/fi';

const OrderSuccess = () => {
  const [searchParams] = useSearchParams();
  const orderId = searchParams.get('orderId') || '';

  return (
    <div className="flex-center" style={{ minHeight: '70vh', padding: '40px 0' }}>
      <div className="container" style={{ maxWidth: '500px', width: '100%', textAlign: 'center' }}>
        
        <div className="glass-card animate-fade-in" style={{ padding: '40px', background: 'var(--bg-secondary)' }}>
          <FiCheckCircle style={{ fontSize: '72px', color: 'var(--accent-green)', marginBottom: '24px' }} />
          
          <h1 style={{ fontSize: '28px', fontWeight: 800, color: '#fff', marginBottom: '12px' }}>Order Placed!</h1>
          <p style={{ color: 'var(--text-secondary)', fontSize: '15px', lineHeight: 1.6, marginBottom: '24px' }}>
            Thank you for your purchase. Your transaction completed successfully, and your order is currently being prepared for shipping.
          </p>

          {orderId && (
            <div style={{
              background: 'var(--bg-primary)',
              border: '1px solid var(--border-color)',
              borderRadius: '8px',
              padding: '12px 16px',
              fontSize: '14px',
              fontWeight: 500,
              fontFamily: 'monospace',
              color: 'var(--text-secondary)',
              marginBottom: '32px',
              display: 'flex',
              flexDirection: 'column',
              gap: '4px'
            }}>
              <span style={{ fontSize: '11px', textTransform: 'uppercase', color: 'var(--text-muted)', letterSpacing: '0.05em' }}>Order Receipt reference</span>
              <span style={{ color: 'var(--accent-purple)', fontWeight: 'bold' }}>{orderId}</span>
            </div>
          )}

          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            <Link to="/orders" className="btn btn-primary" style={{ padding: '12px 24px', borderRadius: '8px', width: '100%' }}>
              Track My Purchase <FiArrowRight />
            </Link>
            <Link to="/" className="btn btn-secondary" style={{ padding: '12px 24px', borderRadius: '8px', width: '100%' }}>
              <FiShoppingBag /> Return to Store
            </Link>
          </div>
        </div>

      </div>
    </div>
  );
};

export default OrderSuccess;

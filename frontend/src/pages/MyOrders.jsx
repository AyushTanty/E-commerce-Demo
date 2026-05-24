import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../api/axios';
import Spinner from '../components/ui/Spinner';
import { FiShoppingBag, FiCreditCard, FiClock, FiEye } from 'react-icons/fi';

const MyOrders = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  const fetchOrders = async () => {
    setLoading(true);
    try {
      const { data } = await api.get(`/orders/my?page=${page}&limit=10`);
      setOrders(data.orders);
      setTotalPages(data.pagination.totalPages);
    } catch (error) {
      console.error('Failed to load orders:', error.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrders();
  }, [page]);

  const getStatusBadge = (status) => {
    const s = status.toLowerCase();
    if (s === 'delivered') return <span className="badge badge-success">Delivered</span>;
    if (s === 'processing' || s === 'shipped') return <span className="badge badge-info">{status}</span>;
    if (s === 'cancelled') return <span className="badge badge-danger">Cancelled</span>;
    return <span className="badge badge-warning">Pending</span>;
  };

  return (
    <div style={{ padding: '60px 0 80px 0' }}>
      <div className="container">
        
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '40px' }}>
          <FiShoppingBag style={{ fontSize: '28px', color: 'var(--accent-purple)' }} />
          <h1 style={{ fontSize: '32px', fontWeight: 800 }}>My Purchase History</h1>
        </div>

        {loading ? (
          <Spinner />
        ) : orders.length === 0 ? (
          <div className="glass-card" style={{
            padding: '60px 20px',
            textAlign: 'center',
            background: 'var(--bg-secondary)',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: '16px'
          }}>
            <FiShoppingBag size={48} style={{ opacity: 0.3 }} />
            <h3 style={{ color: '#fff', fontSize: '18px' }}>No orders placed yet</h3>
            <p style={{ color: 'var(--text-muted)', fontSize: '14px', maxWidth: '400px', lineHeight: 1.5 }}>
              Your order logs are empty. Visit our storefront catalog to choose and order high-performance technology gear.
            </p>
            <Link to="/" className="btn btn-primary">Go to storefront storefront</Link>
          </div>
        ) : (
          <>
            <div className="table-container glass-card" style={{ background: 'var(--bg-secondary)' }}>
              <table className="table">
                <thead>
                  <tr>
                    <th>Receipt Reference ID</th>
                    <th>Date Ordered</th>
                    <th>Payment Method</th>
                    <th>Payment Status</th>
                    <th>Order Status</th>
                    <th>Total Price</th>
                    <th style={{ textAlign: 'center' }}>Details</th>
                  </tr>
                </thead>
                <tbody>
                  {orders.map((ord) => (
                    <tr key={ord._id}>
                      <td style={{ fontFamily: 'monospace', fontWeight: 'bold', color: 'var(--text-primary)' }}>
                        #{ord._id.substring(12)}
                      </td>
                      <td style={{ color: 'var(--text-secondary)' }}>
                        {new Date(ord.createdAt).toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' })}
                      </td>
                      <td style={{ textTransform: 'uppercase', fontSize: '12px', fontWeight: 600 }}>
                        {ord.paymentMethod}
                      </td>
                      <td>
                        {ord.isPaid ? (
                          <span className="badge badge-success">Paid</span>
                        ) : (
                          <span className="badge badge-danger">Unpaid</span>
                        )}
                      </td>
                      <td>{getStatusBadge(ord.status)}</td>
                      <td style={{ fontWeight: 600, color: 'var(--accent-purple)' }}>
                        ₹{ord.totalPrice.toLocaleString()}
                      </td>
                      <td style={{ textAlign: 'center' }}>
                        <Link to={`/orders/${ord._id}`} className="btn btn-secondary btn-icon" title="View Invoice details">
                          <FiEye />
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Pagination Controls */}
            {totalPages > 1 && (
              <div className="flex-center" style={{ marginTop: '30px', gap: '8px' }}>
                <button
                  disabled={page === 1}
                  onClick={() => setPage(page - 1)}
                  className="btn btn-secondary"
                  style={{ padding: '8px 16px', borderRadius: '8px' }}
                >
                  Previous
                </button>
                {Array.from({ length: totalPages }).map((_, idx) => (
                  <button
                    key={idx}
                    onClick={() => setPage(idx + 1)}
                    style={{
                      cursor: 'pointer',
                      width: '40px',
                      height: '40px',
                      borderRadius: '8px',
                      fontWeight: 600,
                      background: page === idx + 1 ? 'var(--accent-purple)' : 'var(--bg-secondary)',
                      border: `1px solid ${page === idx + 1 ? 'var(--accent-purple)' : 'var(--border-color)'}`,
                      color: '#fff'
                    }}
                  >
                    {idx + 1}
                  </button>
                ))}
                <button
                  disabled={page === totalPages}
                  onClick={() => setPage(page + 1)}
                  className="btn btn-secondary"
                  style={{ padding: '8px 16px', borderRadius: '8px' }}
                >
                  Next
                </button>
              </div>
            )}
          </>
        )}

      </div>
    </div>
  );
};

export default MyOrders;

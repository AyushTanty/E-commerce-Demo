import React, { useState, useEffect } from 'react';
import api from '../../api/axios';
import AdminSidebar from '../../components/layout/AdminSidebar';
import Spinner from '../../components/ui/Spinner';
import { FiClock, FiSettings, FiCheckCircle } from 'react-icons/fi';
import { toast } from 'react-hot-toast';

const Orders = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [statusFilter, setStatusFilter] = useState('');

  // Selected Order for Status Update Modal
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [newStatus, setNewStatus] = useState('processing');
  const [statusComment, setStatusComment] = useState('');
  const [updating, setUpdating] = useState(false);

  const fetchOrders = async () => {
    setLoading(true);
    try {
      const url = `/orders?page=${page}&limit=10${statusFilter ? `&status=${statusFilter}` : ''}`;
      const { data } = await api.get(url);
      setOrders(data.orders);
      setTotalPages(data.pagination.totalPages);
    } catch (error) {
      console.error('Failed to load orders list:', error.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrders();
  }, [page, statusFilter]);

  const handleUpdateStatusSubmit = async (e) => {
    e.preventDefault();
    if (!selectedOrder) return;

    setUpdating(true);
    try {
      const { data } = await api.put(`/orders/${selectedOrder._id}/status`, {
        status: newStatus,
        comment: statusComment,
      });

      toast.success(data.message || 'Order status updated successfully!');
      setSelectedOrder(null);
      setStatusComment('');
      fetchOrders(); // reload
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to update order status.');
    } finally {
      setUpdating(false);
    }
  };

  const getStatusBadgeColor = (status) => {
    const s = status.toLowerCase();
    if (s === 'delivered') return 'badge-success';
    if (s === 'processing' || s === 'shipped') return 'badge-info';
    if (s === 'cancelled') return 'badge-danger';
    return 'badge-warning';
  };

  return (
    <div style={{ padding: '40px 0 80px 0' }}>
      <div className="container">
        <div style={{
          display: 'grid',
          gridTemplateColumns: '240px 1fr',
          gap: '40px',
          alignItems: 'flex-start'
        }} className="admin-grid">
          
          <AdminSidebar />

          <div style={{ display: 'flex', flexDirection: 'column', gap: '30px' }}>
            
            {/* Header */}
            <div style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              flexWrap: 'wrap',
              gap: '16px'
            }}>
              <div>
                <h1 style={{ fontSize: '28px', fontWeight: 800, color: '#fff', marginBottom: '8px' }}>Manage Customer Orders</h1>
                <p style={{ color: 'var(--text-muted)', fontSize: '14px' }}>Log of orders placed across storefront. Filter, trace lifecycles, and edit payment states.</p>
              </div>

              {/* Status filtering */}
              <select
                value={statusFilter}
                onChange={(e) => { setStatusFilter(e.target.value); setPage(1); }}
                style={{
                  background: 'var(--bg-secondary)',
                  border: '1px solid var(--border-color)',
                  borderRadius: '8px',
                  padding: '10px 20px',
                  fontSize: '14px',
                  cursor: 'pointer',
                  outline: 'none'
                }}
              >
                <option value="">All Orders</option>
                <option value="pending">Pending</option>
                <option value="processing">Processing</option>
                <option value="shipped">Shipped</option>
                <option value="delivered">Delivered</option>
                <option value="cancelled">Cancelled</option>
              </select>
            </div>

            {loading ? (
              <Spinner />
            ) : orders.length === 0 ? (
              <p style={{ color: 'var(--text-muted)', textAlign: 'center', padding: '40px' }}>No matching orders found in backend.</p>
            ) : (
              <>
                <div className="table-container glass-card" style={{ background: 'var(--bg-secondary)' }}>
                  <table className="table">
                    <thead>
                      <tr>
                        <th>Order Ref</th>
                        <th>Customer</th>
                        <th>Date Placed</th>
                        <th>Total Amount</th>
                        <th>Payment Status</th>
                        <th>Order Status</th>
                        <th style={{ textAlign: 'center' }}>Manage</th>
                      </tr>
                    </thead>
                    <tbody>
                      {orders.map((ord) => (
                        <tr key={ord._id}>
                          <td style={{ fontFamily: 'monospace', fontWeight: 'bold' }}>
                            #{ord._id.substring(12)}
                          </td>
                          <td>
                            <p style={{ fontWeight: 600, color: '#fff' }}>{ord.user?.name}</p>
                            <p style={{ fontSize: '12px', color: 'var(--text-muted)' }}>{ord.user?.email}</p>
                          </td>
                          <td style={{ color: 'var(--text-secondary)' }}>
                            {new Date(ord.createdAt).toLocaleDateString(undefined, { dateStyle: 'medium' })}
                          </td>
                          <td style={{ fontWeight: 600 }}>₹{ord.totalPrice.toLocaleString()}</td>
                          <td>
                            {ord.isPaid ? (
                              <span className="badge badge-success">Paid</span>
                            ) : (
                              <span className="badge badge-danger">Unpaid</span>
                            )}
                          </td>
                          <td>
                            <span className={`badge ${getStatusBadgeColor(ord.status)}`}>
                              {ord.status}
                            </span>
                          </td>
                          <td style={{ textAlign: 'center' }}>
                            <button
                              onClick={() => { setSelectedOrder(ord); setNewStatus(ord.status); }}
                              disabled={ord.status === 'delivered' || ord.status === 'cancelled'}
                              className="btn btn-secondary btn-icon"
                              title="Update order status"
                            >
                              <FiSettings />
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                {/* Pagination */}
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
      </div>

      {/* UPDATE STATUS MODAL OVERLAY */}
      {selectedOrder && (
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          width: '100vw',
          height: '100vh',
          background: 'rgba(0,0,0,0.6)',
          zIndex: 999,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center'
        }}>
          <div className="glass-card animate-fade-in" style={{
            maxWidth: '480px',
            width: '100%',
            padding: '32px',
            background: 'var(--bg-secondary)',
            display: 'flex',
            flexDirection: 'column',
            gap: '20px'
          }}>
            <div>
              <h3 style={{ fontSize: '18px', fontWeight: 600, marginBottom: '6px' }}>
                Update Status: #{selectedOrder._id.substring(12)}
              </h3>
              <p style={{ fontSize: '13px', color: 'var(--text-muted)' }}>
                Client: {selectedOrder.user?.name} — Total: ₹{selectedOrder.totalPrice.toLocaleString()}
              </p>
            </div>

            <form onSubmit={handleUpdateStatusSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              <div className="form-group" style={{ marginBottom: 0 }}>
                <span className="form-label">Lifecycle Status</span>
                <select
                  className="form-control"
                  value={newStatus}
                  onChange={(e) => setNewStatus(e.target.value)}
                  style={{ cursor: 'pointer' }}
                >
                  <option value="pending">Pending</option>
                  <option value="processing">Processing (Confirm order)</option>
                  <option value="shipped">Shipped</option>
                  <option value="delivered">Delivered</option>
                  <option value="cancelled">Cancelled</option>
                </select>
              </div>

              <div className="form-group" style={{ marginBottom: 0 }}>
                <span className="form-label">Status Change Comment</span>
                <textarea
                  rows="3"
                  className="form-control"
                  placeholder="e.g. Package dispatched via express post tracking ID: 12345..."
                  value={statusComment}
                  onChange={(e) => setStatusComment(e.target.value)}
                  style={{ resize: 'none' }}
                ></textarea>
              </div>

              <div style={{ display: 'flex', gap: '12px', marginTop: '10px' }}>
                <button type="button" onClick={() => setSelectedOrder(null)} className="btn btn-secondary" style={{ flexGrow: 1 }}>
                  Cancel
                </button>
                <button type="submit" disabled={updating} className="btn btn-primary" style={{ flexGrow: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}>
                  <FiCheckCircle /> Confirm Change
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <style>{`
        @media (max-width: 991px) {
          .admin-grid {
            grid-template-columns: 1fr !important;
          }
        }
      `}</style>
    </div>
  );
};

export default Orders;

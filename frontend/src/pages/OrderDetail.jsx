import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import api from '../api/axios';
import Spinner from '../components/ui/Spinner';
import { FiArrowLeft, FiClock, FiMapPin, FiCreditCard, FiShoppingBag, FiInfo } from 'react-icons/fi';
import { toast } from 'react-hot-toast';

const OrderDetail = () => {
  const { id } = useParams();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchOrder = async () => {
      try {
        const { data } = await api.get(`/orders/${id}`);
        setOrder(data.order);
      } catch (error) {
        console.error('Failed to retrieve order details:', error.message);
        toast.error('Order invoice not found.');
      } finally {
        setLoading(false);
      }
    };

    fetchOrder();
  }, [id]);

  if (loading) return <Spinner fullPage />;
  if (!order) {
    return (
      <div className="container flex-center" style={{ minHeight: '60vh', flexDirection: 'column', gap: '20px' }}>
        <h2>Order Invoice Not Found</h2>
        <Link to="/orders" className="btn btn-primary"><FiArrowLeft /> Back to My Orders</Link>
      </div>
    );
  }

  const getStatusColor = (status) => {
    const s = status.toLowerCase();
    if (s === 'delivered') return 'var(--accent-green)';
    if (s === 'processing' || s === 'shipped') return 'var(--accent-blue)';
    if (s === 'cancelled') return 'var(--accent-red)';
    return 'var(--accent-gold)';
  };

  return (
    <div style={{ padding: '40px 0 80px 0' }}>
      <div className="container">
        
        {/* Navigation Link */}
        <Link to="/orders" style={{
          display: 'inline-flex',
          alignItems: 'center',
          gap: '8px',
          color: 'var(--text-secondary)',
          fontWeight: 500,
          marginBottom: '32px',
          transition: 'color 0.2s'
        }} onMouseEnter={e => e.target.style.color = '#fff'} onMouseLeave={e => e.target.style.color = 'var(--text-secondary)'}>
          <FiArrowLeft /> Back to My Orders
        </Link>

        {/* ORDER TITLE BAR */}
        <div style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: '20px',
          marginBottom: '40px',
          borderBottom: '1px solid var(--border-color)',
          paddingBottom: '24px'
        }}>
          <div>
            <h1 style={{ fontSize: '28px', fontWeight: 800, color: '#fff', marginBottom: '8px' }}>
              Order #{order._id.substring(12)}
            </h1>
            <p style={{ color: 'var(--text-muted)', fontSize: '14px' }}>
              Placed on {new Date(order.createdAt).toLocaleString(undefined, { dateStyle: 'long', timeStyle: 'short' })}
            </p>
          </div>

          <div style={{ display: 'flex', gap: '12px' }}>
            <span className="badge" style={{
              background: `rgba(${getStatusColor(order.status) === 'var(--accent-green)' ? '16,185,129' : getStatusColor(order.status) === 'var(--accent-red)' ? '239,68,68' : '59,130,246'}, 0.1)`,
              color: getStatusColor(order.status),
              fontSize: '14px',
              padding: '6px 16px'
            }}>
              {order.status}
            </span>
          </div>
        </div>

        {/* INFO GRIDS */}
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
          gap: '30px',
          marginBottom: '40px'
        }}>
          {/* SHIPPING DESTINATION */}
          <div className="glass-card" style={{ padding: '24px', background: 'var(--bg-secondary)' }}>
            <h3 style={{ fontSize: '16px', fontWeight: 600, marginBottom: '16px', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <FiMapPin style={{ color: 'var(--accent-purple)' }} /> Shipping Destination
            </h3>
            <p style={{ fontWeight: 600, fontSize: '15px', color: '#fff', marginBottom: '6px' }}>{order.user?.name || user?.name}</p>
            <p style={{ color: 'var(--text-secondary)', fontSize: '14px', marginBottom: '12px', lineHeight: 1.5 }}>
              {order.shippingAddress.street}<br />
              {order.shippingAddress.city}, {order.shippingAddress.state} — {order.shippingAddress.postalCode}<br />
              {order.shippingAddress.country}
            </p>
            <div style={{ color: 'var(--text-muted)', fontSize: '13px' }}>
              <p>Email: {order.user?.email}</p>
              {order.user?.phone && <p>Phone: {order.user.phone}</p>}
            </div>
          </div>

          {/* PAYMENT DETAILS */}
          <div className="glass-card" style={{ padding: '24px', background: 'var(--bg-secondary)' }}>
            <h3 style={{ fontSize: '16px', fontWeight: 600, marginBottom: '16px', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <FiCreditCard style={{ color: 'var(--accent-purple)' }} /> Payment Details
            </h3>
            <p style={{ color: 'var(--text-secondary)', fontSize: '14px', marginBottom: '16px' }}>
              Method: <strong style={{ color: '#fff', textTransform: 'uppercase' }}>{order.paymentMethod}</strong>
            </p>
            
            {order.isPaid ? (
              <div className="badge badge-success" style={{ marginBottom: '16px' }}>Paid successfully</div>
            ) : (
              <div className="badge badge-danger" style={{ marginBottom: '16px' }}>Pending payment confirmation</div>
            )}

            {order.isPaid && order.paidAt && (
              <div style={{ fontSize: '13px', color: 'var(--text-muted)' }}>
                <p>Paid On: {new Date(order.paidAt).toLocaleString()}</p>
                {order.paymentResult?.razorpay_payment_id && (
                  <p style={{ wordBreak: 'break-all' }}>Ref ID: {order.paymentResult.razorpay_payment_id}</p>
                )}
              </div>
            )}
          </div>

          {/* TRANSITION TIMELINE TRACKING */}
          <div className="glass-card" style={{ padding: '24px', background: 'var(--bg-secondary)' }}>
            <h3 style={{ fontSize: '16px', fontWeight: 600, marginBottom: '16px', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <FiClock style={{ color: 'var(--accent-purple)' }} /> Order Lifecycle
            </h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              {order.statusHistory.map((hist, idx) => (
                <div key={idx} style={{
                  display: 'flex',
                  gap: '12px',
                  position: 'relative',
                  paddingBottom: idx !== order.statusHistory.length - 1 ? '12px' : 0
                }}>
                  {/* Timeline dot & vertical connector line */}
                  <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                    <div style={{
                      width: '10px',
                      height: '10px',
                      borderRadius: '50%',
                      background: idx === order.statusHistory.length - 1 ? 'var(--accent-purple)' : 'rgba(255,255,255,0.2)',
                      boxShadow: idx === order.statusHistory.length - 1 ? '0 0 6px var(--accent-purple)' : 'none',
                      zIndex: 2
                    }} />
                    {idx !== order.statusHistory.length - 1 && (
                      <div style={{ width: '1px', background: 'var(--border-color)', flexGrow: 1, zIndex: 1, marginTop: '4px' }} />
                    )}
                  </div>

                  <div>
                    <p style={{
                      fontSize: '13px',
                      fontWeight: 600,
                      color: idx === order.statusHistory.length - 1 ? '#fff' : 'var(--text-secondary)',
                      textTransform: 'capitalize'
                    }}>{hist.status}</p>
                    <p style={{ fontSize: '11px', color: 'var(--text-muted)' }}>
                      {new Date(hist.updatedAt).toLocaleString(undefined, { dateStyle: 'short', timeStyle: 'short' })}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* ITEMIZATION TABLE */}
        <div className="glass-card" style={{ padding: '30px', background: 'var(--bg-secondary)' }}>
          <h3 style={{ fontSize: '18px', fontWeight: 600, marginBottom: '20px', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <FiShoppingBag style={{ color: 'var(--accent-purple)' }} /> Package Itemization
          </h3>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '20px', marginBottom: '32px' }}>
            {order.orderItems.map((item) => (
              <div key={item._id} style={{
                display: 'flex',
                alignItems: 'center',
                gap: '20px',
                paddingBottom: '16px',
                borderBottom: '1px solid rgba(255,255,255,0.04)'
              }}>
                <img src={item.image} alt={item.name} style={{
                  width: '60px',
                  height: '60px',
                  objectFit: 'cover',
                  borderRadius: '6px',
                  background: 'var(--bg-primary)',
                  border: '1px solid var(--border-color)'
                }} />
                
                <div style={{ flexGrow: 1, minWidth: 0 }}>
                  <h4 style={{ fontSize: '14px', fontWeight: 600, color: '#fff', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{item.name}</h4>
                  <span style={{ fontSize: '12px', color: 'var(--text-muted)' }}>₹{item.price.toLocaleString()} each</span>
                </div>

                <div style={{ textAlign: 'right', flexShrink: 0 }}>
                  <p style={{ fontSize: '14px', color: 'var(--text-secondary)' }}>Qty: <strong>{item.qty}</strong></p>
                  <p style={{ fontSize: '15px', fontWeight: 700, color: '#fff' }}>₹{(item.price * item.qty).toLocaleString()}</p>
                </div>
              </div>
            ))}
          </div>

          {/* Pricing calculations footer */}
          <div style={{
            maxWidth: '300px',
            marginLeft: 'auto',
            display: 'flex',
            flexDirection: 'column',
            gap: '12px',
            fontSize: '14px',
            color: 'var(--text-secondary)'
          }}>
            <div style={{ display: 'flex', justifySelf: 'flex-end', justifyContent: 'space-between' }}>
              <span>Items Total</span>
              <span>₹{order.itemsPrice.toLocaleString()}</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span>Estimated GST (18%)</span>
              <span>₹{order.taxPrice.toLocaleString()}</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span>Shipping Fee</span>
              <span>{order.shippingPrice === 0 ? 'FREE' : `₹${order.shippingPrice}`}</span>
            </div>
            
            <div style={{
              borderTop: '1px solid var(--border-color)',
              paddingTop: '16px',
              display: 'flex',
              justifyContent: 'space-between',
              fontSize: '18px',
              fontWeight: 700,
              color: 'var(--accent-purple)'
            }}>
              <span>Total Price</span>
              <span>₹{order.totalPrice.toLocaleString()}</span>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
};

export default OrderDetail;

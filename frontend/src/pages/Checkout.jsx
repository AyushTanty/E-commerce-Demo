import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import api from '../api/axios';
import { FiMapPin, FiCreditCard, FiDollarSign, FiShoppingBag, FiArrowRight } from 'react-icons/fi';
import { toast } from 'react-hot-toast';

const Checkout = () => {
  const { cart, cartTotal, clearCart } = useCart();
  const { user } = useAuth();
  const navigate = useNavigate();

  // Address selection state (select from saved, or enter manually)
  const [selectedAddressIndex, setSelectedAddressIndex] = useState(0);
  const [useSavedAddress, setUseSavedAddress] = useState(user?.addresses?.length > 0);

  // Manual Address states
  const [street, setStreet] = useState('');
  const [city, setCity] = useState('');
  const [state, setState] = useState('');
  const [postalCode, setPostalCode] = useState('');

  // Payment Method selection
  const [paymentMethod, setPaymentMethod] = useState('razorpay');
  const [razorpayMode, setRazorpayMode] = useState('checkout');
  const [processing, setProcessing] = useState(false);

  // Billing computations (INR)
  const itemsPrice = cartTotal;
  const taxPrice = Math.round(itemsPrice * 0.18);
  const shippingPrice = itemsPrice >= 1000 ? 0 : 60;
  const totalPrice = itemsPrice + taxPrice + shippingPrice;

  const handlePlaceOrder = async (e) => {
    e.preventDefault();
    if (cart.items.length === 0) {
      toast.error('Your cart is empty.');
      return;
    }

    let shippingAddress = {};
    if (useSavedAddress && user?.addresses?.length > 0) {
      const addr = user.addresses[selectedAddressIndex];
      shippingAddress = {
        street: addr.street,
        city: addr.city,
        state: addr.state,
        postalCode: addr.postalCode,
      };
    } else {
      if (!street || !city || !state || !postalCode) {
        toast.error('All shipping address fields are required.');
        return;
      }
      shippingAddress = { street, city, state, postalCode };
    }

    setProcessing(true);
    try {
      // 1. Create DB Order (Initial Status: pending)
      const { data: orderData } = await api.post('/orders', {
        shippingAddress,
        paymentMethod,
      });

      const orderId = orderData.order._id;

      // 2. Process COD Payment Method
      if (paymentMethod === 'cod') {
        // Direct transition
        await api.put(`/orders/${orderId}/status`, {
          status: 'processing',
          comment: 'Order confirmed under Cash on Delivery.',
        });
        await clearCart();
        toast.success('COD Order placed successfully!');
        navigate(`/order-success?orderId=${orderId}`);
        return;
      }

      // 3. Process Razorpay Payment Method
      // Fetch Razorpay credentials or generate mock/live payment order
      const { data: rzpOrderData } = await api.post('/payment/create-order', {
        orderId,
      });

      const { key_id, amount, currency, razorpay_order_id, isMock } = rzpOrderData;

      // Mock transaction fallback
      if (isMock) {
        toast.loading('Simulating payment transaction...', { duration: 1500 });
        setTimeout(async () => {
          try {
            await api.post('/payment/verify', {
              razorpay_order_id,
              orderId,
            });
            await clearCart();
            toast.success('Simulation payment successful!');
            navigate(`/order-success?orderId=${orderId}`);
          } catch (err) {
            toast.error('Simulation payment failed.');
            setProcessing(false);
          }
        }, 1500);
        return;
      }

      // Real SDK widget integration
      const options = {
        key: key_id,
        amount: amount,
        currency: currency,
        name: 'Nebula Store',
        description: `Billing Order Recipt #${orderId.substring(12)}`,
        order_id: razorpay_order_id,
        prefill: {
          name: user.name,
          email: user.email,
          contact: user.phone || '',
        },
        theme: {
          color: '#6C3FE8', // Accent violet
        },
        ...(razorpayMode === 'scan'
          ? {
              display: {
                blocks: [
                  {
                    name: 'Scan UPI QR code',
                    instruments: [{ method: 'upi' }],
                  },
                ],
                hide: [
                  { type: 'card' },
                  { type: 'netbanking' },
                  { type: 'wallet' },
                  { type: 'emi' },
                ],
              },
            }
          : {}),
        handler: async function (response) {
          try {
            const verifyPayload = {
              razorpay_order_id: response.razorpay_order_id,
              razorpay_payment_id: response.razorpay_payment_id,
              razorpay_signature: response.razorpay_signature,
              orderId,
            };
            
            const { data: verifyData } = await api.post('/payment/verify', verifyPayload);
            await clearCart();
            toast.success('Payment verified successfully!');
            navigate(`/order-success?orderId=${orderId}`);
          } catch (err) {
            toast.error(err.response?.data?.message || 'Signature matching failed. Fraud check blocked transaction.');
            setProcessing(false);
          }
        },
        modal: {
          ondismiss: function () {
            toast.warn('Payment window closed by customer.');
            setProcessing(false);
          },
        },
      };

      const paymentObject = new window.Razorpay(options);
      paymentObject.open();

    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to place order.');
      setProcessing(false);
    }
  };

  return (
    <div style={{ padding: '60px 0 80px 0' }}>
      <div className="container">
        <h1 style={{ fontSize: '32px', fontWeight: 800, marginBottom: '40px' }}>Secure Checkout</h1>

        <div style={{
          display: 'grid',
          gridTemplateColumns: '1fr 1px 400px',
          gap: '40px',
          alignItems: 'flex-start'
        }} className="checkout-grid">
          
          {/* COLUMN 1: SHIPPING & BILLING OPTIONS */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '32px' }}>
            
            {/* SHIPPING ADDRESS */}
            <div className="glass-card" style={{ padding: '30px', background: 'var(--bg-secondary)' }}>
              <h3 style={{ fontSize: '18px', fontWeight: 600, marginBottom: '20px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                <FiMapPin style={{ color: 'var(--accent-purple)' }} /> Shipping Destination
              </h3>

              {/* Saved Addresses list */}
              {user?.addresses && user.addresses.length > 0 && (
                <div style={{ marginBottom: '24px' }}>
                  <label style={{ display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer', fontSize: '14px', marginBottom: '12px' }}>
                    <input
                      type="checkbox"
                      checked={useSavedAddress}
                      onChange={(e) => setUseSavedAddress(e.target.checked)}
                      style={{ accentColor: 'var(--accent-purple)' }}
                    />
                    Use a saved billing destination
                  </label>

                  {useSavedAddress && (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                      {user.addresses.map((addr, idx) => (
                        <div
                          key={addr._id}
                          onClick={() => setSelectedAddressIndex(idx)}
                          style={{
                            cursor: 'pointer',
                            padding: '16px',
                            borderRadius: '8px',
                            background: selectedAddressIndex === idx ? 'rgba(108,63,232,0.08)' : 'rgba(255,255,255,0.02)',
                            border: `1px solid ${selectedAddressIndex === idx ? 'var(--accent-purple)' : 'var(--border-color)'}`,
                            transition: 'all 0.2s'
                          }}
                        >
                          <p style={{ fontWeight: 600, fontSize: '14px', marginBottom: '2px' }}>{addr.street}</p>
                          <p style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>
                            {addr.city}, {addr.state} — {addr.postalCode}
                          </p>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {/* Manual inputs */}
              {(!useSavedAddress || !user?.addresses?.length) && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }} className="animate-fade-in">
                  <div className="form-group" style={{ marginBottom: 0 }}>
                    <span className="form-label">Street Address</span>
                    <input
                      type="text"
                      className="form-control"
                      placeholder="123 Luxury Lane"
                      value={street}
                      onChange={(e) => setStreet(e.target.value)}
                    />
                  </div>

                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                    <div className="form-group" style={{ marginBottom: 0 }}>
                      <span className="form-label">City</span>
                      <input
                        type="text"
                        className="form-control"
                        placeholder="Mumbai"
                        value={city}
                        onChange={(e) => setCity(e.target.value)}
                      />
                    </div>
                    <div className="form-group" style={{ marginBottom: 0 }}>
                      <span className="form-label">State</span>
                      <input
                        type="text"
                        className="form-control"
                        placeholder="Maharashtra"
                        value={state}
                        onChange={(e) => setState(e.target.value)}
                      />
                    </div>
                  </div>

                  <div className="form-group" style={{ marginBottom: 0 }}>
                    <span className="form-label">Postal / Zip Code</span>
                    <input
                      type="text"
                      className="form-control"
                      placeholder="400001"
                      value={postalCode}
                      onChange={(e) => setPostalCode(e.target.value)}
                    />
                  </div>
                </div>
              )}
            </div>

            {/* PAYMENT METHOD */}
            <div className="glass-card" style={{ padding: '30px', background: 'var(--bg-secondary)' }}>
              <h3 style={{ fontSize: '18px', fontWeight: 600, marginBottom: '20px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                <FiCreditCard style={{ color: 'var(--accent-purple)' }} /> Payment Provider
              </h3>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                {/* Razorpay Option */}
                <div
                  onClick={() => setPaymentMethod('razorpay')}
                  style={{
                    cursor: 'pointer',
                    padding: '16px',
                    borderRadius: '8px',
                    background: paymentMethod === 'razorpay' ? 'rgba(108,63,232,0.08)' : 'rgba(255,255,255,0.02)',
                    border: `1px solid ${paymentMethod === 'razorpay' ? 'var(--accent-purple)' : 'var(--border-color)'}`,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    transition: 'all 0.2s'
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                    <FiCreditCard size={18} style={{ color: paymentMethod === 'razorpay' ? 'var(--accent-purple)' : 'var(--text-muted)' }} />
                    <div>
                      <p style={{ fontWeight: 600, fontSize: '14px' }}>Razorpay Secure Checkout</p>
                      <p style={{ fontSize: '12px', color: 'var(--text-muted)' }}>
                        {razorpayMode === 'scan' ? 'Scan the generated UPI QR code in the Razorpay widget.' : 'UPI, Credit/Debit Card, Netbanking, Wallets'}
                      </p>
                    </div>
                  </div>
                  <input
                    type="radio"
                    name="payment"
                    checked={paymentMethod === 'razorpay'}
                    onChange={() => setPaymentMethod('razorpay')}
                    style={{ accentColor: 'var(--accent-purple)' }}
                  />
                </div>
                {paymentMethod === 'razorpay' && (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', marginTop: '16px' }}>
                    <span style={{ fontSize: '13px', color: 'var(--text-muted)' }}>Razorpay mode</span>
                    <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
                      {['checkout', 'scan'].map((mode) => (
                        <button
                          key={mode}
                          type="button"
                          onClick={() => setRazorpayMode(mode)}
                          style={{
                            padding: '10px 14px',
                            borderRadius: '8px',
                            border: `1px solid ${razorpayMode === mode ? 'var(--accent-purple)' : 'transparent'}`,
                            background: razorpayMode === mode ? 'rgba(108,63,232,0.08)' : 'rgba(255,255,255,0.04)',
                            color: razorpayMode === mode ? '#fff' : 'var(--text-secondary)',
                            cursor: 'pointer',
                            minWidth: '120px',
                            textAlign: 'center',
                          }}
                        >
                          {mode === 'scan' ? 'Scanner (UPI QR)' : 'Standard Checkout'}
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {/* COD Option */}
                <div
                  onClick={() => setPaymentMethod('cod')}
                  style={{
                    cursor: 'pointer',
                    padding: '16px',
                    borderRadius: '8px',
                    background: paymentMethod === 'cod' ? 'rgba(108,63,232,0.08)' : 'rgba(255,255,255,0.02)',
                    border: `1px solid ${paymentMethod === 'cod' ? 'var(--accent-purple)' : 'var(--border-color)'}`,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    transition: 'all 0.2s'
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                    <FiDollarSign size={18} style={{ color: paymentMethod === 'cod' ? 'var(--accent-purple)' : 'var(--text-muted)' }} />
                    <div>
                      <p style={{ fontWeight: 600, fontSize: '14px' }}>Cash on Delivery (COD)</p>
                      <p style={{ fontSize: '12px', color: 'var(--text-muted)' }}>Pay securely in cash upon package delivery</p>
                    </div>
                  </div>
                  <input
                    type="radio"
                    name="payment"
                    checked={paymentMethod === 'cod'}
                    onChange={() => setPaymentMethod('cod')}
                    style={{ accentColor: 'var(--accent-purple)' }}
                  />
                </div>
              </div>
            </div>

          </div>

          {/* DIVIDER */}
          <div style={{ width: '1px', background: 'var(--border-color)', height: '100%' }} className="checkout-divider" />

          {/* COLUMN 2: SUMMARY & SUBMIT */}
          <div className="glass-card" style={{ padding: '30px', background: 'var(--bg-secondary)', position: 'sticky', top: '95px' }}>
            <h3 style={{ fontSize: '18px', fontWeight: 600, marginBottom: '20px', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <FiShoppingBag style={{ color: 'var(--accent-purple)' }} /> Order Invoice
            </h3>

            {/* Cart Items Preview */}
            <div style={{
              display: 'flex',
              flexDirection: 'column',
              gap: '12px',
              maxHeight: '180px',
              overflowY: 'auto',
              marginBottom: '20px',
              paddingRight: '4px'
            }}>
              {cart.items.map((item) => {
                const product = item.product;
                if (!product) return null;
                const price = product.discountPrice && product.discountPrice > 0 ? product.discountPrice : product.price;

                return (
                  <div key={item._id} style={{ display: 'flex', justifyContent: 'space-between', fontSize: '13px' }}>
                    <span style={{ color: 'var(--text-secondary)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', maxWidth: '240px' }}>
                      {product.name} <strong style={{ color: '#fff' }}>x {item.quantity}</strong>
                    </span>
                    <span style={{ fontWeight: 600 }}>₹{(price * item.quantity).toLocaleString()}</span>
                  </div>
                );
              })}
            </div>

            {/* Price Calculations */}
            <div style={{
              borderTop: '1px solid var(--border-color)',
              paddingTop: '20px',
              display: 'flex',
              flexDirection: 'column',
              gap: '12px',
              fontSize: '14px',
              color: 'var(--text-secondary)',
              marginBottom: '20px'
            }}>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span>Subtotal</span>
                <span>₹{itemsPrice.toLocaleString()}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span>Estimated GST (18%)</span>
                <span>₹{taxPrice.toLocaleString()}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span>Shipping Fees</span>
                <span>{shippingPrice === 0 ? <strong style={{ color: 'var(--accent-green)' }}>FREE</strong> : `₹${shippingPrice}`}</span>
              </div>
              
              <div style={{
                borderTop: '1px solid var(--border-color)',
                paddingTop: '16px',
                display: 'flex',
                justifyContent: 'space-between',
                fontSize: '18px',
                fontWeight: 700,
                color: '#fff'
              }}>
                <span>Total Amount</span>
                <span style={{ color: 'var(--accent-purple)' }}>₹{totalPrice.toLocaleString()}</span>
              </div>
            </div>

            <button
              onClick={handlePlaceOrder}
              disabled={processing || cart.items.length === 0}
              className="btn btn-primary"
              style={{
                width: '100%',
                padding: '14px',
                borderRadius: '8px',
                fontWeight: 600,
                fontSize: '15px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '8px'
              }}
            >
              {processing ? 'Processing transaction...' : 'Place Secure Order'} <FiArrowRight />
            </button>
          </div>

        </div>
      </div>

      <style>{`
        @media (max-width: 991px) {
          .checkout-grid {
            grid-template-columns: 1fr !important;
          }
          .checkout-divider {
            display: none !important;
          }
        }
      `}</style>
    </div>
  );
};

export default Checkout;

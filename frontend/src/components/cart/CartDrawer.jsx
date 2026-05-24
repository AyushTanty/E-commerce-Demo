import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useCart } from '../../context/CartContext';
import { AnimatePresence, motion } from 'framer-motion';
import { FiX, FiMinus, FiPlus, FiTrash2, FiShoppingBag, FiArrowRight } from 'react-icons/fi';

const CartDrawer = ({ isOpen, onClose }) => {
  const { cart, removeFromCart, updateQuantity, cartTotal, itemsCount } = useCart();
  const navigate = useNavigate();

  const handleQuantityChange = async (productId, currentQty, amount) => {
    const newQty = currentQty + amount;
    if (newQty < 1) return;
    await updateQuantity(productId, newQty);
  };

  const handleCheckout = () => {
    onClose();
    navigate('/checkout');
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* OVERLAY */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 0.6 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            style={{
              position: 'fixed',
              top: 0,
              left: 0,
              width: '100vw',
              height: '100vh',
              background: '#000',
              zIndex: 999
            }}
          />

          {/* SLIDE-OUT DRAWER */}
          <motion.div
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', damping: 25, stiffness: 200 }}
            style={{
              position: 'fixed',
              top: 0,
              right: 0,
              width: '100%',
              maxWidth: '480px',
              height: '100vh',
              background: 'var(--bg-secondary)',
              borderLeft: '1px solid var(--border-color)',
              boxShadow: '-10px 0 30px rgba(0,0,0,0.5)',
              zIndex: 1000,
              display: 'flex',
              flexDirection: 'column'
            }}
          >
            {/* DRAWER HEADER */}
            <div style={{
              padding: '24px',
              borderBottom: '1px solid var(--border-color)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between'
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                <FiShoppingBag style={{ fontSize: '20px', color: 'var(--accent-purple)' }} />
                <h2 style={{ fontSize: '18px', fontWeight: 600 }}>Shopping Bag ({itemsCount})</h2>
              </div>
              <button onClick={onClose} style={{
                cursor: 'pointer',
                fontSize: '22px',
                color: 'var(--text-muted)',
                transition: 'color 0.2s'
              }} onMouseEnter={e => e.target.style.color = '#fff'} onMouseLeave={e => e.target.style.color = 'var(--text-muted)'}>
                <FiX />
              </button>
            </div>

            {/* DRAWER CONTENT */}
            <div style={{
              flexGrow: 1,
              overflowY: 'auto',
              padding: '24px',
              display: 'flex',
              flexDirection: 'column',
              gap: '20px'
            }}>
              {cart.items.length === 0 ? (
                <div style={{
                  height: '100%',
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  justifyContent: 'center',
                  textAlign: 'center',
                  gap: '16px',
                  color: 'var(--text-muted)'
                }}>
                  <FiShoppingBag style={{ fontSize: '48px', opacity: 0.3 }} />
                  <p style={{ fontSize: '15px' }}>Your shopping bag is currently empty.</p>
                  <button onClick={onClose} className="btn btn-secondary" style={{ padding: '8px 20px' }}>Shop Now</button>
                </div>
              ) : (
                cart.items.map((item) => {
                  const product = item.product;
                  if (!product) return null;
                  const price = product.discountPrice && product.discountPrice > 0 ? product.discountPrice : product.price;

                  return (
                    <div key={item._id} style={{
                      display: 'flex',
                      gap: '16px',
                      paddingBottom: '20px',
                      borderBottom: '1px solid rgba(255,255,255,0.04)'
                    }}>
                      {/* Image */}
                      <div style={{
                        width: '80px',
                        height: '80px',
                        borderRadius: '6px',
                        overflow: 'hidden',
                        background: 'var(--bg-primary)',
                        border: '1px solid var(--border-color)',
                        flexShrink: 0
                      }}>
                        <img src={product.imageUrl} alt={product.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                      </div>

                      {/* Details */}
                      <div style={{ display: 'flex', flexDirection: 'column', flexGrow: 1, minWidth: 0 }}>
                        <h4 style={{
                          fontSize: '14px',
                          fontWeight: 500,
                          color: '#fff',
                          marginBottom: '4px',
                          whiteSpace: 'nowrap',
                          overflow: 'hidden',
                          textOverflow: 'ellipsis'
                        }}>{product.name}</h4>
                        <span style={{ fontSize: '12px', color: 'var(--text-muted)', marginBottom: '8px' }}>{product.brand}</span>
                        
                        <div style={{
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'space-between',
                          marginTop: 'auto'
                        }}>
                          {/* Qty selector */}
                          <div style={{
                            display: 'flex',
                            alignItems: 'center',
                            background: 'var(--bg-primary)',
                            border: '1px solid var(--border-color)',
                            borderRadius: '4px',
                            padding: '2px'
                          }}>
                            <button onClick={() => handleQuantityChange(product._id, item.quantity, -1)} style={{
                              cursor: 'pointer', padding: '4px', display: 'flex', alignItems: 'center', color: 'var(--text-secondary)'
                            }}><FiMinus size={12} /></button>
                            <span style={{ width: '32px', textAlign: 'center', fontSize: '13px', fontWeight: 600 }}>{item.quantity}</span>
                            <button onClick={() => handleQuantityChange(product._id, item.quantity, 1)} style={{
                              cursor: 'pointer', padding: '4px', display: 'flex', alignItems: 'center', color: 'var(--text-secondary)'
                            }}><FiPlus size={12} /></button>
                          </div>

                          {/* Price */}
                          <span style={{ fontSize: '14px', fontWeight: 600, color: 'var(--text-primary)' }}>
                            ₹{(price * item.quantity).toLocaleString()}
                          </span>
                        </div>
                      </div>

                      {/* Remove Button */}
                      <button onClick={() => removeFromCart(product._id)} style={{
                        alignSelf: 'flex-start',
                        cursor: 'pointer',
                        color: 'rgba(239, 68, 68, 0.4)',
                        padding: '4px',
                        transition: 'color 0.2s'
                      }} onMouseEnter={e => e.target.style.color = 'var(--accent-red)'} onMouseLeave={e => e.target.style.color = 'rgba(239, 68, 68, 0.4)'}>
                        <FiTrash2 size={16} />
                      </button>
                    </div>
                  );
                })
              )}
            </div>

            {/* DRAWER FOOTER SUMMARY */}
            {cart.items.length > 0 && (
              <div style={{
                padding: '24px',
                borderTop: '1px solid var(--border-color)',
                background: 'rgba(8,11,20,0.5)',
                display: 'flex',
                flexDirection: 'column',
                gap: '16px'
              }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ color: 'var(--text-secondary)', fontSize: '14px' }}>Subtotal</span>
                  <span style={{ fontSize: '20px', fontWeight: 700, color: '#fff' }}>₹{cartTotal.toLocaleString()}</span>
                </div>
                <p style={{ fontSize: '12px', color: 'var(--text-muted)', lineHeight: 1.4 }}>
                  Taxes, shipping, and promotional discounts calculated securely on the next page.
                </p>
                <button onClick={handleCheckout} className="btn btn-primary" style={{
                  padding: '14px',
                  borderRadius: '8px',
                  fontWeight: 600,
                  fontSize: '15px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '8px',
                  width: '100%'
                }}>
                  Proceed To Checkout <FiArrowRight />
                </button>
              </div>
            )}
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
};

export default CartDrawer;

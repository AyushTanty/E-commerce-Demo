import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useCart } from '../../context/CartContext';
import StarRating from './StarRating';
import { FiShoppingCart, FiArrowRight } from 'react-icons/fi';

const ProductCard = ({ product }) => {
  const { addToCart } = useCart();
  const [adding, setAdding] = useState(false);

  const handleAddToCart = async (e) => {
    e.preventDefault(); // Prevents clicking the link navigation
    setAdding(true);
    await addToCart(product._id, 1);
    setAdding(false);
  };

  const hasDiscount = product.discountPrice && product.discountPrice > 0;
  const price = hasDiscount ? product.discountPrice : product.price;

  return (
    <div className="glass-card animate-fade-in" style={{
      display: 'flex',
      flexDirection: 'column',
      height: '100%',
      overflow: 'hidden',
      position: 'relative'
    }} className="prod-card">
      
      {/* BADGE (Discount or Out of stock) */}
      {product.stock === 0 ? (
        <span style={{
          position: 'absolute',
          top: '12px',
          left: '12px',
          zIndex: 10,
          background: 'rgba(239, 68, 68, 0.9)',
          color: '#fff',
          fontSize: '11px',
          fontWeight: 700,
          padding: '4px 10px',
          borderRadius: '4px',
          textTransform: 'uppercase'
        }}>Out of stock</span>
      ) : hasDiscount ? (
        <span style={{
          position: 'absolute',
          top: '12px',
          left: '12px',
          zIndex: 10,
          background: 'var(--accent-purple)',
          color: '#fff',
          fontSize: '11px',
          fontWeight: 700,
          padding: '4px 10px',
          borderRadius: '4px',
          textTransform: 'uppercase',
          boxShadow: '0 0 10px rgba(108, 63, 232, 0.4)'
        }}>Save {Math.round(((product.price - product.discountPrice) / product.price) * 100)}%</span>
      ) : null}

      {/* PRODUCT IMAGE */}
      <Link to={`/product/${product._id}`} style={{
        display: 'block',
        aspectRatio: '1',
        overflow: 'hidden',
        background: 'var(--bg-secondary)',
        borderBottom: '1px solid var(--border-color)'
      }}>
        <img
          src={product.imageUrl}
          alt={product.name}
          style={{
            width: '100%',
            height: '100%',
            objectFit: 'cover',
            transition: 'transform var(--transition-normal)'
          }}
          className="prod-img"
        />
      </Link>

      {/* CONTENT */}
      <div style={{
        padding: '20px',
        display: 'flex',
        flexDirection: 'column',
        flexGrow: 1
      }}>
        <span style={{
          fontSize: '12px',
          textTransform: 'uppercase',
          color: 'var(--text-muted)',
          letterSpacing: '0.05em',
          fontWeight: 600,
          marginBottom: '4px'
        }}>{product.category}</span>

        <Link to={`/product/${product._id}`}>
          <h3 style={{
            fontSize: '16px',
            fontWeight: 600,
            color: '#fff',
            marginBottom: '8px',
            lineHeight: 1.4,
            display: '-webkit-box',
            WebkitLineClamp: 2,
            WebkitBoxOrient: 'vertical',
            overflow: 'hidden',
            height: '44px',
            transition: 'color 0.2s'
          }} className="prod-title">{product.name}</h3>
        </Link>

        {/* RATING */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '12px' }}>
          <StarRating rating={product.averageRating} size={14} />
          <span style={{ fontSize: '12px', color: 'var(--text-muted)' }}>({product.numReviews})</span>
        </div>

        {/* PRICING & BUY */}
        <div style={{
          marginTop: 'auto',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          gap: '12px'
        }}>
          <div>
            {hasDiscount ? (
              <div style={{ display: 'flex', flexDirection: 'column' }}>
                <span style={{ fontSize: '18px', fontWeight: 700, color: 'var(--accent-purple)' }}>₹{price.toLocaleString()}</span>
                <span style={{ fontSize: '13px', textDecoration: 'line-through', color: 'var(--text-muted)' }}>₹{product.price.toLocaleString()}</span>
              </div>
            ) : (
              <span style={{ fontSize: '18px', fontWeight: 700, color: '#fff' }}>₹{product.price.toLocaleString()}</span>
            )}
          </div>

          {product.stock > 0 ? (
            <button
              onClick={handleAddToCart}
              disabled={adding}
              className="btn btn-primary"
              style={{
                width: '40px',
                height: '40px',
                padding: 0,
                borderRadius: '50%',
                flexShrink: 0
              }}
            >
              <FiShoppingCart style={{ fontSize: '16px' }} />
            </button>
          ) : (
            <Link
              to={`/product/${product._id}`}
              className="btn btn-secondary"
              style={{
                width: '40px',
                height: '40px',
                padding: 0,
                borderRadius: '50%',
                flexShrink: 0
              }}
            >
              <FiArrowRight style={{ fontSize: '16px' }} />
            </Link>
          )}
        </div>
      </div>

      <style>{`
        .prod-card {
          transition: transform 0.3s cubic-bezier(0.4, 0, 0.2, 1), border-color 0.3s, box-shadow 0.3s;
        }
        .prod-card:hover {
          transform: translateY(-4px);
          border-color: rgba(108, 63, 232, 0.3);
          box-shadow: 0 12px 40px rgba(108, 63, 232, 0.15);
        }
        .prod-card:hover .prod-img {
          transform: scale(1.05);
        }
        .prod-card:hover .prod-title {
          color: var(--accent-purple) !important;
        }
      `}</style>
    </div>
  );
};

export default ProductCard;

import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import api from '../api/axios';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import StarRating from '../components/product/StarRating';
import Spinner from '../components/ui/Spinner';
import { FiShoppingCart, FiArrowLeft, FiMessageSquare, FiTrendingUp } from 'react-icons/fi';
import { toast } from 'react-hot-toast';

const ProductDetail = () => {
  const { id } = useParams();
  const { addToCart } = useCart();
  const { isAuthenticated } = useAuth();
  
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [quantity, setQuantity] = useState(1);
  const [adding, setAdding] = useState(false);

  // Review states
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [submittingReview, setSubmittingReview] = useState(false);

  const fetchProduct = async () => {
    try {
      const { data } = await api.get(`/products/${id}`);
      setProduct(data.product);
    } catch (error) {
      console.error('Failed to retrieve product details:', error.message);
      toast.error('Product not found.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProduct();
  }, [id]);

  const handleAddToCart = async () => {
    setAdding(true);
    const success = await addToCart(product._id, quantity);
    setAdding(false);
  };

  const handleReviewSubmit = async (e) => {
    e.preventDefault();
    if (!comment.trim()) {
      toast.error('Review comment cannot be empty.');
      return;
    }

    setSubmittingReview(true);
    try {
      const { data } = await api.post(`/products/${id}/reviews`, { rating, comment });
      toast.success(data.message || 'Review posted successfully!');
      setComment('');
      setRating(5);
      fetchProduct(); // reload reviews
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to submit review.');
    } finally {
      setSubmittingReview(false);
    }
  };

  if (loading) return <Spinner fullPage />;
  if (!product) {
    return (
      <div className="container flex-center" style={{ minHeight: '60vh', flexDirection: 'column', gap: '20px' }}>
        <h2>Product not found</h2>
        <Link to="/" className="btn btn-primary"><FiArrowLeft /> Back to catalog</Link>
      </div>
    );
  }

  const hasDiscount = product.discountPrice && product.discountPrice > 0;
  const price = hasDiscount ? product.discountPrice : product.price;

  return (
    <div style={{ padding: '40px 0 80px 0' }}>
      <div className="container">
        {/* Back Link */}
        <Link to="/" style={{
          display: 'inline-flex',
          alignItems: 'center',
          gap: '8px',
          color: 'var(--text-secondary)',
          fontWeight: 500,
          marginBottom: '32px',
          transition: 'color 0.2s'
        }} onMouseEnter={e => e.target.style.color = '#fff'} onMouseLeave={e => e.target.style.color = 'var(--text-secondary)'}>
          <FiArrowLeft /> Back to Catalog
        </Link>

        {/* DETAILS GRID */}
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
          gap: '50px',
          marginBottom: '60px'
        }}>
          {/* IMAGE PANEL */}
          <div className="glass-card" style={{
            background: 'var(--bg-secondary)',
            aspectRatio: '1',
            borderRadius: '16px',
            overflow: 'hidden',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '20px'
          }}>
            <img
              src={product.imageUrl}
              alt={product.name}
              style={{
                width: '100%',
                height: '100%',
                objectFit: 'contain',
                borderRadius: '8px'
              }}
            />
          </div>

          {/* ATTRIBUTES PANEL */}
          <div style={{ display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
            <div style={{ display: 'flex', gap: '8px', marginBottom: '16px', flexWrap: 'wrap' }}>
              <span className="badge badge-info">{product.category}</span>
              <span className="badge badge-success" style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                <FiTrendingUp /> {product.brand}
              </span>
            </div>

            <h1 style={{ fontSize: '32px', fontWeight: 800, color: '#fff', marginBottom: '12px', lineHeight: 1.2 }}>
              {product.name}
            </h1>

            {/* Ratings summary */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '24px' }}>
              <StarRating rating={product.averageRating} size={18} />
              <span style={{ fontSize: '14px', color: '#fff', fontWeight: 600 }}>{product.averageRating.toFixed(1)}</span>
              <span style={{ fontSize: '14px', color: 'var(--text-muted)' }}>({product.numReviews} review{product.numReviews !== 1 ? 's' : ''})</span>
            </div>

            {/* Price comparisons */}
            <div style={{
              padding: '20px',
              background: 'var(--bg-secondary)',
              border: '1px solid var(--border-color)',
              borderRadius: '12px',
              marginBottom: '32px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between'
            }}>
              <div>
                <span style={{ fontSize: '13px', color: 'var(--text-muted)', display: 'block', marginBottom: '4px' }}>Standard retail price</span>
                {hasDiscount ? (
                  <div style={{ display: 'flex', alignItems: 'baseline', gap: '10px' }}>
                    <span style={{ fontSize: '28px', fontWeight: 800, color: 'var(--accent-purple)' }}>₹{price.toLocaleString()}</span>
                    <span style={{ fontSize: '16px', textDecoration: 'line-through', color: 'var(--text-muted)' }}>₹{product.price.toLocaleString()}</span>
                  </div>
                ) : (
                  <span style={{ fontSize: '28px', fontWeight: 800, color: '#fff' }}>₹{product.price.toLocaleString()}</span>
                )}
              </div>

              <div>
                <span style={{ fontSize: '13px', color: 'var(--text-muted)', display: 'block', marginBottom: '4px', textAlign: 'right' }}>Stock Availability</span>
                {product.stock > 0 ? (
                  <span className="badge badge-success">In Stock ({product.stock})</span>
                ) : (
                  <span className="badge badge-danger">Out of Stock</span>
                )}
              </div>
            </div>

            {/* Description */}
            <p style={{
              color: 'var(--text-secondary)',
              fontSize: '15px',
              lineHeight: 1.7,
              marginBottom: '32px',
              whiteSpace: 'pre-line'
            }}>
              {product.description}
            </p>

            {/* ADD TO BAG WIDGETS */}
            {product.stock > 0 && (
              <div style={{ display: 'flex', gap: '16px', alignItems: 'center' }}>
                <div style={{
                  display: 'flex',
                  alignItems: 'center',
                  background: 'var(--bg-secondary)',
                  border: '1px solid var(--border-color)',
                  borderRadius: '8px',
                  padding: '4px'
                }}>
                  <button
                    onClick={() => setQuantity(Math.max(1, quantity - 1))}
                    style={{ cursor: 'pointer', padding: '10px 16px', fontSize: '18px', fontWeight: 'bold' }}
                  >-</button>
                  <span style={{ width: '40px', textAlign: 'center', fontWeight: 600 }}>{quantity}</span>
                  <button
                    onClick={() => setQuantity(Math.min(product.stock, quantity + 1))}
                    style={{ cursor: 'pointer', padding: '10px 16px', fontSize: '18px', fontWeight: 'bold' }}
                  >+</button>
                </div>

                <button
                  onClick={handleAddToCart}
                  disabled={adding}
                  className="btn btn-primary"
                  style={{
                    flexGrow: 1,
                    padding: '16px',
                    borderRadius: '8px',
                    fontSize: '16px',
                    fontWeight: 600
                  }}
                >
                  <FiShoppingCart /> Add to Shopping Bag
                </button>
              </div>
            )}
          </div>
        </div>

        {/* REVIEWS GRID LAYOUT */}
        <div style={{
          borderTop: '1px solid var(--border-color)',
          paddingTop: '50px',
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
          gap: '50px'
        }}>
          {/* REVIEWS LIST */}
          <div>
            <h3 style={{ fontSize: '20px', fontWeight: 600, marginBottom: '24px', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <FiMessageSquare /> Customer Feedback ({product.reviews.length})
            </h3>

            {product.reviews.length === 0 ? (
              <p style={{ color: 'var(--text-muted)', fontSize: '14px' }}>No reviews posted for this device yet.</p>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                {product.reviews.map((rev) => (
                  <div key={rev._id} className="glass-card" style={{ padding: '20px', background: 'var(--bg-secondary)' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px' }}>
                      <span style={{ fontWeight: 600, fontSize: '14px' }}>{rev.name}</span>
                      <span style={{ fontSize: '12px', color: 'var(--text-muted)' }}>
                        {new Date(rev.createdAt).toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' })}
                      </span>
                    </div>
                    <div style={{ marginBottom: '8px' }}>
                      <StarRating rating={rev.rating} size={12} />
                    </div>
                    <p style={{ color: 'var(--text-secondary)', fontSize: '14px', lineHeight: 1.5 }}>{rev.comment}</p>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* APPEND REVIEW PANEL */}
          <div>
            <h3 style={{ fontSize: '20px', fontWeight: 600, marginBottom: '24px' }}>Write a Review</h3>

            {isAuthenticated ? (
              <form onSubmit={handleReviewSubmit} className="glass-card" style={{ padding: '24px', background: 'var(--bg-secondary)' }}>
                <div className="form-group">
                  <span className="form-label">Review Rating</span>
                  <div style={{ display: 'flex', gap: '8px', paddingTop: '4px' }}>
                    <StarRating rating={rating} size={24} interactive onChange={(val) => setRating(val)} />
                  </div>
                </div>

                <div className="form-group">
                  <span className="form-label">Review Comment</span>
                  <textarea
                    rows="4"
                    className="form-control"
                    placeholder="Provide your experience with this device..."
                    value={comment}
                    onChange={(e) => setComment(e.target.value)}
                    style={{ resize: 'none' }}
                  ></textarea>
                </div>

                <button type="submit" disabled={submittingReview} className="btn btn-primary" style={{ width: '100%' }}>
                  Submit review feedback
                </button>
              </form>
            ) : (
              <div className="glass-card" style={{ padding: '24px', textAlign: 'center', background: 'var(--bg-secondary)' }}>
                <p style={{ color: 'var(--text-secondary)', fontSize: '14px', marginBottom: '16px' }}>
                  Please login to write review feedback for this product.
                </p>
                <Link to="/login" className="btn btn-secondary">Login here</Link>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProductDetail;

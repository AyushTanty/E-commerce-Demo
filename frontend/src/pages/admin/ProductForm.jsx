import React, { useState, useEffect } from 'react';
import { useNavigate, useParams, Link } from 'react-router-dom';
import api from '../../api/axios';
import AdminSidebar from '../../components/layout/AdminSidebar';
import Spinner from '../../components/ui/Spinner';
import { FiArrowLeft, FiPlus, FiSave, FiUploadCloud } from 'react-icons/fi';
import { toast } from 'react-hot-toast';

const ProductForm = () => {
  const { id } = useParams();
  const isEditMode = !!id;
  const navigate = useNavigate();

  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);

  // Form Fields
  const [name, setName] = useState('');
  const [price, setPrice] = useState('');
  const [discountPrice, setDiscountPrice] = useState('');
  const [category, setCategory] = useState('Electronics');
  const [brand, setBrand] = useState('');
  const [stock, setStock] = useState('');
  const [description, setDescription] = useState('');
  const [isFeatured, setIsFeatured] = useState(false);

  // Image Upload Fields
  const [imageFile, setImageFile] = useState(null);
  const [imageUrl, setImageUrl] = useState('');
  const [imagePreview, setImagePreview] = useState('');

  useEffect(() => {
    if (!isEditMode) return;

    const fetchProduct = async () => {
      setLoading(true);
      try {
        const { data } = await api.get(`/products/${id}`);
        const p = data.product;
        
        setName(p.name);
        setPrice(p.price);
        setDiscountPrice(p.discountPrice || '');
        setCategory(p.category);
        setBrand(p.brand);
        setStock(p.stock);
        setDescription(p.description);
        setIsFeatured(p.isFeatured || false);
        setImageUrl(p.imageUrl);
        setImagePreview(p.imageUrl);
      } catch (error) {
        console.error('Failed to load product for editing:', error.message);
        toast.error('Product not found.');
      } finally {
        setLoading(false);
      }
    };

    fetchProduct();
  }, [id, isEditMode]);

  const handleImageFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setImageFile(file);
      setImagePreview(URL.createObjectURL(file));
      setImageUrl(''); // Clear static url if file chosen
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!name || !price || !brand || !stock || !description) {
      toast.error('Please enter all required fields.');
      return;
    }

    setSaving(true);
    try {
      const formData = new FormData();
      formData.append('name', name);
      formData.append('price', Number(price));
      if (discountPrice) formData.append('discountPrice', Number(discountPrice));
      formData.append('category', category);
      formData.append('brand', brand);
      formData.append('stock', Number(stock));
      formData.append('description', description);
      formData.append('isFeatured', isFeatured);

      // Attach file or static url
      if (imageFile) {
        formData.append('image', imageFile);
      } else if (imageUrl) {
        formData.append('imageUrl', imageUrl);
      } else if (!isEditMode) {
        toast.error('Please upload an image file or enter a static image URL.');
        setSaving(false);
        return;
      }

      const config = {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      };

      if (isEditMode) {
        const { data } = await api.put(`/products/${id}`, formData, config);
        toast.success(data.message || 'Product updated successfully!');
      } else {
        const { data } = await api.post('/products', formData, config);
        toast.success(data.message || 'Product created successfully!');
      }

      navigate('/admin/products');
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to submit product details.');
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <Spinner fullPage />;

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
            <div>
              <Link to="/admin/products" style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', color: 'var(--text-secondary)', fontSize: '14px', marginBottom: '16px' }}>
                <FiArrowLeft /> Back to products catalog
              </Link>
              <h1 style={{ fontSize: '28px', fontWeight: 800, color: '#fff' }}>
                {isEditMode ? 'Modify Device Details' : 'Register New Device Product'}
              </h1>
            </div>

            {/* FORM CARD */}
            <form onSubmit={handleSubmit} className="glass-card" style={{
              padding: '40px',
              background: 'var(--bg-secondary)',
              display: 'grid',
              gridTemplateColumns: '1fr 300px',
              gap: '40px'
            }} className="admin-form-grid">
              
              {/* LEFT COLUMN: FORM DETAILS */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                
                <div className="form-group" style={{ marginBottom: 0 }}>
                  <span className="form-label">Product Device Name *</span>
                  <input
                    type="text"
                    required
                    className="form-control"
                    placeholder="e.g. iPhone 15 Pro Max"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                  />
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
                  <div className="form-group" style={{ marginBottom: 0 }}>
                    <span className="form-label">Device Brand *</span>
                    <input
                      type="text"
                      required
                      className="form-control"
                      placeholder="e.g. Apple"
                      value={brand}
                      onChange={(e) => setBrand(e.target.value)}
                    />
                  </div>
                  <div className="form-group" style={{ marginBottom: 0 }}>
                    <span className="form-label">Device Category *</span>
                    <select
                      className="form-control"
                      value={category}
                      onChange={(e) => setCategory(e.target.value)}
                      style={{ cursor: 'pointer' }}
                    >
                      <option value="Electronics">Electronics</option>
                      <option value="Fashion">Fashion</option>
                      <option value="Home">Home</option>
                      <option value="Books">Books</option>
                      <option value="Fitness">Fitness</option>
                    </select>
                  </div>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '16px' }}>
                  <div className="form-group" style={{ marginBottom: 0 }}>
                    <span className="form-label">Standard Price (₹) *</span>
                    <input
                      type="number"
                      required
                      min="0"
                      className="form-control"
                      placeholder="e.g. 139900"
                      value={price}
                      onChange={(e) => setPrice(e.target.value)}
                    />
                  </div>
                  <div className="form-group" style={{ marginBottom: 0 }}>
                    <span className="form-label">Discounted Price (₹)</span>
                    <input
                      type="number"
                      min="0"
                      className="form-control"
                      placeholder="Optional"
                      value={discountPrice}
                      onChange={(e) => setDiscountPrice(e.target.value)}
                    />
                  </div>
                  <div className="form-group" style={{ marginBottom: 0 }}>
                    <span className="form-label">Initial Stock Count *</span>
                    <input
                      type="number"
                      required
                      min="0"
                      className="form-control"
                      placeholder="e.g. 50"
                      value={stock}
                      onChange={(e) => setStock(e.target.value)}
                    />
                  </div>
                </div>

                <div className="form-group" style={{ marginBottom: 0 }}>
                  <span className="form-label">Comprehensive Device Description *</span>
                  <textarea
                    rows="6"
                    required
                    className="form-control"
                    placeholder="Enter device technical specifications, box components, warranties..."
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    style={{ resize: 'none' }}
                  ></textarea>
                </div>

                <label style={{ display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer', fontSize: '14px', marginTop: '10px' }}>
                  <input
                    type="checkbox"
                    checked={isFeatured}
                    onChange={(e) => setIsFeatured(e.target.checked)}
                    style={{ accentColor: 'var(--accent-purple)' }}
                  />
                  Featured device product (prioritize display on home banners)
                </label>
              </div>

              {/* RIGHT COLUMN: UPLOAD PICTURE */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                <span className="form-label">Product Image</span>
                
                {/* PREVIEW CONTAINER */}
                <div style={{
                  width: '100%',
                  aspectRatio: '1',
                  background: 'var(--bg-primary)',
                  border: '2px dashed var(--border-color)',
                  borderRadius: '12px',
                  overflow: 'hidden',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  padding: '16px',
                  position: 'relative'
                }}>
                  {imagePreview ? (
                    <img src={imagePreview} alt="preview" style={{ width: '100%', height: '100%', objectFit: 'contain' }} />
                  ) : (
                    <div style={{ textAlign: 'center', color: 'var(--text-muted)' }}>
                      <FiUploadCloud size={40} style={{ marginBottom: '8px', opacity: 0.5 }} />
                      <p style={{ fontSize: '13px' }}>Image upload preview</p>
                    </div>
                  )}
                </div>

                {/* Upload Button */}
                <label className="btn btn-secondary" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px', cursor: 'pointer' }}>
                  <FiUploadCloud /> Upload Image File
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleImageFileChange}
                    style={{ display: 'none' }}
                  />
                </label>

                <p style={{ textAlign: 'center', color: 'var(--text-muted)', fontSize: '12px' }}>— OR ENTER STATIC LINK —</p>

                <div className="form-group" style={{ marginBottom: 0 }}>
                  <input
                    type="url"
                    placeholder="https://static.link/image.webp"
                    className="form-control"
                    value={imageUrl}
                    onChange={(e) => { setImageUrl(e.target.value); setImagePreview(e.target.value); setImageFile(null); }}
                  />
                </div>

                <button type="submit" disabled={saving} className="btn btn-primary" style={{ width: '100%', padding: '12px', borderRadius: '8px', fontWeight: 600, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px', marginTop: 'auto' }}>
                  <FiSave /> {saving ? 'Submitting details...' : isEditMode ? 'Update Product' : 'Register Product'}
                </button>
              </div>

            </form>

          </div>

        </div>
      </div>

      <style>{`
        @media (max-width: 991px) {
          .admin-grid {
            grid-template-columns: 1fr !important;
          }
          .admin-form-grid {
            grid-template-columns: 1fr !important;
          }
        }
      `}</style>
    </div>
  );
};

export default ProductForm;

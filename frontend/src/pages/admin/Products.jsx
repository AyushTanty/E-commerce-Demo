import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../../api/axios';
import AdminSidebar from '../../components/layout/AdminSidebar';
import Spinner from '../../components/ui/Spinner';
import { FiPlus, FiEdit2, FiTrash2 } from 'react-icons/fi';
import { toast } from 'react-hot-toast';

const Products = () => {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  const fetchProducts = async () => {
    setLoading(true);
    try {
      const { data } = await api.get(`/products?page=${page}&limit=10`);
      setProducts(data.products);
      setTotalPages(data.pagination.totalPages);
    } catch (error) {
      console.error('Failed to load products:', error.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProducts();
  }, [page]);

  const handleDelete = async (id, name) => {
    const confirm = window.confirm(`Are you sure you want to delete ${name}?`);
    if (!confirm) return;

    try {
      const { data } = await api.delete(`/products/${id}`);
      toast.success(data.message || 'Product deleted successfully.');
      fetchProducts(); // reload
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to delete product.');
    }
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
            
            {/* Admin Header */}
            <div style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              flexWrap: 'wrap',
              gap: '16px'
            }}>
              <div>
                <h1 style={{ fontSize: '28px', fontWeight: 800, color: '#fff', marginBottom: '8px' }}>Manage Catalog Products</h1>
                <p style={{ color: 'var(--text-muted)', fontSize: '14px' }}>Administrative catalog table to add, modify, and delete storefront devices.</p>
              </div>

              <Link to="/admin/products/new" className="btn btn-primary" style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '12px 24px', borderRadius: '8px' }}>
                <FiPlus /> Create Device Product
              </Link>
            </div>

            {loading ? (
              <Spinner />
            ) : products.length === 0 ? (
              <p style={{ color: 'var(--text-muted)', textAlign: 'center', padding: '40px' }}>No products found in database.</p>
            ) : (
              <>
                <div className="table-container glass-card" style={{ background: 'var(--bg-secondary)' }}>
                  <table className="table">
                    <thead>
                      <tr>
                        <th>Device Image</th>
                        <th>Device Name</th>
                        <th>Brand</th>
                        <th>Category</th>
                        <th>Price</th>
                        <th>Stock Count</th>
                        <th style={{ textAlign: 'center' }}>Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {products.map((prod) => (
                        <tr key={prod._id}>
                          <td>
                            <img src={prod.imageUrl} alt={prod.name} style={{
                              width: '44px',
                              height: '44px',
                              objectFit: 'cover',
                              borderRadius: '4px',
                              background: 'var(--bg-primary)',
                              border: '1px solid var(--border-color)'
                            }} />
                          </td>
                          <td style={{ fontWeight: 600, color: '#fff', maxWidth: '240px', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                            {prod.name}
                          </td>
                          <td style={{ color: 'var(--text-secondary)' }}>{prod.brand}</td>
                          <td>
                            <span className="badge badge-info">{prod.category}</span>
                          </td>
                          <td style={{ fontWeight: 600 }}>₹{prod.price.toLocaleString()}</td>
                          <td>
                            {prod.stock === 0 ? (
                              <span className="badge badge-danger">Out of stock</span>
                            ) : (
                              <span className="badge badge-success">{prod.stock} left</span>
                            )}
                          </td>
                          <td>
                            <div style={{ display: 'flex', gap: '8px', justifyContent: 'center' }}>
                              <Link to={`/admin/products/${prod._id}/edit`} className="btn btn-secondary btn-icon" title="Edit Product details">
                                <FiEdit2 />
                              </Link>
                              <button onClick={() => handleDelete(prod._id, prod.name)} className="btn btn-danger btn-icon" title="Delete Product">
                                <FiTrash2 />
                              </button>
                            </div>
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
      </div>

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

export default Products;

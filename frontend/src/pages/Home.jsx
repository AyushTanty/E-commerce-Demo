import React, { useState, useEffect } from 'react';
import api from '../api/axios';
import ProductCard from '../components/product/ProductCard';
import Spinner from '../components/ui/Spinner';
import { FiSearch, FiSliders, FiX } from 'react-icons/fi';

const Home = () => {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  
  // Filter States
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('');
  const [sort, setSort] = useState('');
  const [minPrice, setMinPrice] = useState('');
  const [maxPrice, setMaxPrice] = useState('');
  const [categories, setCategories] = useState(['Electronics', 'Fashion', 'Home', 'Books', 'Fitness']);
  const [showFilters, setShowFilters] = useState(false);

  // Pagination
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  const fetchProducts = async () => {
    setLoading(true);
    try {
      const queryParams = new URLSearchParams();
      queryParams.append('page', page);
      queryParams.append('limit', 8);
      if (search) queryParams.append('search', search);
      if (category) queryParams.append('category', category);
      if (sort) queryParams.append('sort', sort);
      if (minPrice) queryParams.append('minPrice', minPrice);
      if (maxPrice) queryParams.append('maxPrice', maxPrice);

      const { data } = await api.get(`/products?${queryParams.toString()}`);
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
  }, [page, category, sort]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    setPage(1);
    fetchProducts();
  };

  const handleClearFilters = () => {
    setSearch('');
    setCategory('');
    setSort('');
    setMinPrice('');
    setMaxPrice('');
    setPage(1);
  };

  return (
    <div style={{ paddingBottom: '80px' }}>
      {/* HERO SECTION */}
      <div style={{
        background: 'linear-gradient(180deg, rgba(108,63,232,0.1) 0%, rgba(8,11,20,0) 100%)',
        padding: '80px 0 40px 0',
        textAlign: 'center'
      }}>
        <div className="container">
          <h1 className="text-gradient animate-fade-in" style={{
            fontSize: '52px',
            fontWeight: 800,
            lineHeight: 1.1,
            letterSpacing: '-0.02em',
            marginBottom: '16px'
          }}>Discover Premium Tech & Gear</h1>
          <p className="animate-fade-in" style={{
            fontSize: '18px',
            color: 'var(--text-secondary)',
            maxWidth: '600px',
            margin: '0 auto 32px auto',
            lineHeight: 1.6
          }}>
            Explore highly curated devices, premium wearable tech, and premium home systems. 
            Engineered with lightning fast speeds and enterprise scale security.
          </p>

          {/* SEARCH BAR CONTAINER */}
          <form onSubmit={handleSearchSubmit} className="glass-card flex-center" style={{
            maxWidth: '600px',
            margin: '0 auto',
            padding: '4px',
            borderRadius: '9999px',
            background: 'var(--bg-secondary)',
            border: '1px solid var(--border-color)',
            boxShadow: '0 8px 30px rgba(0,0,0,0.4)'
          }}>
            <FiSearch style={{ fontSize: '20px', color: 'var(--text-muted)', marginLeft: '16px' }} />
            <input
              type="text"
              placeholder="Search catalog by keyword..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              style={{
                flexGrow: 1,
                padding: '12px 16px',
                fontSize: '15px',
                outline: 'none',
                color: '#fff'
              }}
            />
            <button type="submit" className="btn btn-primary" style={{ borderRadius: '9999px', padding: '10px 24px' }}>
              Search
            </button>
          </form>
        </div>
      </div>

      <div className="container">
        {/* CATEGORY FAST-TABS & FILTER CONTROLS */}
        <div style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: '16px',
          marginBottom: '32px',
          borderBottom: '1px solid var(--border-color)',
          paddingBottom: '16px'
        }}>
          {/* Quick Category tabs */}
          <div style={{ display: 'flex', gap: '8px', overflowX: 'auto', paddingBottom: '4px' }}>
            <button
              onClick={() => { setCategory(''); setPage(1); }}
              style={{
                cursor: 'pointer',
                padding: '8px 16px',
                borderRadius: '9999px',
                fontSize: '14px',
                fontWeight: 500,
                background: category === '' ? 'var(--accent-purple)' : 'var(--bg-secondary)',
                border: `1px solid ${category === '' ? 'var(--accent-purple)' : 'var(--border-color)'}`,
                color: category === '' ? '#fff' : 'var(--text-secondary)',
                transition: 'all 0.2s'
              }}
            >
              All Store
            </button>
            {categories.map((cat) => (
              <button
                key={cat}
                onClick={() => { setCategory(cat); setPage(1); }}
                style={{
                  cursor: 'pointer',
                  padding: '8px 16px',
                  borderRadius: '9999px',
                  fontSize: '14px',
                  fontWeight: 500,
                  background: category === cat ? 'var(--accent-purple)' : 'var(--bg-secondary)',
                  border: `1px solid ${category === cat ? 'var(--accent-purple)' : 'var(--border-color)'}`,
                  color: category === cat ? '#fff' : 'var(--text-secondary)',
                  transition: 'all 0.2s',
                  whiteSpace: 'nowrap'
                }}
              >
                {cat}
              </button>
            ))}
          </div>

          {/* Sliders & Sorting */}
          <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
            <select
              value={sort}
              onChange={(e) => { setSort(e.target.value); setPage(1); }}
              style={{
                background: 'var(--bg-secondary)',
                border: '1px solid var(--border-color)',
                borderRadius: '8px',
                padding: '8px 16px',
                fontSize: '14px',
                cursor: 'pointer',
                outline: 'none'
              }}
            >
              <option value="">Sort: Newest</option>
              <option value="priceAsc">Price: Low to High</option>
              <option value="priceDesc">Price: High to Low</option>
              <option value="rating">Rating: Highest First</option>
            </select>

            <button
              onClick={() => setShowFilters(!showFilters)}
              className="btn btn-secondary"
              style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '8px 16px', borderRadius: '8px' }}
            >
              <FiSliders /> Filters
            </button>
          </div>
        </div>

        {/* EXPANDABLE ADVANCED FILTERS ROW */}
        {showFilters && (
          <div className="glass-card animate-fade-in" style={{
            padding: '24px',
            marginBottom: '32px',
            background: 'var(--bg-secondary)'
          }}>
            <div style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
              gap: '20px',
              alignItems: 'flex-end'
            }}>
              <div>
                <span className="form-label">Min Price (₹)</span>
                <input
                  type="number"
                  className="form-control"
                  placeholder="Min"
                  value={minPrice}
                  onChange={(e) => setMinPrice(e.target.value)}
                />
              </div>
              <div>
                <span className="form-label">Max Price (₹)</span>
                <input
                  type="number"
                  className="form-control"
                  placeholder="Max"
                  value={maxPrice}
                  onChange={(e) => setMaxPrice(e.target.value)}
                />
              </div>
              <div style={{ display: 'flex', gap: '10px' }}>
                <button onClick={() => { setPage(1); fetchProducts(); }} className="btn btn-primary" style={{ flexGrow: 1 }}>
                  Apply Filters
                </button>
                <button onClick={handleClearFilters} className="btn btn-secondary" style={{ width: '40px', padding: 0 }} title="Clear All">
                  <FiX />
                </button>
              </div>
            </div>
          </div>
        )}

        {/* PRODUCTS CATALOG LIST */}
        {loading ? (
          <Spinner />
        ) : products.length === 0 ? (
          <div style={{
            textAlign: 'center',
            padding: '80px 20px',
            color: 'var(--text-muted)',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: '16px'
          }}>
            <FiSliders size={48} style={{ opacity: 0.3 }} />
            <h3 style={{ color: '#fff', fontSize: '18px' }}>No items match search parameters</h3>
            <p style={{ maxWidth: '400px', fontSize: '14px', lineHeight: 1.5 }}>Try adjusting your categories tabs, price boundaries or search phrases to discover premium products.</p>
            <button onClick={handleClearFilters} className="btn btn-primary">Clear all filters</button>
          </div>
        ) : (
          <>
            <div style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))',
              gap: '30px'
            }}>
              {products.map((prod) => (
                <ProductCard key={prod._id} product={prod} />
              ))}
            </div>

            {/* CATALOG PAGINATION CHIPS */}
            {totalPages > 1 && (
              <div className="flex-center" style={{ marginTop: '50px', gap: '8px' }}>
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
                      color: '#fff',
                      transition: 'background 0.2s'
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

export default Home;

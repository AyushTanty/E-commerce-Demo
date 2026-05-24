import React, { useState, useEffect } from 'react';
import api from '../../api/axios';
import AdminSidebar from '../../components/layout/AdminSidebar';
import Spinner from '../../components/ui/Spinner';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { FiTrendingUp, FiShoppingBag, FiUsers, FiDollarSign, FiAward } from 'react-icons/fi';

const Dashboard = () => {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const { data } = await api.get('/orders/stats/summary');
        setStats(data.stats);
      } catch (error) {
        console.error('Failed to load dashboard metrics:', error.message);
      } finally {
        setLoading(false);
      }
    };

    fetchStats();
  }, []);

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
          
          {/* SIDEBAR PANEL */}
          <AdminSidebar />

          {/* MAIN STATS SECTION */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '30px' }}>
            
            <div>
              <h1 style={{ fontSize: '28px', fontWeight: 800, color: '#fff', marginBottom: '8px' }}>Dashboard Home</h1>
              <p style={{ color: 'var(--text-muted)', fontSize: '14px' }}>Real-time business performance metrics, sales trends, and catalog distribution logs.</p>
            </div>

            {/* CHIPS PANEL */}
            <div style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
              gap: '20px'
            }}>
              {/* Sales Revenue */}
              <div className="glass-card" style={{ padding: '24px', background: 'var(--bg-secondary)', display: 'flex', gap: '16px', alignItems: 'center' }}>
                <div style={{ width: '48px', height: '48px', borderRadius: '12px', background: 'rgba(108,63,232,0.1)', display: 'flex', alignItems: 'center', justifyCenter: 'center', flexShrink: 0 }} className="flex-center">
                  <FiDollarSign style={{ fontSize: '22px', color: 'var(--accent-purple)' }} />
                </div>
                <div>
                  <span style={{ fontSize: '12px', color: 'var(--text-muted)', display: 'block', marginBottom: '4px' }}>Total Sales</span>
                  <span style={{ fontSize: '20px', fontWeight: 700, color: '#fff' }}>₹{stats?.totalRevenue?.toLocaleString()}</span>
                </div>
              </div>

              {/* Total Orders */}
              <div className="glass-card" style={{ padding: '24px', background: 'var(--bg-secondary)', display: 'flex', gap: '16px', alignItems: 'center' }}>
                <div style={{ width: '48px', height: '48px', borderRadius: '12px', background: 'rgba(59,130,246,0.1)', display: 'flex', alignItems: 'center', justifyCenter: 'center', flexShrink: 0 }} className="flex-center">
                  <FiShoppingBag style={{ fontSize: '22px', color: 'var(--accent-blue)' }} />
                </div>
                <div>
                  <span style={{ fontSize: '12px', color: 'var(--text-muted)', display: 'block', marginBottom: '4px' }}>Total Orders</span>
                  <span style={{ fontSize: '20px', fontWeight: 700, color: '#fff' }}>{stats?.totalOrders}</span>
                </div>
              </div>

              {/* Active Users */}
              <div className="glass-card" style={{ padding: '24px', background: 'var(--bg-secondary)', display: 'flex', gap: '16px', alignItems: 'center' }}>
                <div style={{ width: '48px', height: '48px', borderRadius: '12px', background: 'rgba(16,185,129,0.1)', display: 'flex', alignItems: 'center', justifyCenter: 'center', flexShrink: 0 }} className="flex-center">
                  <FiUsers style={{ fontSize: '22px', color: 'var(--accent-green)' }} />
                </div>
                <div>
                  <span style={{ fontSize: '12px', color: 'var(--text-muted)', display: 'block', marginBottom: '4px' }}>Active Customers</span>
                  <span style={{ fontSize: '20px', fontWeight: 700, color: '#fff' }}>{stats?.totalUsers}</span>
                </div>
              </div>

              {/* Total Catalog size */}
              <div className="glass-card" style={{ padding: '24px', background: 'var(--bg-secondary)', display: 'flex', gap: '16px', alignItems: 'center' }}>
                <div style={{ width: '48px', height: '48px', borderRadius: '12px', background: 'rgba(245,158,11,0.1)', display: 'flex', alignItems: 'center', justifyCenter: 'center', flexShrink: 0 }} className="flex-center">
                  <FiAward style={{ fontSize: '22px', color: 'var(--accent-gold)' }} />
                </div>
                <div>
                  <span style={{ fontSize: '12px', color: 'var(--text-muted)', display: 'block', marginBottom: '4px' }}>Active Inventory</span>
                  <span style={{ fontSize: '20px', fontWeight: 700, color: '#fff' }}>{stats?.totalProducts} items</span>
                </div>
              </div>
            </div>

            {/* MONTHLY REVENUE CHART */}
            <div className="glass-card" style={{ padding: '30px', background: 'var(--bg-secondary)' }}>
              <h3 style={{ fontSize: '18px', fontWeight: 600, marginBottom: '24px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                <FiTrendingUp style={{ color: 'var(--accent-purple)' }} /> Sales Trends (Last 6 Months)
              </h3>
              
              <div style={{ width: '100%', height: '300px' }}>
                {stats?.monthlySales?.length > 0 ? (
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={stats.monthlySales} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                      <defs>
                        <linearGradient id="colorRevenue" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="var(--accent-purple)" stopOpacity={0.4}/>
                          <stop offset="95%" stopColor="var(--accent-purple)" stopOpacity={0}/>
                        </linearGradient>
                      </defs>
                      <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                      <XAxis dataKey="name" stroke="var(--text-muted)" fontSize={12} tickLine={false} />
                      <YAxis stroke="var(--text-muted)" fontSize={12} tickLine={false} />
                      <Tooltip contentStyle={{ background: 'var(--bg-tertiary)', borderColor: 'var(--border-color)', borderRadius: '8px', color: '#fff' }} />
                      <Area type="monotone" dataKey="revenue" stroke="var(--accent-purple)" strokeWidth={2} fillOpacity={1} fill="url(#colorRevenue)" />
                    </AreaChart>
                  </ResponsiveContainer>
                ) : (
                  <div className="flex-center" style={{ height: '100%', color: 'var(--text-muted)' }}>No monthly sales logs found. Place orders to populate trends.</div>
                )}
              </div>
            </div>

            {/* CATEGORY METRICS */}
            <div className="glass-card" style={{ padding: '30px', background: 'var(--bg-secondary)' }}>
              <h3 style={{ fontSize: '18px', fontWeight: 600, marginBottom: '20px' }}>Catalog Category Metrics</h3>
              
              <div className="table-container">
                <table className="table">
                  <thead>
                    <tr>
                      <th>Category Name</th>
                      <th>Items in Stock</th>
                      <th>Average Price</th>
                    </tr>
                  </thead>
                  <tbody>
                    {stats?.categoryStats?.map((cat) => (
                      <tr key={cat._id}>
                        <td style={{ fontWeight: 600, color: '#fff' }}>{cat._id}</td>
                        <td>{cat.count} items</td>
                        <td>₹{Math.round(cat.avgPrice).toLocaleString()}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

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

export default Dashboard;

import React from 'react';
import { NavLink } from 'react-router-dom';
import { FiTrendingUp, FiShoppingBag, FiTruck, FiCornerDownLeft } from 'react-icons/fi';

const AdminSidebar = () => {
  return (
    <aside className="glass-card" style={{
      width: '240px',
      padding: '24px 16px',
      background: 'var(--bg-secondary)',
      display: 'flex',
      flexDirection: 'column',
      gap: '8px',
      height: 'fit-content',
      position: 'sticky',
      top: '95px'
    }}>
      <div style={{
        fontSize: '11px',
        fontWeight: 'bold',
        textTransform: 'uppercase',
        color: 'var(--text-muted)',
        letterSpacing: '0.05em',
        paddingLeft: '12px',
        marginBottom: '12px'
      }}>
        Store Back-Office
      </div>

      <NavLink
        to="/admin"
        end
        style={({ isActive }) => ({
          display: 'flex',
          alignItems: 'center',
          gap: '10px',
          padding: '12px 16px',
          borderRadius: '8px',
          fontSize: '14px',
          fontWeight: 500,
          color: isActive ? '#fff' : 'var(--text-secondary)',
          background: isActive ? 'var(--accent-purple)' : 'transparent',
          transition: 'all 0.2s'
        })}
        className="sidebar-link"
      >
        <FiTrendingUp /> Dashboard Home
      </NavLink>

      <NavLink
        to="/admin/products"
        style={({ isActive }) => ({
          display: 'flex',
          alignItems: 'center',
          gap: '10px',
          padding: '12px 16px',
          borderRadius: '8px',
          fontSize: '14px',
          fontWeight: 500,
          color: isActive ? '#fff' : 'var(--text-secondary)',
          background: isActive ? 'var(--accent-purple)' : 'transparent',
          transition: 'all 0.2s'
        })}
        className="sidebar-link"
      >
        <FiShoppingBag /> Manage Products
      </NavLink>

      <NavLink
        to="/admin/orders"
        style={({ isActive }) => ({
          display: 'flex',
          alignItems: 'center',
          gap: '10px',
          padding: '12px 16px',
          borderRadius: '8px',
          fontSize: '14px',
          fontWeight: 500,
          color: isActive ? '#fff' : 'var(--text-secondary)',
          background: isActive ? 'var(--accent-purple)' : 'transparent',
          transition: 'all 0.2s'
        })}
        className="sidebar-link"
      >
        <FiTruck /> Manage Orders
      </NavLink>

      <div style={{ height: '1px', background: 'var(--border-color)', margin: '16px 0' }} />

      <NavLink
        to="/"
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: '10px',
          padding: '12px 16px',
          borderRadius: '8px',
          fontSize: '14px',
          fontWeight: 500,
          color: 'var(--text-secondary)',
          transition: 'all 0.2s'
        }}
        className="sidebar-link"
      >
        <FiCornerDownLeft /> Back To Storefront
      </NavLink>

      <style>{`
        .sidebar-link:hover:not(.active) {
          background: rgba(255, 255, 255, 0.03);
          color: #fff !important;
        }
      `}</style>
    </aside>
  );
};

export default AdminSidebar;

import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import api from '../api/axios';
import { FiUser, FiPhone, FiImage, FiMapPin, FiPlus, FiTrash2 } from 'react-icons/fi';
import { toast } from 'react-hot-toast';

const Profile = () => {
  const { user, updateProfile } = useAuth();
  const [name, setName] = useState(user?.name || '');
  const [phone, setPhone] = useState(user?.phone || '');
  const [avatar, setAvatar] = useState(user?.avatar || '');
  const [updating, setUpdating] = useState(false);

  // Address form states
  const [street, setStreet] = useState('');
  const [city, setCity] = useState('');
  const [state, setState] = useState('');
  const [postalCode, setPostalCode] = useState('');
  const [addingAddress, setAddingAddress] = useState(false);

  const handleProfileSubmit = async (e) => {
    e.preventDefault();
    setUpdating(true);
    try {
      await updateProfile(name, phone, avatar);
    } catch (err) {
      console.error(err);
    } finally {
      setUpdating(false);
    }
  };

  const handleAddAddress = async (e) => {
    e.preventDefault();
    if (!street || !city || !state || !postalCode) {
      toast.error('All address fields are required.');
      return;
    }

    setAddingAddress(true);
    try {
      const { data } = await api.put('/auth/me/address', {
        street,
        city,
        state,
        postalCode,
      });
      // update state using window reload or local dispatch, since we update DB
      toast.success(data.message || 'Address added successfully!');
      setStreet('');
      setCity('');
      setState('');
      setPostalCode('');
      // Force user refresh
      window.location.reload();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to add address.');
    } finally {
      setAddingAddress(false);
    }
  };

  return (
    <div style={{ padding: '60px 0 80px 0' }}>
      <div className="container">
        
        <h1 style={{ fontSize: '32px', fontWeight: 800, marginBottom: '40px' }}>Account Settings</h1>

        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
          gap: '40px'
        }}>
          {/* PROFILE DETAILS */}
          <div>
            <h3 style={{ fontSize: '20px', fontWeight: 600, marginBottom: '24px', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <FiUser /> Profile Details
            </h3>

            <form onSubmit={handleProfileSubmit} className="glass-card" style={{ padding: '30px', background: 'var(--bg-secondary)', display: 'flex', flexDirection: 'column', gap: '20px' }}>
              <div className="form-group" style={{ marginBottom: 0 }}>
                <span className="form-label">Full Name</span>
                <div style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
                  <FiUser style={{ position: 'absolute', left: '16px', color: 'var(--text-muted)' }} />
                  <input
                    type="text"
                    required
                    className="form-control"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    style={{ paddingLeft: '44px' }}
                  />
                </div>
              </div>

              <div className="form-group" style={{ marginBottom: 0 }}>
                <span className="form-label">Phone Number</span>
                <div style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
                  <FiPhone style={{ position: 'absolute', left: '16px', color: 'var(--text-muted)' }} />
                  <input
                    type="tel"
                    required
                    pattern="[0-9]{10}"
                    className="form-control"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    style={{ paddingLeft: '44px' }}
                  />
                </div>
              </div>

              <div className="form-group" style={{ marginBottom: 0 }}>
                <span className="form-label">Avatar URL</span>
                <div style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
                  <FiImage style={{ position: 'absolute', left: '16px', color: 'var(--text-muted)' }} />
                  <input
                    type="url"
                    className="form-control"
                    placeholder="https://..."
                    value={avatar}
                    onChange={(e) => setAvatar(e.target.value)}
                    style={{ paddingLeft: '44px' }}
                  />
                </div>
              </div>

              <button type="submit" disabled={updating} className="btn btn-primary" style={{ marginTop: '10px' }}>
                {updating ? 'Saving changes...' : 'Save Profile Details'}
              </button>
            </form>
          </div>

          {/* ADDRESS MANAGEMENT */}
          <div>
            <h3 style={{ fontSize: '20px', fontWeight: 600, marginBottom: '24px', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <FiMapPin /> Saved Addresses
            </h3>

            {/* Saved Addresses list */}
            {user?.addresses && user.addresses.length > 0 ? (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '16px', marginBottom: '32px' }}>
                {user.addresses.map((addr) => (
                  <div key={addr._id} className="glass-card" style={{
                    padding: '20px',
                    background: 'var(--bg-secondary)',
                    border: '1px solid var(--border-color)',
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center'
                  }}>
                    <div>
                      <p style={{ fontWeight: 600, fontSize: '14px', marginBottom: '4px' }}>{addr.street}</p>
                      <p style={{ color: 'var(--text-secondary)', fontSize: '13px' }}>
                        {addr.city}, {addr.state} — {addr.postalCode}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p style={{ color: 'var(--text-muted)', fontSize: '14px', marginBottom: '32px' }}>No saved addresses. Add one below.</p>
            )}

            {/* Append Address form */}
            <h4 style={{ fontSize: '16px', fontWeight: 600, marginBottom: '16px' }}>Add New Address</h4>
            <form onSubmit={handleAddAddress} className="glass-card" style={{ padding: '24px', background: 'var(--bg-secondary)', display: 'flex', flexDirection: 'column', gap: '16px' }}>
              <div className="form-group" style={{ marginBottom: 0 }}>
                <span className="form-label">Street Address</span>
                <input
                  type="text"
                  required
                  placeholder="123 Luxury Lane"
                  className="form-control"
                  value={street}
                  onChange={(e) => setStreet(e.target.value)}
                />
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                <div className="form-group" style={{ marginBottom: 0 }}>
                  <span className="form-label">City</span>
                  <input
                    type="text"
                    required
                    placeholder="Mumbai"
                    className="form-control"
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                  />
                </div>
                <div className="form-group" style={{ marginBottom: 0 }}>
                  <span className="form-label">State</span>
                  <input
                    type="text"
                    required
                    placeholder="Maharashtra"
                    className="form-control"
                    value={state}
                    onChange={(e) => setState(e.target.value)}
                  />
                </div>
              </div>

              <div className="form-group" style={{ marginBottom: 0 }}>
                <span className="form-label">Postal / Zip Code</span>
                <input
                  type="text"
                  required
                  placeholder="400001"
                  className="form-control"
                  value={postalCode}
                  onChange={(e) => setPostalCode(e.target.value)}
                />
              </div>

              <button type="submit" disabled={addingAddress} className="btn btn-secondary" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}>
                <FiPlus /> Add Saved Address
              </button>
            </form>
          </div>
        </div>

      </div>
    </div>
  );
};

export default Profile;

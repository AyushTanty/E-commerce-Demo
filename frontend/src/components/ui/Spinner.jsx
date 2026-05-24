import React from 'react';

const Spinner = ({ size = 40, color = 'var(--accent-purple)', fullPage = false }) => {
  const spinnerElement = (
    <div style={{
      width: `${size}px`,
      height: `${size}px`,
      border: `3px solid rgba(255, 255, 255, 0.05)`,
      borderTopColor: color,
      borderRadius: '50%',
      animation: 'spin 0.8s linear infinite',
    }}>
      <style>{`
        @keyframes spin {
          0% { transform: rotate(0deg); }
          100% { transform: rotate(360deg); }
        }
      `}</style>
    </div>
  );

  if (fullPage) {
    return (
      <div style={{
        position: 'fixed',
        top: 0,
        left: 0,
        width: '100vw',
        height: '100vh',
        background: 'var(--bg-primary)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        zIndex: 9999,
      }}>
        {spinnerElement}
      </div>
    );
  }

  return <div style={{ display: 'flex', justifyContent: 'center', padding: '20px 0' }}>{spinnerElement}</div>;
};

export default Spinner;

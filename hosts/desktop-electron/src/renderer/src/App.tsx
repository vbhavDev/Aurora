import React from 'react';
import { getMetadata } from '@aurora/sdk';

export default function App() {
  const sdkMeta = getMetadata();
  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        height: '100vh',
        backgroundColor: '#1e1e2e',
        color: '#cdd6f4',
        fontFamily: 'system-ui, sans-serif',
      }}
    >
      <h1 style={{ color: '#89b4fa', marginBottom: '8px' }}>Aurora Desktop Shell</h1>
      <p style={{ color: '#a6adc8', fontSize: '14px', marginBottom: '16px' }}>
        Minimal host window application.
      </p>
      <div
        style={{
          padding: '12px 18px',
          backgroundColor: '#313244',
          borderRadius: '6px',
          fontSize: '13px',
          color: '#cdd6f4',
        }}
      >
        <div style={{ marginBottom: '4px' }}>
          <strong>SDK Name:</strong> {sdkMeta.name}
        </div>
        <div style={{ marginBottom: '4px' }}>
          <strong>SDK Purpose:</strong> {sdkMeta.purpose}
        </div>
        <div>
          <strong>SDK Version:</strong> {sdkMeta.version}
        </div>
      </div>
    </div>
  );
}

import React from 'react';

function ErrorFallback({ error, resetErrorBoundary }) {
  return (
    <div 
      style={{
        padding: '40px',
        textAlign: 'center',
        minHeight: '100vh',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: '#f8f9fa'
      }}
      role="alert"
    >
      <div style={{ maxWidth: '600px' }}>
        <h1 style={{ color: '#dc3545', marginBottom: '20px' }}>
          ⚠️ Something went wrong
        </h1>
        
        <div style={{
          backgroundColor: '#fff',
          padding: '20px',
          borderRadius: '8px',
          boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
          marginBottom: '20px'
        }}>
          <h3>Error Details:</h3>
          <pre style={{
            color: '#721c24',
            backgroundColor: '#f8d7da',
            padding: '15px',
            borderRadius: '4px',
            overflow: 'auto',
            textAlign: 'left'
          }}>
            {error.message}
          </pre>
        </div>
        
        <div style={{ display: 'flex', gap: '10px', justifyContent: 'center' }}>
          <button
            onClick={resetErrorBoundary}
            style={{
              padding: '10px 20px',
              backgroundColor: '#007bff',
              color: 'white',
              border: 'none',
              borderRadius: '4px',
              cursor: 'pointer',
              fontSize: '16px'
            }}
          >
            Try Again
          </button>
          
          <button
            onClick={() => window.location.href = '/'}
            style={{
              padding: '10px 20px',
              backgroundColor: '#6c757d',
              color: 'white',
              border: 'none',
              borderRadius: '4px',
              cursor: 'pointer',
              fontSize: '16px'
            }}
          >
            Go to Homepage
          </button>
        </div>
        
        <p style={{ marginTop: '20px', color: '#6c757d' }}>
          If the problem persists, please contact support.
        </p>
      </div>
    </div>
  );
}

export default ErrorFallback;
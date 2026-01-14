import React, { useState } from 'react';

function ErrorTest() {
  const [shouldError, setShouldError] = useState(false);

  if (shouldError) {
    throw new Error('This is a test error to check Error Boundary!');
  }

  return (
    <div style={{ padding: '20px', border: '2px solid #dc3545', borderRadius: '8px' }}>
      <h3>Error Boundary Test Component</h3>
      <p>Click the button below to trigger an error and test the Error Boundary</p>
      <button
        onClick={() => setShouldError(true)}
        style={{
          padding: '10px 15px',
          backgroundColor: '#dc3545',
          color: 'white',
          border: 'none',
          borderRadius: '4px',
          cursor: 'pointer'
        }}
      >
        Trigger Test Error
      </button>
    </div>
  );
}

export default ErrorTest;

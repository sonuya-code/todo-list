import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'
import ErrorFallback from './component/ErrorFallback/ErrorFallback.jsx'
import { ErrorBoundary } from 'react-error-boundary'
import { BrowserRouter } from 'react-router-dom'


createRoot(document.getElementById('root')).render(
  <StrictMode>
    <BrowserRouter>
    <ErrorBoundary
      FallbackComponent={ErrorFallback}
      onReset={() => {
        // Reset the state of your app here
        // This function will be called when resetErrorBoundary is called
        window.location.reload();
      }}
      onError={(error, errorInfo) => {
        // Log error to an error reporting service
        console.error('Application Error:', error);
        console.error('Error Info:', errorInfo.componentStack);
        
        // You can send to external service here:
        // logErrorToService(error, errorInfo);
      }}
    >
      <App />
    </ErrorBoundary>
    </BrowserRouter>
  </StrictMode>
)
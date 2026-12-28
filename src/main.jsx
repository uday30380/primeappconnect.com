import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
import './index.css';

class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, message: error?.message || 'Unexpected application error.' };
  }

  componentDidCatch(error, info) {
    console.error('PRIMEAPPCONNECT ErrorBoundary:', error, info);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center bg-brand-cream p-6">
          <div className="max-w-md w-full bg-white border border-light-outline-variant rounded-lg p-6 text-center flex flex-col gap-3">
            <h1 className="font-headline text-headline-sm text-brand-forest">Something went wrong</h1>
            <p className="text-body-sm text-light-on-surface-variant">{this.state.message}</p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="mx-auto px-4 py-2 rounded-sm bg-brand-orange text-white text-label-md"
            >
              Reload Application
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <ErrorBoundary>
      <App />
    </ErrorBoundary>
  </React.StrictMode>
);

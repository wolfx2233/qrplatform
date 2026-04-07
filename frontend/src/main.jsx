import { StrictMode, Component } from 'react';
import { createRoot } from 'react-dom/client';
import './index.css';
import App from './App.jsx';

class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidCatch(error, errorInfo) {
    console.error("Uncaught error:", error, errorInfo);
  }

  handleReset = () => {
    localStorage.clear();
    window.location.reload();
  };

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex flex-col items-center justify-center p-6 bg-gray-50 text-center">
          <h1 className="text-[16px] font-semibold text-red-600 mb-3">Something went wrong</h1>
          <p className="text-gray-600 mb-5 max-w-md text-[13px]">
            We encountered an unexpected error. It might be due to old data in your browser.
          </p>
          <div className="bg-white p-4 rounded-md border border-gray-200 mb-5 text-left max-w-sm w-full overflow-auto max-h-40">
            <code className="text-xs text-red-500 font-mono">
              {this.state.error?.toString()}
            </code>
          </div>
          <button
            onClick={this.handleReset}
            className="bg-gray-900 text-white px-4 h-9 rounded-md text-[13px] font-medium hover:opacity-90 transition-opacity"
          >
            Clear Data & Reload
          </button>
        </div>
      );
    }

    return this.props.children;
  }
}

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <ErrorBoundary>
      <App />
    </ErrorBoundary>
  </StrictMode>,
);

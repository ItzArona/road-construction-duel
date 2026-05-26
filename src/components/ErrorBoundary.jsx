import { Component } from 'react';

class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidCatch(error, errorInfo) {
    console.error('ErrorBoundary caught:', error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div style={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          height: '100vh',
          background: '#0a1929',
          color: '#1e88e5',
          fontFamily: 'Courier Prime, monospace',
          padding: '2rem'
        }}>
          <h1 style={{ fontSize: '2rem', marginBottom: '1rem' }}>⚠️ 应用出错</h1>
          <p style={{ marginBottom: '1rem', opacity: 0.8 }}>
            应用遇到了一个错误。请刷新页面重试。
          </p>
          <details style={{
            maxWidth: '600px',
            background: 'rgba(30, 136, 229, 0.1)',
            padding: '1rem',
            borderRadius: '4px',
            border: '1px solid #1e88e5'
          }}>
            <summary style={{ cursor: 'pointer', marginBottom: '0.5rem' }}>
              错误详情
            </summary>
            <pre style={{
              fontSize: '0.85rem',
              overflow: 'auto',
              whiteSpace: 'pre-wrap',
              wordBreak: 'break-word'
            }}>
              {this.state.error?.toString()}
            </pre>
          </details>
          <button
            onClick={() => window.location.reload()}
            style={{
              marginTop: '2rem',
              padding: '0.75rem 1.5rem',
              background: '#1e88e5',
              color: 'white',
              border: 'none',
              borderRadius: '4px',
              cursor: 'pointer',
              fontFamily: 'Orbitron, sans-serif',
              fontSize: '1rem'
            }}
          >
            刷新页面
          </button>
        </div>
      );
    }

    return this.props.children;
  }
}

export default ErrorBoundary;

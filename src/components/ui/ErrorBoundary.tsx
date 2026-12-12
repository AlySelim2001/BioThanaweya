import { Component, type ErrorInfo, type ReactNode } from 'react';

interface Props { children: ReactNode; fallback?: ReactNode; }
interface State { hasError: boolean; error: Error | null; }

export class ErrorBoundary extends Component<Props, State> {
  state: State = { hasError: false, error: null };

  static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('[ErrorBoundary]', error, info);
  }

  render() {
    if (this.state.hasError) {
      return this.props.fallback ?? (
        <div dir="rtl" role="alert" aria-live="assertive" style={{ padding: '2rem', textAlign: 'center', fontFamily: 'Cairo, sans-serif' }}>
          <h2 style={{ color: '#EF4444' }}>حدث خطأ غير متوقع</h2>
          <p style={{ color: '#F1F5F9', marginTop: '1rem' }}>
            واجه التطبيق مشكلة. يرجى إعادة تحميل الصفحة أو المحاولة لاحقًا.
          </p>
          <pre style={{ color: '#94A3B8', fontSize: '0.75rem', marginTop: '1rem', direction: 'ltr', textAlign: 'left', overflow: 'auto' }}>
            {this.state.error?.message}
          </pre>
          <button
            onClick={() => window.location.reload()}
            style={{ marginTop: '1.5rem', padding: '0.75rem 1.5rem', background: '#06B6D4', color: '#0B132B', border: 'none', borderRadius: '0.75rem', fontWeight: 'bold', cursor: 'pointer' }}
          >
            إعادة تحميل
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}

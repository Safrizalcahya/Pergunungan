import { Component, type ErrorInfo, type ReactNode } from 'react';

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends Component<Props, State> {
  state: State = { hasError: false, message: '' };

  static getDerivedStateFromError(error: Error): State {
    let display = error.message || 'Terjadi kesalahan yang tidak terduga.';
    try {
      const parsed = JSON.parse(error.message) as { error?: string; operationType?: string; path?: string };
      if (parsed && parsed.error && parsed.operationType) {
        display = `${parsed.error} (${parsed.operationType}${parsed.path ? ` · ${parsed.path}` : ''})`;
      }
    } catch {
      // keep raw message
    }
    return { hasError: true, message: display };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('ErrorBoundary caught:', error, info);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="flex min-h-screen items-center justify-center bg-[#0C0E10] px-6 text-[#F5F3EF]">
          <div className="w-full max-w-lg border border-white/15 bg-[#14171A] p-8">
            <h1 className="font-display text-2xl font-semibold">Ada Kendala pada Katalog</h1>
            <p className="mt-3 text-sm leading-relaxed text-[#9AA3AC]">{this.state.message}</p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="mt-6 bg-[#E5A93B] px-5 py-2.5 text-sm font-semibold text-[#0C0E10] transition-colors hover:bg-[#F0BA55]"
            >
              Muat Ulang Halaman
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

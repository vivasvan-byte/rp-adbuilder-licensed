import { Component, ErrorInfo, ReactNode } from 'react';

interface ErrorBoundaryProps {
  children: ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  state: ErrorBoundaryState = {
    hasError: false,
    message: '',
  };

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return {
      hasError: true,
      message: error?.message || 'An unexpected rendering error occurred.',
    };
  }

  componentDidCatch(_error: Error, _info: ErrorInfo) {
    // Error state is surfaced via the fallback UI without leaking sensitive session details.
  }

  handleReload = () => {
    window.location.reload();
  };

  render() {
    if (this.state.hasError) {
      return (
        <div className="flex min-h-screen items-center justify-center bg-[#101114] px-4 text-zinc-100">
          <div className="w-full max-w-md rounded-xl border border-zinc-800 bg-[#191B20] p-6 shadow-xl">
            <h1 className="text-base font-semibold text-white">RP AdBuilder encountered an error</h1>
            <p className="mt-2 text-xs text-zinc-400">
              Something went wrong while rendering the interface. Your license session has not been modified.
            </p>
            <p className="mt-3 rounded-lg border border-zinc-800 bg-[#101114] px-3 py-2 font-mono text-[11px] text-rose-300">
              {this.state.message}
            </p>
            <button
              type="button"
              onClick={this.handleReload}
              className="mt-4 inline-flex w-full items-center justify-center rounded-lg bg-[#38BDF8] px-4 py-2 text-xs font-semibold text-[#101114] transition-colors hover:bg-sky-300"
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

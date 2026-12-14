import { Component } from 'react';
import { AlertTriangle, RotateCcw } from 'lucide-react';

export class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, errorMessage: '' };
  }

  static getDerivedStateFromError(error) {
    return {
      hasError: true,
      errorMessage: error?.message || 'An unexpected interface error occurred.',
    };
  }

  componentDidCatch(error) {
    this.props.onError?.(error);
  }

  handleRetry = () => {
    this.setState({ hasError: false, errorMessage: '' });
    this.props.onReset?.();
  };

  render() {
    if (this.state.hasError) {
      return (
        <div className="flex min-h-[60vh] items-center justify-center bg-[#12100e] px-4 py-12 text-[#f2e8d2]">
          <div
            role="alert"
            className="w-full max-w-lg rounded-2xl border border-[#b83a2d]/60 bg-[#1b1814] p-6 shadow-2xl"
          >
            <div className="flex items-start gap-3">
              <AlertTriangle
                className="mt-0.5 h-6 w-6 shrink-0 text-[#ee8b7e]"
                aria-hidden="true"
              />
              <div className="min-w-0 flex-1">
                <p className="font-tamil text-xs text-[#e0bc72]">இடைமுகப் பிழை</p>
                <h1 className="font-display mt-1 text-xl font-bold text-[#f8d7d3]">
                  Something went wrong rendering this view
                </h1>
                <p className="mt-2 text-sm text-[#e6b5af]">{this.state.errorMessage}</p>
                <div className="mt-5 flex flex-wrap gap-3">
                  <button
                    type="button"
                    onClick={this.handleRetry}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-[#c8a25a] bg-[#f2e8d2] px-4 py-2 text-xs font-semibold text-[#171411] transition hover:bg-[#e0bc72]"
                  >
                    <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Retry View</span>
                  </button>
                  <a
                    href="/"
                    className="inline-flex items-center rounded-lg border border-[#c8a25a]/40 bg-[#171411] px-4 py-2 text-xs font-semibold text-[#f2e8d2] transition hover:border-[#e0bc72]"
                  >
                    Return Home
                  </a>
                </div>
              </div>
            </div>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}

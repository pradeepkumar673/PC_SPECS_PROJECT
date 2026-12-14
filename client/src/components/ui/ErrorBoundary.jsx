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
        <div className="flex min-h-[60vh] items-center justify-center bg-[#14231B] px-4 py-12 text-[#FAF6EC]">
          <div
            role="alert"
            className="w-full max-w-lg rounded-2xl border border-[#A94C36]/75 bg-[#203B2B] p-6 shadow-2xl"
          >
            <div className="flex items-start gap-3">
              <AlertTriangle
                className="mt-0.5 h-6 w-6 shrink-0 text-[#F4C8D2]"
                aria-hidden="true"
              />
              <div className="min-w-0 flex-1">
                <p className="text-xs font-semibold tracking-wider text-[#AA8950] uppercase">
                  Interface Fault
                </p>
                <h1 className="font-display mt-1 text-2xl font-bold text-[#FAF6EC]">
                  Something went wrong rendering this view
                </h1>
                <p className="mt-2 text-sm text-[#f0c0b6]">{this.state.errorMessage}</p>
                <div className="mt-5 flex flex-wrap gap-3">
                  <button
                    type="button"
                    onClick={this.handleRetry}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-[#AA8950] bg-[#FAF6EC] px-4 py-2 text-xs font-semibold text-[#211F1B] transition hover:bg-[#F1E8D2]"
                  >
                    <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Retry View</span>
                  </button>
                  <a
                    href="/"
                    className="inline-flex items-center rounded-lg border border-[#AA8950]/50 bg-[#14231B] px-4 py-2 text-xs font-semibold text-[#FAF6EC] transition hover:border-[#E9A6B7]"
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

import React from 'react';

interface State {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends React.Component<{ children: React.ReactNode }, State> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error: Error): State {
    return {
      hasError: true,
      message: error.message || 'An unexpected error occurred.',
    };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[#FAF7F2] dark:bg-[#14110F] text-[#1C1917] dark:text-[#F5EFE6] flex items-center justify-center p-6">
          <div className="max-w-lg w-full rounded-2xl bg-white dark:bg-[#25201C] border border-[#E4DDD0] dark:border-[#342D27] p-8 space-y-4">
            <p className="text-xs uppercase tracking-[0.2em] text-[#9A5B25] dark:text-[#D48C46]">
              Beit El Saad
            </p>
            <h1 className="font-display text-3xl font-medium">Unable to load this view</h1>
            <p className="text-sm text-[#57534E] dark:text-[#B8AFA4] leading-relaxed">
              Something interrupted the studio session. Please reload the page or verify your sign-in session.
            </p>
            <p className="text-xs font-mono-tabular rounded-xl bg-[#F2ECE1] dark:bg-[#1D1815] p-3 text-[#57534E] dark:text-[#B8AFA4] break-words">
              {this.state.message}
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="px-5 py-2.5 rounded-xl bg-[#1C1917] dark:bg-[#D48C46] text-[#FAF7F2] dark:text-[#14110F] text-sm font-medium hover:bg-[#9A5B25] transition-colors"
            >
              Reload Studio
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

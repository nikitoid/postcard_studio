import React from 'react';
import { AlertCircle, RotateCcw } from 'lucide-react';

export interface ErrorBoundaryProps {
  children: React.ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
}

/**
 * Error boundary wrapping the postcard studio workspace with Warm Editorial fallback UI.
 */
export class ErrorBoundary extends React.Component<ErrorBoundaryProps, ErrorBoundaryState> {
  state: ErrorBoundaryState = { hasError: false };

  static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true };
  }

  componentDidCatch(error: Error, info: React.ErrorInfo): void {
    console.error('Studio workspace error:', error, info);
  }

  handleReset = (): void => {
    this.setState({ hasError: false });
  };

  render(): React.ReactNode {
    if (this.state.hasError) {
      return (
        <div
          data-testid="error-boundary-fallback"
          role="alert"
          className="max-w-xl mx-auto my-12 p-8 bg-white/80 backdrop-blur-md border border-terracotta/25 rounded-2xl shadow-[0_4px_20px_-4px_rgba(31,27,22,0.08)] text-center flex flex-col items-center gap-4"
        >
          <div className="w-12 h-12 rounded-full bg-terracotta/10 flex items-center justify-center text-terracotta">
            <AlertCircle className="w-6 h-6" aria-hidden="true" />
          </div>
          <div className="space-y-1.5">
            <h2 className="font-serif text-xl font-medium text-graphite">
              Произошла непредвиденная ошибка
            </h2>
            <p className="text-sm text-graphite/70">
              Попробуйте восстановить рабочую область редактора.
            </p>
          </div>
          <button
            type="button"
            onClick={this.handleReset}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-terracotta-cta text-white text-sm font-medium hover:bg-terracotta-cta-hover transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-terracotta/60 focus-visible:ring-offset-2 focus-visible:ring-offset-cream"
          >
            <RotateCcw className="w-4 h-4" aria-hidden="true" />
            <span>Восстановить редактор</span>
          </button>
        </div>
      );
    }

    return this.props.children;
  }
}

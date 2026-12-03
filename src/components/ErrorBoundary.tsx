import React from 'react';
import { AlertCircle, RotateCcw } from 'lucide-react';

export interface ErrorBoundaryProps {
  children: React.ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
}

/**
 * Error boundary wrapping the postcard studio workspace with Light Archival Editorial fallback UI.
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
          className="max-w-xl mx-auto my-12 p-8 bg-archive-surface border border-archive-border rounded-2xl shadow-[0_10px_30px_rgba(50,71,55,0.08)] text-center flex flex-col items-center gap-4"
        >
          <div className="w-12 h-12 rounded-full bg-archive-accent-soft flex items-center justify-center text-archive-accent">
            <AlertCircle className="w-6 h-6" aria-hidden="true" />
          </div>
          <div className="space-y-1.5">
            <h2 className="font-display italic text-2xl font-normal text-archive-accent">
              Произошла непредвиденная ошибка
            </h2>
            <p className="text-sm text-archive-text-secondary">
              Попробуйте восстановить рабочую область редактора.
            </p>
          </div>
          <button
            type="button"
            onClick={this.handleReset}
            className="inline-flex items-center gap-2 min-h-[45px] px-5 py-2.5 rounded-full bg-archive-accent text-white text-sm font-semibold hover:bg-archive-accent-hover transition-colors duration-160 cursor-pointer focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-archive-accent/35 focus-visible:ring-offset-2 focus-visible:ring-offset-archive-surface"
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

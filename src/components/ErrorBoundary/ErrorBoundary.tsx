import {Component} from 'react';
import type {ErrorBoundaryProps, ErrorBoundaryState} from './types';

/**
 * Catches errors thrown while rendering `children` and shows `fallback` instead of a blank page.
 * A class on purpose: React has no hook for error boundaries, and the declarative BrowserRouter
 * has no `errorElement`. React itself logs the caught error to the console.
 */
export class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  state: ErrorBoundaryState = {hasError: false};

  static getDerivedStateFromError(): ErrorBoundaryState {
    return {hasError: true};
  }

  render() {
    return this.state.hasError ? this.props.fallback : this.props.children;
  }
}

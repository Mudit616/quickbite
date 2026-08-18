import { Component } from "react";
import ErrorState from "./ErrorState";

/**
 * ErrorBoundary — catches render/lifecycle errors anywhere below it
 * in the tree. Without this, a single unexpected error (bad mock data,
 * a null a page didn't guard against, etc.) would unmount the whole
 * React tree and leave a blank white screen with nothing but a
 * console error. Wraps <AppRoutes /> in MainLayout so Navbar/Footer
 * stay mounted and the person can still navigate away.
 *
 * Must be a class component — error boundaries aren't expressible
 * with hooks yet.
 */
export default class ErrorBoundary extends Component {
  state = { hasError: false };

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  componentDidCatch(error, info) {
    // In a real app this would report to an error-tracking service.
    console.error("Caught by ErrorBoundary:", error, info);
  }

  handleRetry = () => {
    this.setState({ hasError: false });
  };

  render() {
    if (this.state.hasError) {
      return (
        <ErrorState
          title="This page hit a snag"
          description="Something on this screen broke unexpectedly. You can try again, or head back to the homepage."
          onRetry={this.handleRetry}
        />
      );
    }
    return this.props.children;
  }
}

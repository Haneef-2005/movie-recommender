import { Component } from "react";

export default class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  componentDidCatch(error, info) {
    // In a real deployment this is where you'd send to an error-tracking service.
    console.error("Uncaught error in app tree:", error, info);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center bg-marquee-bg px-6">
          <div className="text-center">
            <p className="font-display text-4xl text-bulb mb-2">Show's paused.</p>
            <p className="font-body text-cream/60 mb-6">
              Something went wrong on our end. Refreshing usually fixes it.
            </p>
            <button
              onClick={() => window.location.reload()}
              className="font-mono text-xs uppercase tracking-wide bg-bulb text-marquee-bg px-4 py-2 rounded-md"
            >
              Refresh
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

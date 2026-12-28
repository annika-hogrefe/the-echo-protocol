import { Component, type ReactNode } from 'react';

/** Last resort: a fault in one screen must not leave the player with a blank page. */
export class Guard extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  render() {
    if (!this.state.failed) return this.props.children;
    return (
      <div className="root" data-lens="mixed" role="alert">
        <h1>Something broke</h1>
        <p>Your save is still in this browser. Reload the page to try again.</p>
      </div>
    );
  }
}

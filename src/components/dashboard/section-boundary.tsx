"use client";
import { Component, type ReactNode } from "react";

export class SectionBoundary extends Component<
  { id: string; title: string; children: ReactNode },
  { failed: boolean }
> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  render() {
    const { id, title, children } = this.props;
    if (!this.state.failed) return children;
    return (
      <section id={id} className="tt-panel" aria-labelledby={`${id}-heading`}>
        <div className="tt-panel-head">
          <h2 id={`${id}-heading`}>{title}</h2>
        </div>
        <p role="alert">This section couldn’t load.</p>
        <button
          type="button"
          className="tt-button"
          onClick={() => window.location.reload()}
        >
          Retry {title.toLowerCase()}
        </button>
      </section>
    );
  }
}

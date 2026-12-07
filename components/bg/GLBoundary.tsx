"use client";

import { Component, type ReactNode } from "react";

/**
 * Keeps a WebGL failure (no context, lost driver, shader error) inside the decorative background: the layer
 * falls back to its CSS version instead of taking the page down with it.
 */
export class GLBoundary extends Component<{ children: ReactNode; onError: () => void }, { failed: boolean }> {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  componentDidCatch() {
    this.props.onError();
  }

  render() {
    return this.state.failed ? null : this.props.children;
  }
}

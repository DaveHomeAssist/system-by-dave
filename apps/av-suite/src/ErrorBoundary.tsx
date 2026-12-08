import { Component, type ErrorInfo, type ReactNode } from "react";

/* A render or effect error anywhere in the console used to unmount everything
   and leave a blank page. The whole-console boundary shows what happened and
   how to recover; the panel boundary keeps one broken panel from taking the
   rest of the workspace with it. Saved data is never touched here. */
type Props = { children: ReactNode; scope: "console" | "panel"; label?: string };
type State = { error: Error | null };

export class ErrorBoundary extends Component<Props, State> {
  state: State = { error: null };
  static getDerivedStateFromError(error: unknown): State { return { error: error instanceof Error ? error : new Error(String(error)) }; }
  componentDidCatch(error: unknown, info: ErrorInfo) { console.error(`AV by Dave ${this.props.scope} error`, error, info.componentStack); }
  render() {
    const { error } = this.state;
    if (!error) return this.props.children;
    if (this.props.scope === "panel") return <div className="suite-panel-error" role="alert"><p><strong>{this.props.label || "This panel"} stopped working.</strong> The rest of the workspace is unaffected and nothing saved was changed.</p><button type="button" onClick={() => this.setState({ error: null })}>Try again</button></div>;
    return <main className="suite-blocked" role="alert"><h1>AV by Dave hit a problem</h1><p>The console stopped before it finished opening. Nothing you saved on this device was changed. Reload to try again; if it keeps happening, update this browser or try another one.</p><p className="suite-blocked__detail">{error.message}</p><p><button type="button" onClick={() => location.reload()}>Reload the console</button> <a href="/tools.html">Browse the tools directory</a></p></main>;
  }
}

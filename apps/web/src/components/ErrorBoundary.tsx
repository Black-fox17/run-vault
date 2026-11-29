import { Button, EmptyState } from "@runvault/ui";
import { AlertTriangle } from "lucide-react";
import { Component, type ErrorInfo, type ReactNode } from "react";

export interface ErrorBoundaryProps {
  children: ReactNode;
  fallbackTitle?: string;
}

type ErrorBoundaryState =
  | { readonly status: "healthy" }
  | { readonly status: "crashed"; readonly message: string };

export class ErrorBoundary extends Component<
  ErrorBoundaryProps,
  ErrorBoundaryState
> {
  public override state: ErrorBoundaryState = { status: "healthy" };

  public static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return {
      status: "crashed",
      message: error.message || "An unexpected rendering error occurred.",
    };
  }

  public override componentDidCatch(_error: Error, _info: ErrorInfo): void {
    // Error captured by boundary state; avoid logging structured sensitive objects.
  }

  private readonly handleReset = (): void => {
    this.setState({ status: "healthy" });
  };

  public override render(): ReactNode {
    if (this.state.status === "crashed") {
      return (
        <div className="flex min-h-[280px] items-center justify-center p-6">
          <EmptyState
            icon={<AlertTriangle className="h-4 w-4 text-rv-danger" />}
            title={this.props.fallbackTitle ?? "Something went wrong"}
            description={this.state.message}
            action={
              <Button variant="primary" size="sm" onClick={this.handleReset}>
                Reset view
              </Button>
            }
          />
        </div>
      );
    }

    return this.props.children;
  }
}

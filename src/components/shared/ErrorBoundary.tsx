import { Component, type ReactNode } from 'react';
import { AlertTriangle, RefreshCw } from 'lucide-react';
import { Button } from '@/components/ui/Button';

interface ErrorBoundaryProps {
  children: ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
}

export class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  public state: ErrorBoundaryState = { hasError: false };

  public static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true };
  }

  public componentDidCatch(): void {
    // Capture d'erreur frontale globale sans exposition de détails sensibles
  }

  private handleReload = () => {
    window.location.assign('/');
  };

  public render(): ReactNode {
    if (this.state.hasError) {
      return (
        <main className="flex min-h-screen items-center justify-center bg-[var(--color-bg)] px-4 py-16">
          <div className="w-full max-w-lg rounded-2xl border border-[var(--color-border)] bg-white p-8 text-center shadow-xs">
            <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-[#FEF3F2] text-[var(--color-error)]">
              <AlertTriangle className="h-6 w-6" aria-hidden="true" />
            </div>
            <h1 className="font-heading text-2xl font-bold text-[var(--color-text)]">
              Une erreur inattendue est survenue
            </h1>
            <p className="mt-3 text-sm leading-relaxed text-[var(--color-text-secondary)]">
              L&apos;affichage de cette page a été interrompu. Aucune donnée personnelle ni
              opération financière n&apos;a été transmise.
            </p>
            <div className="mt-6 flex justify-center">
              <Button onClick={this.handleReload}>
                <RefreshCw className="h-4 w-4" aria-hidden="true" />
                Revenir à l&apos;accueil
              </Button>
            </div>
          </div>
        </main>
      );
    }

    return this.props.children;
  }
}

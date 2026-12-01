import { Component } from 'react';

// Tras una actualización o sin red, el archivo de los gráficos puede no llegar.
export default class ChartsBoundary extends Component {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  render() {
    if (!this.state.failed) return this.props.children;
    return (
      <div role="alert" className="rounded-2xl bg-panel p-4">
        <p className="mb-3">No se pudieron cargar los gráficos.</p>
        <button
          type="button"
          className="btn btn-secundario"
          onClick={() => window.location.reload()}
        >
          Recargar
        </button>
      </div>
    );
  }
}

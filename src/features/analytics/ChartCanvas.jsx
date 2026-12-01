import {
  BarController,
  BarElement,
  CategoryScale,
  Chart,
  LinearScale,
  LineController,
  LineElement,
  PointElement,
  Tooltip,
} from 'chart.js';
import { useEffect, useRef, useSyncExternalStore } from 'react';

Chart.register(
  BarController,
  BarElement,
  CategoryScale,
  LinearScale,
  LineController,
  LineElement,
  PointElement,
  Tooltip,
);

// Los colores salen del tema; al cambiarlo se vuelve a dibujar.
const root = () => document.documentElement;
const themeKey = () => root().dataset.color + ' ' + root().dataset.modo;

function watchTheme(listener) {
  const observer = new MutationObserver(listener);
  observer.observe(root(), { attributeFilter: ['data-color', 'data-modo'] });
  return () => observer.disconnect();
}

export default function ChartCanvas({ type, label, labels, values, format }) {
  const canvas = useRef(null);
  const theme = useSyncExternalStore(watchTheme, themeKey);

  useEffect(() => {
    const css = getComputedStyle(document.documentElement);
    const color = (name) => css.getPropertyValue(`--${name}`).trim();
    const text = { color: color('suave'), font: { family: 'Barlow Semi Condensed', size: 13 } };

    const chart = new Chart(canvas.current, {
      type,
      data: {
        labels,
        datasets: [
          {
            label,
            data: values,
            backgroundColor: color('acento'),
            borderColor: color('acento'),
            borderWidth: type === 'line' ? 2 : 0,
            borderRadius: { topLeft: 4, topRight: 4 },
            maxBarThickness: 36,
            pointRadius: values.length > 24 ? 2 : 4,
            pointHoverRadius: 6,
            spanGaps: false,
          },
        ],
      },
      options: {
        maintainAspectRatio: false,
        animation: false,
        interaction: { mode: 'index', intersect: false },
        plugins: { tooltip: { callbacks: { label: (item) => format(item.parsed.y) } } },
        scales: {
          x: { grid: { display: false }, ticks: { ...text, maxRotation: 0, autoSkip: true } },
          y: {
            beginAtZero: true,
            border: { display: false },
            grid: { color: color('linea') },
            ticks: { ...text, maxTicksLimit: 5, callback: (value) => format(value) },
          },
        },
      },
    });
    return () => chart.destroy();
  }, [type, label, labels, values, format, theme]);

  return (
    <div className="relative h-56">
      <canvas ref={canvas} role="img" aria-label={label} />
    </div>
  );
}

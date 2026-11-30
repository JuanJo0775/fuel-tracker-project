import { useMemo } from 'react';
import { decimalFromCents } from '../../domain/shared/money.js';
import { sortTankings } from '../../domain/tankings/calculations.js';
import { formatCop, formatDate, formatKm, monthName } from '../../lib/formatters.js';
import ChartCanvas from './ChartCanvas.jsx';
import { monthSeries } from './series.js';

const pesos = (value) => formatCop(value * 100);
const kilometres = (value) => formatKm(value);

function Card({ title, children }) {
  return (
    <figure className="rounded-2xl bg-panel p-4">
      <figcaption className="mb-2 text-lg font-bold">{title}</figcaption>
      {children}
    </figure>
  );
}

export default function Charts({ history, months }) {
  const data = useMemo(() => {
    const series = monthSeries(months);
    const entries = sortTankings(history);
    return {
      ...series,
      labels: series.months.map((m) => monthName(m, 'short')),
      dates: entries.map((t) => formatDate(t.date)),
      amounts: entries.map((t) => decimalFromCents(t.amountCents)),
    };
  }, [history, months]);

  return (
    <div className="space-y-4">
      <div className="grid gap-4 min-[1200px]:grid-cols-2">
        <Card title="Gasto por mes">
          <ChartCanvas
            type="bar"
            label="Gasto por mes"
            labels={data.labels}
            values={data.spend}
            format={pesos}
          />
        </Card>
        <Card title="Kilómetros por mes">
          <ChartCanvas
            type="bar"
            label="Kilómetros por mes"
            labels={data.labels}
            values={data.km}
            format={kilometres}
          />
        </Card>
      </div>
      <Card title="Valor de cada tanqueo">
        <ChartCanvas
          type="line"
          label="Valor de cada tanqueo"
          labels={data.dates}
          values={data.amounts}
          format={pesos}
        />
      </Card>
      <details className="rounded-2xl bg-panel p-4">
        <summary className="min-h-11 cursor-pointer content-center font-bold">
          Ver los datos en tabla
        </summary>
        <table className="w-full text-right">
          <thead>
            <tr className="text-suave">
              <th className="text-left font-semibold">Mes</th>
              <th className="font-semibold">Gasto</th>
              <th className="font-semibold">Kilómetros</th>
            </tr>
          </thead>
          <tbody>
            {data.months.map((month, index) => (
              <tr key={month} className="border-t border-linea">
                <th className="py-1.5 text-left font-medium">{monthName(month)}</th>
                <td>{data.spend[index] === null ? 'Sin datos' : pesos(data.spend[index])}</td>
                <td>{data.km[index] === null ? 'Sin datos' : formatKm(data.km[index])}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </details>
    </div>
  );
}

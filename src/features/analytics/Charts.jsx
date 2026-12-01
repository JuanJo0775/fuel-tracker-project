import { useMemo, useState } from 'react';
import Select from '../../components/ui/Select.jsx';
import { monthOf } from '../../domain/shared/dates.js';
import { formatCop, formatKm, monthName } from '../../lib/formatters.js';
import ChartCanvas from './ChartCanvas.jsx';
import { amountSeries, inPeriod, monthSeries, periodOptions } from './series.js';

const pesos = (value) => formatCop(value * 100);
const kilometres = (value) => formatKm(value);

function Card({ title, children }) {
  return (
    <figure className="min-w-0 rounded-2xl bg-panel p-4">
      <figcaption className="mb-2 text-lg font-bold">{title}</figcaption>
      {children}
    </figure>
  );
}

export default function Charts({ history, months }) {
  const all = useMemo(() => monthSeries(months), [months]);
  const [chosen, setPeriod] = useState('6');
  const options = periodOptions(all.months);
  const period = options.some((option) => option.value === chosen) ? chosen : '6';

  const shown = useMemo(() => {
    const visible = inPeriod(all.months, period);
    const indexes = all.months.map((m, i) => (visible(m) ? i : null)).filter((i) => i !== null);
    const pick = (values) => indexes.map((i) => values[i]);
    return {
      labels: pick(all.months).map((m) => monthName(m, 'short')),
      spend: pick(all.spend),
      km: pick(all.km),
      ...amountSeries(history.filter((t) => visible(monthOf(t.date)))),
    };
  }, [all, period, history]);

  return (
    <div className="space-y-4">
      <div className="max-w-xs">
        <Select
          label="Periodo de las gráficas"
          value={period}
          options={options}
          onChange={setPeriod}
        />
      </div>
      <div className="grid grid-cols-1 gap-4 min-[1200px]:grid-cols-2">
        <Card title="Gasto por mes">
          <ChartCanvas
            type="bar"
            label="Gasto por mes"
            labels={shown.labels}
            values={shown.spend}
            format={pesos}
          />
        </Card>
        <Card title="Kilómetros por mes">
          <ChartCanvas
            type="bar"
            label="Kilómetros por mes"
            labels={shown.labels}
            values={shown.km}
            format={kilometres}
          />
        </Card>
      </div>
      <Card title="Valor de cada tanqueo">
        <ChartCanvas
          type="line"
          label="Valor de cada tanqueo"
          labels={shown.dates}
          values={shown.amounts}
          format={pesos}
        />
      </Card>
      <details className="min-w-0 rounded-2xl bg-panel p-4">
        <summary className="min-h-11 cursor-pointer content-center font-bold">
          Ver los datos en tabla
        </summary>
        <div className="overflow-x-auto">
          <table className="w-full text-right whitespace-nowrap">
            <thead>
              <tr className="text-suave">
                <th className="text-left font-semibold">Mes</th>
                <th className="font-semibold">Gasto</th>
                <th className="font-semibold">Kilómetros</th>
              </tr>
            </thead>
            <tbody>
              {all.months.map((month, index) => (
                <tr key={month} className="border-t border-linea">
                  <th className="py-1.5 text-left font-medium">{monthName(month)}</th>
                  <td>{all.spend[index] === null ? 'Sin datos' : pesos(all.spend[index])}</td>
                  <td>{all.km[index] === null ? 'Sin datos' : formatKm(all.km[index])}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </details>
    </div>
  );
}

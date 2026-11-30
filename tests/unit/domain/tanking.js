// Datos inventados para las pruebas del dominio.
export const tanking = (date, odometer, extra = {}) => ({
  id: `${date}-${odometer}`,
  date,
  odometer,
  amountCents: 10000000,
  createdAt: `${date}T12:00:00Z`,
  ...extra,
});

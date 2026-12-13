import { Bike, Car } from 'lucide-react';

export const vehicleIcon = (vehicle) => (vehicle.type === 'moto' ? Bike : Car);

export const vehicleLabel = (vehicle) =>
  [vehicle.name, vehicle.plate, vehicle.archivedAt && 'archivado'].filter(Boolean).join(' · ');

export const vehicleDetail = (vehicle) =>
  [vehicle.plate ?? 'Sin placa', vehicle.brand, vehicle.model, vehicle.year]
    .filter(Boolean)
    .join(' · ');

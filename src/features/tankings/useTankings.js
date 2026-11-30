import { createContext, useContext } from 'react';

export const TankingsContext = createContext(null);

export const useTankings = () => useContext(TankingsContext);

// Barangay lists for ACT's coverage cities (source: PhilAtlas / PSA, 2020 census).
// Used to power a city-dependent barangay suggestion dropdown in booking & admin.
// Clients may still type a barangay not listed here (free-text tolerant).

import type { CoverageCity } from '@/store';

export const BARANGAYS_BY_CITY: Record<CoverageCity, string[]> = {
  'Biñan': [
    'Biñan (Poblacion)', 'Bungahan', 'Santo Tomas (Calabuso)', 'Canlalay', 'Casile', 'De La Paz',
    'Ganado', 'San Francisco (Halang)', 'Langkiwa', 'Loma', 'Malaban', 'Malamig', 'Mampalasan (Mamplasan)',
    'Platero', 'Poblacion', 'Santo Niño', 'San Antonio', 'San Jose', 'San Vicente', 'Soro-Soro',
    'Santo Domingo', 'Timbao', 'Tubigan', 'Zapote',
  ],
  'San Pedro': [
    'Bagong Silang', 'Calendola', 'Chrysanthemum', 'Cuyab', 'Estrella', 'Fatima', 'G.S.I.S.', 'Landayan',
    'Langgam', 'Laram', 'Magsaysay', 'Maharlika', 'Narra', 'Nueva', 'Pacita 1', 'Pacita 2', 'Poblacion',
    'Riverside', 'Rosario', 'Sampaguita Village', 'San Antonio', 'San Lorenzo Ruiz', 'San Roque',
    'San Vicente', 'Santo Niño', 'United Bayanihan', 'United Better Living',
  ],
  'Sta. Rosa': [
    'Aplaya', 'Balibago', 'Caingin', 'Dila', 'Dita', 'Don Jose', 'Ibaba', 'Kanluran (Poblacion)', 'Labas',
    'Macabling', 'Malitlit', 'Malusak (Poblacion)', 'Market Area (Poblacion)', 'Pook', 'Pulong Santa Cruz',
    'Santo Domingo', 'Sinalhan', 'Tagapo',
  ],
  'Cabuyao': [
    'Baclaran', 'Banaybanay', 'Banlic', 'Barangay Uno (Poblacion)', 'Barangay Dos (Poblacion)',
    'Barangay Tres (Poblacion)', 'Bigaa', 'Butong', 'Casile', 'Diezmo', 'Gulod', 'Mamatid', 'Marinig',
    'Niugan', 'Pittland', 'Pulo', 'Sala', 'San Isidro',
  ],
  'Muntinlupa': [
    'Alabang', 'Ayala Alabang', 'Bayanan', 'Buli', 'Cupang', 'Poblacion', 'Putatan', 'Sucat', 'Tunasan',
  ],
  'Carmona': [
    'Bancal', 'Barangay 1 (Poblacion)', 'Barangay 2 (Poblacion)', 'Barangay 3 (Poblacion)',
    'Barangay 4 (Poblacion)', 'Barangay 5 (Poblacion)', 'Barangay 6 (Poblacion)', 'Barangay 7 (Poblacion)',
    'Barangay 8 (Poblacion)', 'Cabilang Baybay', 'Lantic', 'Mabuhay', 'Maduya', 'Milagrosa',
  ],
  'GMA Cavite': [
    'Aldiano Olaes', 'Barangay 1 (Poblacion)', 'Barangay 2 (Poblacion)', 'Barangay 3 (Poblacion)',
    'Barangay 4 (Poblacion)', 'Barangay 5 (Poblacion)', 'Benjamin Tirona', 'Bernardo Pulido',
    'Epifanio Malia', 'Fiorello Calimag', 'Francisco de Castro', 'Francisco Reyes', 'Gavino Maderan',
    'Gregoria de Jesus', 'Inocencio Salud', 'Jacinto Lumbreras', 'Kapitan Kua', 'Koronel Jose P. Elises',
    'Macario Dacon', 'Marcelino Memije', 'Nicolasa Virata', 'Pantaleon Granados', 'Ramon Cruz',
    'San Gabriel', 'San Jose', 'Severino de Las Alas', 'Tiniente Tiago',
  ],
};

export function barangaysFor(city: string | undefined | null): string[] {
  if (!city) return [];
  return BARANGAYS_BY_CITY[city as CoverageCity] ?? [];
}

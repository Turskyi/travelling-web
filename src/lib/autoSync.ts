import type { TravelHistory } from '@/models/TravelRecord';

export interface CloudCountry {
  id?: number;
  title?: string;
  name?: string;
  flag?: string;
  isVisited?: boolean;
  updatedAt?: number;
  selfie?: string;
  selfieName?: string;
}

export interface CloudCity {
  id?: number;
  parentId?: number;
  name?: string;
  month?: string;
}

export interface CloudBackup {
  countries: CloudCountry[];
  cities: CloudCity[];
}

export function normalize(value: string): string {
  return value.trim().normalize('NFKC').toLocaleLowerCase();
}

export function localSignature(history: TravelHistory): string {
  const entries = Object.values(history)
    .filter((record) => record.isVisited || record.cities.length > 0)
    .map((record) => ({
      name: normalize(record.countryName),
      visited: record.isVisited,
      cities: record.cities
        .map((city) => `${normalize(city.name)}|${city.month}`)
        .sort(),
    }))
    .sort((first, second) => first.name.localeCompare(second.name));
  return JSON.stringify(entries);
}

export function cloudSignature(backup: CloudBackup): string {
  const countriesById = new Map<number, string>();
  const entries = new Map<
    string,
    { name: string; visited: boolean; cities: string[] }
  >();
  for (const country of backup.countries) {
    const name = country.title || country.name || '';
    if (!name) continue;
    if (typeof country.id === 'number')
      countriesById.set(country.id, normalize(name));
    entries.set(normalize(name), {
      name: normalize(name),
      visited: country.isVisited !== false,
      cities: [],
    });
  }
  for (const city of backup.cities) {
    if (typeof city.parentId !== 'number') continue;
    const parentName = countriesById.get(city.parentId);
    if (!parentName) continue;
    const entry = entries.get(parentName);
    if (entry)
      entry.cities.push(`${normalize(city.name || '')}|${city.month || ''}`);
  }
  return JSON.stringify(
    Array.from(entries.values())
      .filter((entry) => entry.visited || entry.cities.length > 0)
      .map((entry) => ({ ...entry, cities: entry.cities.sort() }))
      .sort((first, second) => first.name.localeCompare(second.name)),
  );
}

export type AutoSyncAction =
  | 'RESTORE'
  | 'BACKUP'
  | 'NONE_IN_SYNC'
  | 'NONE_CONFLICT'
  | 'NONE_EMPTY'
  | 'NONE_NO_SUBSCRIPTION';

export interface AutoSyncParams {
  hasLocalData: boolean;
  hasCloudData: boolean;
  hasConflict: boolean;
  isSubscriptionActive: boolean;
}

export function determineAutoSyncAction({
  hasLocalData,
  hasCloudData,
  hasConflict,
  isSubscriptionActive,
}: AutoSyncParams): AutoSyncAction {
  if (!hasLocalData && hasCloudData) {
    return 'RESTORE';
  }
  if (hasLocalData && !hasCloudData) {
    return isSubscriptionActive ? 'BACKUP' : 'NONE_NO_SUBSCRIPTION';
  }
  if (hasLocalData && hasCloudData) {
    return hasConflict ? 'NONE_CONFLICT' : 'NONE_IN_SYNC';
  }
  return 'NONE_EMPTY';
}

import { getJSON } from './api';

export type JurisdictionRow = {
  _id: string;
  country: string;
  entityTypes?: string;
  minimumCapital?: string;
  foreignOwnership?: string;
  timeline?: string;
  registrationBody?: string;
  notes?: string;
  source?: string;
  lastReviewed?: string;
};

/** Published rows only; the client verifies every figure before a row is published. */
export async function getJurisdictions(): Promise<JurisdictionRow[]> {
  const res = await getJSON('/jurisdictions', 300);
  return res?.data?.items ?? [];
}

export interface WfoResult {
  id: string;
  family: string;
  status: string;
  acceptedName?: string;
  verified: boolean;
}

export async function lookupWfo(scientificName: string): Promise<WfoResult | null> {
  try {
    const encoded = encodeURIComponent(scientificName.trim());
    const url = `https://list.worldfloraonline.org/matching_rest.php?input_string=${encoded}`;
    const res = await fetch(url, { headers: { Accept: 'application/json' } });
    if (!res.ok) return null;
    const data = await res.json();

    const match = Array.isArray(data) ? data[0] : data;
    if (!match || !match.wfo_id) return null;

    const status: string = match.taxonomic_status || match.taxonStatus || 'Unknown';
    const family: string = match.family || match.familyName || '';
    const acceptedName: string | undefined =
      status.toLowerCase() !== 'accepted' && match.accepted_name
        ? match.accepted_name
        : undefined;

    return {
      id: match.wfo_id,
      family,
      status,
      acceptedName,
      verified: true,
    };
  } catch {
    return null;
  }
}

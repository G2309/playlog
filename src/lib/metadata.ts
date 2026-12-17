export interface MetadataCandidate {
  title: string;
  year: number | null;
  platforms: string[];
  regions: string[];
  source: string;
  confidence: number;
}

export interface MetadataEntry {
  title: string;
  year: number | null;
  genres: string[];
  cover: string | null;
  source: string;
  confidence: number;
  candidates: MetadataCandidate[];
}

type MetadataMap = Record<string, MetadataEntry>;

const metadataModules = import.meta.glob<{ default: MetadataMap }>('../../metadata.json', { eager: true });

function loadMetadata(): MetadataMap {
  const module = Object.values(metadataModules)[0];
  return module?.default ?? {};
}

export function metadataFor(id: string): MetadataEntry | null {
  return loadMetadata()[id] ?? null;
}

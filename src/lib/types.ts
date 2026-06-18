export interface Cleat {
  id: string;
  name: string;
  brand: string;
  style: string;
  releaseDate: string;
  imageUrl: string;
  description: string;
  tags: string[];
  parents: string[]; // For DAG/Tree structure
  children: string[];

  // Archive-derived fields (design D3). Present on seeded/ingested specimens;
  // optional so legacy KicksDB-shaped records stay assignable. `releaseYear === 0`
  // is the explicit "Undated" sentinel — never silently dropped or guessed.
  colorway?: string;
  colorFamily?: import('./data/palette').ColorFamily[];
  releaseYear?: number;
  catalogNo?: string;
  silhouette?: string;
}

export interface CleatNode extends Cleat {
  level: number;
}

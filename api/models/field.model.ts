export interface NewField {
  name: string;
  /** Powierzchnia w hektarach. */
  area: number;
}

export interface Field extends NewField {
  id: number;
  userId: number;
}

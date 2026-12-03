export interface NewField {
  name: string;
  /** Area in hectares. */
  area: number;
}

export interface Field extends NewField {
  id: number;
  userId: number;
}

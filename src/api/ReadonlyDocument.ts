import type { ReadonlyShape } from "./ReadonlyShape.js";

export interface DocumentChanges {
  readonly canvas: boolean;
  readonly shapeIds: ReadonlySet<string>;
}
export interface ReadonlyDocument {
  readonly width: number;
  readonly height: number;
  readonly roots: readonly ReadonlyShape[];

  findShape(id: string): ReadonlyShape | undefined;
  requireShape(id: string): ReadonlyShape;
  changesSinceSavepoint?(): DocumentChanges;
  countElements(): number;
}

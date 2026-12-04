import { createHash } from "node:crypto";
import type { DocumentChanges } from "../api/ReadonlyDocument.js";
import type { Shape } from "./shapes/Shape.js";

function fingerprint(...values: unknown[]): string {
  return createHash("sha256").update(JSON.stringify(values)).digest("hex");
}

export class DocumentSavepoint {
  private constructor(
    private readonly canvas: string,
    private readonly shapes: ReadonlyMap<string, string>,
  ) {}

  public static capture(width: number, height: number, roots: readonly Shape[]): DocumentSavepoint {
    const shapes = new Map<string, string>();
    const visit = (shape: Shape): string => {
      const children = shape.children.map(visit);
      const content = fingerprint(shape.kind, shape.parentId, shape.ownSvgContent(), children);
      shapes.set(shape.id, content);
      return fingerprint(shape.id, content);
    };
    return new DocumentSavepoint(fingerprint(width, height, roots.map(visit)), shapes);
  }

  public changesFrom(baseline: DocumentSavepoint): DocumentChanges {
    return {
      canvas: this.canvas !== baseline.canvas,
      shapeIds: new Set([...this.shapes]
        .filter(([id, content]) => baseline.shapes.get(id) !== content)
        .map(([id]) => id)),
    };
  }
}

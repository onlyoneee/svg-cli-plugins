import type { Plugin, PluginContext, ReadonlyDocument, TreeDecorationContext, TreeDecorator, TreeNodeView } from "../../api/index.js";

type Changes = ReturnType<NonNullable<ReadonlyDocument["changesSinceSavepoint"]>>;

class ModifiedStarDecorator implements TreeDecorator {
  public readonly name = "modified-star";
  private readonly changesByRender = new WeakMap<TreeDecorationContext, Changes | undefined>();

  public decorate(node: TreeNodeView, context: TreeDecorationContext): string | undefined {
    if (!this.changesByRender.has(context)) {
      this.changesByRender.set(context, context.document.changesSinceSavepoint?.());
    }
    const changes = this.changesByRender.get(context);
    const dirty = node.shape ? changes?.shapeIds.has(node.shape.id) : changes?.canvas;
    return dirty ? "*" : undefined;
  }
}

class ModifiedStarPlugin implements Plugin {
  public activate(context: PluginContext): void {
    context.decorators.register(new ModifiedStarDecorator());
  }
}

export default new ModifiedStarPlugin();

import type { Plugin, PluginContext, TreeDecorator, TreeNodeView } from "../../api/index.js";

class BoxTypeLabelDecorator implements TreeDecorator {
  public readonly name = "box-type-label";

  public decorate(node: TreeNodeView): string | undefined {
    return node.shape?.kind === "box" ? "(box)" : undefined;
  }
}

class BoxTypeLabelPlugin implements Plugin {
  public activate(context: PluginContext): void {
    context.decorators.register(new BoxTypeLabelDecorator());
  }
}

export default new BoxTypeLabelPlugin();

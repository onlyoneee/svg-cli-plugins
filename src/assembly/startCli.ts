import { createInterface } from "node:readline";
import { CliApplication } from "../cli/CliApplication.js";
import type { PluginActivationRequest } from "../core/plugins/PluginActivationManager.js";
import { configuredPlugins } from "./configuredPlugins.js";

export async function startCli(codePlugins: readonly PluginActivationRequest[] = []): Promise<void> {
  const application = new CliApplication();
  const args = process.argv.slice(2);
  if (args.length === 0) {
    for (const plugin of codePlugins) {
      const error = await application.activatePlugin(plugin);
      if (error) console.error(error);
    }
  } else if (args.length === 2 && args[0] === "--config" && args[1]) {
    for await (const entry of configuredPlugins(args[1])) {
      const error = "error" in entry ? entry.error : await application.activatePlugin(entry);
      if (error) console.error(error);
    }
  } else {
    console.error("error: invalid plugin config");
  }

  const terminal = createInterface({ input: process.stdin, output: process.stdout, prompt: "svg> " });
  console.log("svg-editor 0.1 — type 'help' for commands");
  terminal.prompt();
  terminal.on("line", (line) => {
    const output = application.executeLine(line);
    if (output) console.log(output);
    terminal.prompt();
  });
  terminal.on("close", () => console.log());
}

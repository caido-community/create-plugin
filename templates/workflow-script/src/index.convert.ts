import type { Bytes } from "caido:utils";
import type { SDK } from "caido:workflow";

/// Entry point for your convert workflow script.
/// See https://developer.caido.io/reference/sdks/workflow/
export function run(input: Bytes, sdk: SDK): unknown {
  // sdk.console.log("Input length", input.length);
  return input;
}

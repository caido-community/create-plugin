import type { RequestResponse } from "caido:utils";
import type { SDK } from "caido:workflow";

/// Entry point for your passive workflow script.
/// See https://developer.caido.io/reference/sdks/workflow/
export function run({ request, response }: RequestResponse, sdk: SDK): unknown {
  // sdk.console.log("Request", request.getId());
  // sdk.console.log("Response", response?.getId());
  return undefined;
}

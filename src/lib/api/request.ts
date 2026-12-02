
import { apiError } from "./responses";

/**
 * Represents the result of parsing a JSON request.
 */
export type JsonRequestResult =
  | {
      success: true;
      data: unknown;
    }
  | {
      success: false;
      response: Response;
    };

/**
 * Validates the request content type and parses
 * its JSON body.
 *
 * Schema validation remains the responsibility
 * of the individual route handler.
 */
export async function parseJsonRequest(
  request: Request,
): Promise<JsonRequestResult> {
  const contentType = request.headers
    .get("content-type")
    ?.split(";")[0]
    .trim()
    .toLowerCase();

  if (contentType !== "application/json") {
    return {
      success: false,
      response: apiError(
        "INVALID_CONTENT_TYPE",
        "Send the request as application/json.",
        400,
      ),
    };
  }

  try {
    const data: unknown = await request.json();

    return {
      success: true,
      data,
    };
  } catch {
    return {
      success: false,
      response: apiError(
        "INVALID_JSON",
        "The request body must contain valid JSON.",
        400,
      ),
    };
  }
}

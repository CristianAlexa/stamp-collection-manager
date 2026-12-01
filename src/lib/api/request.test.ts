
import assert from "node:assert/strict";
import { test } from "node:test";

import { parseJsonRequest } from "./request";

/**
 * Creates a request for JSON parser testing.
 */
function makeRequest(
  body: string,
  contentType?: string,
): Request {
  const headers = new Headers();

  if (contentType !== undefined) {
    headers.set("Content-Type", contentType);
  }

  const request = new Request(
    "http://localhost/api/stamps",
    {
      method: "POST",
      headers,
      body,
    },
  );

  // Remove the automatically assigned content type
  // when testing a missing header.
  if (contentType === undefined) {
    request.headers.delete("Content-Type");
  }

  return request;
}

/**
 * Verifies a standardised JSON parsing error.
 */
async function assertParsingError(
  request: Request,
  code: string,
  message: string,
) {
  const result = await parseJsonRequest(request);

  assert.equal(result.success, false);

  if (result.success) {
    assert.fail("Expected JSON parsing to fail.");
  }

  assert.equal(result.response.status, 400);

  assert.deepEqual(await result.response.json(), {
    error: {
      code,
      message,
    },
  });
}

test("parses a valid JSON request", async () => {
  const data = {
    name: "Penny Black",
    year: 1840,
  };

  const result = await parseJsonRequest(
    makeRequest(
      JSON.stringify(data),
      "application/json",
    ),
  );

  assert.deepEqual(result, {
    success: true,
    data,
  });
});

test("accepts JSON content type with charset", async () => {
  const result = await parseJsonRequest(
    makeRequest(
      '{"year":1840}',
      "application/json; charset=utf-8",
    ),
  );

  assert.deepEqual(result, {
    success: true,
    data: { year: 1840 },
  });
});

test("accepts case-insensitive JSON content types", async () => {
  const result = await parseJsonRequest(
    makeRequest(
      '{"year":1840}',
      "Application/JSON",
    ),
  );

  assert.deepEqual(result, {
    success: true,
    data: { year: 1840 },
  });
});

test("rejects a missing content type", async () => {
  await assertParsingError(
    makeRequest('{"year":1840}'),
    "INVALID_CONTENT_TYPE",
    "Send the request as application/json.",
  );
});

test("rejects an unsupported content type", async () => {
  await assertParsingError(
    makeRequest('{"year":1840}', "text/plain"),
    "INVALID_CONTENT_TYPE",
    "Send the request as application/json.",
  );
});

test("rejects malformed JSON", async () => {
  await assertParsingError(
    makeRequest('{"year":', "application/json"),
    "INVALID_JSON",
    "The request body must contain valid JSON.",
  );
});

test("rejects an empty JSON request body", async () => {
  await assertParsingError(
    makeRequest("", "application/json"),
    "INVALID_JSON",
    "The request body must contain valid JSON.",
  );
});

test("parses valid JSON null without schema validation", async () => {
  const result = await parseJsonRequest(
    makeRequest("null", "application/json"),
  );

  assert.deepEqual(result, {
    success: true,
    data: null,
  });
});

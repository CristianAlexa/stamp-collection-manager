
import assert from "node:assert/strict";

import type {
  ApiErrorResponse,
} from "../../../src/types/api";

/**
 * Prevents catalogue integration tests from
 * running against an unapproved database.
 */
export function assertCrudTestEnvironment(
  env: NodeJS.ProcessEnv = process.env,
): void {
  assert.equal(env.NODE_ENV, "test");

  const databaseUrl = new URL(
    env.DATABASE_URL ?? "",
  );

  assert.equal(databaseUrl.protocol, "postgresql:");
  assert.equal(databaseUrl.hostname, "127.0.0.1");
  assert.equal(databaseUrl.port, "5434");

  assert.equal(
    databaseUrl.pathname,
    "/stamp_collection_test",
  );

  assert.equal(
    env.ALLOW_DEV_MUTATIONS,
    "true",
  );
}

/**
 * Verifies a standardised API error response.
 */
export async function assertError(
  response: Response,
  status: number,
  code: string,
): Promise<void> {
  assert.equal(response.status, status);

  const body: ApiErrorResponse =
    await response.json();

  assert.equal(body.error.code, code);
  assert.ok(body.error.message);
}

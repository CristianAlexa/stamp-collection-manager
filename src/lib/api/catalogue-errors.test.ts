import assert from "node:assert/strict";
import { test } from "node:test";

import { Prisma } from "@/generated/prisma/client";
import { CatalogueWriteError } from "@/lib/data/catalogue-write-error";
import { handleCatalogueWriteError } from "./catalogue-errors";

/**
 * Verifies a standardised API error response.
 */
async function assertErrorResponse(
  response: Response,
  status: number,
  code: string,
  message: string,
) {
  assert.equal(response.status, status);

  assert.deepEqual(await response.json(), {
    error: {
      code,
      message,
    },
  });
}

/**
 * Expected catalogue business errors.
 */
const businessCases = [
  ["create", "COUNTRY_NOT_FOUND", 400],
  ["create", "CATALOGUE_NOT_FOUND", 400],
  ["update", "STAMP_NOT_FOUND", 404],
  ["update", "CATALOGUE_REFERENCE_IN_USE", 409],
  ["update", "INVALID_ISSUE_DATE", 400],
  ["delete", "STAMP_NOT_FOUND", 404],
  ["delete", "STAMP_IN_COLLECTION", 409],
  ["delete", "STAMP_HAS_VARIANTS", 409],
  ["delete", "STAMP_HAS_IMAGES", 409],
  ["delete", "STAMP_HAS_VALUATIONS", 409],
] as const;

for (const [operation, code, status] of businessCases) {
  test(`${operation} maps ${code} to HTTP ${status}`, async () => {
    const message = "Expected catalogue business error.";

    const error = new CatalogueWriteError(code, message);

    const response = handleCatalogueWriteError(error, operation);

    await assertErrorResponse(response, status, code, message);
  });
}

/**
 * Expected Prisma database error mappings.
 */
const duplicateMessage = "A catalogue record or reference already exists.";

const relationMessage = "A related catalogue record has changed.";

const deletionRelationMessage =
  "The catalogue record or its dependencies have changed.";

const prismaCases = [
  ["create", "P2002", 409, "DUPLICATE_CATALOGUE_REFERENCE", duplicateMessage],
  ["create", "P2003", 409, "RELATION_CONFLICT", relationMessage],
  [
    "create",
    "P2025",
    500,
    "DATABASE_ERROR",
    "Could not create the stamp. Try again later.",
  ],
  [
    "create",
    "P2034",
    500,
    "DATABASE_ERROR",
    "Could not create the stamp. Try again later.",
  ],
  ["update", "P2002", 409, "DUPLICATE_CATALOGUE_REFERENCE", duplicateMessage],
  ["update", "P2003", 409, "RELATION_CONFLICT", relationMessage],
  ["update", "P2025", 409, "RELATION_CONFLICT", relationMessage],
  [
    "update",
    "P2034",
    409,
    "WRITE_CONFLICT",
    "A concurrent update occurred. Please retry.",
  ],
  [
    "delete",
    "P2002",
    500,
    "DATABASE_ERROR",
    "Could not delete the stamp. Try again later.",
  ],
  ["delete", "P2003", 409, "RELATION_CONFLICT", deletionRelationMessage],
  ["delete", "P2025", 409, "RELATION_CONFLICT", deletionRelationMessage],
  [
    "delete",
    "P2034",
    409,
    "WRITE_CONFLICT",
    "A concurrent operation occurred. Please retry.",
  ],
] as const;

for (const [
  operation,
  prismaCode,
  status,
  responseCode,
  message,
] of prismaCases) {
  test(`${operation} maps Prisma ${prismaCode} to HTTP ${status}`, async (t) => {
    const log = t.mock.method(console, "error", () => {});

    const error = new Prisma.PrismaClientKnownRequestError(
      "Internal database error details.",
      {
        code: prismaCode,
        clientVersion: "7.10.1",
      },
    );

    const response = handleCatalogueWriteError(error, operation);

    await assertErrorResponse(response, status, responseCode, message);

    assert.equal(log.mock.callCount(), status === 500 ? 1 : 0);
  });
}

/**
 * Unexpected exceptions must remain private.
 */
const operations = ["create", "update", "delete"] as const;

for (const operation of operations) {
  test(`${operation} hides unexpected internal errors`, async (t) => {
    const log = t.mock.method(console, "error", () => {});

    const error = new Error("Sensitive internal database information.");

    const response = handleCatalogueWriteError(error, operation);

    await assertErrorResponse(
      response,
      500,
      "DATABASE_ERROR",
      `Could not ${operation} the stamp. Try again later.`,
    );

    assert.equal(log.mock.callCount(), 1);

    assert.deepEqual(log.mock.calls[0].arguments, [
      `Could not ${operation} the catalogue stamp.`,
      error,
    ]);
  });
}

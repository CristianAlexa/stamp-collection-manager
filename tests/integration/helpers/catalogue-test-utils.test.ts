
import assert from "node:assert/strict";
import { test } from "node:test";

import {
  assertCrudTestEnvironment,
  assertError,
} from "./catalogue-test-utils";

const approvedEnvironment: NodeJS.ProcessEnv = {
  NODE_ENV: "test",
  DATABASE_URL:
    "postgresql://test:test@127.0.0.1:5434/stamp_collection_test",
  ALLOW_DEV_MUTATIONS: "true",
};

test("accepts the approved integration test environment", () => {
  assert.doesNotThrow(() =>
    assertCrudTestEnvironment(approvedEnvironment),
  );
});

const invalidEnvironments: [
  string,
  Partial<NodeJS.ProcessEnv>,
][] = [
  [
    "development mode",
    { NODE_ENV: "development" },
  ],
  [
    "production mode",
    { NODE_ENV: "production" },
  ],
  [
    "missing database URL",
    { DATABASE_URL: undefined },
  ],
  [
    "malformed database URL",
    { DATABASE_URL: "invalid-url" },
  ],
  [
    "remote database",
    {
      DATABASE_URL:
        "postgresql://test:test@example.com:5434/stamp_collection_test",
    },
  ],
  [
    "development database",
    {
      DATABASE_URL:
        "postgresql://test:test@127.0.0.1:5433/stamp_collection",
    },
  ],
  [
    "incorrect database port",
    {
      DATABASE_URL:
        "postgresql://test:test@127.0.0.1:5433/stamp_collection_test",
    },
  ],
  [
    "incorrect database name",
    {
      DATABASE_URL:
        "postgresql://test:test@127.0.0.1:5434/another_database",
    },
  ],
  [
    "incorrect database protocol",
    {
      DATABASE_URL:
        "mysql://test:test@127.0.0.1:5434/stamp_collection_test",
    },
  ],
  [
    "disabled mutations",
    { ALLOW_DEV_MUTATIONS: "false" },
  ],
  [
    "missing mutation permission",
    { ALLOW_DEV_MUTATIONS: undefined },
  ],
];

for (const [name, overrides] of invalidEnvironments) {
  test(`rejects ${name}`, () => {
    assert.throws(() =>
      assertCrudTestEnvironment({
        ...approvedEnvironment,
        ...overrides,
      }),
    );
  });
}

function errorResponse() {
  return Response.json(
    {
      error: {
        code: "STAMP_NOT_FOUND",
        message: "The requested stamp does not exist.",
      },
    },
    { status: 404 },
  );
}

test("accepts the expected API error response", async () => {
  await assertError(
    errorResponse(),
    404,
    "STAMP_NOT_FOUND",
  );
});

test("rejects an incorrect HTTP status", async () => {
  await assert.rejects(() =>
    assertError(
      errorResponse(),
      400,
      "STAMP_NOT_FOUND",
    ),
  );
});

test("rejects an incorrect API error code", async () => {
  await assert.rejects(() =>
    assertError(
      errorResponse(),
      404,
      "DATABASE_ERROR",
    ),
  );
});

test("rejects an empty error message", async () => {
  const response = Response.json(
    {
      error: {
        code: "STAMP_NOT_FOUND",
        message: "",
      },
    },
    { status: 404 },
  );

  await assert.rejects(() =>
    assertError(
      response,
      404,
      "STAMP_NOT_FOUND",
    ),
  );
});

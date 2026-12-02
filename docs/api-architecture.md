
# Stamp Collection Manager — API Architecture

## 1. Overview

The application uses REST-style API endpoints implemented
with Next.js App Router route handlers.

The API separates HTTP request handling, validation,
data access and database operations.

## 2. Architecture

Application UI
→ API Route Handler
→ Zod Validation
→ Data Access Layer
→ Prisma ORM
→ PostgreSQL

## 3. API Response Standards

Reusable response utilities are located in:

`src/lib/api/responses.ts`

| Utility | Purpose |
|---|---|
| apiSuccess | Returns one resource |
| apiList | Returns resources and count |
| apiError | Returns a standardised error |
| apiNoContent | Returns an empty 204 response |

Shared response types are defined in:

`src/types/api.ts`

## 4. HTTP Status Codes

- 200: Successful request
- 201: Resource created
- 204: Successful request without a body
- 400: Invalid request
- 401: Authentication required
- 403: Insufficient permissions
- 404: Resource not found
- 409: Resource conflict
- 500: Internal server error

## 5. Catalogue Endpoints


| Method | Endpoint | Status |
|---|---|---|
| GET | /api/stamps | Implemented |
| GET | /api/stamps/:id | Implemented |
| POST | /api/stamps | Implemented — development only |
| PATCH | /api/stamps/:id | Implemented — development only |
| DELETE | /api/stamps/:id | Implemented — development only |



### 5.1 Catalogue Stamp Detail

GET /api/stamps/:id

Returns detailed information about one shared
catalogue stamp.

The StampDetail DTO is defined in:

`src/types/stamp-detail.ts`

The application-facing data access function is:

`getCatalogueStampDetail()`

It reuses the existing getCatalogueStampById()
relational database query.

The response includes:

- Stamp identification and issue date
- Issuing country information
- Printed face value and catalogue colour
- Physical dimensions
- Stamp classification
- Watermark and perforation information
- Structured catalogue references
- Variations and variation attributes
- Effective inherited variation colours

Decimal measurements are represented as strings.
Missing optional characteristics are represented as null.

Personal collection data, private images, purchase
prices and internal timestamps are excluded.

| HTTP Status | Error code |
|---|---|
| 200 | Successful response |
| 400 | INVALID_STAMP_ID |
| 404 | STAMP_NOT_FOUND |
| 500 | DATABASE_ERROR |

The endpoint is covered by database integration tests
for successful retrieval, variation colour inheritance,
missing records, invalid identifiers and nullable fields.

### 5.2 Catalogue Stamp Creation

POST /api/stamps

Creates a shared catalogue stamp and its optional
international catalogue references.

Request validation is defined in:

`src/lib/stamp-mutation-schema.ts`

The application-facing data access function is:

`createCatalogueStamp()`

Country and catalogue definitions must already exist.

Catalogue numbers are represented as strings and
preserve their case. Catalogue codes are normalised
to uppercase.

Stamp creation and catalogue reference creation
execute within a single Prisma transaction.

Any failed operation rolls back the entire creation.

Successful requests return HTTP 201, the complete
StampDetail DTO and a Location response header.

| HTTP Status | Error code |
|---|---|
| 201 | Resource created |
| 400 | INVALID_CONTENT_TYPE |
| 400 | INVALID_JSON |
| 400 | INVALID_STAMP_DATA |
| 400 | COUNTRY_NOT_FOUND |
| 400 | CATALOGUE_NOT_FOUND |
| 403 | MUTATIONS_DISABLED |
| 409 | DUPLICATE_CATALOGUE_REFERENCE |
| 409 | RELATION_CONFLICT |
| 500 | DATABASE_ERROR |

The initial creation interface supports core catalogue
fields and multiple catalogue references.

Additional catalogue characteristics will be introduced
incrementally.

Unknown optional values remain null. Newly created
stamps use UNKNOWN for unconfirmed watermark status.


### 5.3 Catalogue Stamp Updates

PATCH /api/stamps/:id

Partially updates an existing shared catalogue stamp.

Request validation is provided by updateStampSchema
in src/lib/stamp-mutation-schema.ts.

The application-facing data access function is
updateCatalogueStamp().

#### Partial update behaviour

- Omitted fields remain unchanged.
- Nullable fields can be cleared using null.
- Empty update requests are rejected.
- The internal stamp ID and country are immutable.
- Existing issue dates must remain valid.

#### Catalogue reference behaviour

Submitted catalogue references are added or updated.
Omitted references remain unchanged.

Existing reference IDs are preserved when correcting
catalogue numbers.

References associated with historical valuations
cannot be renumbered through this endpoint.

Reference removal and country reassignment require
dedicated future workflows.

#### Transaction handling

Updates execute within a Serializable Prisma transaction.

Conflicting updates roll back the entire transaction,
including scalar and catalogue reference changes.

Successful requests return HTTP 200 and the complete
StampDetail DTO.

| HTTP Status | Error code |
|---|---|
| 200 | Successful update |
| 400 | INVALID_STAMP_ID |
| 400 | INVALID_CONTENT_TYPE |
| 400 | INVALID_JSON |
| 400 | INVALID_STAMP_DATA |
| 400 | INVALID_ISSUE_DATE |
| 400 | CATALOGUE_NOT_FOUND |
| 403 | MUTATIONS_DISABLED |
| 404 | STAMP_NOT_FOUND |
| 409 | DUPLICATE_CATALOGUE_REFERENCE |
| 409 | CATALOGUE_REFERENCE_IN_USE |
| 409 | RELATION_CONFLICT |
| 409 | WRITE_CONFLICT |
| 500 | DATABASE_ERROR |

The development mutation guard remains mandatory.

Authentication and authorisation are required before
production catalogue editing can be enabled.


### 5.4 Catalogue Stamp Deletion

DELETE /api/stamps/:id

Safely deletes an existing shared catalogue stamp.

The application-facing data access function is:

`deleteCatalogueStamp()`

#### Protected dependencies

Deletion is prohibited when the stamp has:

- Personal collection items.
- Stamp variations.
- Catalogue images.
- Historical catalogue valuations.

The endpoint does not support forced deletion.

#### Removable associations

When no protected dependencies exist, deletion removes:

- Stamp-to-theme associations.
- Unused catalogue references.
- The catalogue stamp itself.

Reusable country, catalogue, theme, currency,
watermark, perforation, series and stamp type
definitions remain unchanged.

#### Transaction handling

Dependency checks and deletion operations execute
within a Serializable Prisma transaction.

Restrictive PostgreSQL foreign keys provide
additional database-level integrity protection.

Any failed operation rolls back the transaction.

Successful deletion returns HTTP 204 with an
empty response body.

| HTTP Status | Error code |
|---|---|
| 204 | Successful deletion |
| 400 | INVALID_STAMP_ID |
| 403 | MUTATIONS_DISABLED |
| 404 | STAMP_NOT_FOUND |
| 409 | STAMP_IN_COLLECTION |
| 409 | STAMP_HAS_VARIANTS |
| 409 | STAMP_HAS_IMAGES |
| 409 | STAMP_HAS_VALUATIONS |
| 409 | RELATION_CONFLICT |
| 409 | WRITE_CONFLICT |
| 500 | DATABASE_ERROR |

#### Security and limitations

The endpoint performs permanent deletion, not
archiving or soft deletion.

The development mutation guard remains mandatory.

Production catalogue deletion requires proper
authentication and authorisation.

Forced deletion is intentionally unsupported.



## 6. Validation and Error Handling

Incoming data must be validated before database mutations.

### Shared JSON Request Parsing

JSON request parsing is centralised in:

`src/lib/api/request.ts`

The `parseJsonRequest()` utility:

- Validates the request content type.
- Supports JSON content types with charset parameters.
- Supports case-insensitive JSON content types.
- Rejects malformed or empty JSON request bodies.
- Returns parsed data as unknown for subsequent schema validation.

JSON parsing and Zod schema validation remain separate
responsibilities.

Valid JSON containing invalid stamp data returns
INVALID_STAMP_DATA rather than INVALID_JSON.

### Centralised Catalogue Error Handling

Catalogue business errors are defined in:

`src/lib/data/catalogue-write-error.ts`

HTTP error mapping is centralised in:

`src/lib/api/catalogue-errors.ts`

The `handleCatalogueWriteError()` utility is shared by
the POST, PATCH and DELETE catalogue endpoints.

It translates catalogue business errors and recognised
Prisma errors into standardised HTTP responses.

Existing endpoint-specific error contracts are preserved.

Unexpected errors are logged on the server and return
a generic DATABASE_ERROR response.

API responses must not expose database credentials,
internal queries or stack traces.

### Mutation Request Processing Order

Catalogue mutation endpoints follow this sequence:

1. Check development mutation permission.
2. Validate the stamp identifier where applicable.
3. Parse the JSON request where applicable.
4. Validate the request payload using Zod where applicable.
5. Execute the data access operation.
6. Return a standardised success or error response.

The mutation guard must execute before request
validation or database operations.

The existing INVALIDID_YEAR error code is retained
for compatibility. See technical debt item APP-001.


## 7. Security

Authentication and authorisation are outstanding.

Unauthenticated catalogue mutation endpoints must not
be exposed to a network or deployed to production.

Catalogue records are shared reference data.
Personal collections and albums require user-scoped access.


### Development Mutation Guard

Unauthenticated catalogue editing is temporarily
restricted by catalogueMutationsAllowed().

The guard requires:

- Development or test environment.
- ALLOW_DEV_MUTATIONS=true.
- An approved local PostgreSQL database.

Development servers must bind to the loopback address.

Production mutations remain disabled until proper
authentication and authorisation are implemented.

This guard is not a replacement for user authentication.



## 8. Testing

The application uses automated unit tests, database
integration tests and SQL migration regression tests.

### 8.1 Unit Testing

Unit tests execute without a database connection.

Coverage includes:

- Stamp filtering.
- Catalogue and variant colour resolution.
- Standardised API responses.
- JSON request parsing.
- Catalogue business and Prisma error mapping.
- Integration test safety and assertion utilities.

Run all unit tests using:

`npm test`

### 8.2 Database Integration Testing

Integration tests execute against an isolated PostgreSQL
database running in the db-test Docker container.

The integration test database is:

- Host: 127.0.0.1
- Port: 5434
- Database: stamp_collection_test

Integration test files execute sequentially to prevent
interference between CRUD tests and seeded read tests.

The development database is not used by automated
CRUD integration tests.

Run all integration tests using:

`npm run test:integration`

### 8.3 Shared Integration Test Utilities

Reusable test utilities are located in:

`tests/integration/helpers/catalogue-test-utils.ts`

The shared utilities provide:

- assertCrudTestEnvironment(): verifies the approved
  test environment and database configuration.
- assertError(): verifies standardised HTTP error
  responses.

The utilities are independently covered by unit tests.

### 8.4 Fixture Management and Isolation

Shared fixture cleanup is implemented in:

`tests/integration/helpers/catalogue-fixtures.ts`

The cleanupCatalogueFixtures() utility removes temporary
records in dependency-safe order within a single
Prisma transaction.

Database safety checks are repeated before cleanup.

Creation tests identify temporary stamps using unique
fixture markers.

Update and deletion tests explicitly track temporary
stamp and catalogue edition identifiers.

Only temporary fixture identifiers may be supplied
to the cleanup utility.

Calling test suites are responsible for ensuring
that supplied identifiers belong to their own
temporary fixtures.

Independent fixture ownership validation is not
yet implemented. This improvement is tracked
under technical debt item DB-012.

Fixture identifiers are cleared only after successful
cleanup.

The cleanup utility is intended exclusively for testing.
It must not be used by production catalogue endpoints.

### 8.5 Catalogue API Regression Coverage

Catalogue integration tests cover:

- Successful catalogue creation, retrieval, updates
  and deletion.
- Multiple international catalogue references.
- Optional and nullable catalogue characteristics.
- Invalid identifiers and unknown records.
- Invalid JSON and unsupported content types.
- Valid JSON containing invalid data structures.
- JSON content types with charset parameters.
- Mutation permission restrictions and precedence.
- Immutable catalogue fields.
- Duplicate catalogue reference conflicts.
- Historical valuation protection.
- Issue date consistency.
- Protected collection items, variations and images.
- Transaction rollback and database integrity.
- Preservation of reusable catalogue definitions.

### 8.6 Automated Test Coverage

| Test group | Tests |
|---|---:|
| Stamp filtering | 6 |
| Stamp colour resolution | 9 |
| API response utilities | 7 |
| JSON request parsing | 8 |
| Catalogue error handling | 25 |
| Integration test utilities | 16 |
| Total unit tests | 71 |
| Catalogue creation | 14 |
| Catalogue update | 16 |
| Catalogue deletion | 11 |
| Data access and retrieval | 21 |
| Seed safety | 7 |
| Total integration tests | 69 |
| Total automated Node.js tests | 140 |

### 8.7 Migration Regression Testing

Historical database migrations are verified using:

`npm run test:migrations`

The migration regression script creates a temporary
database inside the isolated test container.

All nine historical migrations and eight SQL regression
assertion groups passed.

SQL regression assertion groups are counted separately
from the automated Node.js test suite.

### 8.8 Verification Results

Week 08, Day 6 verification confirmed:

- All 71 unit tests passed.
- All 69 integration tests passed.
- All eight SQL regression assertion groups passed.
- No marked temporary stamps or catalogue editions
  remained after integration testing.
- Inspected seeded record counts remained unchanged.
- TypeScript and ESLint checks passed.
- Prisma schema validation passed.
- All nine database migrations were applied.
- The Next.js production build completed successfully.

The PostgreSQL driver deprecation warning remains
documented under technical debt item DB-011.

## 9. Review History

| Sprint | Changes |
|---|---|
| Week 08, Day 1 | Established API response standards |
| Week 08, Day 2 | Implemented catalogue detail API and DTO |
| Week 08, Day 3 | Catalogue creation, transaction handling and mutation guard |
| Week 08, Day 4 | Transactional catalogue updates and historical valuation protection |
| Week 08, Day 5 | Safe catalogue deletion and dependency protection |
| Week 08, Day 6 | Shared request parsing, centralised error handling, reusable test utilities and API regression hardening |

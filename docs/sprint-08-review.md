
# Sprint 08 Review — Catalogue API CRUD and Hardening

## 1. Sprint Overview

- **Project:** Stamp Collection Manager v3.0 (MintVault)
- **Sprint:** Week 08 of 36
- **Review date:** 2 December 2026
- **Duration:** Seven learning days
- **Status:** Completed — 56/56 acceptance criteria passed; merged into main; post-merge quality verification passed; Master Roadmap updated.
- **MVP milestone:** Week 24
- **Release milestone:** Week 36

### Sprint Goal

Implement a reliable, maintainable and tested catalogue
API supporting create, read, update and delete operations
while protecting relational database integrity.

## 2. Completed Deliverables

### Day 1 — API Architecture and Sprint Preparation

- Established standardised API response contracts.
- Implemented reusable API response utilities.
- Defined HTTP status code conventions.
- Established catalogue API architecture documentation.
- Verified the development and integration environments.
- Added automated API response tests.
- Confirmed the database migration baseline.

### Day 2 — Catalogue Read Operations

- Implemented GET /api/stamps/:id.
- Added a detailed catalogue stamp DTO.
- Extended the reusable Data Access Layer.
- Added stamp identifier validation.
- Returned relational catalogue information.
- Implemented standardised not-found responses.
- Added catalogue retrieval integration tests.

### Day 3 — Catalogue Create Operations

- Implemented POST /api/stamps.
- Introduced Zod mutation schemas.
- Supported multiple international catalogue references.
- Validated issuing countries and catalogue definitions.
- Implemented transactional catalogue creation.
- Added a temporary development mutation guard.
- Protected database integrity during failed creation.
- Added catalogue creation integration tests.

### Day 4 — Catalogue Update Operations

- Implemented PATCH /api/stamps/:id.
- Supported partial catalogue updates.
- Supported clearing optional characteristics.
- Protected immutable catalogue fields.
- Preserved existing catalogue reference identifiers.
- Protected references associated with historical valuations.
- Validated issue date consistency.
- Implemented transactional updates and rollback.
- Added catalogue update integration tests.

### Day 5 — Catalogue Delete Operations

- Implemented DELETE /api/stamps/:id.
- Added HTTP 204 No Content responses.
- Protected stamps belonging to personal collections.
- Protected catalogue variations and images.
- Protected historical catalogue valuations.
- Removed unused catalogue references and theme associations.
- Preserved reusable catalogue definitions.
- Verified database constraint enforcement and rollback.
- Added catalogue deletion integration tests.

### Day 6 — Catalogue API Testing and Hardening

- Implemented shared JSON request parsing.
- Centralised catalogue business and Prisma error handling.
- Extracted reusable catalogue business error definitions.
- Preserved existing endpoint error contracts.
- Consolidated integration test environment validation.
- Introduced reusable API error assertions.
- Implemented transactional test fixture cleanup.
- Added regression tests for invalid request payloads.
- Verified mutation permission precedence.
- Investigated the PostgreSQL driver deprecation warning.
- Completed technical debt item DB-009.
- Recorded technical debt item DB-011.
- Verified repeatable integration testing.

### Day 7 — Sprint Review and Merge Readiness

- Verified the development environment.
- Confirmed local and remote Git synchronisation.
- Removed duplicate DAL documentation.
- Documented the fixture cleanup safety contract.
- Reconciled the API architecture documentation.
- Consolidated the DB-011 investigation.
- Clarified the historical status of DB-009.
- Registered DB-012 fixture ownership validation.
- Completed all final application quality checks.
- Prepared the Sprint 08 review document.
- Committed and pushed final sprint corrections.
- Completed the independent GitHub source code review.
- Merged pull request #29 into main.
- Synchronised the local main branch.
- Successfully completed post-merge quality verification.
- Removed the completed local and remote feature branches.
- Completed the Master Roadmap handover.
- Confirmed all eight Day 7 acceptance criteria.

All 140 automated Node.js tests and eight SQL migration
regression assertion groups passed on the merged main
branch, as confirmed by the developer.



## 3. Catalogue API

| Method | Endpoint | Successful response |
|---|---|---|
| GET | /api/stamps | 200 OK |
| GET | /api/stamps/:id | 200 OK |
| POST | /api/stamps | 201 Created |
| PATCH | /api/stamps/:id | 200 OK |
| DELETE | /api/stamps/:id | 204 No Content |

Catalogue mutation endpoints remain restricted
to approved development and test environments.

### Standardised error responses

| HTTP status | Purpose |
|---|---|
| 400 | Invalid requests or business validation failures |
| 403 | Catalogue mutations disabled |
| 404 | Catalogue record not found |
| 409 | Database or business integrity conflicts |
| 500 | Unexpected internal database errors |

Unexpected internal error details remain in server logs.

## 4. Application Architecture

The catalogue API follows this architecture:

1. Next.js App Router API endpoints.
2. Development mutation permission guard.
3. Identifier and JSON request validation.
4. Zod payload validation where applicable.
5. Server-only Data Access Layer.
6. Prisma database operations and transactions.
7. PostgreSQL relational integrity constraints.

Shared request parsing and centralised error handling
reduce duplicated logic across catalogue mutation routes.

Read operations do not require the mutation guard.
DELETE does not require JSON payload parsing.

### Reusable Components

| File | Responsibility |
|---|---|
| src/lib/api/responses.ts | Standardised HTTP responses |
| src/lib/api/request.ts | JSON request parsing |
| src/lib/api/catalogue-errors.ts | Catalogue HTTP error mapping |
| src/lib/api/mutation-guard.ts | Development mutation restrictions |
| src/lib/data/catalogue-write-error.ts | Catalogue business errors |
| src/lib/data/stamps.ts | Catalogue data access and mutations |
| src/lib/stamp-mutation-schema.ts | Mutation payload validation |
| src/lib/stamp-query-schema.ts | Catalogue query validation |
| src/types/stamp-detail.ts | Detailed catalogue DTO |
| tests/integration/helpers/catalogue-test-utils.ts | Integration safety and assertions |
| tests/integration/helpers/catalogue-fixtures.ts | Transactional fixture cleanup |

## 5. Database Summary

Sprint 08 builds on the database architecture
completed during Sprint 07.5.

- Prisma models: 23.
- Enums: 6.
- Database migrations: 9.
- PostgreSQL major version: 16.

No new database models or migrations were introduced
during Sprint 08.

### Database Environment Isolation

| Environment | Host | Port | Database |
|---|---|---:|---|
| Development | 127.0.0.1 | 5433 | stamp_collection |
| Integration testing | 127.0.0.1 | 5434 | stamp_collection_test |

The environments use separate Docker containers
and persistent database volumes.

## 6. Automated Testing Summary

### Unit Tests

| Test group | Tests |
|---|---:|
| Stamp filtering | 6 |
| Stamp colour resolution | 9 |
| API response utilities | 7 |
| JSON request parsing | 8 |
| Catalogue error handling | 25 |
| Integration test utilities | 16 |
| Total | 71 |

### Integration Tests

| Test group | Tests |
|---|---:|
| Catalogue creation | 14 |
| Catalogue update | 16 |
| Catalogue deletion | 11 |
| Data access and retrieval | 21 |
| Seed safety | 7 |
| Total | 69 |

### Test Suite Progression

| Sprint stage | Automated Node.js tests |
|---|---:|
| Sprint 08 baseline | 39 |
| Day 1 | 46 |
| Day 2 | 50 |
| Day 3 | 60 |
| Day 4 | 72 |
| Day 5 | 82 |
| Day 6 | 140 |
| Day 7 | 140 |

Sprint 08 introduced 101 additional automated tests,
representing approximately 259 percent growth.

### SQL Migration Regression Tests

All eight SQL regression assertion groups passed.

SQL regression assertion groups are counted separately
from the automated Node.js test suite.

## 7. Final Quality Verification

The developer reported successful completion of
the following checks on 2 December 2026.

| Quality gate | Result |
|---|---|
| TypeScript | Passed |
| ESLint | Passed |
| Unit tests | 71 of 71 passed |
| Integration tests | 69 of 69 passed |
| SQL migration regression groups | 8 of 8 passed |
| Prisma schema validation | Passed |
| Database migration status | 9 of 9 applied |
| Database fixture integrity | Passed |
| Next.js production build | Passed |

### Database Fixture Verification

Read-only SQL verification confirmed:

| Record category | Count |
|---|---:|
| Temporary catalogue stamps | 0 |
| Temporary catalogue editions | 0 |
| Seeded catalogue stamps | 4 |
| Seeded stamp variants | 2 |
| Seeded collection items | 7 |
| Seeded albums | 3 |
| Seeded countries | 2 |
| Seeded catalogues | 4 |

The inspected seeded record counts remained unchanged.

Fixture marker and record count verification does not
establish complete row-level database integrity.

## 8. Security and Data Integrity

### Implemented

- Server-only catalogue data access.
- Explicit development mutation permission.
- Approved local database target validation.
- Request identifier and payload validation.
- Transactional catalogue writes.
- Catalogue reference uniqueness protection.
- Historical valuation protection.
- Personal collection dependency protection.
- Database constraint enforcement.
- Isolated integration testing.
- Transactional fixture cleanup.

### Outstanding

- Application authentication.
- Session-based user authorisation.
- Catalogue editing permissions.
- Production deployment security.
- Production reference-data seeding.
- Database-level catalogue filtering and pagination.
- Independent test fixture ownership validation.

The development mutation guard is not a substitute
for authentication or authorisation.

The application must not be exposed publicly
in its current development configuration.

## 9. Issues and Engineering Decisions

### PostgreSQL Driver Deprecation Warning

Catalogue creation and update integration tests
produced a PostgreSQL driver concurrency warning.

Diagnostic testing reproduced the warning during
relational queries inside interactive Prisma transactions.

The same query outside a transaction completed
without the warning.

Related upstream Prisma reports were reviewed,
but the precise cause in this application has not
been independently confirmed.

All automated tests passed.

Decision:

- Retain the existing transactional architecture.
- Retain the verified dependency versions.
- Do not suppress the warning.
- Review compatibility before major dependency upgrades.

Tracked under DB-011.

### Fixture Ownership Validation

The reusable cleanup utility validates the approved
test environment before executing deletions.

However, it relies on callers to supply identifiers
belonging exclusively to temporary test fixtures.

Decision:

- Retain the existing verified implementation.
- Document the caller safety contract.
- Introduce additional defensive validation later.

Tracked under DB-012.

### API Error Compatibility

The existing INVALIDID_YEAR error code remains
unchanged to preserve compatibility.

Tracked under APP-001.

## 10. Technical Debt

### Sprint 08 Changes

| ID | Improvement | Priority | Status |
|---|---|---|---|
| DB-009 | CRUD fixture isolation and cleanup | Medium | Completed |
| DB-011 | PostgreSQL driver deprecation warning | Medium | Open |
| DB-012 | Independent fixture ownership validation | Low | Open |

### Current Register Summary

| Priority | Open | Planned | Completed / resolved | Total |
|---|---:|---:|---:|---:|
| Critical | 1 | 0 | 0 | 1 |
| High | 8 | 0 | 2 | 10 |
| Medium | 6 | 1 | 1 | 8 |
| Low | 3 | 0 | 0 | 3 |
| Planned | 0 | 1 | 0 | 1 |
| Total | 18 | 2 | 3 | 23 |

SEC-001 remains a critical production deployment blocker.

Refer to [Technical Debt](./technical-debt.md)
for the complete register.


## 11. Sprint Acceptance

### Implementation Days

| Day | Acceptance criteria passed |
|---|---:|
| Day 1 | 8 of 8 |
| Day 2 | 8 of 8 |
| Day 3 | 8 of 8 |
| Day 4 | 8 of 8 |
| Day 5 | 8 of 8 |
| Day 6 | 8 of 8 |
| Total | 48 of 48 |

### Day 7 Acceptance

| Criterion | Status |
|---|---|
| AC-01 — Development baseline | Passed |
| AC-02 — Source code review corrections | Passed |
| AC-03 — Technical documentation | Passed |
| AC-04 — Final quality verification | Passed |
| AC-05 — Sprint review documentation | Passed |
| AC-06 — Commit and push | Passed |
| AC-07 — Pull request and merge | Passed |
| AC-08 — Post-merge verification and roadmap | Passed |

### Final Sprint Acceptance

- Learning days completed: 7 of 7.
- Implementation acceptance criteria: 48 of 48.
- Sprint review acceptance criteria: 8 of 8.
- Total acceptance criteria: 56 of 56.
- Sprint completion: 100 percent.
- Completion date: 2 December 2026.

All acceptance criteria were confirmed by the developer.
Source code, documentation and merge metadata were
independently reviewed on GitHub.

The Master Roadmap handover has been completed.

The Week 24 MVP and Week 36 release milestones
remain unchanged.


### Implementation Days

| Day | Acceptance criteria passed |
|---|---:|
| Day 1 | 8 of 8 |
| Day 2 | 8 of 8 |
| Day 3 | 8 of 8 |
| Day 4 | 8 of 8 |
| Day 5 | 8 of 8 |
| Day 6 | 8 of 8 |
| Total | 48 of 48 |


### Day 7 Acceptance

| Criterion | Status |
|---|---|
| AC-01 — Development baseline | Passed |
| AC-02 — Source code review corrections | Passed |
| AC-03 — Technical documentation | Passed |
| AC-04 — Final quality verification | Passed |
| AC-05 — Sprint review documentation | Passed |
| AC-06 — Commit and push | Passed |
| AC-07 — Pull request and merge | Passed |
| AC-08 — Post-merge verification and roadmap | Roadmap handover pending |

Current sprint acceptance: 55 of 56.

Post-merge quality verification has passed.
Final acceptance remains subject to completion
of the Master Roadmap handover.


## 12. Next Sprint

Week 09 will build on the completed catalogue API.

The exact sprint scope will be confirmed against
the Master Roadmap before implementation begins.

The Week 24 MVP and Week 36 release milestones
remain unchanged.


## 13. Merge Record

- Feature branch: `feature/week-08-catalogue-api`.
- Day 6 verified commit: `bda890d`.
- Final feature branch commit: `a78851167e3e0b66544c4024b6815ce292eee17d`.
- Pull request: [#29](https://github.com/CristianAlexa/stamp-collection-manager/pull/29).
- Merge commit: `b13e41793e4151d7e6acb9abe267cd600690e3db`.
- Merge date: 2 December 2026, 16:37:54 UTC.
- Commits merged: 9.
- Files changed: 27.
- Lines added: 5039.
- Lines removed: 58.
- Post-merge quality verification: Passed.
- Final sprint acceptance: 56 of 56.
- Final roadmap handover: Completed.
- Local and remote feature branch cleanup: Completed.
- Sprint completion date: 2 December 2026.

Pull request and merge metadata were independently
verified on GitHub.

Post-merge quality results were confirmed by the
developer.

The Week 24 MVP and Week 36 release milestones
remain unchanged.

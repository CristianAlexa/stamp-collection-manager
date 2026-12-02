# Stamp Collection Manager — Technical Debt

## 1. Overview

This document tracks known technical debt, architectural improvements and outstanding engineering requirements. Items are reviewed during weekly sprint reviews and prioritised according to their impact on database integrity, security, maintainability and production readiness.

## 2. Priority Definitions

| Priority | Description |
|---|---|
| Critical | Must be resolved before production deployment |
| High | Important for integrity, security or reliability |
| Medium | Improves functionality or maintainability |
| Low | Lower-impact tooling or compatibility improvements |
| Planned | Scheduled future architectural functionality |

## 3. Database Architecture

| ID | Improvement | Priority | Status |
|---|---|---|---|
| DB-001 | Case-insensitive reusable definition uniqueness | High | Open |
| DB-002 | Duplicate variation combination detection | High | Open |
| DB-003 | Country consistency for watermarks and series | High | Open |
| DB-004 | Inherited variation attribute validation | High | Open |
| DB-005 | Detailed partial perforation specifications | Medium | Open |
| DB-006 | Catalogue-specific valuation classifications | Medium | Open |
| DB-007 | Automated database integration tests | High | Completed — Week 07 |
| DB-008 | Move catalogue filtering and pagination into PostgreSQL | Medium | Open |
| DB-009 | Isolate integration test fixtures and implement test cleanup for CRUD tests | Medium | Completed — Week 08, Day 6 |
| DB-010 | Separate production reference-data seeding from development sample data | High | Open |
| DB-011 | Prisma PostgreSQL adapter concurrent query deprecation | Medium | Open |
| DB-012 | Independent test fixture ownership validation | Low | Open |

### Sprint 07.5 database review


DB-001 remains applicable to reusable definitions
other than the removed colour library.

DB-004 remains open: colour inheritance is implemented,
but broader inherited variation attribute validation
remains necessary.

DB-009 remained open at the end of Sprint 07.5
because migration regression fixture isolation and
CRUD fixture isolation are separate requirements.

DB-009 was subsequently completed in Week 08, Day 6
through reusable integration test utilities and
transactional fixture cleanup.


### Face Value Migration Data Preservation

- **Status:** Resolved — Step 5, as confirmed by the developer.
- **Identified:** Sprint 07.5, Step 4.
- **Priority:** High.
- **Issue:** The generated migration removed denomination and currency information without transferring it to the new text field.
- **Resolution:** Recovered the original printed denominations, removed the duplicate unapplied migration, implemented a transactional data-preserving migration, verified populated upgrades and fresh installations, and reconstructed affected local databases.
- **Prevention:** Review SQL before applying destructive changes; verify backups; test both fresh installations and populated upgrades; preserve shared migration history.
- **Follow-up:** Automated regression protection in Step 7 (`npm run test:migrations`) covers historical denomination and colour transformations. All eight assertion groups passed on 25 November 2026, as evidenced by the supplied local terminal output.

Retain the original local identifier for this resolved incident if one was already assigned in Step 5. The published baseline did not contain that identifier, so this entry does not invent a replacement.



### DB-011 — PostgreSQL Driver Deprecation Warning

- Identified: Week 08, Day 5.
- Investigated: Week 08, Day 6.
- Reviewed: Week 08, Day 7.
- Priority: Medium.
- Status: Open.
- Classification: Suspected upstream dependency issue.

#### Affected dependency versions

| Dependency | Version |
|---|---|
| Node.js | 26.13.1 |
| Prisma Client | 7.10.1 |
| Prisma PostgreSQL adapter | 7.10.1 |
| PostgreSQL driver (pg) | 8.23.1 |
| PostgreSQL connection pool (pg-pool) | 3.14.0 |

#### Symptoms

The PostgreSQL driver emits the following warning:

> Calling client.query() when the client is already
> executing a query is deprecated and will be removed
> in pg@9.0. Use async/await or an external async flow
> control mechanism instead.

The warning was observed during catalogue creation
and update integration tests.

#### Investigation

Stack traces identified Prisma's query interpreter
and PostgreSQL transaction adapter.

A read-only diagnostic reproduced the warning when
retrieving relational catalogue details inside an
interactive Prisma transaction.

The same relational query executed outside the
transaction completed without the warning.

These findings suggest concurrent relational query
execution within the Prisma transaction adapter.

The precise underlying cause has not been
independently confirmed.

#### Related upstream reports

- https://github.com/prisma/orm/issues/30925
- https://github.com/prisma/orm/issues/29407

Both reports were reviewed on 2 December 2026
and remained open at the time of review.

Their reported symptoms are consistent with the
observed behaviour in this application.

#### Current impact

- No catalogue API test failures were observed.
- No database integrity failures were observed.
- All 71 unit tests passed.
- All 69 integration tests passed.
- All eight SQL regression assertion groups passed.
- The production build completed successfully.

The warning represents a future dependency
compatibility risk, particularly when upgrading
to pg version 9.

#### Architectural decision

Retain the existing transactional architecture
to preserve atomicity and database consistency.

Do not suppress the warning, modify installed
dependency files or introduce dependency downgrades
solely to eliminate the warning.

Retain the currently verified dependency versions
until a compatible resolution has been evaluated.

#### Resolution criteria

- Identify a compatible upstream fix or another
  verified technical resolution.
- Repeat the original diagnostic.
- Confirm that the warning no longer occurs.
- Run the complete unit and integration test suites.
- Verify transaction rollback and database integrity.
- Verify application build compatibility.
- Document the resolution before closing DB-011.

#### Sprint 08 decision

DB-011 remains open.

The warning does not block the Sprint 08 development
merge, but dependency compatibility must be reviewed
before future major upgrades.

### Week 08, Day 6 database review

#### DB-009 — CRUD fixture isolation and cleanup

Status: Completed.

Implemented shared integration test utilities providing:

- Approved test database environment validation.
- Standardised API error assertions.
- Unique temporary fixture identification.
- Transactional fixture cleanup in dependency-safe order.
- Explicit tracking of temporary stamp and catalogue
  edition identifiers.

Verification confirmed:

- All 71 unit tests passed.
- All 69 integration tests passed.
- Repeated integration test executions succeeded.
- Zero marked temporary stamps remained.
- Zero marked temporary catalogue editions remained.
- Inspected seeded record counts remained unchanged.

The development database remains isolated from
automated CRUD integration tests.

Status: Open.

The warning remains reproducible during catalogue
creation and update integration tests.

Diagnostic testing reproduced the warning when
retrieving relational catalogue data inside an
interactive Prisma transaction.

The existing transactional architecture is retained
to preserve database consistency.

All automated tests and production build checks passed.

Review Prisma and PostgreSQL driver compatibility
before upgrading dependencies, particularly before
adopting pg version 9.

Do not suppress the warning or introduce dependency
downgrades without a verified technical justification.


### DB-012 — Independent Test Fixture Ownership Validation

- Identified: Week 08, Day 6.
- Reviewed: Week 08, Day 7.
- Priority: Low.
- Status: Open.

#### Current limitation

The shared cleanupCatalogueFixtures() utility
validates the test environment and database
configuration before deleting records.

However, it relies on calling test suites to supply
only identifiers belonging to temporary fixtures.

Fixture ownership is not independently verified.

#### Risk

An incorrectly supplied identifier could cause
seeded records to be deleted from the test database.

#### Existing safeguards

- Approved test environment validation.
- Explicit mutation permission.
- Isolated PostgreSQL test database.
- Unique temporary fixture markers.
- Explicit tracking of fixture identifiers.
- Transactional cleanup.
- Verified seeded record counts following testing.

#### Proposed improvement

Introduce independent fixture ownership validation
before executing cleanup operations.

Reject identifiers belonging to seeded records
or unrelated test fixtures.

Add regression tests confirming that invalid
cleanup requests do not modify existing data.

#### Sprint 08 decision

Retain the existing tested implementation.

Document the fixture ownership contract and
schedule additional defensive validation as
a future maintainability improvement.


## 4. Authentication and Security

| ID | Improvement | Priority | Status |
|---|---|---|---|
| SEC-001 | Authentication and user-scoped authorisation | Critical | Open |

## 5. Image Management

| ID | Improvement | Priority | Status |
|---|---|---|---|
| IMG-001 | Private image storage and upload validation | High | Open |
| IMG-002 | Image file deletion and orphan cleanup | High | Open |
| IMG-003 | Review multiple front/back image support | Medium | Open |

## 6. Financial Information

| ID | Improvement | Priority | Status |
|---|---|---|---|
| FIN-001 | Currency-aware collection statistics | High | Open |
| FIN-002 | Revisit acquisition modelling | Medium | Open |

FIN-001 should preserve original amounts and currencies and account for future user display-currency preferences and currency conversion. No conversion system was introduced by Sprint 07.5.

## 7. Album Designer

| ID | Improvement | Priority | Status |
|---|---|---|---|
| ALB-001 | Printable album designer architecture | Planned | Planned |

## 8. Application Improvements

| ID | Improvement | Priority | Status |
|---|---|---|---|
| APP-001 | Correct the INVALIDID_YEAR API error code while preserving compatibility | Low | Open |
| APP-002 | Make database testing scripts cross-platform | Low | Open |

### Planned colour autocomplete and search

Provide optional colour suggestions without enforcing a fixed colour library. Priority: Medium. Status: Planned. Assign the next available application identifier after comparing this document with the local register.

Country flag rendering and dedicated country management are deferred to future feature work. Validate externally supplied flag URLs before rendering. Dedicated face value and colour filters are also deferred.



## 9. Technical Debt Summary

The register contains 21 numbered items and two
additional Sprint 07.5 entries.

| Priority | Open | Planned | Completed / resolved | Total |
|---|---:|---:|---:|---:|
| Critical | 1 | 0 | 0 | 1 |
| High | 8 | 0 | 2 | 10 |
| Medium | 6 | 1 | 1 | 8 |
| Low | 3 | 0 | 0 | 3 |
| Planned | 0 | 1 | 0 | 1 |
| Total | 18 | 2 | 3 | 23 |


## 10. Review Policy

During each sprint review, review existing items, add newly identified engineering improvements, update priorities where necessary, record completed improvements and identify blockers for upcoming milestones.

Security and ownership requirements must be resolved before production deployment. Database integrity improvements should be addressed before unrestricted shared catalogue editing. Completed items retain their original identifiers for historical traceability.

## 11. Review History

| Sprint | Description |
|---|---|
| Week 06 | Initial technical debt register created |
| Week 07 | Database integration tests completed; database, API and tooling improvements recorded |
| Sprint 07.5 | Simplified catalogue attributes; resolved the face value migration incident; implemented and locally verified automated migration regression coverage; colour autocomplete remains planned |
| Week 08, Day 6 | Completed DB-009 through reusable CRUD fixture isolation and cleanup; recorded DB-011 PostgreSQL driver compatibility investigation |
| Week 08, Day 7 | Reconciled DB-009 completion, consolidated DB-011 investigation and registered DB-012 fixture ownership validation |

## Related Documentation

- [Database Architecture](./database-architecture.md)
- [Database ERD](./database-erd.md)
- [Sprint 07.5 Migration Review](./sprint-07-5-migration-review.md)
- [Development Roadmap](../README.md)

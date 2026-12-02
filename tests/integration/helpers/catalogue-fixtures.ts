
import { prisma } from "../../../src/lib/prisma";
import {
  assertCrudTestEnvironment,
} from "./catalogue-test-utils";

/**
 * Removes temporary catalogue test records
 * in dependency-safe order.
 *
 * Only identifiers supplied by the calling
 * test suite are eligible for deletion.
 *
 * Safety contract:
 * - Runs only against the approved test database.
 * - Callers must supply temporary fixture IDs only.
 * - Seeded record IDs must never be supplied.
 * - All deletions execute within one transaction.
 *
 * Fixture ownership is not independently verified.
 * This limitation is tracked as technical debt DB-012.
 */
export async function cleanupCatalogueFixtures(
  stampIds: readonly string[],
  editionIds: readonly string[] = [],
): Promise<void> {
  // Recheck database safety before deleting records.
  assertCrudTestEnvironment();

  const ids = [...stampIds];
  const editions = [...editionIds];

  if (ids.length === 0 && editions.length === 0) {
    return;
  }

  await prisma.$transaction([
    prisma.catalogueValuation.deleteMany({
      where: {
        stampId: { in: ids },
      },
    }),

    prisma.catalogueImage.deleteMany({
      where: {
        stampId: { in: ids },
      },
    }),

    prisma.collectionItem.deleteMany({
      where: {
        stampId: { in: ids },
      },
    }),

    prisma.stampVariant.deleteMany({
      where: {
        stampId: { in: ids },
      },
    }),

    prisma.stampTheme.deleteMany({
      where: {
        stampId: { in: ids },
      },
    }),

    prisma.catalogueReference.deleteMany({
      where: {
        stampId: { in: ids },
      },
    }),

    prisma.stamp.deleteMany({
      where: {
        id: { in: ids },
      },
    }),

    prisma.catalogueEdition.deleteMany({
      where: {
        id: { in: editions },
      },
    }),
  ]);
}

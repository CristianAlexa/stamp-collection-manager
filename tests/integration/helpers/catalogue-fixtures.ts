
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

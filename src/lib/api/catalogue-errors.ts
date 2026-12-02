
import { Prisma } from "@/generated/prisma/client";
import { CatalogueWriteError } from "@/lib/data/catalogue-write-error";
import { apiError } from "./responses";

type CatalogueOperation = "create" | "update" | "delete";

/**
 * Converts catalogue business errors and database
 * exceptions into standardised API responses.
 */
export function handleCatalogueWriteError(
  error: unknown,
  operation: CatalogueOperation,
): Response {
  // Expected business errors.
  if (error instanceof CatalogueWriteError) {
    if (operation === "create") {
      return apiError(error.code, error.message, 400);
    }

    if (error.code === "STAMP_NOT_FOUND") {
      return apiError(error.code, error.message, 404);
    }

    if (
      operation === "delete" ||
      error.code === "CATALOGUE_REFERENCE_IN_USE"
    ) {
      return apiError(error.code, error.message, 409);
    }

    return apiError(error.code, error.message, 400);
  }

  // Known Prisma database errors.
  if (
    error instanceof Prisma.PrismaClientKnownRequestError
  ) {
    if (
      error.code === "P2002" &&
      operation !== "delete"
    ) {
      return apiError(
        "DUPLICATE_CATALOGUE_REFERENCE",
        "A catalogue record or reference already exists.",
        409,
      );
    }

    if (
      error.code === "P2003" ||
      (
        error.code === "P2025" &&
        operation !== "create"
      )
    ) {
      return apiError(
        "RELATION_CONFLICT",
        operation === "delete"
          ? "The catalogue record or its dependencies have changed."
          : "A related catalogue record has changed.",
        409,
      );
    }

    if (
      error.code === "P2034" &&
      operation !== "create"
    ) {
      return apiError(
        "WRITE_CONFLICT",
        operation === "update"
          ? "A concurrent update occurred. Please retry."
          : "A concurrent operation occurred. Please retry.",
        409,
      );
    }
  }

  // Unexpected errors remain in server logs.
  console.error(
    `Could not ${operation} the catalogue stamp.`,
    error,
  );

  return apiError(
    "DATABASE_ERROR",
    `Could not ${operation} the stamp. Try again later.`,
    500,
  );
}


/**
 * Represents an expected catalogue business error.
 */
export class CatalogueWriteError extends Error {
  constructor(
    public readonly code:
      | "COUNTRY_NOT_FOUND"
      | "CATALOGUE_NOT_FOUND"
      | "STAMP_NOT_FOUND"
      | "CATALOGUE_REFERENCE_IN_USE"
      | "INVALID_ISSUE_DATE"
      | "STAMP_IN_COLLECTION"
      | "STAMP_HAS_VARIANTS"
      | "STAMP_HAS_IMAGES"
      | "STAMP_HAS_VALUATIONS",
    message: string,
  ) {
    super(message);
    this.name = "CatalogueWriteError";
  }
}
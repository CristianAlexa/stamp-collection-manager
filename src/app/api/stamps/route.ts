import { filterStamps } from "@/lib/filter-stamps";
import { getCatalogueStamps, createCatalogueStamp } from "@/lib/data/stamps";
import { stampYearSchema } from "@/lib/stamp-query-schema";
import { apiList, apiError, apiSuccess } from "@/lib/api/responses";
import { createStampSchema } from "@/lib/stamp-mutation-schema";
import { catalogueMutationsAllowed } from "@/lib/api/mutation-guard";
import { parseJsonRequest } from "@/lib/api/request";
import { handleCatalogueWriteError } from "@/lib/api/catalogue-errors";

export const runtime = "nodejs";

export async function GET(request: Request) {
  const url = new URL(request.url);

  const query = url.searchParams.get("query") ?? "";
  const country = url.searchParams.get("country") ?? "";
  const rawYear = url.searchParams.get("year")?.trim();

  // Validate the optional year filter.
  const yearResult = stampYearSchema.safeParse(rawYear || undefined);

  if (!yearResult.success) {
    return apiError("INVALIDID_YEAR", "Enter a valid stamp year", 400);
  }

  try {
    // Retrieve catalogue records through the DAL.
    const stamps = await getCatalogueStamps();

    // Apply existing catalogue filters.
    const filteredStamps = filterStamps(stamps, {
      query,
      country,
      year: yearResult.data,
    });

    return apiList(filteredStamps);
  } catch (error: unknown) {
    // Detailed database errors remain on the server.
    console.error("Could not load stamps from PostgreSQL.", error);

    return apiError(
      "DATABASE_ERROR",
      "Could not load the stamp catalogue. Try again later.",
      500,
    );
  }
}

/**
 * POST /api/stamps
 *
 * Creates a shared catalogue stamp.
 */
export async function POST(request: Request): Promise<Response> {
  // Temporary development-only mutation guard.
  if (!catalogueMutationsAllowed()) {
    return apiError(
      "MUTATIONS_DISABLED",
      "Catalogue editing is currently disabled.",
      403,
    );
  }

  // Parse the JSON request.
  const parsed = await parseJsonRequest(request);

  if (!parsed.success) {
    return parsed.response;
  }

  // Validate incoming data before writing.
  const result = createStampSchema.safeParse(parsed.data);

  if (!result.success) {
    return apiError(
      "INVALID_STAMP_DATA",
      "The supplied stamp data is invalid.",
      400,
    );
  }

  try {
    const stamp = await createCatalogueStamp(result.data);

    const response = apiSuccess(stamp, 201);

    response.headers.set(
      "Location",
      `/api/stamps/${encodeURIComponent(stamp.id)}`,
    );

    return response;
  } catch (error: unknown) {
    return handleCatalogueWriteError(error, "create");
  }
}

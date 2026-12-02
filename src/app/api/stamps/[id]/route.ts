import {
  getCatalogueStampDetail,
  updateCatalogueStamp,
  deleteCatalogueStamp,
} from "@/lib/data/stamps";
import { stampIdSchema } from "@/lib/stamp-query-schema";
import { apiSuccess, apiError, apiNoContent } from "@/lib/api/responses";
import { updateStampSchema } from "@/lib/stamp-mutation-schema";
import { catalogueMutationsAllowed } from "@/lib/api/mutation-guard";
import { parseJsonRequest } from "@/lib/api/request";
import { handleCatalogueWriteError } from "@/lib/api/catalogue-errors";

export const runtime = "nodejs";

type RouteContext = {
  params: Promise<{
    id: string;
  }>;
};

/**
 * GET /api/stamps/:id
 *
 * Returns detailed information about one
 * shared catalogue stamp.
 */
export async function GET(
  _request: Request,
  context: RouteContext,
): Promise<Response> {
  const { id } = await context.params;

  const idResult = stampIdSchema.safeParse(id);

  if (!idResult.success) {
    return apiError("INVALID_STAMP_ID", "Enter a valid stamp identifier.", 400);
  }

  try {
    const stamp = await getCatalogueStampDetail(idResult.data);

    if (!stamp) {
      return apiError(
        "STAMP_NOT_FOUND",
        "The requested stamp does not exist.",
        404,
      );
    }

    return apiSuccess(stamp);
  } catch (error: unknown) {
    console.error("Could not load the catalogue stamp.", error);

    return apiError(
      "DATABASE_ERROR",
      "Could not load the stamp. Try again later.",
      500,
    );
  }
}

/**
 * PATCH /api/stamps/:id
 *
 * Partially updates a shared catalogue stamp.
 */
export async function PATCH(
  request: Request,
  context: RouteContext,
): Promise<Response> {
  // Temporary development-only mutation guard.
  if (!catalogueMutationsAllowed()) {
    return apiError(
      "MUTATIONS_DISABLED",
      "Catalogue editing is currently disabled.",
      403,
    );
  }

  // Validate the internal stamp identifier.
  const { id } = await context.params;

  const idResult = stampIdSchema.safeParse(id);

  if (!idResult.success) {
    return apiError("INVALID_STAMP_ID", "Enter a valid stamp identifier.", 400);
  }

  // Parse the JSON request.
  const parsed = await parseJsonRequest(request);

  if (!parsed.success) {
    return parsed.response;
  }

  // Validate the supplied stamp changes.
  const result = updateStampSchema.safeParse(parsed.data);

  if (!result.success) {
    return apiError(
      "INVALID_STAMP_DATA",
      "The supplied stamp data is invalid.",
      400,
    );
  }

  try {
    const stamp = await updateCatalogueStamp(idResult.data, result.data);

    return apiSuccess(stamp);
  } catch (error: unknown) {
    return handleCatalogueWriteError(error, "update");
  }
}

/**
 * DELETE /api/stamps/:id
 *
 * Safely deletes an unprotected catalogue stamp.
 */
export async function DELETE(
  _request: Request,
  context: RouteContext,
): Promise<Response> {
  // Catalogue mutations remain development-only.
  if (!catalogueMutationsAllowed()) {
    return apiError(
      "MUTATIONS_DISABLED",
      "Catalogue editing is currently disabled.",
      403,
    );
  }

  // Validate the internal stamp identifier.
  const { id } = await context.params;

  const idResult = stampIdSchema.safeParse(id);

  if (!idResult.success) {
    return apiError("INVALID_STAMP_ID", "Enter a valid stamp identifier.", 400);
  }

  try {
    await deleteCatalogueStamp(idResult.data);

    return apiNoContent();
  } catch (error: unknown) {
    return handleCatalogueWriteError(error, "delete");
  }
}

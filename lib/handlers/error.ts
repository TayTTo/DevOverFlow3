import { RequestError, ValidationError } from "../http-errors";
import { ZodError } from "zod";

export type ResponseType = "api" | "server";

const formatResponse = (
  responseType: ResponseType,
  status: number,
  message: string,
  errors?: Record<string, string[]> | undefined,
) => {
  const responseContent = {
    success: false,
    error: {
      message,
      details: errors,
    }
  };
  // NextResponse.json → Response.json (the web standard, same arguments)
  return responseType === "api" ? Response.json(responseContent, { status }) : { status, ...responseContent };
}

const handleError = (error: unknown, responseType: ResponseType = "server") => {
  if (error instanceof RequestError) {
    return formatResponse(responseType, error.statusCode, error.message, error.errors);
  }
  if (error instanceof ZodError) {
    const validationError = new ValidationError(error.flatten().fieldErrors as Record<string, string[]>);

    return formatResponse(
      responseType,
      validationError.statusCode,
      validationError.message,
      validationError.errors
    );
  }

  if(error instanceof Error) {
    return formatResponse(
      responseType,
      500,
      error.message
    )
  }
  return formatResponse(responseType, 500, 'An unexpected error occured')

}

export default handleError;

import axios from "axios";

/** Machine-readable `code` from the server error body, if there is one. */
export const getApiErrorCode = (error: unknown): string | null => {
  if (!axios.isAxiosError(error)) {
    return null;
  }

  const data: unknown = error.response?.data;

  if (!data || typeof data !== "object") {
    return null;
  }

  const { code } = data as { code?: unknown };

  return typeof code === "string" ? code : null;
};

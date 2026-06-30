export const SOCCERS_API_BASE_URL = "https://api.soccersapi.com/v2.2";

export type SoccersApiConfig = {
  user: string;
  token: string;
};

export function getSoccersApiConfig(): SoccersApiConfig {
  const user = process.env.SOCCERS_API_USER;
  const token = process.env.SOCCERS_API_TOKEN;

  if (!user || !token) {
    throw new Error("SoccersAPI credentials are not configured.");
  }

  return { user, token };
}

export type SoccersApiMeta = {
  requests_left?: number;
  msg?: string;
};

export type SoccersApiResponse<T> = {
  data: T;
  meta?: SoccersApiMeta;
};

export class SoccersApiError extends Error {
  constructor(
    message: string,
    public readonly status?: number,
  ) {
    super(message);
    this.name = "SoccersApiError";
  }
}

export async function soccersApiFetch<T>(
  path: string,
  params: Record<string, string>,
): Promise<SoccersApiResponse<T>> {
  const { user, token } = getSoccersApiConfig();
  const url = new URL(`${SOCCERS_API_BASE_URL}${path}`);

  url.searchParams.set("user", user);
  url.searchParams.set("token", token);

  for (const [key, value] of Object.entries(params)) {
    url.searchParams.set(key, value);
  }

  const response = await fetch(url.toString(), {
    cache: "no-store",
  });

  if (!response.ok) {
    throw new SoccersApiError(
      `SoccersAPI request failed (${response.status})`,
      response.status,
    );
  }

  const payload = (await response.json()) as SoccersApiResponse<T>;

  if (payload.meta?.msg) {
    throw new SoccersApiError(payload.meta.msg);
  }

  return payload;
}

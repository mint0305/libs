const LOGIN_PATH = "/login";

export const normalizeRedirectPath = (candidate?: string) => {
  if (!candidate) return undefined;
  if (!candidate.startsWith("/")) return undefined;
  if (candidate.startsWith("//")) return undefined;
  if (candidate === LOGIN_PATH || candidate.startsWith(`${LOGIN_PATH}?`) || candidate.startsWith(`${LOGIN_PATH}#`)) return undefined;
  return candidate;
};

export const resolvePostLoginPath = (candidate?: string, fallback = "/") => normalizeRedirectPath(candidate) ?? fallback;

export type LocationLike = {
  pathname: string;
  search?: string;
  searchStr?: string;
  hash?: string;
};

export const buildReturnToPath = (location: LocationLike) => {
  const search = typeof location.search === "string" ? location.search : (location.searchStr ?? "");
  const hash = location.hash ?? "";
  return `${location.pathname}${search}${hash}`;
};

export const buildLoginRedirectSearch = (location: LocationLike) => {
  const returnTo = normalizeRedirectPath(buildReturnToPath(location));
  if (!returnTo) return undefined;
  return { redirect: returnTo };
};

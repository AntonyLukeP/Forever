/**
 * Decodes the payload of a JWT without verifying its signature.
 * Returns null if the token is missing or malformed.
 */
export const parseJwtPayload = (token) => {
    if (!token || typeof token !== "string") return null;
    const parts = token.split(".");
    if (parts.length !== 3) return null;

    try {
        const base64 = parts[1].replace(/-/g, "+").replace(/_/g, "/");
        const padded = base64.padEnd(base64.length + ((4 - (base64.length % 4)) % 4), "=");
        const json = atob(padded);
        return JSON.parse(json);
    } catch {
        return null;
    }
};

/**
 * Returns true if the token is missing, malformed, has no exp claim, or is expired.
 */
export const isTokenExpired = (token) => {
    const payload = parseJwtPayload(token);
    if (!payload || typeof payload.exp !== "number") return true;
    return Date.now() >= payload.exp * 1000;
};

/**
 * Returns remaining milliseconds until the JWT expires (0 if already expired or invalid).
 */
export const getTokenRemainingMs = (token) => {
    const payload = parseJwtPayload(token);
    if (!payload || typeof payload.exp !== "number") return 0;
    return Math.max(0, payload.exp * 1000 - Date.now());
};

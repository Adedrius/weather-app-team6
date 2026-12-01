import { useEffect, useMemo, useState } from "react";

/** Tracks the expiration time in a JWT and updates when it expires. */
export default function useTokenExpiration(token) {
  const expirationTime = useMemo(() => {
    if (!token) {
      return null;
    }

    try {
      const jwt = token.replace(/^Bearer\s+/i, "");
      const encodedPayload = jwt.split(".")[1];
      if (!encodedPayload) {
        return null;
      }

      // JWT payloads use base64url encoding rather than standard base64.
      const base64Payload = encodedPayload
        .replace(/-/g, "+")
        .replace(/_/g, "/");
      const paddedPayload = base64Payload.padEnd(
        Math.ceil(base64Payload.length / 4) * 4,
        "="
      );
      const payload = JSON.parse(atob(paddedPayload));
      return Number.isFinite(payload.exp) ? payload.exp * 1000 : null;
    } catch (error) {
      console.error("Could not read the JWT expiration claim", error);
      return 0;
    }
  }, [token]);

  const [expiredToken, setExpiredToken] = useState(null);

  useEffect(() => {
    if (!token || expirationTime === null || expirationTime <= Date.now()) {
      return undefined;
    }

    const timeoutId = setTimeout(
      () => setExpiredToken(token),
      expirationTime - Date.now()
    );
    return () => clearTimeout(timeoutId);
  }, [token, expirationTime]);

  return Boolean(
    expirationTime !== null &&
      (expirationTime <= Date.now() || expiredToken === token)
  );
}

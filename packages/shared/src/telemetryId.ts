import { sha256 } from "@noble/hashes/sha2";
import * as Hex from "effect/encoding/Hex";

/**
 * Hashes an identifier before it reaches analytics. Clients and the server both
 * use it, so one Connect account gives the same owner id on every surface.
 */
export const hashTelemetryId = (value: string): string =>
  Hex.encode(sha256(new TextEncoder().encode(value)));

/**
 * True for a `hashTelemetryId` result. The server accepts only this shape from clients.
 * @ensures theLengthOfSha256: implies(result, value.length === 64)
 * @ensures noPlainIdentifiers: implies(value.includes("@") || value.includes(" "), !result)
 */
export const isTelemetryIdHash = (value: string): boolean => /^[0-9a-f]{64}$/.test(value);

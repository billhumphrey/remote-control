import {
  CommandName,
  CommandResponse,
  PowerResponse,
  StatusResponse,
} from "../types";

const REQUEST_TIMEOUT_MS = 3000;

/**
 * Wraps fetch with a timeout so the app never hangs
 * waiting on an unreachable ESP32.
 */
async function fetchWithTimeout(
  url: string,
  options: RequestInit = {},
  timeoutMs: number = REQUEST_TIMEOUT_MS
): Promise<Response> {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), timeoutMs);

  try {
    const response = await fetch(url, {
      ...options,
      signal: controller.signal,
    });
    return response;
  } finally {
    clearTimeout(timeoutId);
  }
}

function baseUrl(ip: string): string {
  return `http://${ip}`;
}

export async function getStatus(ip: string): Promise<StatusResponse> {
  const response = await fetchWithTimeout(`${baseUrl(ip)}/status`, {
    method: "GET",
  });

  if (!response.ok) {
    throw new Error(`Status check failed (HTTP ${response.status})`);
  }

  return response.json();
}

export async function sendCommand(
  ip: string,
  command: CommandName
): Promise<CommandResponse> {
  const response = await fetchWithTimeout(`${baseUrl(ip)}/command`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ command }),
  });

  if (!response.ok) {
    throw new Error(`Command failed (HTTP ${response.status})`);
  }

  return response.json();
}

export async function setPower(
  ip: string,
  power: boolean
): Promise<PowerResponse> {
  const response = await fetchWithTimeout(`${baseUrl(ip)}/power`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ power }),
  });

  if (!response.ok) {
    throw new Error(`Power toggle failed (HTTP ${response.status})`);
  }

  return response.json();
}

/**
 * Basic IPv4 validation so we don't even try to fetch
 * an obviously malformed address.
 */
export function isValidIp(ip: string): boolean {
  const parts = ip.trim().split(".");
  if (parts.length !== 4) return false;
  return parts.every((part) => {
    if (!/^\d{1,3}$/.test(part)) return false;
    const n = Number(part);
    return n >= 0 && n <= 255;
  });
}

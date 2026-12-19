export const logger = {
  info: (message: string, data?: Record<string, unknown>) => {
    console.log(JSON.stringify({ level: "info", message, ...stripSensitive(data) }));
  },
  warn: (message: string, data?: Record<string, unknown>) => {
    console.warn(JSON.stringify({ level: "warn", message, ...stripSensitive(data) }));
  },
  error: (message: string, error?: unknown, data?: Record<string, unknown>) => {
    const errorDetails = error instanceof Error ? { name: error.name, message: error.message, stack: error.stack } : { error };
    console.error(JSON.stringify({ level: "error", message, ...errorDetails, ...stripSensitive(data) }));
  },
};

const SENSITIVE_KEYS = ["password", "token", "secret", "hash", "key", "authorization"];

function stripSensitive(data?: Record<string, unknown>): Record<string, unknown> | undefined {
  if (!data) return undefined;
  
  const cleanData: Record<string, unknown> = {};
  for (const [key, value] of Object.entries(data)) {
    if (SENSITIVE_KEYS.some((sensitiveKey) => key.toLowerCase().includes(sensitiveKey))) {
      cleanData[key] = "[REDACTED]";
    } else if (typeof value === "object" && value !== null && !Array.isArray(value)) {
      cleanData[key] = stripSensitive(value as Record<string, unknown>);
    } else {
      cleanData[key] = value;
    }
  }
  return cleanData;
}

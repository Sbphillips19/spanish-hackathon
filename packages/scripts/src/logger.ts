export type LogLevel = "info" | "warn" | "error" | "debug";

const LEVEL_PREFIX: Record<LogLevel, string> = {
  info: "ℹ️",
  warn: "⚠️",
  error: "🛑",
  debug: "🐛",
};

const shouldLogDebug = () => process.env.DEBUG === "true";

const formatMessage = (level: LogLevel, message: string) => {
  const timestamp = new Date().toISOString();
  return `${LEVEL_PREFIX[level]} [${timestamp}] ${message}`;
};

export const logger = {
  info: (message: string) => console.log(formatMessage("info", message)),
  warn: (message: string) => console.warn(formatMessage("warn", message)),
  error: (message: string) => console.error(formatMessage("error", message)),
  debug: (message: string) => {
    if (shouldLogDebug()) {
      console.debug(formatMessage("debug", message));
    }
  },
};

import type { AssistantErrorCode } from "./types";

export class AssistantError extends Error {
  readonly code: AssistantErrorCode;
  readonly cause?: unknown;

  constructor(code: AssistantErrorCode, message: string, cause?: unknown) {
    super(message);
    this.name = "AssistantError";
    this.code = code;
    this.cause = cause;
  }
}

export class AssistantConfigError extends AssistantError {
  constructor(message: string, cause?: unknown) {
    super("CONFIG_ERROR", message, cause);
    this.name = "AssistantConfigError";
  }
}

import { message } from "@libs/ui";

/**
 * Standard HTTP error notification handler.
 * Uses antd's message component to show inline error/warning notifications.
 * Pass this to createAppApi's `notify` option.
 */
export const httpNotify = (msg: string, type: "error" | "warning") => {
  message[type](msg);
};

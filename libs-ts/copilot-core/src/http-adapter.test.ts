import { describe, expect, it, vi } from "vitest";
import { createHttpChatAdapter } from "./http-adapter";
import type { ChatRequest } from "./types";

const request: ChatRequest = {
  appId: "app",
  userId: "user",
  sessionId: "session",
  context: {},
  messages: [],
  token: "token-1",
};

describe("createHttpChatAdapter", () => {
  it("sends JSON requests and normalizes JSON responses", async () => {
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({ content: "hello" }),
    });

    const adapter = createHttpChatAdapter({
      apiUrl: "/chat",
      fetcher: fetchMock as never,
    });

    const response = await adapter.send(request);

    expect(fetchMock).toHaveBeenCalledWith(
      "/chat",
      expect.objectContaining({
        method: "POST",
        headers: expect.objectContaining({
          Authorization: "Bearer token-1",
          "Content-Type": "application/json",
        }),
      }),
    );
    expect(response).toMatchObject({
      message: {
        role: "assistant",
        content: "hello",
        status: "done",
      },
    });
  });

  it("returns async chunks for streaming responses", async () => {
    const encoder = new TextEncoder();
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      body: new ReadableStream({
        start(controller) {
          controller.enqueue(encoder.encode("hello "));
          controller.enqueue(encoder.encode("world"));
          controller.close();
        },
      }),
    });

    const adapter = createHttpChatAdapter({
      apiUrl: "/chat",
      stream: true,
      fetcher: fetchMock as never,
    });

    const result = await adapter.send(request);
    const chunks: string[] = [];

    for await (const chunk of result as AsyncIterable<{ content: string }>) {
      chunks.push(chunk.content);
    }

    expect(chunks).toEqual(["hello ", "world", ""]);
  });

  it("wraps rejected fetch errors with the request URL and cause", async () => {
    const cause = new TypeError("Failed to fetch");
    const fetchMock = vi.fn().mockRejectedValue(cause);

    const adapter = createHttpChatAdapter({
      apiUrl: "http://127.0.0.1:8000/api/chat/stream",
      stream: true,
      fetcher: fetchMock as never,
    });

    await expect(adapter.send(request)).rejects.toMatchObject({
      code: "NETWORK_ERROR",
      message: "Chat request failed before receiving a response from http://127.0.0.1:8000/api/chat/stream: Failed to fetch",
      cause,
    });
  });

  it("wraps stream read errors with the request URL and cause", async () => {
    const cause = new TypeError("Failed to fetch");
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      body: new ReadableStream({
        pull() {
          throw cause;
        },
      }),
    });

    const adapter = createHttpChatAdapter({
      apiUrl: "http://127.0.0.1:8000/api/chat/stream",
      stream: true,
      fetcher: fetchMock as never,
    });

    const result = await adapter.send(request);

    await expect(async () => {
      for await (const _chunk of result as AsyncIterable<{ content: string }>) {
        // consume stream
      }
    }).rejects.toMatchObject({
      code: "NETWORK_ERROR",
      message: "Chat stream failed while reading from http://127.0.0.1:8000/api/chat/stream: Failed to fetch",
      cause,
    });
  });
});

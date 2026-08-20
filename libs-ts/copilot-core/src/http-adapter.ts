import { AssistantError } from "./errors";
import type { ChatAdapter, ChatResponse, SSEEvent } from "./types";

export interface HttpChatAdapterOptions {
  apiUrl: string;
  stream?: boolean;
  fetcher?: typeof fetch;
}

export function createHttpChatAdapter(options: HttpChatAdapterOptions): ChatAdapter {
  return {
    async send(input) {
      const fetcher = options.fetcher ?? fetch;
      let response: Response;
      try {
        response = await fetcher(options.apiUrl, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            ...(input.token ? { Authorization: `Bearer ${input.token}` } : {}),
          },
          body: JSON.stringify(input),
          signal: input.signal,
        });
      } catch (error) {
        const message = error instanceof Error ? error.message : String(error);
        throw new AssistantError("NETWORK_ERROR", `Chat request failed before receiving a response from ${options.apiUrl}: ${message}`, error);
      }

      if (!response.ok) {
        throw new AssistantError("NETWORK_ERROR", `Chat request failed with status ${response.status}`);
      }

      if (options.stream) {
        if (!response.body) {
          throw new AssistantError("NETWORK_ERROR", "Streaming response body is empty");
        }

        // 检查 Content-Type 判断是否为结构化 SSE
        const contentType = response.headers.get("content-type") || "";
        if (contentType.includes("text/event-stream")) {
          return handleStructuredStream(response.body, options.apiUrl);
        }

        // 回退到简单文本流（向后兼容）
        return readStream(response.body, options.apiUrl);
      }

      const data = (await response.json()) as { content?: string; message?: ChatResponse["message"] };

      return {
        message: data.message ?? {
          id: crypto.randomUUID(),
          role: "assistant",
          content: data.content ?? "",
          status: "done",
          createdAt: Date.now(),
        },
      };
    },
  };
}

async function* readStream(body: ReadableStream<Uint8Array>, apiUrl: string) {
  const reader = body.getReader();
  const decoder = new TextDecoder();

  try {
    while (true) {
      let result: ReadableStreamReadResult<Uint8Array>;
      try {
        result = await reader.read();
      } catch (error) {
        const message = error instanceof Error ? error.message : String(error);
        throw new AssistantError("NETWORK_ERROR", `Chat stream failed while reading from ${apiUrl}: ${message}`, error);
      }
      const { value, done } = result;

      if (done) {
        yield { content: "", done: true };
        return;
      }

      yield {
        content: decoder.decode(value, { stream: true }),
      };
    }
  } finally {
    reader.releaseLock();
  }
}

// ===== 结构化 SSE 解析 =====

function parseSSELine(line: string): SSEEvent | null {
  if (!line.startsWith("data: ")) return null;
  const json = line.slice(6).trim();
  if (!json) return null;

  try {
    const parsed = JSON.parse(json);
    if (!parsed.type) return null;
    return parsed as SSEEvent;
  } catch {
    return null;
  }
}

async function* parseSSEStream(stream: ReadableStream<Uint8Array>): AsyncIterable<SSEEvent> {
  const reader = stream.getReader();
  const decoder = new TextDecoder();
  let buffer = "";

  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;

      buffer += decoder.decode(value, { stream: true });
      const lines = buffer.split("\n");
      buffer = lines.pop() || "";

      for (const line of lines) {
        const event = parseSSELine(line.trim());
        if (event) yield event;
      }
    }

    // 处理剩余 buffer
    if (buffer) {
      const event = parseSSELine(buffer.trim());
      if (event) yield event;
    }
  } finally {
    reader.releaseLock();
  }
}

async function* handleStructuredStream(body: ReadableStream<Uint8Array>, _apiUrl: string): AsyncIterable<{ content: string; done?: boolean }> {
  try {
    for await (const event of parseSSEStream(body)) {
      switch (event.type) {
        case "start":
          // traceId/sessionId 可用于追踪
          break;
        case "chunk":
          yield { content: event.text };
          break;
        case "actions":
        case "file":
        case "progress":
          // 这些事件不产生文本输出
          break;
        case "done":
          if (!event.success) {
            throw new AssistantError("NETWORK_ERROR", event.errorCode || "Stream failed");
          }
          yield { content: "", done: true };
          break;
      }
    }
  } catch (error) {
    if (error instanceof AssistantError) throw error;
    const message = error instanceof Error ? error.message : String(error);
    throw new AssistantError("NETWORK_ERROR", `Structured stream failed: ${message}`, error);
  }
}

export { handleStructuredStream, parseSSELine, parseSSEStream };

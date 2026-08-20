import axios from "axios";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { createHttpClient } from "./HttpClient";

vi.mock("axios");

const mockAxiosInstance = {
  get: vi.fn(),
  post: vi.fn(),
  put: vi.fn(),
  patch: vi.fn(),
  delete: vi.fn(),
  interceptors: {
    response: {
      use: vi.fn(),
    },
  },
};

let capturedErrorHandler: (error: unknown) => Promise<unknown>;

beforeEach(() => {
  vi.mocked(axios.create).mockReturnValue(mockAxiosInstance as any);
  mockAxiosInstance.interceptors.response.use.mockImplementation((_success: unknown, error: (error: unknown) => Promise<unknown>) => {
    capturedErrorHandler = error;
  });
});

afterEach(() => {
  vi.clearAllMocks();
});

describe("createHttpClient", () => {
  it("creates axios instance with provided config", () => {
    createHttpClient({ baseURL: "/api/", timeout: 30000 });

    expect(axios.create).toHaveBeenCalledWith({
      baseURL: "/api/",
      timeout: 30000,
      withCredentials: true,
      headers: { "Content-Type": "application/json" },
    });
  });

  it("applies default timeout when not provided", () => {
    createHttpClient({ baseURL: "/api/" });

    expect(axios.create).toHaveBeenCalledWith({
      baseURL: "/api/",
      timeout: 60000,
      withCredentials: true,
      headers: { "Content-Type": "application/json" },
    });
  });

  it("registers a response interceptor", () => {
    createHttpClient({ baseURL: "/api/" });

    expect(mockAxiosInstance.interceptors.response.use).toHaveBeenCalled();
  });

  it("returns wrapper with get/post/put/patch/delete methods", () => {
    const client = createHttpClient({ baseURL: "/api/" });

    expect(client.get).toBeDefined();
    expect(client.post).toBeDefined();
    expect(client.put).toBeDefined();
    expect(client.patch).toBeDefined();
    expect(client.delete).toBeDefined();
    expect(client.instance).toBe(mockAxiosInstance);
  });

  it("get unwraps response.data", async () => {
    mockAxiosInstance.get.mockResolvedValue({ data: { id: 1 } });
    const client = createHttpClient({ baseURL: "/api/" });

    const result = await client.get("/users/1");

    expect(result).toEqual({ id: 1 });
    expect(mockAxiosInstance.get).toHaveBeenCalledWith("/users/1", undefined);
  });

  it("post unwraps response.data", async () => {
    mockAxiosInstance.post.mockResolvedValue({ data: { ok: true } });
    const client = createHttpClient({ baseURL: "/api/" });

    const result = await client.post("/users", { name: "Alice" });

    expect(result).toEqual({ ok: true });
    expect(mockAxiosInstance.post).toHaveBeenCalledWith("/users", { name: "Alice" }, undefined);
  });

  it("posts FormData with multipart headers", async () => {
    mockAxiosInstance.post.mockResolvedValue({ data: { ok: true } });
    const client = createHttpClient({ baseURL: "/api/" });
    const formData = new FormData();
    formData.append("name", "Alice");

    const result = await client.post("/upload", formData);

    expect(result).toEqual({ ok: true });
    expect(mockAxiosInstance.post).toHaveBeenCalledWith(
      "/upload",
      formData,
      expect.objectContaining({
        headers: expect.objectContaining({
          "Content-Type": "multipart/form-data",
        }),
      }),
    );
  });

  it("put unwraps response.data", async () => {
    mockAxiosInstance.put.mockResolvedValue({ data: { updated: true } });
    const client = createHttpClient({ baseURL: "/api/" });

    const result = await client.put("/users/1", { name: "Bob" });

    expect(result).toEqual({ updated: true });
    expect(mockAxiosInstance.put).toHaveBeenCalledWith("/users/1", { name: "Bob" }, undefined);
  });

  it("passes custom headers to axios.create", () => {
    createHttpClient({
      baseURL: "/api/",
      headers: { "Content-Type": "application/xml", "X-Custom": "value" },
    });

    expect(axios.create).toHaveBeenCalledWith(
      expect.objectContaining({
        headers: { "Content-Type": "application/xml", "X-Custom": "value" },
      }),
    );
  });
});

describe("response interceptor", () => {
  it("calls notify on 401 when no on401 hook provided", () => {
    const notify = vi.fn();
    createHttpClient({ baseURL: "/api/", notify });

    const axiosError = { response: { status: 401, data: {} }, config: {} };

    void capturedErrorHandler(axiosError).catch(() => {});

    expect(notify).toHaveBeenCalledWith("Session expired, please log in again", "error");
  });

  it("calls on401 hook instead of notify when provided", () => {
    const notify = vi.fn();
    const on401 = vi.fn();
    createHttpClient({ baseURL: "/api/", notify, on401 });

    const axiosError = { response: { status: 401, data: {} }, config: {} };

    void capturedErrorHandler(axiosError).catch(() => {});

    expect(on401).toHaveBeenCalledWith(axiosError);
    expect(notify).not.toHaveBeenCalled();
  });

  it("calls notify on 403 when no on403 hook provided", () => {
    const notify = vi.fn();
    createHttpClient({ baseURL: "/api/", notify });

    const axiosError = { response: { status: 403, data: {} }, config: {} };

    void capturedErrorHandler(axiosError).catch(() => {});

    expect(notify).toHaveBeenCalledWith("Permission denied", "error");
  });

  it("calls notify on 5xx when no on5xx hook provided", () => {
    const notify = vi.fn();
    createHttpClient({ baseURL: "/api/", notify });

    const axiosError = { response: { status: 502, data: {} }, config: {} };

    void capturedErrorHandler(axiosError).catch(() => {});

    expect(notify).toHaveBeenCalledWith("Server error, please try again later", "error");
  });

  it("extracts error message from response.data.message on 4xx", () => {
    const notify = vi.fn();
    createHttpClient({ baseURL: "/api/", notify });

    const axiosError = { response: { status: 422, data: { message: "Invalid email" } }, config: {} };

    void capturedErrorHandler(axiosError).catch(() => {});

    expect(notify).toHaveBeenCalledWith("Invalid email", "error");
  });

  it("falls back to console.error when notify not provided", () => {
    const spy = vi.spyOn(console, "error").mockImplementation(() => {});
    createHttpClient({ baseURL: "/api/" });

    const axiosError = { response: { status: 500, data: {} }, config: {} };

    void capturedErrorHandler(axiosError).catch(() => {});

    expect(spy).toHaveBeenCalled();
    spy.mockRestore();
  });

  it("rejects without calling notify on network errors (no response)", () => {
    const notify = vi.fn();
    createHttpClient({ baseURL: "/api/", notify });

    const axiosError = { response: undefined, config: {} };

    const result = capturedErrorHandler(axiosError);

    expect(notify).not.toHaveBeenCalled();
    return expect(result).rejects.toBe(axiosError);
  });
});

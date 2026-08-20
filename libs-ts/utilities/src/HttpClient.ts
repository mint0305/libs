import axios, { type AxiosError, type AxiosInstance, type AxiosRequestConfig, type AxiosResponse } from "axios";

export interface HttpClientConfig {
  baseURL: string;
  timeout?: number;
  withCredentials?: boolean;
  headers?: Record<string, string>;
  notify?: (message: string, type: "error" | "warning") => void;
  on401?: (error: AxiosError) => void;
  on403?: (error: AxiosError) => void;
  on5xx?: (error: AxiosError) => void;
  on4xx?: (error: AxiosError) => void;
}

export interface HttpClient {
  get<T>(url: string, config?: AxiosRequestConfig): Promise<T>;
  post<T>(url: string, data?: unknown, config?: AxiosRequestConfig): Promise<T>;
  put<T>(url: string, data?: unknown, config?: AxiosRequestConfig): Promise<T>;
  patch<T>(url: string, data?: unknown, config?: AxiosRequestConfig): Promise<T>;
  delete<T>(url: string, config?: AxiosRequestConfig): Promise<T>;
  instance: AxiosInstance;
}

export function createHttpClient(config: HttpClientConfig): HttpClient {
  const instance = axios.create({
    baseURL: config.baseURL,
    timeout: config.timeout ?? 60000,
    withCredentials: config.withCredentials ?? true,
    headers: config.headers ?? { "Content-Type": "application/json" },
  });

  const notify = config.notify ?? ((msg: string) => console.error(msg));
  const isFormData = (value: unknown): value is FormData => typeof FormData !== "undefined" && value instanceof FormData;
  const mergeHeaders = (requestConfig: AxiosRequestConfig | undefined, data: unknown): AxiosRequestConfig | undefined => {
    if (!isFormData(data)) {
      return requestConfig;
    }

    return {
      ...requestConfig,
      headers: {
        ...(requestConfig?.headers ?? {}),
        "Content-Type": "multipart/form-data",
      },
    };
  };

  instance.interceptors.response.use(
    (response: AxiosResponse) => response,
    (error: AxiosError) => {
      const status = error.response?.status;

      if (status === 401) {
        if (config.on401) {
          config.on401(error);
        } else {
          notify("Session expired, please log in again", "error");
        }
        return Promise.reject(error);
      }

      if (status === 403) {
        if (config.on403) {
          config.on403(error);
        } else {
          notify("Permission denied", "error");
        }
        return Promise.reject(error);
      }

      if (typeof status === "number" && status >= 500) {
        if (config.on5xx) {
          config.on5xx(error);
        } else {
          notify("Server error, please try again later", "error");
        }
        return Promise.reject(error);
      }

      if (typeof status === "number" && status >= 400) {
        if (config.on4xx) {
          config.on4xx(error);
        } else {
          const msg = (error.response?.data as { message?: string } | null)?.message ?? "Request failed";
          notify(msg, "error");
        }
        return Promise.reject(error);
      }

      return Promise.reject(error);
    },
  );

  return {
    get: async <T>(url: string, requestConfig?: AxiosRequestConfig): Promise<T> => {
      const response = await instance.get<T>(url, requestConfig);
      return response.data;
    },
    post: async <T>(url: string, data?: unknown, requestConfig?: AxiosRequestConfig): Promise<T> => {
      const response = await instance.post<T>(url, data, mergeHeaders(requestConfig, data));
      return response.data;
    },
    put: async <T>(url: string, data?: unknown, requestConfig?: AxiosRequestConfig): Promise<T> => {
      const response = await instance.put<T>(url, data, mergeHeaders(requestConfig, data));
      return response.data;
    },
    patch: async <T>(url: string, data?: unknown, requestConfig?: AxiosRequestConfig): Promise<T> => {
      const response = await instance.patch<T>(url, data, mergeHeaders(requestConfig, data));
      return response.data;
    },
    delete: async <T>(url: string, requestConfig?: AxiosRequestConfig): Promise<T> => {
      const response = await instance.delete<T>(url, requestConfig);
      return response.data;
    },
    instance,
  };
}

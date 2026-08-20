import { AssistantError } from "./errors";
import type { AuthProvider, FileUploadAdapter } from "./types";

export interface HttpFileUploadAdapterOptions {
  apiUrl: string;
  authProvider?: AuthProvider;
}

export function createHttpFileUploadAdapter(options: HttpFileUploadAdapterOptions): FileUploadAdapter {
  const { apiUrl, authProvider } = options;

  return {
    async upload(file: File) {
      const formData = new FormData();
      formData.append("file", file);

      let token: string | undefined;
      if (authProvider) {
        token = "token" in authProvider ? authProvider.token : await authProvider.getAuthToken?.();
      }

      try {
        const response = await fetch(apiUrl, {
          method: "POST",
          headers: {
            ...(token ? { Authorization: `Bearer ${token}` } : {}),
          },
          body: formData,
        });

        if (!response.ok) {
          throw new AssistantError("NETWORK_ERROR", `Upload failed: HTTP ${response.status}`);
        }

        const data = (await response.json()) as { file_id?: string; fileId?: string; url?: string };
        return {
          fileId: data.file_id ?? data.fileId ?? "",
          url: data.url,
        };
      } catch (error) {
        if (error instanceof AssistantError) throw error;
        throw new AssistantError("NETWORK_ERROR", "Upload failed", error as Error);
      }
    },
  };
}

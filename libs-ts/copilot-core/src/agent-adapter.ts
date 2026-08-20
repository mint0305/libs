import { AssistantError } from "./errors";
import type { AgentAdapter, AgentDefinition, NormalizedAssistantConfig } from "./types";

export interface HttpAgentAdapterOptions {
  apiUrl: string;
  systemCode?: string;
}

export function createHttpAgentAdapter(options: HttpAgentAdapterOptions): AgentAdapter {
  const { apiUrl, systemCode } = options;

  return {
    async loadAgents(config: NormalizedAssistantConfig): Promise<AgentDefinition[]> {
      const params = new URLSearchParams();
      const code = systemCode ?? config.systemCode;
      if (code) params.set("system_code", code);

      let token: string | undefined;
      if (config.authProvider) {
        token = "token" in config.authProvider ? config.authProvider.token : await config.authProvider.getAuthToken?.();
      }

      try {
        const url = params.toString() ? `${apiUrl}?${params.toString()}` : apiUrl;
        const response = await fetch(url, {
          headers: {
            ...(token ? { Authorization: `Bearer ${token}` } : {}),
          },
        });

        if (!response.ok) {
          throw new AssistantError("NETWORK_ERROR", `Failed to load agents: HTTP ${response.status}`);
        }

        const data = (await response.json()) as { agents?: AgentDefinition[] };
        return data.agents ?? [];
      } catch (error) {
        if (error instanceof AssistantError) throw error;
        throw new AssistantError("NETWORK_ERROR", "Failed to load agents", error as Error);
      }
    },
  };
}

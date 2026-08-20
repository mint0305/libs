/**
 * 应用配置管理
 */

export interface AppConfig {
  apiUrl: string;
  httpClient?: unknown;
}

class ConfigManager {
  private static instance: ConfigManager;
  private config: AppConfig | null = null;

  private constructor() {}

  static getInstance(): ConfigManager {
    if (!ConfigManager.instance) {
      ConfigManager.instance = new ConfigManager();
    }
    return ConfigManager.instance;
  }

  /**
   * 注册配置
   * @param appConfig 应用配置
   */
  registerConfig = (appConfig: Partial<AppConfig>) => {
    const { apiUrl = "/api" } = appConfig;
    this.config = {
      apiUrl,
      ...appConfig,
    };
    console.log(this.config, "config---");
  };

  /**
   * 获取配置
   * @returns 当前配置
   */
  getConfig = (): AppConfig => {
    return (
      this.config || {
        apiUrl: "/api",
      }
    );
  };
}

// 导出单例实例
export const configManager = ConfigManager.getInstance();

// 导出兼容函数
export const registerConfig = configManager.registerConfig;
export const getConfig = configManager.getConfig;

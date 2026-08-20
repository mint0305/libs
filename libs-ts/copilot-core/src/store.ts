import { normalizeConfig } from "./config";
import { LocalStorageAdapter } from "./storage";
import type {
  ActionEvent,
  AssistantConfig,
  AssistantState,
  AssistantView,
  ChatChunk,
  ChatMessage,
  MessageAction,
  MessageRecord,
  NormalizedAssistantConfig,
  PanelPosition,
  PanelSize,
  UploadedFile,
} from "./types";

const INITIAL_STATE: AssistantState = {
  messages: [],
  loading: false,
  open: false,
  agents: [],
  activeAgent: null,
  currentView: "agents",
  uploadedFiles: [],
  panelPosition: null,
  panelSize: null,
};

export class AssistantStore {
  private state: AssistantState;
  private config: NormalizedAssistantConfig;
  private initialConfig: NormalizedAssistantConfig;
  private listeners = new Set<(state: AssistantState) => void>();

  constructor(config: AssistantConfig) {
    this.config = normalizeConfig(config);
    this.initialConfig = { ...this.config };

    // 加载持久化的位置和尺寸
    const storedPosition = this.loadStoredPosition();
    const storedSize = this.loadStoredSize();

    this.state = {
      ...INITIAL_STATE,
      panelPosition: storedPosition,
      panelSize: storedSize,
    };

    this.init();
  }

  get configRef() {
    return this.config;
  }

  getState() {
    return this.state;
  }

  setState(patch: Partial<AssistantState>) {
    this.state = { ...this.state, ...patch };
    this.notify();
  }

  subscribe(listener: (state: AssistantState) => void) {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  }

  // ===== Agent 管理 =====

  async loadAgents(): Promise<void> {
    if (this.config.agentAdapter) {
      try {
        const agents = await this.config.agentAdapter.loadAgents(this.config);
        this.setState({ agents });
      } catch (error) {
        console.error("Failed to load agents", error);
      }
    } else if (this.config.agents.length > 0) {
      this.setState({ agents: this.config.agents });
    }
  }

  selectAgent(agentId: string): void {
    const agent = this.state.agents.find((a) => a.id === agentId) ?? null;
    this.setState({ activeAgent: agent, currentView: "chat" });
  }

  switchView(view: AssistantView): void {
    this.setState({ currentView: view });
  }

  // ===== 文件上传 =====

  async addFiles(files: File[]): Promise<void> {
    const maxFiles = this.config.fileUpload.maxFiles;
    const maxSize = this.config.fileUpload.maxSize;

    for (const file of files) {
      if (this.state.uploadedFiles.length >= maxFiles) break;
      if (file.size > maxSize) {
        console.warn(`File ${file.name} exceeds max size ${maxSize}`);
        continue;
      }

      const tempId = crypto.randomUUID();
      const previewUrl = file.type.startsWith("image/") ? URL.createObjectURL(file) : undefined;

      const uploadedFile: UploadedFile = {
        id: tempId,
        name: file.name,
        size: file.size,
        type: file.type,
        previewUrl,
        status: "pending",
      };

      this.setState({
        uploadedFiles: [...this.state.uploadedFiles, uploadedFile],
      });

      // 如果有 fileUploadAdapter，执行上传
      if (this.config.fileUploadAdapter) {
        this.setState({
          uploadedFiles: this.state.uploadedFiles.map((f) => (f.id === tempId ? { ...f, status: "uploading" as const } : f)),
        });

        try {
          const result = await this.config.fileUploadAdapter.upload(file);
          this.setState({
            uploadedFiles: this.state.uploadedFiles.map((f) => (f.id === tempId ? { ...f, fileId: result.fileId, status: "done" as const } : f)),
          });
        } catch {
          this.setState({
            uploadedFiles: this.state.uploadedFiles.map((f) => (f.id === tempId ? { ...f, status: "error" as const } : f)),
          });
        }
      }
    }
  }

  removeUploadedFile(fileId: string): void {
    const file = this.state.uploadedFiles.find((f) => f.id === fileId);
    if (file?.previewUrl) {
      URL.revokeObjectURL(file.previewUrl);
    }
    this.setState({
      uploadedFiles: this.state.uploadedFiles.filter((f) => f.id !== fileId),
    });
  }

  // ===== 消息操作 =====

  async triggerAction(messageId: string, action: MessageAction): Promise<void> {
    const message = this.state.messages.find((m) => m.id === messageId) as MessageRecord | undefined;
    if (!message) return;

    const actionEvent: ActionEvent = {
      action,
      message,
      agent: this.state.activeAgent,
      history: this.state.messages as MessageRecord[],
      config: this.config,
    };

    // 查找匹配的 handler（精确匹配优先，然后通配）
    const exactHandler = this.config.actionHandlers.find((h) => h.eventId === action.eventId && h.agentId === this.state.activeAgent?.id);
    const wildcardHandler = this.config.actionHandlers.find((h) => h.eventId === action.eventId && h.agentId === "*");

    const handler = exactHandler ?? wildcardHandler;
    if (handler) {
      await handler.handler(actionEvent);
    }

    // 触发全局回调
    if (this.config.onAction) {
      this.config.onAction(actionEvent);
    }
  }

  // ===== 配置管理 =====

  updateConfig(patch: Partial<AssistantConfig>): void {
    // 深度合并 actionHandlers
    if (patch.actionHandlers) {
      const existing = this.config.actionHandlers;
      const newHandlers = patch.actionHandlers as typeof existing;
      const map = new Map<string, (typeof existing)[number]>();
      for (const h of existing) {
        map.set(`${h.agentId ?? "*"}:${h.eventId}`, h);
      }
      for (const h of newHandlers) {
        map.set(`${h.agentId ?? "*"}:${h.eventId}`, h);
      }
      this.config = {
        ...this.config,
        actionHandlers: Array.from(map.values()),
      };
      delete patch.actionHandlers;
    }

    this.config = { ...this.config, ...(patch as Partial<NormalizedAssistantConfig>) };
    this.notify();
  }

  resetConfig(): void {
    this.config = { ...this.initialConfig };
    this.notify();
  }

  setToken(token: string): void {
    this.config = {
      ...this.config,
      authProvider: { token },
    };
    this.notify();
  }

  // ===== 面板位置与尺寸 =====

  updatePosition(position: PanelPosition): void {
    this.setState({ panelPosition: position });
    if (this.config.drag?.persist) {
      this.persistPosition(position);
    }
  }

  updateSize(size: PanelSize): void {
    this.setState({ panelSize: size });
    if (this.config.resize?.persistSize) {
      this.persistSize(size);
    }
  }

  // ===== 核心方法 =====

  async sendMessage(content: string) {
    const text = content.trim();
    if (!text || !this.config.chatAdapter || this.state.loading) {
      return;
    }

    const userMessage: MessageRecord = {
      id: crypto.randomUUID(),
      role: "user",
      content: text,
      status: "done",
      createdAt: Date.now(),
      agentId: this.state.activeAgent?.id,
      files: this.state.uploadedFiles.filter((f) => f.status === "done"),
    };

    // 根据对话模式处理历史
    let nextMessages: MessageRecord[];
    if (this.config.conversationMode === "single") {
      nextMessages = [userMessage];
    } else {
      nextMessages = [...this.state.messages, userMessage] as MessageRecord[];
    }

    // 清空已上传文件
    for (const file of this.state.uploadedFiles) {
      if (file.previewUrl) URL.revokeObjectURL(file.previewUrl);
    }

    this.setState({
      messages: nextMessages,
      loading: true,
      uploadedFiles: [],
    });

    try {
      const token = await this.resolveToken();
      const response = await this.config.chatAdapter.send({
        appId: this.config.appId,
        tenantId: this.config.tenantId,
        userId: this.config.userId,
        sessionId: this.config.sessionId,
        context: this.config.context,
        messages: nextMessages,
        token,
      });

      if (this.isAsyncIterable<ChatChunk>(response)) {
        await this.handleStream(nextMessages, response);
        return;
      }

      const finalMessages = [...nextMessages, response.message];
      this.setState({ messages: finalMessages, loading: false });
      await this.save(finalMessages);
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : String(error);
      const failedMessage: MessageRecord = {
        id: crypto.randomUUID(),
        role: "assistant",
        content: errorMessage,
        status: "error",
        createdAt: Date.now(),
        error: errorMessage,
      };
      const finalMessages = [...nextMessages, failedMessage];
      this.setState({ messages: finalMessages, loading: false });
      await this.save(finalMessages);
    }
  }

  async clearMessages() {
    this.setState({ messages: [] });
    await this.save([]);
  }

  open() {
    this.setState({ open: true });
  }

  close() {
    this.setState({ open: false });
  }

  toggle() {
    this.setState({ open: !this.state.open });
  }

  destroy(): void {
    // 清理预览 URL
    for (const file of this.state.uploadedFiles) {
      if (file.previewUrl) URL.revokeObjectURL(file.previewUrl);
    }
    this.listeners.clear();
  }

  // ===== 私有方法 =====

  private async init() {
    const storage = this.getStorage();
    if (!storage) return;

    try {
      const session = await storage.load(this.getStorageContext());
      if (session) {
        this.setState({ messages: session.messages });
      }
    } catch (error) {
      console.error("Failed to load session", error);
    }
  }

  private async save(messages: ChatMessage[]) {
    const storage = this.getStorage();
    if (!storage) return;

    try {
      await storage.save(this.getStorageContext(), {
        id: this.config.sessionId,
        messages,
        updatedAt: Date.now(),
      });
    } catch (error) {
      console.error("Failed to save session", error);
    }
  }

  private getStorage() {
    return this.config.storageAdapter ?? (this.config.persistence ? new LocalStorageAdapter() : undefined);
  }

  private getStorageContext() {
    return {
      appId: this.config.appId,
      tenantId: this.config.tenantId,
      userId: this.config.userId,
      sessionId: this.config.sessionId,
    };
  }

  private async resolveToken() {
    const auth = this.config.authProvider;
    if (!auth) return undefined;
    if (auth.getAuthToken) return auth.getAuthToken();
    return auth.token;
  }

  private isAsyncIterable<T>(value: unknown): value is AsyncIterable<T> {
    return typeof value === "object" && value !== null && Symbol.asyncIterator in value;
  }

  private async handleStream(baseMessages: MessageRecord[], chunks: AsyncIterable<ChatChunk>) {
    const assistantMessage: MessageRecord = {
      id: crypto.randomUUID(),
      role: "assistant",
      content: "",
      status: "streaming",
      createdAt: Date.now(),
    };
    let currentMessages = [...baseMessages, assistantMessage];
    this.setState({ messages: currentMessages });

    for await (const chunk of chunks) {
      currentMessages = currentMessages.map((msg) =>
        msg.id === assistantMessage.id
          ? {
              ...msg,
              content: msg.content + chunk.content,
              status: chunk.done ? "done" : "streaming",
            }
          : msg,
      );
      this.setState({ messages: currentMessages });
    }
    this.setState({ loading: false });
    await this.save(currentMessages);
  }

  // ===== 持久化 =====

  private persistPosition(position: PanelPosition): void {
    try {
      const key = `ai-assistant:position:${this.config.appId}`;
      localStorage.setItem(key, JSON.stringify(position));
    } catch {
      // ignore
    }
  }

  private persistSize(size: PanelSize): void {
    try {
      const key = `ai-assistant:size:${this.config.appId}`;
      localStorage.setItem(key, JSON.stringify(size));
    } catch {
      // ignore
    }
  }

  private loadStoredPosition(): PanelPosition | null {
    try {
      const key = `ai-assistant:position:${this.config.appId}`;
      const data = localStorage.getItem(key);
      return data ? JSON.parse(data) : null;
    } catch {
      return null;
    }
  }

  private loadStoredSize(): PanelSize | null {
    try {
      const key = `ai-assistant:size:${this.config.appId}`;
      const data = localStorage.getItem(key);
      return data ? JSON.parse(data) : null;
    } catch {
      return null;
    }
  }

  private notify() {
    this.listeners.forEach((listener) => {
      listener(this.state);
    });
  }
}

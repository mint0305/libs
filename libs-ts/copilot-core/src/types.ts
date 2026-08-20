export type AssistantTrigger = "floating" | "none";
export type MessageRole = "user" | "assistant" | "system";
export type MessageStatus = "pending" | "streaming" | "done" | "error" | "interrupted";
export type AssistantErrorCode = "AUTH_ERROR" | "NETWORK_ERROR" | "ADAPTER_ERROR" | "STORAGE_ERROR" | "CONFIG_ERROR" | "RUNTIME_ERROR";

export interface AssistantContext {
  page?: string;
  businessObject?: Record<string, unknown>;
  [key: string]: unknown;
}

export interface ChatMessage {
  id: string;
  role: MessageRole;
  content: string;
  status: MessageStatus;
  createdAt: number;
  error?: string;
}

export interface ChatSession {
  id: string;
  messages: ChatMessage[];
  updatedAt: number;
}

export interface ChatRequest {
  appId: string;
  tenantId?: string;
  userId: string;
  sessionId: string;
  context: AssistantContext;
  messages: ChatMessage[];
  signal?: AbortSignal;
  token?: string;
}

export interface ChatResponse {
  message: ChatMessage;
}

export interface ChatChunk {
  content: string;
  done?: boolean;
}

export interface ChatAdapter {
  send(input: ChatRequest): Promise<ChatResponse | AsyncIterable<ChatChunk>>;
}

export interface StorageContext {
  appId: string;
  tenantId?: string;
  userId: string;
  sessionId: string;
}

export interface StorageAdapter {
  load(context: StorageContext): Promise<ChatSession | null>;
  save(context: StorageContext, session: ChatSession): Promise<void>;
  clear(context: StorageContext): Promise<void>;
}

export interface AuthProvider {
  token?: string;
  getAuthToken?: () => Promise<string> | string;
}

export interface AssistantCallbacks {
  onOpen?: () => void;
  onClose?: () => void;
  onMessage?: (message: ChatMessage) => void;
  onError?: (error: Error) => void;
  onSessionChange?: (session: ChatSession) => void;
}

export interface AssistantConfig extends AssistantCallbacks {
  id?: string;
  appId: string;
  tenantId?: string;
  userId: string;
  sessionId?: string;
  trigger?: AssistantTrigger;
  apiUrl?: string;
  stream?: boolean;
  token?: string;
  getAuthToken?: () => Promise<string> | string;
  authProvider?: AuthProvider;
  chatAdapter?: ChatAdapter;
  storageAdapter?: StorageAdapter;
  persistence?: boolean;
  context?: AssistantContext;

  // 新增：对话模式
  conversationMode?: ConversationMode;

  // 新增：Agent
  agents?: AgentDefinition[];
  agentAdapter?: AgentAdapter;
  systemCode?: string;
  subsystemCode?: string;

  // 新增：文件上传
  fileUpload?: {
    apiUrl: string;
    maxFiles?: number;
    maxSize?: number;
    accept?: string;
  };
  fileUploadAdapter?: FileUploadAdapter;

  // 新增：消息操作
  actionHandlers?: ActionHandler[];
  onAction?: (event: ActionEvent) => void;

  // 新增：UI 配置
  ui?: {
    panelWidth?: number;
    panelHeight?: number;
    minWidth?: number;
    maxWidth?: number;
    minHeight?: number;
    maxHeight?: number;
  };

  // 新增：拖拽
  drag?: {
    enabled?: boolean;
    persist?: boolean;
    snapToEdge?: boolean;
    snapThreshold?: number;
  };

  // 新增：Resize
  resize?: {
    enabled?: boolean;
    persistSize?: boolean;
  };

  // 新增：环境
  env?: "dev" | "local";
  backendUrl?: string;
}

export type NormalizedAssistantConfig = Required<Pick<AssistantConfig, "id" | "appId" | "userId" | "sessionId" | "trigger" | "persistence" | "context">> &
  Omit<
    AssistantConfig,
    "id" | "sessionId" | "trigger" | "persistence" | "context" | "conversationMode" | "agents" | "fileUpload" | "actionHandlers" | "ui" | "drag" | "resize"
  > & {
    authProvider?: AuthProvider;
    conversationMode: ConversationMode;
    agents: AgentDefinition[];
    fileUpload: {
      apiUrl: string | undefined;
      maxFiles: number;
      maxSize: number;
      accept: string | undefined;
    };
    actionHandlers: ActionHandler[];
    ui: {
      panelWidth: number | undefined;
      panelHeight: number | undefined;
      minWidth: number;
      maxWidth: number;
      minHeight: number;
      maxHeight: number;
    };
    drag: {
      enabled: boolean;
      persist: boolean;
      snapToEdge: boolean;
      snapThreshold: number;
    };
    resize: {
      enabled: boolean;
      persistSize: boolean;
    };
  };

export interface AssistantState {
  messages: ChatMessage[];
  loading: boolean;
  open: boolean;

  // 新增：Agent 管理
  agents: AgentDefinition[];
  activeAgent: AgentDefinition | null;
  currentView: AssistantView;

  // 新增：文件上传
  uploadedFiles: UploadedFile[];

  // 新增：面板位置与尺寸
  panelPosition: PanelPosition | null;
  panelSize: PanelSize | null;
}

export interface AssistantInstance {
  getState(): AssistantState;
  subscribe(listener: (state: AssistantState) => void): () => void;
  open(): void;
  close(): void;
  toggle(): void;
  updateContext(context: Partial<AssistantContext>): void;
  updateConfig(config: Partial<AssistantConfig>): void;
  sendMessage(content: string): Promise<void>;
  clearMessages(): Promise<void>;
  destroy(): void;
}

// ===== Agent 相关 =====

export type AgentStatus = "online" | "offline" | "idle";

export interface AgentDefinition {
  id: string;
  name: string;
  description: string;
  status: AgentStatus;
  systemCode?: string;
  subsystemCode?: string;
}

// ===== 文件上传相关 =====

export type UploadFileStatus = "pending" | "uploading" | "done" | "error";

export interface UploadedFile {
  id: string;
  name: string;
  size: number;
  type: string;
  previewUrl?: string;
  fileId?: string;
  status: UploadFileStatus;
}

// ===== 消息操作相关 =====

export type MessageActionVariant = "default" | "primary";

export interface MessageAction {
  eventId: string;
  label: string;
  variant: MessageActionVariant;
  payload?: Record<string, unknown>;
}

// ===== 进度相关 =====

export type ProgressStatus = "running" | "done";

export interface MessageProgress {
  value: number;
  status: ProgressStatus;
  label?: string;
}

// ===== 增强消息记录 =====

export interface MessageRecord extends ChatMessage {
  agentId?: string;
  actions?: MessageAction[];
  files?: UploadedFile[];
  progress?: MessageProgress;
}

// ===== SSE 结构化事件 =====

export interface SSEEventStart {
  type: "start";
  traceId: string;
  sessionId: string;
}

export interface SSEEventChunk {
  type: "chunk";
  text: string;
}

export interface SSEEventActions {
  type: "actions";
  buttonSection: MessageAction[];
}

export interface SSEEventFile {
  type: "file";
  file: Omit<UploadedFile, "id">;
}

export interface SSEEventProgress {
  type: "progress";
  value: number;
  status: ProgressStatus;
  label?: string;
}

export interface SSEEventDone {
  type: "done";
  success: boolean;
  errorCode?: string;
  systemCode?: string;
}

export type SSEEvent = SSEEventStart | SSEEventChunk | SSEEventActions | SSEEventFile | SSEEventProgress | SSEEventDone;

// ===== 适配器接口 =====

export interface FileUploadAdapter {
  upload(file: File): Promise<{ fileId: string; url?: string }>;
}

export interface AgentAdapter {
  loadAgents(config: NormalizedAssistantConfig): Promise<AgentDefinition[]>;
}

// ===== 消息操作处理器 =====

export interface ActionEvent {
  action: MessageAction;
  message: MessageRecord;
  agent: AgentDefinition | null;
  history: MessageRecord[];
  config: NormalizedAssistantConfig;
}

export interface ActionHandler {
  agentId?: string;
  eventId: string;
  handler: (event: ActionEvent) => void | Promise<void>;
}

// ===== 视图类型 =====

export type AssistantView = "agents" | "chat";

// ===== 对话模式 =====

export type ConversationMode = "single" | "multi";

// ===== 面板位置与尺寸 =====

export interface PanelPosition {
  right: number;
  bottom: number;
}

export interface PanelSize {
  width: number;
  height: number;
}

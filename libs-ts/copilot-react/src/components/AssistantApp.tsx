import type { AssistantStore } from "@ai-copilot/core";
import { ArrowLeftOutlined } from "@libs/ui/icons";
import { Actions, Bubble, Prompts, Sender, Welcome, XProvider } from "@ant-design/x";
import type { MappingAlgorithm } from "@libs/ui";
import { App, Drawer, theme } from "@libs/ui";
import { useCallback, useMemo, useState } from "react";
import { useAssistant } from "../hooks/useAssistant";
import { AgentListView } from "./AgentListView";
import { FileUploadArea } from "./FileUploadArea";
import "../index.css";

interface AssistantAppProps {
  store: AssistantStore;
  dark?: boolean;
  compact?: boolean;
}

export function AssistantApp({ store, dark, compact }: AssistantAppProps) {
  const state = useAssistant(store);
  const [input, setInput] = useState("");

  const algorithm: MappingAlgorithm[] = useMemo(() => {
    const algos: MappingAlgorithm[] = [];
    if (dark) algos.push(theme.darkAlgorithm);
    if (compact) algos.push(theme.compactAlgorithm);
    return algos;
  }, [dark, compact]);

  const promptItems = useMemo(
    () => [
      { key: "summarize", label: "总结当前页面", description: "基于业务上下文生成摘要" },
      { key: "risk", label: "分析风险点", description: "找出当前对象的异常和风险" },
      { key: "next", label: "推荐下一步", description: "给出可执行建议" },
    ],
    [],
  );

  const handleSend = useCallback(
    (val: string) => {
      setInput("");
      void store.sendMessage(val);
    },
    [store],
  );

  const handleSelectAgent = useCallback(
    (agentId: string) => {
      store.selectAgent(agentId);
    },
    [store],
  );

  const handleBack = useCallback(() => {
    store.switchView("agents");
    store.setState({ activeAgent: null });
  }, [store]);

  const handleAddFiles = useCallback(
    (files: File[]) => {
      void store.addFiles(files);
    },
    [store],
  );

  const handleRemoveFile = useCallback(
    (fileId: string) => {
      store.removeUploadedFile(fileId);
    },
    [store],
  );

  const drawerTitle =
    state.currentView === "chat" && state.activeAgent ? (
      <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
        <ArrowLeftOutlined onClick={handleBack} style={{ cursor: "pointer", fontSize: 16, color: "var(--ant-color-text-secondary)" }} />
        <span>{state.activeAgent.name}</span>
      </div>
    ) : (
      "AI Assistant"
    );

  return (
    <XProvider theme={{ algorithm }}>
      <App>
        <Drawer
          title={drawerTitle}
          placement="right"
          open={state.open}
          onCancel={() => store.close()}
          maskClosable={false}
          styles={{
            body: {
              padding: 0,
              display: "flex",
              flexDirection: "column",
            },
          }}
          extra={
            <Actions
              items={[{ key: "clear", label: "Clear" }]}
              onClick={({ key }) => {
                if (key === "clear") void store.clearMessages();
              }}
            />
          }
        >
          <div className="ai-assistant-chat" style={{ flex: 1, display: "flex", flexDirection: "column", minHeight: 0 }}>
            <main className="ai-assistant-messages" style={{ flex: 1, overflowY: "auto", padding: "12px" }}>
              {state.currentView === "agents" ? (
                <AgentListView agents={state.agents} onSelect={handleSelectAgent} />
              ) : state.messages.length === 0 ? (
                <div className="ai-assistant-empty">
                  <Welcome title="AI Assistant" description="选择一个提示开始，或直接输入你的问题。" variant="borderless" />
                  <Prompts
                    title="推荐问题"
                    items={promptItems}
                    onItemClick={({ data }) => {
                      if (typeof data.label === "string") handleSend(data.label);
                    }}
                  />
                </div>
              ) : (
                <Bubble.List
                  autoScroll
                  items={state.messages.map((m) => ({
                    key: m.id,
                    role: m.role === "user" ? "user" : "ai",
                    content: m.content,
                    placement: m.role === "user" ? "end" : "start",
                    className: "ai-assistant-message",
                    status: m.status === "error" ? "error" : m.status === "streaming" ? "updating" : "success",
                  }))}
                />
              )}
            </main>

            {/* 文件上传区 */}
            {state.currentView === "chat" && (
              <div style={{ padding: "0 12px" }}>
                <FileUploadArea
                  files={state.uploadedFiles}
                  onAddFiles={handleAddFiles}
                  onRemove={handleRemoveFile}
                  accept={store.configRef.fileUpload?.accept}
                  maxFiles={store.configRef.fileUpload?.maxFiles}
                />
              </div>
            )}

            <footer className="ai-assistant-footer" style={{ padding: "12px", borderTop: "1px solid var(--ant-color-split)" }}>
              <Sender
                value={input}
                loading={state.loading}
                placeholder="Message"
                onChange={setInput}
                onSubmit={handleSend}
                onCancel={() => store.setState({ loading: false })}
              />
            </footer>
          </div>
        </Drawer>
      </App>
    </XProvider>
  );
}

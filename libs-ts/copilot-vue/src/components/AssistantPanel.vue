<template>
  <el-drawer
    v-model="state.open"
    direction="rtl"
    :size="400"
    :with-header="true"
    :modal="false"
    @close="store.close()"
  >
    <template #header>
      <div class="drawer-header">
        <div v-if="state.currentView === 'chat' && state.activeAgent" class="drawer-title-with-back">
          <el-button type="primary" link @click="handleBack">
            ← {{ state.activeAgent.name }}
          </el-button>
        </div>
        <strong v-else>AI Assistant</strong>
        <div class="drawer-actions">
          <el-button type="primary" link @click="handleClear">Clear</el-button>
        </div>
      </div>
    </template>
    <div class="ai-assistant-body">
      <div class="ai-assistant-chat">
        <main class="ai-assistant-messages">
          <!-- Agent 列表视图 -->
          <AgentListView
            v-if="state.currentView === 'agents'"
            :agents="state.agents"
            @select="handleSelectAgent"
          />

          <!-- 空状态 -->
          <div v-else-if="state.messages.length === 0" class="ai-assistant-empty">
            <div class="ai-assistant-welcome">
              <h2 class="ai-assistant-welcome-title">AI Assistant</h2>
              <p class="ai-assistant-welcome-desc">选择一个提示开始，或直接输入你的问题。</p>
            </div>
            <div class="ai-assistant-prompts">
              <div
                v-for="prompt in prompts"
                :key="prompt.key"
                class="ai-assistant-prompt-item"
                @click="handlePrompt(prompt)"
              >
                <div class="ai-assistant-prompt-label">{{ prompt.label }}</div>
                <div class="ai-assistant-prompt-desc">{{ prompt.description }}</div>
              </div>
            </div>
          </div>

          <!-- 消息列表 -->
          <div v-else>
            <div
              v-for="msg in state.messages"
              :key="msg.id"
              :class="['ai-assistant-message', msg.role, getMessageStatusClass(msg.status)]"
            >
              <div class="message-bubble">{{ msg.content }}</div>
            </div>
            <div v-if="state.loading" class="ai-assistant-message assistant">
              <TypingIndicator />
            </div>
          </div>
        </main>

        <!-- 文件上传区 -->
        <div v-if="state.currentView === 'chat'" style="padding: 0 12px">
          <FileUploadArea
            :files="state.uploadedFiles"
            :max-files="store.configRef.fileUpload?.maxFiles"
            :accept="store.configRef.fileUpload?.accept"
            @add-files="handleAddFiles"
            @remove="handleRemoveFile"
          />
        </div>

        <footer class="ai-assistant-footer">
          <el-input
            v-model="input"
            placeholder="Message"
            :disabled="state.loading"
            :autosize="{ minRows: 1, maxRows: 4 }"
            type="textarea"
            resize="none"
            @keydown="handleKeyDown"
          >
            <template #append>
              <el-button
                v-if="!state.loading"
                type="primary"
                :disabled="!input.trim()"
                @click="handleSend"
              >
                Send
              </el-button>
              <el-button v-else @click="handleCancel">Cancel</el-button>
            </template>
          </el-input>
        </footer>
      </div>
    </div>
  </el-drawer>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import type { AssistantStore } from '@ai-copilot/core'
import { useAssistant } from '../useAssistant'
import AgentListView from './AgentListView.vue'
import FileUploadArea from './FileUploadArea.vue'
import TypingIndicator from './TypingIndicator.vue'
import '../index.css'

const props = defineProps<{
  store: AssistantStore
}>()

const state = useAssistant(props.store)
const input = ref('')

interface PromptItem {
  key: string
  label: string
  description: string
}

const prompts: PromptItem[] = [
  { key: 'summarize', label: '总结当前页面', description: '基于业务上下文生成摘要' },
  { key: 'risk', label: '分析风险点', description: '找出当前对象的异常和风险' },
  { key: 'next', label: '推荐下一步', description: '给出可执行建议' },
]

function getMessageStatusClass(status: string): string {
  if (status === 'error') return 'error'
  if (status === 'streaming') return 'streaming'
  return ''
}

function handleSend() {
  const val = input.value.trim()
  if (!val) return
  void props.store.sendMessage(val)
  input.value = ''
}

function handleKeyDown(e: KeyboardEvent) {
  if (e.key === 'Enter' && !e.shiftKey) {
    e.preventDefault()
    handleSend()
  }
}

function handleCancel() {
  props.store.setState({ loading: false })
}

function handlePrompt(prompt: PromptItem) {
  void props.store.sendMessage(prompt.label)
}

async function handleClear() {
  await props.store.clearMessages()
}

function handleSelectAgent(agentId: string) {
  props.store.selectAgent(agentId)
}

function handleBack() {
  props.store.switchView('agents')
  props.store.setState({ activeAgent: null })
}

function handleAddFiles(files: File[]) {
  void props.store.addFiles(files)
}

function handleRemoveFile(fileId: string) {
  props.store.removeUploadedFile(fileId)
}
</script>

<style scoped>
:deep(.el-drawer__body) {
  padding: 0;
  display: flex;
  flex-direction: column;
}

.drawer-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  width: 100%;
  padding-right: 20px;
}

.drawer-title-with-back {
  display: flex;
  align-items: center;
}

:deep(.el-input-group__append) {
  padding: 0 8px;
}
</style>

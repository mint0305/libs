<template>
  <div v-if="agents.length === 0" class="agent-list-empty">暂无可用 Agent</div>
  <div v-else class="agent-list">
    <el-card
      v-for="(agent, index) in agents"
      :key="agent.id"
      class="agent-card"
      shadow="hover"
      @click="$emit('select', agent.id)"
      :style="{ '--agent-color': getAgentColor(index) }"
    >
      <div class="agent-card-inner">
        <el-avatar :size="40" :style="{ backgroundColor: getAgentColor(index) }">
          {{ agent.name.charAt(0) }}
        </el-avatar>
        <div class="agent-info">
          <div class="agent-name">{{ agent.name }}</div>
          <div class="agent-desc">{{ agent.description }}</div>
        </div>
        <el-tag :type="statusType(agent.status)" size="small">{{ statusLabel(agent.status) }}</el-tag>
      </div>
    </el-card>
  </div>
</template>

<script setup lang="ts">
import type { AgentDefinition } from '@ai-copilot/core'

defineProps<{ agents: AgentDefinition[] }>()
defineEmits<{ select: [agentId: string] }>()

const AGENT_COLORS = ['#409eff', '#67c23a', '#e6a23c', '#f56c6c', '#909399', '#4f46e5']

function getAgentColor(index: number): string {
  return AGENT_COLORS[index % AGENT_COLORS.length]
}

function statusLabel(status: string): string {
  if (status === 'online') return '在线'
  if (status === 'idle') return '空闲'
  return '离线'
}

function statusType(status: string): string {
  if (status === 'online') return 'success'
  if (status === 'idle') return 'warning'
  return 'info'
}
</script>

<style scoped>
.agent-list {
  display: flex;
  flex-direction: column;
  gap: 12px;
  padding: 16px;
}

.agent-list-empty {
  text-align: center;
  color: #999;
  padding: 40px 16px;
}

.agent-card {
  cursor: pointer;
}

.agent-card:hover {
  border-color: var(--agent-color, #409eff);
}

.agent-card-inner {
  display: flex;
  align-items: center;
  gap: 12px;
}

.agent-info {
  flex: 1;
  min-width: 0;
}

.agent-name {
  font-size: 14px;
  font-weight: 500;
  color: #303133;
  margin-bottom: 2px;
}

.agent-desc {
  font-size: 12px;
  color: #909399;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
</style>

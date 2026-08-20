import type { AgentDefinition } from "@ai-copilot/core";
import { Avatar, Card, Tag } from "@libs/ui";
import "./AgentListView.css";

interface AgentListViewProps {
  agents: AgentDefinition[];
  onSelect: (agentId: string) => void;
}

const AGENT_COLORS = ["#409eff", "#67c23a", "#e6a23c", "#f56c6c", "#909399", "#4f46e5"];

function getAgentColor(index: number): string {
  return AGENT_COLORS[index % AGENT_COLORS.length];
}

function statusLabel(status: string): string {
  if (status === "online") return "在线";
  if (status === "idle") return "空闲";
  return "离线";
}

function statusColor(status: string): string {
  if (status === "online") return "success";
  if (status === "idle") return "warning";
  return "default";
}

export function AgentListView({ agents, onSelect }: AgentListViewProps) {
  if (agents.length === 0) {
    return <div className="agent-list-empty">暂无可用 Agent</div>;
  }

  return (
    <div className="agent-list">
      {agents.map((agent, index) => (
        <Card
          key={agent.id}
          className="agent-card"
          hoverable
          onClick={() => onSelect(agent.id)}
          style={{ "--agent-color": getAgentColor(index) } as React.CSSProperties}
        >
          <div className="agent-card-inner">
            <Avatar style={{ backgroundColor: getAgentColor(index) }} size={40}>
              {agent.name.charAt(0)}
            </Avatar>
            <div className="agent-info">
              <div className="agent-name">{agent.name}</div>
              <div className="agent-desc">{agent.description}</div>
            </div>
            <Tag color={statusColor(agent.status)}>{statusLabel(agent.status)}</Tag>
          </div>
        </Card>
      ))}
    </div>
  );
}

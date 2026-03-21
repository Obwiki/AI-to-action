export type RuntimeMode = "mock" | "live-readonly" | "prepare" | "mcp";
export type PlannerMode = "ai" | "rule";

export type ActionType =
  | "resolve_dns"
  | "get_account"
  | "get_balance"
  | "prepare_transfer"
  | "prepare_payment_request"
  | "score_risk"
  | "emit_event";

export interface WorkflowStep {
  id: string;
  type: ActionType;
  params: Record<string, unknown>;
  dependsOn?: string[];
  condition?: string;
}

export interface ActionPlan {
  id: string;
  goal: string;
  source: "ai" | "rule" | "manual";
  steps: WorkflowStep[];
}

export interface ValidationIssue {
  code: string;
  message: string;
  stepId?: string;
}

export interface ValidationResult {
  valid: boolean;
  errors: ValidationIssue[];
  warnings: ValidationIssue[];
}

export interface RuntimeEvent {
  id: string;
  type: string;
  timestamp: string;
  workflowId?: string;
  stepId?: string;
  payload: Record<string, unknown>;
}

export interface StepResult {
  stepId: string;
  status: "executed" | "failed" | "skipped";
  startedAt: string;
  finishedAt: string;
  output?: Record<string, unknown>;
  error?: { code: string; message: string; };
}

export interface RuntimeResult {
  workflowId: string;
  status: "completed" | "failed";
  mode: RuntimeMode;
  plan: ActionPlan;
  validation: ValidationResult;
  steps: StepResult[];
  events: RuntimeEvent[];
}

export interface RuntimePolicy {
  dryRunOnly: boolean;
  maxTransferAmount: number;
  minTrustScore: number;
  allowMcpExecution: boolean;
}

export interface RuntimeConfig {
  mode: RuntimeMode;
  plannerMode: PlannerMode;
  logLevel: string;
  policy: RuntimePolicy;
  ton: {
    network: "mainnet" | "testnet";
    toncenterApiBase: string;
    toncenterApiKey?: string;
    tonapiBase: string;
    useToncenter: boolean;
  };
  mcp: {
    enabled: boolean;
    mode: "http" | "stdio";
    httpUrl: string;
    command: string;
    args: string[];
  };
  app: {
    url: string;
    name: string;
    iconUrl: string;
    tonconnectManifestUrl: string;
    tonPaySuccessUrl?: string;
    tonPayFailUrl?: string;
  };
  ai: {
    openAiApiKey?: string;
    model: string;
  };
  defaults: {
    senderAddress?: string;
    recipientAddress?: string;
  };
}

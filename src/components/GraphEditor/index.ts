import { QuestRootNode } from './QuestRootNode';
import { StageNode } from './StageNode';
import { ObjectiveNode } from './ObjectiveNode';
import { RewardNode } from './RewardNode';
import { ConditionNode } from './ConditionNode';
import { TriggerNode } from './TriggerNode';
import { DialogNode } from './DialogNode';

// Re-export for consumers
export {
  QuestRootNode,
  StageNode,
  ObjectiveNode,
  RewardNode,
  ConditionNode,
  TriggerNode,
  DialogNode,
};

// Node type mapping for React Flow
export const nodeTypes = {
  questRoot: QuestRootNode,
  stage: StageNode,
  objective: ObjectiveNode,
  reward: RewardNode,
  condition: ConditionNode,
  trigger: TriggerNode,
  dialog: DialogNode,
};

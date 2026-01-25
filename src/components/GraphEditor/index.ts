import { QuestRootNode } from './QuestRootNode';
import { StageNode } from './StageNode';
import { ObjectiveNode } from './ObjectiveNode';
import { RewardNode } from './RewardNode';
import { ConditionNode } from './ConditionNode';
import { TriggerNode } from './TriggerNode';
import { DialogNode } from './DialogNode';
import { CommentNode } from './CommentNode';
import { QuestSuccessNode } from './QuestSuccessNode';
import { QuestFailureNode } from './QuestFailureNode';
import { ReputationNode } from './ReputationNode';

// Re-export for consumers
export {
  QuestRootNode,
  StageNode,
  ObjectiveNode,
  RewardNode,
  ConditionNode,
  TriggerNode,
  DialogNode,
  CommentNode,
  QuestSuccessNode,
  QuestFailureNode,
  ReputationNode,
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
  comment: CommentNode,
  questSuccess: QuestSuccessNode,
  questFailure: QuestFailureNode,
  reputation: ReputationNode,
};

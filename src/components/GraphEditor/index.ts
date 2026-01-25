export { QuestRootNode } from './QuestRootNode';
export { StageNode } from './StageNode';
export { ObjectiveNode } from './ObjectiveNode';
export { RewardNode } from './RewardNode';
export { ConditionNode } from './ConditionNode';
export { TriggerNode } from './TriggerNode';
export { DialogNode } from './DialogNode';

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

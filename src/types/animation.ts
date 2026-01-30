/**
 * Animation configuration types for NPC Designer WebUI.
 * 
 * These types mirror the Java models in 04-framework-npc for
 * animation and sound synchronization.
 * 
 * @see SF-NPC-041: NPC Audio Integration
 * @see IMPL-PLAN-2026-Q1-NPC-QUEST-ANIMATION: Phase 7
 */

/**
 * Animation triggers that can fire NPC animations.
 * Must match AnimationTrigger enum in NPCAnimationBehavior.java
 */
export type AnimationTrigger =
  // Lifecycle triggers
  | 'ON_SPAWN'
  | 'ON_DESPAWN'
  | 'ON_DEATH'
  
  // Interaction triggers
  | 'ON_INTERACT'
  | 'ON_PLAYER_APPROACH'
  | 'ON_FIRST_MEET'
  | 'ON_GREETING'
  
  // Dialogue triggers
  | 'ON_DIALOGUE_START'
  | 'ON_DIALOGUE_END'
  | 'ON_DIALOGUE_ABANDON'
  | 'ON_DIALOGUE_CHOICE'
  | 'ON_DIALOGUE_LINE'
  
  // Quest triggers
  | 'ON_QUEST_OFFER'
  | 'ON_QUEST_ACCEPT'
  | 'ON_QUEST_COMPLETE'
  | 'ON_QUEST_TURN_IN'
  | 'ON_QUEST_FAIL'
  
  // Trade triggers
  | 'ON_TRADE_START'
  | 'ON_TRADE_COMPLETE'
  | 'ON_TRADE_CANCEL'
  
  // Combat triggers
  | 'ON_COMBAT_START'
  | 'ON_COMBAT_END'
  | 'ON_DAMAGE_TAKEN'
  | 'ON_DAMAGE_DEALT'
  | 'ON_BECOME_HOSTILE'
  | 'ON_BECOME_FRIENDLY'
  
  // Movement triggers
  | 'ON_MOVEMENT_START'
  | 'ON_MOVEMENT_STOP'
  | 'ON_WAYPOINT_REACHED'
  | 'ON_MOVEMENT_MODE_CHANGE'
  
  // Social triggers
  | 'ON_AFFINITY_CHANGE'
  
  // Environment triggers
  | 'TIME_OF_DAY'
  | 'RANDOM';

/**
 * Trigger category for UI grouping.
 */
export type TriggerCategory =
  | 'LIFECYCLE'
  | 'INTERACTION'
  | 'DIALOGUE'
  | 'QUEST'
  | 'TRADE'
  | 'COMBAT'
  | 'MOVEMENT'
  | 'SOCIAL'
  | 'ENVIRONMENT';

/**
 * Information about an animation trigger for UI display.
 */
export interface TriggerInfo {
  trigger: AnimationTrigger;
  displayName: string;
  description: string;
  category: TriggerCategory;
}

/**
 * Information about a single animation from a model.
 */
export interface AnimationInfo {
  animationId: string;
  displayName: string;
  durationMs: number;
  loop: boolean;
  hasSound: boolean;
  soundEventId?: string;
}

/**
 * Information about an animation set from a model.
 */
export interface AnimationSetInfo {
  animationSetId: string;
  displayName: string;
  animations: AnimationInfo[];
}

/**
 * Synchronized animation and sound configuration.
 */
export interface SynchronizedAnimationSound {
  animationId: string | null;
  soundEventId: string | null;
  trigger: AnimationTrigger;
  soundVolume: number;
  soundPitchVariation: number;
  interruptible: boolean;
  cooldownMs: number;
}

/**
 * NPC animation behavior configuration.
 */
export interface NPCAnimationBehavior {
  autoDiscoverAnimations: boolean;
  preferredAnimationSet?: string;
  triggerMap: Record<AnimationTrigger, SynchronizedAnimationSound[]>;
}

/**
 * Response from the model animations API endpoint.
 */
export interface ModelAnimationsResponse {
  modelId: string;
  animationSets: AnimationSetInfo[];
  defaultSetId?: string;
}

/**
 * Trigger configuration group for UI.
 */
export interface TriggerGroup {
  category: TriggerCategory;
  displayName: string;
  triggers: TriggerInfo[];
}

/**
 * Create an empty animation config.
 */
export const createEmptyAnimationConfig = (
  trigger: AnimationTrigger
): SynchronizedAnimationSound => ({
  animationId: null,
  soundEventId: null,
  trigger,
  soundVolume: 1.0,
  soundPitchVariation: 0.1,
  interruptible: true,
  cooldownMs: 0,
});

/**
 * Create default NPC animation behavior.
 */
export const createDefaultAnimationBehavior = (): NPCAnimationBehavior => ({
  autoDiscoverAnimations: true,
  preferredAnimationSet: undefined,
  triggerMap: {} as Record<AnimationTrigger, SynchronizedAnimationSound[]>,
});

/**
 * All trigger categories with display names.
 */
export const TRIGGER_CATEGORIES: Record<TriggerCategory, string> = {
  LIFECYCLE: 'Lifecycle',
  INTERACTION: 'Interaction',
  DIALOGUE: 'Dialogue',
  QUEST: 'Quest',
  TRADE: 'Trade',
  COMBAT: 'Combat',
  MOVEMENT: 'Movement',
  SOCIAL: 'Social',
  ENVIRONMENT: 'Environment',
};

/**
 * All animation triggers grouped by category.
 */
export const TRIGGER_GROUPS: TriggerGroup[] = [
  {
    category: 'LIFECYCLE',
    displayName: 'Lifecycle',
    triggers: [
      { trigger: 'ON_SPAWN', displayName: 'On Spawn', description: 'When NPC spawns into the world', category: 'LIFECYCLE' },
      { trigger: 'ON_DESPAWN', displayName: 'On Despawn', description: 'When NPC despawns', category: 'LIFECYCLE' },
      { trigger: 'ON_DEATH', displayName: 'On Death', description: 'When NPC dies', category: 'LIFECYCLE' },
    ],
  },
  {
    category: 'INTERACTION',
    displayName: 'Interaction',
    triggers: [
      { trigger: 'ON_INTERACT', displayName: 'On Interact', description: 'When player interacts with NPC', category: 'INTERACTION' },
      { trigger: 'ON_PLAYER_APPROACH', displayName: 'On Approach', description: 'When player approaches NPC', category: 'INTERACTION' },
      { trigger: 'ON_FIRST_MEET', displayName: 'On First Meet', description: 'First time player meets NPC', category: 'INTERACTION' },
      { trigger: 'ON_GREETING', displayName: 'On Greeting', description: 'NPC greets player', category: 'INTERACTION' },
    ],
  },
  {
    category: 'DIALOGUE',
    displayName: 'Dialogue',
    triggers: [
      { trigger: 'ON_DIALOGUE_START', displayName: 'Dialogue Start', description: 'When dialogue begins', category: 'DIALOGUE' },
      { trigger: 'ON_DIALOGUE_END', displayName: 'Dialogue End', description: 'When dialogue ends normally', category: 'DIALOGUE' },
      { trigger: 'ON_DIALOGUE_ABANDON', displayName: 'Dialogue Abandon', description: 'When player abandons dialogue', category: 'DIALOGUE' },
      { trigger: 'ON_DIALOGUE_CHOICE', displayName: 'Dialogue Choice', description: 'When player makes a choice', category: 'DIALOGUE' },
      { trigger: 'ON_DIALOGUE_LINE', displayName: 'Dialogue Line', description: 'When NPC speaks a line', category: 'DIALOGUE' },
    ],
  },
  {
    category: 'QUEST',
    displayName: 'Quest',
    triggers: [
      { trigger: 'ON_QUEST_OFFER', displayName: 'Quest Offer', description: 'When NPC offers a quest', category: 'QUEST' },
      { trigger: 'ON_QUEST_ACCEPT', displayName: 'Quest Accept', description: 'When player accepts quest', category: 'QUEST' },
      { trigger: 'ON_QUEST_COMPLETE', displayName: 'Quest Complete', description: 'When quest is completed', category: 'QUEST' },
      { trigger: 'ON_QUEST_TURN_IN', displayName: 'Quest Turn In', description: 'When player turns in quest', category: 'QUEST' },
      { trigger: 'ON_QUEST_FAIL', displayName: 'Quest Fail', description: 'When quest fails', category: 'QUEST' },
    ],
  },
  {
    category: 'TRADE',
    displayName: 'Trade',
    triggers: [
      { trigger: 'ON_TRADE_START', displayName: 'Trade Start', description: 'When trade begins', category: 'TRADE' },
      { trigger: 'ON_TRADE_COMPLETE', displayName: 'Trade Complete', description: 'When trade completes', category: 'TRADE' },
      { trigger: 'ON_TRADE_CANCEL', displayName: 'Trade Cancel', description: 'When trade is cancelled', category: 'TRADE' },
    ],
  },
  {
    category: 'COMBAT',
    displayName: 'Combat',
    triggers: [
      { trigger: 'ON_COMBAT_START', displayName: 'Combat Start', description: 'When combat begins', category: 'COMBAT' },
      { trigger: 'ON_COMBAT_END', displayName: 'Combat End', description: 'When combat ends', category: 'COMBAT' },
      { trigger: 'ON_DAMAGE_TAKEN', displayName: 'Damage Taken', description: 'When NPC takes damage', category: 'COMBAT' },
      { trigger: 'ON_DAMAGE_DEALT', displayName: 'Damage Dealt', description: 'When NPC deals damage', category: 'COMBAT' },
      { trigger: 'ON_BECOME_HOSTILE', displayName: 'Become Hostile', description: 'When NPC becomes hostile', category: 'COMBAT' },
      { trigger: 'ON_BECOME_FRIENDLY', displayName: 'Become Friendly', description: 'When NPC becomes friendly', category: 'COMBAT' },
    ],
  },
  {
    category: 'MOVEMENT',
    displayName: 'Movement',
    triggers: [
      { trigger: 'ON_MOVEMENT_START', displayName: 'Movement Start', description: 'When NPC starts moving', category: 'MOVEMENT' },
      { trigger: 'ON_MOVEMENT_STOP', displayName: 'Movement Stop', description: 'When NPC stops moving', category: 'MOVEMENT' },
      { trigger: 'ON_WAYPOINT_REACHED', displayName: 'Waypoint Reached', description: 'When NPC reaches waypoint', category: 'MOVEMENT' },
      { trigger: 'ON_MOVEMENT_MODE_CHANGE', displayName: 'Mode Change', description: 'When movement mode changes', category: 'MOVEMENT' },
    ],
  },
  {
    category: 'SOCIAL',
    displayName: 'Social',
    triggers: [
      { trigger: 'ON_AFFINITY_CHANGE', displayName: 'Affinity Change', description: 'When relationship changes', category: 'SOCIAL' },
    ],
  },
  {
    category: 'ENVIRONMENT',
    displayName: 'Environment',
    triggers: [
      { trigger: 'TIME_OF_DAY', displayName: 'Time of Day', description: 'Based on in-game time', category: 'ENVIRONMENT' },
      { trigger: 'RANDOM', displayName: 'Random', description: 'Random periodic trigger', category: 'ENVIRONMENT' },
    ],
  },
];

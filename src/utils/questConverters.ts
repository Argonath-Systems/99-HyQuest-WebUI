/**
 * Quest Format Converters
 * 
 * Utilities for converting external quest formats (CustomNPCs, BetterQuesting)
 * to HyQuest internal format for import functionality.
 */

import type { Node, Edge } from '@xyflow/react';

interface ConvertedQuest {
  nodes: Node[];
  edges: Edge[];
  metadata: {
    title: string;
    description?: string;
    type?: string;
    category?: string;
    tags?: string[];
    sourceFormat?: string;
  };
}

/**
 * Generate unique node ID
 */
const generateNodeId = (prefix: string) => `${prefix}_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;

/**
 * Convert CustomNPCs quest format to HyQuest format
 * 
 * CustomNPCs format structure:
 * {
 *   "QuestTitle": "Quest Name",
 *   "QuestText": "Description",
 *   "QuestCategory": 0,
 *   "CompleteText": "Completion message",
 *   "Tasks": [{ "Type": "dialog|kill|item", "Target": "...", "Amount": 1 }],
 *   "Rewards": { "Items": [...], "Experience": 100 }
 * }
 */
export const convertCustomNPCsQuest = (json: Record<string, unknown>): ConvertedQuest => {
  console.log("Converting CustomNPCs quest:", json);
  
  const nodes: Node[] = [];
  const edges: Edge[] = [];
  
  // Create root node
  const rootId = generateNodeId('root');
  const title = (json.QuestTitle as string) || 'Imported Quest';
  const description = (json.QuestText as string) || '';
  
  nodes.push({
    id: rootId,
    type: 'questRoot',
    position: { x: 100, y: 200 },
    data: {
      label: title,
      config: { frequency: 'ONCE', cooldown: 0 }
    }
  });
  
  let lastNodeId = rootId;
  const yOffset = 200;
  
  // Convert tasks to objective nodes
  const tasks = (json.Tasks as Array<Record<string, unknown>>) || [];
  tasks.forEach((task, index) => {
    const taskType = (task.Type as string) || 'dialog';
    const target = (task.Target as string) || 'unknown';
    const amount = (task.Amount as number) || 1;
    
    const nodeId = generateNodeId('obj');
    
    // Map CustomNPCs task types to HyQuest objective types
    let hyquestType = 'interact';
    if (taskType === 'kill' || taskType === 'Kill') hyquestType = 'kill';
    else if (taskType === 'item' || taskType === 'Item') hyquestType = 'gather';
    else if (taskType === 'dialog' || taskType === 'Dialog') hyquestType = 'interact';
    else if (taskType === 'location' || taskType === 'Location') hyquestType = 'explore';
    
    nodes.push({
      id: nodeId,
      type: 'objective',
      position: { x: 350 + (index * 250), y: yOffset },
      data: {
        label: `Task ${index + 1}: ${target}`,
        config: {
          type: hyquestType,
          target: target,
          count: amount
        }
      }
    });
    
    edges.push({
      id: `edge_${lastNodeId}_${nodeId}`,
      source: lastNodeId,
      target: nodeId,
      type: 'smoothstep'
    });
    
    lastNodeId = nodeId;
  });
  
  // Convert rewards
  const rewards = json.Rewards as Record<string, unknown> | undefined;
  if (rewards) {
    const rewardId = generateNodeId('reward');
    const items = (rewards.Items as unknown[]) || [];
    const experience = (rewards.Experience as number) || 0;
    
    nodes.push({
      id: rewardId,
      type: 'reward',
      position: { x: 350 + (tasks.length * 250), y: yOffset },
      data: {
        label: 'Quest Rewards',
        config: {
          experience: experience,
          items: items.length,
          description: `${experience} XP, ${items.length} items`
        }
      }
    });
    
    edges.push({
      id: `edge_${lastNodeId}_${rewardId}`,
      source: lastNodeId,
      target: rewardId,
      type: 'smoothstep'
    });
    
    lastNodeId = rewardId;
  }
  
  // Add success node
  const successId = generateNodeId('success');
  nodes.push({
    id: successId,
    type: 'questSuccess',
    position: { x: 350 + ((tasks.length + 1) * 250), y: yOffset },
    data: {
      label: 'Quest Complete',
      config: {}
    }
  });
  
  edges.push({
    id: `edge_${lastNodeId}_${successId}`,
    source: lastNodeId,
    target: successId,
    type: 'smoothstep'
  });
  
  return {
    nodes,
    edges,
    metadata: {
      title,
      description,
      type: 'STATIC',
      category: 'IMPORTED',
      tags: ['imported', 'customnpcs'],
      sourceFormat: 'CustomNPCs'
    }
  };
};

/**
 * Convert BetterQuesting quest format to HyQuest format
 * 
 * BetterQuesting format structure:
 * {
 *   "name": "Quest Name",
 *   "description": "Quest description",
 *   "questID": 123,
 *   "tasks": [{ "taskID": 0, "type": "bq_standard:retrieval", "items": [...] }],
 *   "rewards": [{ "rewardID": 0, "type": "bq_standard:item", "items": [...] }],
 *   "preRequisites": [122]
 * }
 */
export const convertBetterQuestingQuest = (json: Record<string, unknown>): ConvertedQuest => {
  console.log("Converting BetterQuesting quest:", json);
  
  const nodes: Node[] = [];
  const edges: Edge[] = [];
  
  // Extract quest properties - BetterQuesting can have properties nested under properties.betterquesting
  const props = json.properties as Record<string, unknown> | undefined;
  const bqProps = props?.betterquesting as Record<string, unknown> | undefined;
  
  // Try multiple field names for title (BetterQuesting uses 'name', sometimes nested)
  const name = (json.name as string) || 
               (bqProps?.name as string) || 
               (props?.name as string) || 
               'Imported Quest';
  
  // Try multiple field names for description (BetterQuesting uses 'desc')
  const description = (json.desc as string) || 
                      (json.description as string) || 
                      (bqProps?.desc as string) ||
                      (props?.desc as string) || 
                      '';
  
  // Create root node
  const rootId = generateNodeId('root');
  nodes.push({
    id: rootId,
    type: 'questRoot',
    position: { x: 100, y: 200 },
    data: {
      label: name,
      config: { frequency: 'ONCE', cooldown: 0 }
    }
  });
  
  let lastNodeId = rootId;
  let xOffset = 350;
  
  // Convert tasks
  const tasks = (json.tasks as Record<string, Record<string, unknown>>) || {};
  const taskEntries = Object.entries(tasks);
  
  // Create a stage node for the quest
  if (taskEntries.length > 0) {
    const stageId = generateNodeId('stage');
    nodes.push({
      id: stageId,
      type: 'stage',
      position: { x: xOffset, y: 200 },
      data: {
        label: 'Complete Objectives',
        config: { description: `Complete all ${taskEntries.length} objectives` }
      }
    });
    
    edges.push({
      id: `edge_${rootId}_${stageId}`,
      source: rootId,
      target: stageId,
      type: 'smoothstep'
    });
    
    xOffset += 250;
    
    // Convert each task to an objective
    taskEntries.forEach(([taskKey, task], index) => {
      // BetterQuesting uses taskID for the type (e.g., 'bq_standard:retrieval')
      const taskID = (task.taskID as string) || '';
      const bqType = (task.type as string) || taskID || 'bq_standard:checkbox';
      
      // Map BetterQuesting types to HyQuest types
      // Check both taskID and type fields for type identification
      const typeString = `${taskID} ${bqType}`.toLowerCase();
      let hyquestType = 'interact';
      if (typeString.includes('retrieval') || typeString.includes('item')) hyquestType = 'gather';
      else if (typeString.includes('hunt') || typeString.includes('kill')) hyquestType = 'kill';
      else if (typeString.includes('location')) hyquestType = 'explore';
      else if (typeString.includes('craft')) hyquestType = 'gather';
      
      const items = (task.requiredItems as unknown[]) || (task.items as unknown[]) || [];
      const count = items.length > 0 ? 1 : (task.required as number) || (task.count as number) || 1;
      const target = (task.target as string) || (task.item as string) || `task_${taskKey}`;
      
      const nodeId = generateNodeId('obj');
      nodes.push({
        id: nodeId,
        type: 'objective',
        position: { x: xOffset, y: 100 + (index * 100) },
        data: {
          label: `Objective ${index + 1}`,
          config: {
            type: hyquestType,
            target: target,
            count: count
          }
        }
      });
      
      edges.push({
        id: `edge_${stageId}_${nodeId}`,
        source: stageId,
        target: nodeId,
        type: 'smoothstep'
      });
      
      lastNodeId = nodeId;
    });
    
    xOffset += 250;
  }
  
  // Convert rewards
  const rewards = (json.rewards as Record<string, Record<string, unknown>>) || {};
  const rewardEntries = Object.entries(rewards);
  
  if (rewardEntries.length > 0) {
    const rewardId = generateNodeId('reward');
    const totalItems = rewardEntries.reduce((sum, [, reward]) => {
      const items = (reward.items as unknown[]) || [];
      return sum + items.length;
    }, 0);
    
    nodes.push({
      id: rewardId,
      type: 'reward',
      position: { x: xOffset, y: 200 },
      data: {
        label: 'Quest Rewards',
        config: {
          items: totalItems,
          description: `${rewardEntries.length} reward(s)`
        }
      }
    });
    
    // Connect from all objectives to reward
    const objectiveNodes = nodes.filter(n => n.type === 'objective');
    if (objectiveNodes.length > 0) {
      objectiveNodes.forEach(obj => {
        edges.push({
          id: `edge_${obj.id}_${rewardId}`,
          source: obj.id,
          target: rewardId,
          type: 'smoothstep'
        });
      });
    } else {
      edges.push({
        id: `edge_${lastNodeId}_${rewardId}`,
        source: lastNodeId,
        target: rewardId,
        type: 'smoothstep'
      });
    }
    
    lastNodeId = rewardId;
    xOffset += 250;
  }
  
  // Add success node
  const successId = generateNodeId('success');
  nodes.push({
    id: successId,
    type: 'questSuccess',
    position: { x: xOffset, y: 200 },
    data: {
      label: 'Quest Complete',
      config: {}
    }
  });
  
  edges.push({
    id: `edge_${lastNodeId}_${successId}`,
    source: lastNodeId,
    target: successId,
    type: 'smoothstep'
  });
  
  return {
    nodes,
    edges,
    metadata: {
      title: name,
      description,
      type: 'STATIC',
      category: 'IMPORTED',
      tags: ['imported', 'betterquesting'],
      sourceFormat: 'BetterQuesting'
    }
  };
};

/**
 * Auto-detect quest format and convert appropriately
 */
export const autoConvertQuest = (json: Record<string, unknown>): ConvertedQuest | null => {
  // Detect CustomNPCs format
  if (json.QuestTitle !== undefined || json.QuestText !== undefined || json.Tasks !== undefined) {
    return convertCustomNPCsQuest(json);
  }
  
  // Detect BetterQuesting format
  if (json.questID !== undefined || json.tasks !== undefined || json.rewards !== undefined) {
    return convertBetterQuestingQuest(json);
  }
  
  // Detect BetterQuesting with properties wrapper
  if (json.properties !== undefined && typeof json.properties === 'object') {
    return convertBetterQuestingQuest(json);
  }
  
  console.warn('Unknown quest format, cannot auto-convert:', json);
  return null;
};

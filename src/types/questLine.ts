export interface QuestLineItem {
  id: string;
  title: string;
  description?: string;
  questIds: string[];
  sequential?: boolean; // If true, quests must be completed in order
}

export interface QuestLineCollection {
  questLines: QuestLineItem[];
}

export const createEmptyQuestLine = (): QuestLineItem => ({
  id: `questline_${Date.now()}`,
  title: 'New Quest Line',
  description: '',
  questIds: [],
  sequential: false,
});

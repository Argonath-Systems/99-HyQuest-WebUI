import { useState } from 'react';
import {
  Modal,
  TextInput,
  Textarea,
  Select,
  NumberInput,
  Stack,
  Button,
  Group,
  MultiSelect,
} from '@mantine/core';
import type { QuestMetadata } from '../api/generated';

interface QuestMetadataEditorProps {
  opened: boolean;
  onClose: () => void;
  metadata: QuestMetadata | null;
  onSave: (metadata: QuestMetadata) => void;
}

const QUEST_TYPES = [
  { value: 'STATIC', label: 'Static' },
  { value: 'PROCEDURAL', label: 'Procedural' },
  { value: 'DAILY', label: 'Daily' },
  { value: 'WEEKLY', label: 'Weekly' },
  { value: 'SEASONAL', label: 'Seasonal' },
];

const QUEST_CATEGORIES = [
  { value: 'MAIN', label: 'Main Story' },
  { value: 'SIDE', label: 'Side Quest' },
  { value: 'BOUNTY', label: 'Bounty' },
  { value: 'EXPLORATION', label: 'Exploration' },
  { value: 'CRAFTING', label: 'Crafting' },
  { value: 'COMBAT', label: 'Combat' },
  { value: 'SOCIAL', label: 'Social' },
];

const TAG_OPTIONS = [
  'pvp',
  'pve',
  'solo',
  'group',
  'dungeon',
  'world',
  'raid',
  'gathering',
  'mining',
  'fishing',
  'hunting',
  'boss',
  'timed',
  'repeatable',
];

export const QuestMetadataEditor = ({
  opened,
  onClose,
  metadata,
  onSave,
}: QuestMetadataEditorProps) => {
  // Initialize directly from metadata prop
  const initialData: QuestMetadata = metadata || {
    title: '',
    description: '',
    category: '',
    type: 'STATIC',
    isDraft: true,
  };
  
  const [formData, setFormData] = useState<QuestMetadata>(initialData);

  const handleSubmit = () => {
    onSave(formData);
    onClose();
  };

  return (
    <Modal
      opened={opened}
      onClose={onClose}
      title="Quest Metadata"
      size="lg"
      centered
    >
      <Stack gap="md">
        <TextInput
          label="Quest Title"
          placeholder="Enter quest title..."
          required
          value={formData.title || ''}
          onChange={(e) => setFormData({ ...formData, title: e.currentTarget.value })}
        />

        <Textarea
          label="Description"
          placeholder="Enter quest description..."
          minRows={3}
          value={formData.description || ''}
          onChange={(e) =>
            setFormData({ ...formData, description: e.currentTarget.value })
          }
        />

        <Select
          label="Quest Type"
          data={QUEST_TYPES}
          value={formData.type || 'STATIC'}
          onChange={(value) =>
            setFormData({ ...formData, type: value || 'STATIC' })
          }
        />

        <Select
          label="Category"
          data={QUEST_CATEGORIES}
          placeholder="Select category..."
          value={formData.category || ''}
          onChange={(value) =>
            setFormData({ ...formData, category: value || '' })
          }
          clearable
        />

        <NumberInput
          label="Minimum Level"
          placeholder="Minimum player level..."
          min={1}
          max={100}
          value={formData.minLevel || 1}
          onChange={(value) =>
            setFormData({ ...formData, minLevel: value as number })
          }
        />

        <NumberInput
          label="Maximum Level"
          placeholder="Maximum player level..."
          min={1}
          max={100}
          value={formData.maxLevel || 100}
          onChange={(value) =>
            setFormData({ ...formData, maxLevel: value as number })
          }
        />

        <MultiSelect
          label="Tags"
          placeholder="Select tags..."
          data={TAG_OPTIONS}
          value={formData.tags || []}
          onChange={(value) => setFormData({ ...formData, tags: value })}
          searchable
          clearable
        />

        <Group justify="flex-end" mt="md">
          <Button variant="subtle" onClick={onClose}>
            Cancel
          </Button>
          <Button color="gold" onClick={handleSubmit}>
            Save Metadata
          </Button>
        </Group>
      </Stack>
    </Modal>
  );
};

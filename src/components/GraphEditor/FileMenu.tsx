import { Menu, ActionIcon, Divider } from '@mantine/core';
import { IconFile, IconFolderOpen, IconFileImport, IconFileExport, IconDeviceFloppy, IconFilePlus } from '@tabler/icons-react';

interface FileMenuProps {
  onNew: () => void;
  onImport: () => void;
  onExport: () => void;
  hasUnsavedChanges: boolean;
}

export const FileMenu = ({ onNew, onImport, onExport, hasUnsavedChanges }: FileMenuProps) => {
  return (
    <Menu shadow="md" width={200}>
      <Menu.Target>
        <ActionIcon
          variant="filled"
          color="gold"
          size="lg"
          aria-label="File menu"
          style={{
            position: 'absolute',
            top: 16,
            left: 16,
            zIndex: 5,
          }}
        >
          <IconFile size={20} />
        </ActionIcon>
      </Menu.Target>

      <Menu.Dropdown>
        <Menu.Label>File</Menu.Label>
        <Menu.Item leftSection={<IconFilePlus size={16} />} onClick={onNew}>
          New Quest
        </Menu.Item>
        <Menu.Item leftSection={<IconFolderOpen size={16} />} disabled>
          Open...
        </Menu.Item>
        
        <Divider />
        
        <Menu.Item leftSection={<IconFileImport size={16} />} onClick={onImport}>
          Import JSON
        </Menu.Item>
        <Menu.Item leftSection={<IconFileExport size={16} />} onClick={onExport}>
          Export JSON
        </Menu.Item>
        
        <Divider />
        
        <Menu.Item 
          leftSection={<IconDeviceFloppy size={16} />} 
          disabled={!hasUnsavedChanges}
        >
          Save
        </Menu.Item>
      </Menu.Dropdown>
    </Menu>
  );
};

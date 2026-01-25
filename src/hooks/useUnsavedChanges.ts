import { useEffect, useState, useCallback } from 'react';
import { useBlocker } from 'react-router-dom';
import { modals } from '@mantine/modals';

export interface UseUnsavedChangesOptions {
  when: boolean;
  message?: string;
  onSave?: () => Promise<void> | void;
  onDiscard?: () => void;
}

/**
 * Hook to track unsaved changes and prompt user before navigation
 */
export function useUnsavedChanges({
  when,
  message = 'You have unsaved changes. Do you want to save before leaving?',
  onSave,
  onDiscard,
}: UseUnsavedChangesOptions) {
  const [isDirty, setIsDirty] = useState(false);

  // Track dirty state
  useEffect(() => {
    setIsDirty(when);
  }, [when]);

  // Block navigation when dirty
  const blocker = useBlocker(
    ({ currentLocation, nextLocation }) =>
      isDirty && currentLocation.pathname !== nextLocation.pathname
  );

  // Show confirmation modal when navigation is blocked
  useEffect(() => {
    if (blocker.state === 'blocked') {
      modals.openConfirmModal({
        title: 'Unsaved Changes',
        children: message,
        labels: { confirm: 'Save', cancel: "Don't Save" },
        confirmProps: { color: 'gold' },
        onConfirm: async () => {
          if (onSave) {
            await onSave();
          }
          blocker.proceed();
        },
        onCancel: () => {
          if (onDiscard) {
            onDiscard();
          }
          blocker.proceed();
        },
        closeOnCancel: false,
        closeOnConfirm: false,
      });
    }
  }, [blocker, message, onSave, onDiscard]);

  // Browser beforeunload event
  useEffect(() => {
    const handleBeforeUnload = (e: BeforeUnloadEvent) => {
      if (isDirty) {
        e.preventDefault();
        e.returnValue = '';
      }
    };

    window.addEventListener('beforeunload', handleBeforeUnload);
    return () => window.removeEventListener('beforeunload', handleBeforeUnload);
  }, [isDirty]);

  const markClean = useCallback(() => {
    setIsDirty(false);
  }, []);

  const markDirty = useCallback(() => {
    setIsDirty(true);
  }, []);

  return {
    isDirty,
    markClean,
    markDirty,
  };
}

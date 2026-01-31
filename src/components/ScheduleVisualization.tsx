import React, { useState, useMemo, useCallback } from 'react';

/**
 * Schedule Visualization Component
 * 
 * Visual timeline editor for NPC daily schedules. Displays activities
 * across a 24-hour timeline with drag-and-drop support for editing.
 * 
 * Features:
 * - 24-hour timeline with hour markers
 * - Activity blocks with color coding by type
 * - Drag-and-drop activity repositioning
 * - Click to edit activity details
 * - Zoom and pan controls
 * - Multiple schedule view (compare different days)
 * 
 * Specification Reference:
 * - SF-NPC-039: NPC Daily Schedule System
 * - IMPL-PLAN-2026-Q1-NPC-QUEST-ANIMATION: Phase 7
 * 
 * @author Argonath Systems Team
 * @version 1.0.0
 * @since 2026-01-31
 */

// ============================================================================
// Types
// ============================================================================

export interface ScheduleActivity {
  id: string;
  name: string;
  startHour: number; // 0-24 (can go past midnight)
  endHour: number;
  type: ActivityType;
  location?: string;
  description?: string;
  conditions?: string[];
  priority?: number;
}

export type ActivityType = 
  | 'work' 
  | 'rest' 
  | 'patrol' 
  | 'idle' 
  | 'social' 
  | 'vendor' 
  | 'quest'
  | 'custom';

export interface DaySchedule {
  dayType: string; // e.g., 'weekday', 'weekend', 'holiday', 'market_day'
  activities: ScheduleActivity[];
}

export interface NPCSchedule {
  npcId: string;
  npcName: string;
  schedules: DaySchedule[];
  defaultSchedule?: string; // dayType to use as default
}

interface ScheduleVisualizationProps {
  schedule: NPCSchedule;
  selectedDay?: string;
  onActivitySelect?: (activity: ScheduleActivity | null) => void;
  onActivityUpdate?: (dayType: string, activity: ScheduleActivity) => void;
  onActivityCreate?: (dayType: string, activity: Partial<ScheduleActivity>) => void;
  onActivityDelete?: (dayType: string, activityId: string) => void;
  readOnly?: boolean;
  showAllDays?: boolean;
  zoomLevel?: number;
}

// ============================================================================
// Constants
// ============================================================================

const ACTIVITY_COLORS: Record<ActivityType, { bg: string; border: string; text: string }> = {
  work: { bg: 'bg-blue-500', border: 'border-blue-600', text: 'text-white' },
  rest: { bg: 'bg-purple-500', border: 'border-purple-600', text: 'text-white' },
  patrol: { bg: 'bg-orange-500', border: 'border-orange-600', text: 'text-white' },
  idle: { bg: 'bg-gray-400', border: 'border-gray-500', text: 'text-gray-900' },
  social: { bg: 'bg-green-500', border: 'border-green-600', text: 'text-white' },
  vendor: { bg: 'bg-yellow-500', border: 'border-yellow-600', text: 'text-gray-900' },
  quest: { bg: 'bg-red-500', border: 'border-red-600', text: 'text-white' },
  custom: { bg: 'bg-teal-500', border: 'border-teal-600', text: 'text-white' },
};

const HOURS = Array.from({ length: 25 }, (_, i) => i); // 0-24

// ============================================================================
// Main Component
// ============================================================================

export const ScheduleVisualization: React.FC<ScheduleVisualizationProps> = ({
  schedule,
  selectedDay,
  onActivitySelect,
  onActivityUpdate,
  onActivityCreate,
  onActivityDelete,
  readOnly = false,
  showAllDays = false,
  zoomLevel = 1,
}) => {
  const [selectedActivity, setSelectedActivity] = useState<ScheduleActivity | null>(null);
  const [draggingActivity, setDraggingActivity] = useState<{
    activity: ScheduleActivity;
    dayType: string;
    offsetX: number;
  } | null>(null);
  const [editingActivity, setEditingActivity] = useState<ScheduleActivity | null>(null);

  // Get the schedules to display
  const visibleSchedules = useMemo(() => {
    if (showAllDays) {
      return schedule.schedules;
    }
    const day = selectedDay || schedule.defaultSchedule || schedule.schedules[0]?.dayType;
    return schedule.schedules.filter(s => s.dayType === day);
  }, [schedule.schedules, selectedDay, showAllDays, schedule.defaultSchedule]);

  // Handle activity click
  const handleActivityClick = useCallback((activity: ScheduleActivity, dayType: string) => {
    setSelectedActivity(activity);
    onActivitySelect?.(activity);
  }, [onActivitySelect]);

  // Handle activity double-click (edit)
  const handleActivityDoubleClick = useCallback((activity: ScheduleActivity) => {
    if (!readOnly) {
      setEditingActivity(activity);
    }
  }, [readOnly]);

  // Handle drag start
  const handleDragStart = useCallback((
    e: React.MouseEvent,
    activity: ScheduleActivity,
    dayType: string
  ) => {
    if (readOnly) return;
    
    const rect = (e.target as HTMLElement).getBoundingClientRect();
    const offsetX = e.clientX - rect.left;
    
    setDraggingActivity({ activity, dayType, offsetX });
  }, [readOnly]);

  // Handle drag over timeline
  const handleTimelineDrop = useCallback((
    e: React.DragEvent,
    dayType: string,
    containerRect: DOMRect
  ) => {
    if (!draggingActivity || readOnly) return;

    const x = e.clientX - containerRect.left - draggingActivity.offsetX;
    const hourWidth = containerRect.width / 24;
    const newStartHour = Math.max(0, Math.min(23, Math.round(x / hourWidth)));
    
    const duration = draggingActivity.activity.endHour - draggingActivity.activity.startHour;
    const newEndHour = Math.min(24, newStartHour + duration);

    const updatedActivity: ScheduleActivity = {
      ...draggingActivity.activity,
      startHour: newStartHour,
      endHour: newEndHour,
    };

    onActivityUpdate?.(dayType, updatedActivity);
    setDraggingActivity(null);
  }, [draggingActivity, readOnly, onActivityUpdate]);

  // Handle timeline click (create new activity)
  const handleTimelineClick = useCallback((
    e: React.MouseEvent,
    dayType: string,
    containerRect: DOMRect
  ) => {
    if (readOnly || draggingActivity) return;

    const x = e.clientX - containerRect.left;
    const hourWidth = containerRect.width / 24;
    const clickHour = Math.floor(x / hourWidth);

    // Create a 1-hour activity at the clicked position
    onActivityCreate?.(dayType, {
      startHour: clickHour,
      endHour: clickHour + 1,
      type: 'idle',
      name: 'New Activity',
    });
  }, [readOnly, draggingActivity, onActivityCreate]);

  return (
    <div className="flex flex-col space-y-4 p-4 bg-gray-900 rounded-lg">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-3">
          <h2 className="text-lg font-semibold text-white">
            {schedule.npcName} - Schedule
          </h2>
          <span className="text-sm text-gray-400">
            ({schedule.schedules.length} day types)
          </span>
        </div>
        
        {/* Legend */}
        <div className="flex items-center space-x-2">
          {Object.entries(ACTIVITY_COLORS).map(([type, colors]) => (
            <div key={type} className="flex items-center space-x-1">
              <div className={`w-3 h-3 rounded ${colors.bg}`} />
              <span className="text-xs text-gray-400 capitalize">{type}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Schedules */}
      <div className="space-y-4">
        {visibleSchedules.map((daySchedule) => (
          <ScheduleTimeline
            key={daySchedule.dayType}
            daySchedule={daySchedule}
            selectedActivity={selectedActivity}
            zoomLevel={zoomLevel}
            readOnly={readOnly}
            onActivityClick={handleActivityClick}
            onActivityDoubleClick={handleActivityDoubleClick}
            onDragStart={handleDragStart}
            onDrop={handleTimelineDrop}
            onTimelineClick={handleTimelineClick}
            onActivityDelete={onActivityDelete}
          />
        ))}
      </div>

      {/* Activity Editor Modal */}
      {editingActivity && (
        <ActivityEditorModal
          activity={editingActivity}
          onSave={(updated) => {
            const dayType = visibleSchedules[0]?.dayType;
            if (dayType) {
              onActivityUpdate?.(dayType, updated);
            }
            setEditingActivity(null);
          }}
          onClose={() => setEditingActivity(null)}
          onDelete={(id) => {
            const dayType = visibleSchedules[0]?.dayType;
            if (dayType) {
              onActivityDelete?.(dayType, id);
            }
            setEditingActivity(null);
          }}
        />
      )}
    </div>
  );
};

// ============================================================================
// Timeline Component
// ============================================================================

interface ScheduleTimelineProps {
  daySchedule: DaySchedule;
  selectedActivity: ScheduleActivity | null;
  zoomLevel: number;
  readOnly: boolean;
  onActivityClick: (activity: ScheduleActivity, dayType: string) => void;
  onActivityDoubleClick: (activity: ScheduleActivity) => void;
  onDragStart: (e: React.MouseEvent, activity: ScheduleActivity, dayType: string) => void;
  onDrop: (e: React.DragEvent, dayType: string, containerRect: DOMRect) => void;
  onTimelineClick: (e: React.MouseEvent, dayType: string, containerRect: DOMRect) => void;
  onActivityDelete?: (dayType: string, activityId: string) => void;
}

const ScheduleTimeline: React.FC<ScheduleTimelineProps> = ({
  daySchedule,
  selectedActivity,
  zoomLevel,
  readOnly,
  onActivityClick,
  onActivityDoubleClick,
  onDragStart,
  onDrop,
  onTimelineClick,
  onActivityDelete,
}) => {
  const timelineRef = React.useRef<HTMLDivElement>(null);

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    if (timelineRef.current) {
      onDrop(e, daySchedule.dayType, timelineRef.current.getBoundingClientRect());
    }
  };

  const handleClick = (e: React.MouseEvent) => {
    if (e.target === timelineRef.current && timelineRef.current) {
      onTimelineClick(e, daySchedule.dayType, timelineRef.current.getBoundingClientRect());
    }
  };

  return (
    <div className="flex flex-col">
      {/* Day Type Label */}
      <div className="flex items-center justify-between mb-1">
        <span className="text-sm font-medium text-gray-300 capitalize">
          {daySchedule.dayType.replace(/_/g, ' ')}
        </span>
        <span className="text-xs text-gray-500">
          {daySchedule.activities.length} activities
        </span>
      </div>

      {/* Timeline Container */}
      <div className="relative">
        {/* Hour Grid */}
        <div className="flex border-b border-gray-700">
          {HOURS.slice(0, 24).map((hour) => (
            <div
              key={hour}
              className="flex-1 text-center text-xs text-gray-500 pb-1 border-r border-gray-800"
              style={{ minWidth: `${(100 / 24) * zoomLevel}%` }}
            >
              {hour.toString().padStart(2, '0')}
            </div>
          ))}
        </div>

        {/* Activities Timeline */}
        <div
          ref={timelineRef}
          className="relative h-12 bg-gray-800 rounded cursor-pointer"
          onClick={handleClick}
          onDragOver={(e) => e.preventDefault()}
          onDrop={handleDrop}
        >
          {/* Hour Grid Lines */}
          {HOURS.slice(0, 24).map((hour) => (
            <div
              key={hour}
              className="absolute top-0 bottom-0 border-r border-gray-700 opacity-50"
              style={{ left: `${(hour / 24) * 100}%` }}
            />
          ))}

          {/* Activity Blocks */}
          {daySchedule.activities.map((activity) => {
            const colors = ACTIVITY_COLORS[activity.type] || ACTIVITY_COLORS.custom;
            const isSelected = selectedActivity?.id === activity.id;
            const left = (activity.startHour / 24) * 100;
            const width = ((activity.endHour - activity.startHour) / 24) * 100;

            return (
              <div
                key={activity.id}
                className={`
                  absolute top-1 bottom-1 rounded px-1 cursor-move
                  ${colors.bg} ${colors.border} ${colors.text}
                  border-2 transition-all duration-150
                  ${isSelected ? 'ring-2 ring-white ring-offset-2 ring-offset-gray-800' : ''}
                  hover:opacity-90 hover:scale-y-110
                `}
                style={{
                  left: `${left}%`,
                  width: `${width}%`,
                  zIndex: isSelected ? 10 : 1,
                }}
                onClick={(e) => {
                  e.stopPropagation();
                  onActivityClick(activity, daySchedule.dayType);
                }}
                onDoubleClick={() => onActivityDoubleClick(activity)}
                onMouseDown={(e) => onDragStart(e, activity, daySchedule.dayType)}
                draggable={!readOnly}
                title={`${activity.name}\n${activity.startHour}:00 - ${activity.endHour}:00\n${activity.location || ''}`}
              >
                <span className="text-xs font-medium truncate block">
                  {activity.name}
                </span>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

// ============================================================================
// Activity Editor Modal
// ============================================================================

interface ActivityEditorModalProps {
  activity: ScheduleActivity;
  onSave: (activity: ScheduleActivity) => void;
  onClose: () => void;
  onDelete: (id: string) => void;
}

const ActivityEditorModal: React.FC<ActivityEditorModalProps> = ({
  activity,
  onSave,
  onClose,
  onDelete,
}) => {
  const [editedActivity, setEditedActivity] = useState<ScheduleActivity>({ ...activity });

  const handleSave = () => {
    onSave(editedActivity);
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
      <div className="bg-gray-800 rounded-lg p-6 w-96 space-y-4">
        <h3 className="text-lg font-semibold text-white">Edit Activity</h3>

        {/* Name */}
        <div>
          <label className="block text-sm text-gray-400 mb-1">Name</label>
          <input
            type="text"
            value={editedActivity.name}
            onChange={(e) => setEditedActivity({ ...editedActivity, name: e.target.value })}
            className="w-full px-3 py-2 bg-gray-700 text-white rounded border border-gray-600 focus:border-blue-500 outline-none"
          />
        </div>

        {/* Type */}
        <div>
          <label className="block text-sm text-gray-400 mb-1">Type</label>
          <select
            value={editedActivity.type}
            onChange={(e) => setEditedActivity({ ...editedActivity, type: e.target.value as ActivityType })}
            className="w-full px-3 py-2 bg-gray-700 text-white rounded border border-gray-600 focus:border-blue-500 outline-none"
          >
            {Object.keys(ACTIVITY_COLORS).map((type) => (
              <option key={type} value={type}>{type}</option>
            ))}
          </select>
        </div>

        {/* Time Range */}
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm text-gray-400 mb-1">Start Hour</label>
            <input
              type="number"
              min={0}
              max={23}
              value={editedActivity.startHour}
              onChange={(e) => setEditedActivity({ ...editedActivity, startHour: Number(e.target.value) })}
              className="w-full px-3 py-2 bg-gray-700 text-white rounded border border-gray-600 focus:border-blue-500 outline-none"
            />
          </div>
          <div>
            <label className="block text-sm text-gray-400 mb-1">End Hour</label>
            <input
              type="number"
              min={1}
              max={24}
              value={editedActivity.endHour}
              onChange={(e) => setEditedActivity({ ...editedActivity, endHour: Number(e.target.value) })}
              className="w-full px-3 py-2 bg-gray-700 text-white rounded border border-gray-600 focus:border-blue-500 outline-none"
            />
          </div>
        </div>

        {/* Location */}
        <div>
          <label className="block text-sm text-gray-400 mb-1">Location</label>
          <input
            type="text"
            value={editedActivity.location || ''}
            onChange={(e) => setEditedActivity({ ...editedActivity, location: e.target.value })}
            className="w-full px-3 py-2 bg-gray-700 text-white rounded border border-gray-600 focus:border-blue-500 outline-none"
            placeholder="e.g., market_stall_01"
          />
        </div>

        {/* Description */}
        <div>
          <label className="block text-sm text-gray-400 mb-1">Description</label>
          <textarea
            value={editedActivity.description || ''}
            onChange={(e) => setEditedActivity({ ...editedActivity, description: e.target.value })}
            className="w-full px-3 py-2 bg-gray-700 text-white rounded border border-gray-600 focus:border-blue-500 outline-none resize-none"
            rows={3}
            placeholder="Activity description..."
          />
        </div>

        {/* Actions */}
        <div className="flex justify-between pt-4">
          <button
            onClick={() => onDelete(activity.id)}
            className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded transition-colors"
          >
            Delete
          </button>
          <div className="space-x-2">
            <button
              onClick={onClose}
              className="px-4 py-2 bg-gray-600 hover:bg-gray-700 text-white rounded transition-colors"
            >
              Cancel
            </button>
            <button
              onClick={handleSave}
              className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded transition-colors"
            >
              Save
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ScheduleVisualization;

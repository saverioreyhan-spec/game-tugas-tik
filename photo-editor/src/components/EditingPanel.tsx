import React from 'react';
import type { Adjustments } from '../types';
import { Slider } from './Slider';
import { CollapsibleSection } from './CollapsibleSection';

interface EditingPanelProps {
  adjustments: Adjustments;
  onAdjustmentChange: (key: keyof Adjustments, value: number) => void;
  onResetAdjustment: (key: keyof Adjustments) => void;
}

export const EditingPanel: React.FC<EditingPanelProps> = ({
  adjustments,
  onAdjustmentChange,
  onResetAdjustment,
}) => {
  return (
    <div className="w-80 bg-editor-panel border-l border-editor-border overflow-y-auto">
      <div className="p-4">
        <h2 className="text-sm font-semibold text-gray-300 mb-4">Adjustments</h2>
      </div>

      <CollapsibleSection title="Basic" defaultOpen={true}>
        <Slider
          label="Exposure"
          value={adjustments.exposure}
          min={-100}
          max={100}
          onChange={(value) => onAdjustmentChange('exposure', value)}
          onDoubleClick={() => onResetAdjustment('exposure')}
        />
        <Slider
          label="Contrast"
          value={adjustments.contrast}
          min={-100}
          max={100}
          onChange={(value) => onAdjustmentChange('contrast', value)}
          onDoubleClick={() => onResetAdjustment('contrast')}
        />
        <Slider
          label="Highlights"
          value={adjustments.highlights}
          min={-100}
          max={100}
          onChange={(value) => onAdjustmentChange('highlights', value)}
          onDoubleClick={() => onResetAdjustment('highlights')}
        />
        <Slider
          label="Shadows"
          value={adjustments.shadows}
          min={-100}
          max={100}
          onChange={(value) => onAdjustmentChange('shadows', value)}
          onDoubleClick={() => onResetAdjustment('shadows')}
        />
        <Slider
          label="Whites"
          value={adjustments.whites}
          min={-100}
          max={100}
          onChange={(value) => onAdjustmentChange('whites', value)}
          onDoubleClick={() => onResetAdjustment('whites')}
        />
        <Slider
          label="Blacks"
          value={adjustments.blacks}
          min={-100}
          max={100}
          onChange={(value) => onAdjustmentChange('blacks', value)}
          onDoubleClick={() => onResetAdjustment('blacks')}
        />
      </CollapsibleSection>

      <CollapsibleSection title="Color" defaultOpen={true}>
        <Slider
          label="Temperature"
          value={adjustments.temperature}
          min={-100}
          max={100}
          onChange={(value) => onAdjustmentChange('temperature', value)}
          onDoubleClick={() => onResetAdjustment('temperature')}
        />
        <Slider
          label="Tint"
          value={adjustments.tint}
          min={-100}
          max={100}
          onChange={(value) => onAdjustmentChange('tint', value)}
          onDoubleClick={() => onResetAdjustment('tint')}
        />
        <Slider
          label="Vibrance"
          value={adjustments.vibrance}
          min={-100}
          max={100}
          onChange={(value) => onAdjustmentChange('vibrance', value)}
          onDoubleClick={() => onResetAdjustment('vibrance')}
        />
        <Slider
          label="Saturation"
          value={adjustments.saturation}
          min={-100}
          max={100}
          onChange={(value) => onAdjustmentChange('saturation', value)}
          onDoubleClick={() => onResetAdjustment('saturation')}
        />
      </CollapsibleSection>

      <CollapsibleSection title="Detail" defaultOpen={false}>
        <Slider
          label="Clarity"
          value={adjustments.clarity}
          min={-100}
          max={100}
          onChange={(value) => onAdjustmentChange('clarity', value)}
          onDoubleClick={() => onResetAdjustment('clarity')}
        />
        <Slider
          label="Sharpness"
          value={adjustments.sharpness}
          min={0}
          max={100}
          onChange={(value) => onAdjustmentChange('sharpness', value)}
          onDoubleClick={() => onResetAdjustment('sharpness')}
        />
      </CollapsibleSection>

      <CollapsibleSection title="Transform" defaultOpen={false}>
        <Slider
          label="Rotation"
          value={adjustments.rotation}
          min={-180}
          max={180}
          onChange={(value) => onAdjustmentChange('rotation', value)}
          onDoubleClick={() => onResetAdjustment('rotation')}
        />
      </CollapsibleSection>

      <div className="p-4 text-xs text-gray-500 border-t border-editor-border mt-4">
        <p>💡 Tip: Double-click any slider to reset it to default</p>
      </div>
    </div>
  );
};

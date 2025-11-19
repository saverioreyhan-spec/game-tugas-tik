import React from 'react';

interface ToolbarProps {
  onImport: () => void;
  onExport: () => void;
  onReset: () => void;
  hasImage: boolean;
}

export const Toolbar: React.FC<ToolbarProps> = ({
  onImport,
  onExport,
  onReset,
  hasImage,
}) => {
  return (
    <div className="h-14 bg-editor-panel border-b border-editor-border flex items-center px-6 gap-4">
      <h1 className="text-xl font-semibold text-white mr-auto">Photo Editor</h1>
      
      <button
        onClick={onImport}
        className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded transition-colors text-sm font-medium"
      >
        Import
      </button>
      
      {hasImage && (
        <>
          <button
            onClick={onReset}
            className="px-4 py-2 bg-gray-600 hover:bg-gray-700 text-white rounded transition-colors text-sm font-medium"
          >
            Reset
          </button>
          
          <button
            onClick={onExport}
            className="px-4 py-2 bg-green-600 hover:bg-green-700 text-white rounded transition-colors text-sm font-medium"
          >
            Export
          </button>
        </>
      )}
    </div>
  );
};

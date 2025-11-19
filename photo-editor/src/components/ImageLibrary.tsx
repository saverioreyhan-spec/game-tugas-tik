import React from 'react';
import type { ImageFile } from '../types';

interface ImageLibraryProps {
  images: ImageFile[];
  selectedImageId: string | null;
  onSelectImage: (id: string) => void;
  onDeleteImage: (id: string) => void;
}

export const ImageLibrary: React.FC<ImageLibraryProps> = ({
  images,
  selectedImageId,
  onSelectImage,
  onDeleteImage,
}) => {
  if (images.length === 0) {
    return (
      <div className="w-64 bg-editor-panel border-r border-editor-border flex items-center justify-center">
        <p className="text-gray-500 text-sm text-center px-4">
          No images imported.<br />Click Import to get started.
        </p>
      </div>
    );
  }

  return (
    <div className="w-64 bg-editor-panel border-r border-editor-border overflow-y-auto">
      <div className="p-4">
        <h2 className="text-sm font-semibold text-gray-300 mb-4">Library</h2>
        <div className="space-y-2">
          {images.map((image) => (
            <div
              key={image.id}
              className={`relative group cursor-pointer rounded overflow-hidden border-2 transition-all ${
                selectedImageId === image.id
                  ? 'border-blue-500'
                  : 'border-transparent hover:border-gray-600'
              }`}
              onClick={() => onSelectImage(image.id)}
            >
              <img
                src={image.url}
                alt={image.name}
                className="w-full h-32 object-cover"
              />
              <div className="absolute inset-0 bg-black bg-opacity-0 group-hover:bg-opacity-40 transition-all flex items-center justify-center">
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    onDeleteImage(image.id);
                  }}
                  className="opacity-0 group-hover:opacity-100 bg-red-600 hover:bg-red-700 text-white px-3 py-1 rounded text-sm transition-opacity"
                >
                  Delete
                </button>
              </div>
              <div className="absolute bottom-0 left-0 right-0 bg-black bg-opacity-70 px-2 py-1">
                <p className="text-xs text-white truncate">{image.name}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

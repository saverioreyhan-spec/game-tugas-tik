import React, { useState, useRef } from 'react';
import type { ImageFile, Adjustments } from './types';
import { defaultAdjustments } from './types';
import { Toolbar } from './components/Toolbar';
import { ImageLibrary } from './components/ImageLibrary';
import { ImageCanvas } from './components/ImageCanvas';
import { EditingPanel } from './components/EditingPanel';

function App() {
  const [images, setImages] = useState<ImageFile[]>([]);
  const [selectedImageId, setSelectedImageId] = useState<string | null>(null);
  const [adjustments, setAdjustments] = useState<Adjustments>(defaultAdjustments);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  const selectedImage = images.find((img) => img.id === selectedImageId);

  const handleImport = () => {
    fileInputRef.current?.click();
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files) return;

    const newImages: ImageFile[] = [];
    Array.from(files).forEach((file) => {
      if (file.type.startsWith('image/')) {
        const id = `${Date.now()}-${Math.random()}`;
        newImages.push({
          id,
          file,
          url: URL.createObjectURL(file),
          name: file.name,
        });
      }
    });

    setImages((prev) => [...prev, ...newImages]);
    if (newImages.length > 0 && !selectedImageId) {
      setSelectedImageId(newImages[0].id);
    }

    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleSelectImage = (id: string) => {
    setSelectedImageId(id);
    setAdjustments(defaultAdjustments);
  };

  const handleDeleteImage = (id: string) => {
    const image = images.find((img) => img.id === id);
    if (image) {
      URL.revokeObjectURL(image.url);
    }

    setImages((prev) => prev.filter((img) => img.id !== id));
    
    if (selectedImageId === id) {
      const remainingImages = images.filter((img) => img.id !== id);
      setSelectedImageId(remainingImages.length > 0 ? remainingImages[0].id : null);
      setAdjustments(defaultAdjustments);
    }
  };

  const handleAdjustmentChange = (key: keyof Adjustments, value: number) => {
    setAdjustments((prev) => ({ ...prev, [key]: value }));
  };

  const handleResetAdjustment = (key: keyof Adjustments) => {
    setAdjustments((prev) => ({ ...prev, [key]: defaultAdjustments[key] }));
  };

  const handleReset = () => {
    setAdjustments(defaultAdjustments);
  };

  const handleExport = () => {
    if (!canvasRef.current || !selectedImage) return;

    canvasRef.current.toBlob((blob) => {
      if (!blob) return;

      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `edited-${selectedImage.name}`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    }, 'image/png');
  };

  const handleCanvasReady = (canvas: HTMLCanvasElement) => {
    canvasRef.current = canvas;
  };

  return (
    <div className="h-screen flex flex-col bg-editor-bg dark">
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        multiple
        onChange={handleFileChange}
        className="hidden"
      />

      <Toolbar
        onImport={handleImport}
        onExport={handleExport}
        onReset={handleReset}
        hasImage={selectedImage !== undefined}
      />

      <div className="flex-1 flex overflow-hidden">
        <ImageLibrary
          images={images}
          selectedImageId={selectedImageId}
          onSelectImage={handleSelectImage}
          onDeleteImage={handleDeleteImage}
        />

        <ImageCanvas
          imageFile={selectedImage?.file || null}
          adjustments={adjustments}
          onCanvasReady={handleCanvasReady}
        />

        {selectedImage && (
          <EditingPanel
            adjustments={adjustments}
            onAdjustmentChange={handleAdjustmentChange}
            onResetAdjustment={handleResetAdjustment}
          />
        )}
      </div>
    </div>
  );
}

export default App;

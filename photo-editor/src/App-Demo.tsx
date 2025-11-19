import React, { useState, useRef, useEffect } from 'react';
import type { ImageFile, Adjustments } from './types';
import { defaultAdjustments } from './types';
import { Toolbar } from './components/Toolbar';
import { ImageLibrary } from './components/ImageLibrary';
import { ImageCanvas } from './components/ImageCanvas';
import { EditingPanel } from './components/EditingPanel';

// Create a demo image
const createDemoImage = (): Promise<File> => {
  return new Promise((resolve) => {
    const canvas = document.createElement('canvas');
    canvas.width = 800;
    canvas.height = 600;
    const ctx = canvas.getContext('2d')!;

    // Gradient background
    const gradient = ctx.createLinearGradient(0, 0, 800, 600);
    gradient.addColorStop(0, '#FF6B6B');
    gradient.addColorStop(0.5, '#4ECDC4');
    gradient.addColorStop(1, '#45B7D1');
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, 800, 600);

    // Yellow circle
    ctx.fillStyle = '#FFE66D';
    ctx.beginPath();
    ctx.arc(200, 200, 80, 0, Math.PI * 2);
    ctx.fill();

    // Green square
    ctx.fillStyle = '#A8E6CF';
    ctx.fillRect(500, 150, 150, 150);

    // Pink triangle
    ctx.fillStyle = '#FF8B94';
    ctx.beginPath();
    ctx.moveTo(400, 450);
    ctx.lineTo(500, 450);
    ctx.lineTo(450, 350);
    ctx.closePath();
    ctx.fill();

    // Text
    ctx.fillStyle = 'white';
    ctx.font = 'bold 48px Arial';
    ctx.textAlign = 'center';
    ctx.fillText('Sample Photo', 400, 500);

    canvas.toBlob((blob) => {
      if (blob) {
        const file = new File([blob], 'demo-image.png', { type: 'image/png' });
        resolve(file);
      }
    }, 'image/png');
  });
};

function App() {
  const [images, setImages] = useState<ImageFile[]>([]);
  const [selectedImageId, setSelectedImageId] = useState<string | null>(null);
  const [adjustments, setAdjustments] = useState<Adjustments>(defaultAdjustments);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  const selectedImage = images.find((img) => img.id === selectedImageId);

  // Load demo image on mount
  useEffect(() => {
    createDemoImage().then((file) => {
      const id = 'demo-image';
      const newImage: ImageFile = {
        id,
        file,
        url: URL.createObjectURL(file),
        name: file.name,
      };
      setImages([newImage]);
      setSelectedImageId(id);
    });
  }, []);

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
    if (newImages.length > 0) {
      setSelectedImageId(newImages[0].id);
      setAdjustments(defaultAdjustments);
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

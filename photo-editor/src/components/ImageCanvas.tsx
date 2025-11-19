import React, { useEffect, useRef, useState } from 'react';
import type { Adjustments } from '../types';
import { applyAdjustments, loadImage } from '../utils/imageProcessing';

interface ImageCanvasProps {
  imageFile: File | null;
  adjustments: Adjustments;
  onCanvasReady?: (canvas: HTMLCanvasElement) => void;
}

export const ImageCanvas: React.FC<ImageCanvasProps> = ({
  imageFile,
  adjustments,
  onCanvasReady,
}) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [originalImageData, setOriginalImageData] = useState<ImageData | null>(null);
  const [zoom, setZoom] = useState(1);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!imageFile || !canvasRef.current) return;

    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d', { willReadFrequently: true });
    if (!ctx) return;

    loadImage(imageFile).then((img) => {
      const maxWidth = 1920;
      const maxHeight = 1080;
      let width = img.width;
      let height = img.height;

      if (width > maxWidth || height > maxHeight) {
        const ratio = Math.min(maxWidth / width, maxHeight / height);
        width *= ratio;
        height *= ratio;
      }

      canvas.width = width;
      canvas.height = height;

      if (adjustments.rotation !== 0) {
        const radians = (adjustments.rotation * Math.PI) / 180;
        const cos = Math.abs(Math.cos(radians));
        const sin = Math.abs(Math.sin(radians));
        const newWidth = width * cos + height * sin;
        const newHeight = width * sin + height * cos;
        
        canvas.width = newWidth;
        canvas.height = newHeight;
        
        ctx.translate(newWidth / 2, newHeight / 2);
        ctx.rotate(radians);
        ctx.drawImage(img, -width / 2, -height / 2, width, height);
        ctx.setTransform(1, 0, 0, 1, 0, 0);
      } else {
        ctx.drawImage(img, 0, 0, width, height);
      }

      const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
      setOriginalImageData(imageData);

      if (onCanvasReady) {
        onCanvasReady(canvas);
      }
    });
  }, [imageFile, adjustments.rotation, onCanvasReady]);

  useEffect(() => {
    if (!originalImageData || !canvasRef.current) return;

    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d', { willReadFrequently: true });
    if (!ctx) return;

    const processedImageData = applyAdjustments(ctx, originalImageData, adjustments);
    ctx.putImageData(processedImageData, 0, 0);
  }, [originalImageData, adjustments]);

  if (!imageFile) {
    return (
      <div className="flex-1 bg-editor-bg flex items-center justify-center">
        <div className="text-center">
          <div className="text-6xl mb-4">📷</div>
          <p className="text-gray-400 text-lg">Import an image to start editing</p>
          <p className="text-gray-600 text-sm mt-2">Supports JPG, PNG, and WEBP formats</p>
        </div>
      </div>
    );
  }

  return (
    <div 
      ref={containerRef}
      className="flex-1 bg-editor-bg flex items-center justify-center overflow-auto p-8"
    >
      <div className="relative">
        <canvas
          ref={canvasRef}
          style={{ transform: `scale(${zoom})`, transformOrigin: 'center' }}
          className="max-w-full max-h-full shadow-2xl"
        />
        <div className="absolute bottom-4 right-4 bg-black bg-opacity-70 rounded px-3 py-2 flex gap-2">
          <button
            onClick={() => setZoom(Math.max(0.1, zoom - 0.1))}
            className="text-white hover:text-blue-400 transition-colors"
          >
            −
          </button>
          <span className="text-white text-sm min-w-12 text-center">
            {Math.round(zoom * 100)}%
          </span>
          <button
            onClick={() => setZoom(Math.min(3, zoom + 0.1))}
            className="text-white hover:text-blue-400 transition-colors"
          >
            +
          </button>
          <button
            onClick={() => setZoom(1)}
            className="text-white hover:text-blue-400 transition-colors ml-2 text-sm"
          >
            Reset
          </button>
        </div>
      </div>
    </div>
  );
};

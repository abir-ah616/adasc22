import React, { useState, useRef } from 'react';
import { Upload, X, Image as ImageIcon } from 'lucide-react';
import { useTheme } from '../contexts/ThemeContext';
import { uploadImage, validateImageFile } from '../lib/supabase';

interface ImageUploadProps {
  currentImage?: string;
  onImageChange: (url: string) => void;
  folder: 'authors' | 'stories';
  label: string;
  className?: string;
}

export default function ImageUpload({ 
  currentImage, 
  onImageChange, 
  folder, 
  label,
  className = '' 
}: ImageUploadProps) {
  const { theme } = useTheme();
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileSelect = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    // Validate file
    const validationError = validateImageFile(file);
    if (validationError) {
      setError(validationError);
      return;
    }

    setError(null);
    setUploading(true);

    try {
      // Create preview
      const previewUrl = URL.createObjectURL(file);
      setPreview(previewUrl);

      // For now, we'll simulate upload and use a placeholder URL
      // In a real implementation, this would upload to your server
      await new Promise(resolve => setTimeout(resolve, 1000)); // Simulate upload delay
      
      // Generate a mock URL based on the file name and folder
      const timestamp = Date.now();
      const fileName = file.name.replace(/[^a-zA-Z0-9.-]/g, '_');
      const mockUrl = `/assets/images/${folder}/${timestamp}_${fileName}`;
      
      onImageChange(mockUrl);
      
      // Clean up preview URL
      URL.revokeObjectURL(previewUrl);
      setPreview(null);
    } catch (err) {
      setError('Failed to upload image. Please try again.');
      if (preview) {
        URL.revokeObjectURL(preview);
        setPreview(null);
      }
    } finally {
      setUploading(false);
      // Reset file input
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  };

  const handleRemoveImage = () => {
    onImageChange('');
    setPreview(null);
    setError(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const displayImage = preview || currentImage;

  return (
    <div className={className}>
      <label className={`block font-medium mb-2 ${
        theme === 'dark' ? 'text-gray-300' : 'text-gray-700'
      }`}>
        {label}
      </label>
      
      <div className="space-y-4">
        {/* Image Preview */}
        {displayImage && (
          <div className="relative inline-block">
            <img
              src={displayImage}
              alt="Preview"
              className="w-32 h-32 object-cover rounded-lg border border-gray-300"
            />
            <button
              type="button"
              onClick={handleRemoveImage}
              className="absolute -top-2 -right-2 p-1 bg-red-500 text-white rounded-full hover:bg-red-600 transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
            {uploading && (
              <div className="absolute inset-0 bg-black/50 flex items-center justify-center rounded-lg">
                <div className="loading-dots">
                  <div></div>
                  <div></div>
                  <div></div>
                  <div></div>
                </div>
              </div>
            )}
          </div>
        )}

        {/* Upload Button */}
        <div>
          <input
            ref={fileInputRef}
            type="file"
            accept="image/jpeg,image/jpg,image/png,image/webp"
            onChange={handleFileSelect}
            className="hidden"
            disabled={uploading}
          />
          
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            disabled={uploading}
            className={`flex items-center space-x-2 px-4 py-2 rounded-lg border-2 border-dashed transition-all duration-200 ${
              uploading
                ? 'cursor-not-allowed opacity-50'
                : theme === 'dark'
                ? 'border-dark-600 hover:border-primary-500 text-gray-300 hover:text-primary-400'
                : 'border-gray-300 hover:border-primary-500 text-gray-600 hover:text-primary-600'
            }`}
          >
            {uploading ? (
              <>
                <div className="loading-dots">
                  <div></div>
                  <div></div>
                  <div></div>
                  <div></div>
                </div>
                <span>Uploading...</span>
              </>
            ) : (
              <>
                <Upload className="w-4 h-4" />
                <span>{displayImage ? 'Change Image' : 'Upload Image'}</span>
              </>
            )}
          </button>
        </div>

        {/* URL Input Alternative */}
        <div className="text-center">
          <span className={`text-sm ${
            theme === 'dark' ? 'text-gray-500' : 'text-gray-500'
          }`}>
            or
          </span>
        </div>

        <input
          type="url"
          placeholder="Enter image URL"
          value={currentImage || ''}
          onChange={(e) => onImageChange(e.target.value)}
          className={`w-full px-4 py-2 rounded-lg border transition-all duration-200 focus:border-primary-500 focus:ring-2 focus:ring-primary-500/20 ${
            theme === 'dark'
              ? 'bg-dark-700 text-white placeholder-gray-400 border-dark-600'
              : 'bg-white text-gray-900 placeholder-gray-500 border-gray-300'
          }`}
        />

        {/* Error Message */}
        {error && (
          <p className="text-red-500 text-sm">{error}</p>
        )}

        {/* Help Text */}
        <p className={`text-xs ${
          theme === 'dark' ? 'text-gray-500' : 'text-gray-500'
        }`}>
          Supported formats: JPEG, PNG, WebP. Max size: 5MB.
        </p>
      </div>
    </div>
  );
}
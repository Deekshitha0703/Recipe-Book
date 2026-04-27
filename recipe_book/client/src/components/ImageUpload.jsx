import { useState, useRef } from 'react';
import { storage } from '../services/firebase';
import { ref, uploadBytesResumable, getDownloadURL } from 'firebase/storage';
import { UploadCloud, X, Image as ImageIcon } from 'lucide-react';

const ImageUpload = ({ imageUrl, onImageUploaded, onImageRemoved }) => {
  const [uploading, setUploading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState(null);
  const fileInputRef = useRef(null);

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    // Validate file type
    if (!file.type.startsWith('image/')) {
      setError('Please select an image file (JPEG, PNG, etc.)');
      return;
    }

    // Validate file size (max 5MB)
    if (file.size > 5 * 1024 * 1024) {
      setError('Image size should be less than 5MB');
      return;
    }

    uploadImage(file);
  };

  const uploadImage = (file) => {
    setUploading(true);
    setError(null);

    // Create a unique filename
    const filename = `recipes/${Date.now()}_${file.name}`;
    const storageRef = ref(storage, filename);
    const uploadTask = uploadBytesResumable(storageRef, file);

    uploadTask.on(
      'state_changed',
      (snapshot) => {
        const progressPercent = Math.round((snapshot.bytesTransferred / snapshot.totalBytes) * 100);
        setProgress(progressPercent);
      },
      (error) => {
        console.error('Upload failed:', error);
        setError(`Upload failed: ${error.message}`);
        setUploading(false);
      },
      async () => {
        try {
          // Upload completed successfully, get the download URL using await
          const downloadURL = await getDownloadURL(uploadTask.snapshot.ref);
          onImageUploaded(downloadURL);
          setUploading(false);
          setProgress(0);
        } catch (err) {
          console.error('Failed to get download URL:', err);
          setError('Failed to retrieve image URL. Please try again.');
          setUploading(false);
        }
      }
    );
  };

  const triggerFileSelect = () => {
    fileInputRef.current.click();
  };

  return (
    <div className="w-full">
      <input
        type="file"
        ref={fileInputRef}
        onChange={handleFileChange}
        accept="image/*"
        className="hidden"
      />

      {imageUrl ? (
        <div className="relative rounded-2xl overflow-hidden aspect-video border border-gray-200 dark:border-gray-700 bg-gray-100 dark:bg-gray-800">
          <img
            src={imageUrl}
            alt="Recipe preview"
            className="w-full h-full object-cover"
          />
          <button
            type="button"
            onClick={onImageRemoved}
            className="absolute top-2 right-2 p-2 bg-red-500 text-white rounded-full hover:bg-red-600 transition-colors shadow-lg"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      ) : (
        <div
          onClick={triggerFileSelect}
          className={`
            border-2 border-dashed rounded-2xl p-8 flex flex-col items-center justify-center cursor-pointer transition-all aspect-video
            ${uploading ? 'border-primary bg-primary/5' : 'border-gray-300 dark:border-gray-600 hover:border-primary hover:bg-gray-50 dark:hover:bg-gray-800/50'}
          `}
        >
          {uploading ? (
            <div className="flex flex-col items-center">
              <div className="w-16 h-16 relative mb-4">
                <svg className="animate-spin text-primary" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none"></circle>
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
                <div className="absolute inset-0 flex items-center justify-center text-xs font-semibold text-primary">
                  {progress}%
                </div>
              </div>
              <p className="text-gray-500 dark:text-gray-400">Uploading image...</p>
            </div>
          ) : (
            <div className="flex flex-col items-center text-gray-500 dark:text-gray-400">
              <UploadCloud className="w-12 h-12 mb-3 text-gray-400 dark:text-gray-500" />
              <p className="font-medium mb-1">Click to upload recipe image (Optional)</p>
              <p className="text-xs">JPEG, PNG, GIF up to 5MB</p>
            </div>
          )}
        </div>
      )}

      {error && <p className="mt-2 text-sm text-red-500">{error}</p>}
    </div>
  );
};

export default ImageUpload;

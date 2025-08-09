import React, { useState, useRef } from 'react';
import { ref, uploadBytesResumable, getDownloadURL, deleteObject } from 'firebase/storage';
import { storage } from '../../firebase';
import { useUser } from '../../contexts/UserContext';
import './ImageUpload.module.css';

const ImageUpload = ({ 
  onUploadComplete, 
  onUploadError, 
  maxSize = 5 * 1024 * 1024, // 5MB default
  acceptedTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/gif', 'image/webp'],
  folder = 'images',
  showPreview = true,
  multiple = false,
  className = ''
}) => {
  const user = useUser();
  const fileInputRef = useRef(null);
  
  const [uploading, setUploading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState('');
  const [preview, setPreview] = useState(null);
  const [uploadedFiles, setUploadedFiles] = useState([]);

  const validateFile = (file) => {
    if (!acceptedTypes.includes(file.type)) {
      throw new Error(`File type ${file.type} not supported. Please use: ${acceptedTypes.join(', ')}`);
    }
    
    if (file.size > maxSize) {
      throw new Error(`File size too large. Maximum size: ${(maxSize / 1024 / 1024).toFixed(1)}MB`);
    }
  };

  const generateFileName = (file) => {
    const timestamp = Date.now();
    const userId = user?.uid || 'anonymous';
    const extension = file.name.split('.').pop();
    return `${userId}/${timestamp}_${file.name.replace(/[^a-zA-Z0-9.-]/g, '_')}.${extension}`;
  };

  const createPreview = (file) => {
    const reader = new FileReader();
    reader.onload = (e) => setPreview(e.target.result);
    reader.readAsDataURL(file);
  };

  const uploadFile = async (file) => {
    try {
      validateFile(file);
      
      if (showPreview) {
        createPreview(file);
      }

      setUploading(true);
      setError('');
      setProgress(0);

      const fileName = generateFileName(file);
      const storageRef = ref(storage, `${folder}/${fileName}`);
      
      const uploadTask = uploadBytesResumable(storageRef, file);

      return new Promise((resolve, reject) => {
        uploadTask.on(
          'state_changed',
          (snapshot) => {
            const progressPercent = (snapshot.bytesTransferred / snapshot.totalBytes) * 100;
            setProgress(progressPercent);
          },
          (error) => {
            console.error('Upload error:', error);
            let errorMessage = 'Upload failed';
            
            switch (error.code) {
              case 'storage/unauthorized':
                errorMessage = 'Unauthorized to upload files';
                break;
              case 'storage/canceled':
                errorMessage = 'Upload canceled';
                break;
              case 'storage/unknown':
                errorMessage = 'Unknown error occurred';
                break;
              default:
                errorMessage = error.message || 'Upload failed';
            }
            
            setError(errorMessage);
            setUploading(false);
            if (onUploadError) onUploadError(errorMessage);
            reject(error);
          },
          async () => {
            try {
              const downloadURL = await getDownloadURL(uploadTask.snapshot.ref);
              const fileData = {
                url: downloadURL,
                name: file.name,
                size: file.size,
                type: file.type,
                path: `${folder}/${fileName}`,
                uploadedAt: new Date().toISOString(),
                uploadedBy: user?.uid || 'anonymous'
              };
              
              setUploadedFiles(prev => [...prev, fileData]);
              setUploading(false);
              setProgress(0);
              
              if (onUploadComplete) onUploadComplete(fileData);
              resolve(fileData);
            } catch (error) {
              console.error('Error getting download URL:', error);
              setError('Failed to get download URL');
              setUploading(false);
              if (onUploadError) onUploadError('Failed to get download URL');
              reject(error);
            }
          }
        );
      });
    } catch (error) {
      setError(error.message);
      setUploading(false);
      if (onUploadError) onUploadError(error.message);
      throw error;
    }
  };

  const handleFileSelect = async (e) => {
    const files = Array.from(e.target.files);
    
    if (!multiple && files.length > 1) {
      setError('Only one file allowed');
      return;
    }

    try {
      if (multiple) {
        for (const file of files) {
          await uploadFile(file);
        }
      } else {
        await uploadFile(files[0]);
      }
    } catch (error) {
      console.error('Upload failed:', error);
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    const files = Array.from(e.dataTransfer.files);
    
    if (!multiple && files.length > 1) {
      setError('Only one file allowed');
      return;
    }

    const imageFiles = files.filter(file => acceptedTypes.includes(file.type));
    
    if (imageFiles.length !== files.length) {
      setError('Some files were skipped (not supported image types)');
    }

    if (imageFiles.length > 0) {
      imageFiles.forEach(file => uploadFile(file));
    }
  };

  const handleDragOver = (e) => {
    e.preventDefault();
  };

  const removeFile = async (fileData) => {
    try {
      const fileRef = ref(storage, fileData.path);
      await deleteObject(fileRef);
      setUploadedFiles(prev => prev.filter(f => f.path !== fileData.path));
    } catch (error) {
      console.error('Error deleting file:', error);
      setError('Failed to delete file');
    }
  };

  const clearAll = () => {
    setPreview(null);
    setError('');
    setProgress(0);
    setUploadedFiles([]);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  return (
    <div className={`image-upload-container ${className}`}>
      <div 
        className={`upload-area ${uploading ? 'uploading' : ''} ${error ? 'error' : ''}`}
        onDrop={handleDrop}
        onDragOver={handleDragOver}
        onClick={() => !uploading && fileInputRef.current?.click()}
      >
        <input
          ref={fileInputRef}
          type="file"
          accept={acceptedTypes.join(',')}
          multiple={multiple}
          onChange={handleFileSelect}
          style={{ display: 'none' }}
        />
        
        <div className="upload-content">
          {uploading ? (
            <>
              <div className="upload-spinner"></div>
              <p>Uploading... {Math.round(progress)}%</p>
              <div className="progress-bar">
                <div 
                  className="progress-fill" 
                  style={{ width: `${progress}%` }}
                ></div>
              </div>
            </>
          ) : (
            <>
              <svg className="upload-icon" viewBox="0 0 24 24" fill="currentColor">
                <path d="M14,2H6A2,2 0 0,0 4,4V20A2,2 0 0,0 6,22H18A2,2 0 0,0 20,20V8L14,2M18,20H6V4H13V9H18V20Z" />
              </svg>
              <p className="upload-text">
                {multiple ? 'Drop images here or click to select' : 'Drop an image here or click to select'}
              </p>
              <p className="upload-hint">
                Max size: {(maxSize / 1024 / 1024).toFixed(1)}MB
                <br />
                Supported: {acceptedTypes.map(type => type.split('/')[1]).join(', ')}
              </p>
            </>
          )}
        </div>
      </div>

      {error && (
        <div className="error-message">
          <span>⚠️ {error}</span>
          <button onClick={() => setError('')} className="error-close">×</button>
        </div>
      )}

      {showPreview && preview && (
        <div className="preview-container">
          <img src={preview} alt="Preview" className="preview-image" />
          <button onClick={() => setPreview(null)} className="preview-close">×</button>
        </div>
      )}

      {uploadedFiles.length > 0 && (
        <div className="uploaded-files">
          <div className="uploaded-header">
            <h4>Uploaded Images</h4>
            <button onClick={clearAll} className="clear-all-btn">Clear All</button>
          </div>
          <div className="uploaded-list">
            {uploadedFiles.map((file, index) => (
              <div key={index} className="uploaded-item">
                <img src={file.url} alt={file.name} className="uploaded-thumbnail" />
                <div className="uploaded-info">
                  <p className="uploaded-name">{file.name}</p>
                  <p className="uploaded-size">{(file.size / 1024).toFixed(1)} KB</p>
                </div>
                <button 
                  onClick={() => removeFile(file)} 
                  className="remove-file-btn"
                  title="Delete image"
                >
                  🗑️
                </button>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default ImageUpload;

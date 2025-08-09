import React, { useState } from 'react';

const PDFUpload = ({ onUpload }) => {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [password, setPassword] = useState('');
  const [uploadedFile, setUploadedFile] = useState(null);
  const [isUploading, setIsUploading] = useState(false);
  const [error, setError] = useState('');

  const ADMIN_PASSWORD = 'Ea4thway';

  const handlePasswordSubmit = (e) => {
    e.preventDefault();
    if (password === ADMIN_PASSWORD) {
      setIsAuthenticated(true);
      setError('');
    } else {
      setError('Incorrect password. Access denied.');
      setPassword('');
    }
  };

  const handleFileSelect = (e) => {
    const file = e.target.files[0];
    if (file && file.type === 'application/pdf') {
      // Check file size (limit to 3MB for localStorage)
      const maxSize = 3 * 1024 * 1024; // 3MB in bytes
      if (file.size > maxSize) {
        setError(`File too large (${(file.size / 1024 / 1024).toFixed(2)}MB). Please use a file smaller than 3MB for local development.`);
        setUploadedFile(null);
        return;
      }
      setUploadedFile(file);
      setError('');
    } else {
      setError('Please select a valid PDF file.');
      setUploadedFile(null);
    }
  };

  const handleUpload = async () => {
    if (!uploadedFile) return;

    setIsUploading(true);
    try {
      // Create a FileReader to convert file to data URL instead of blob URL
      const reader = new FileReader();
      reader.onload = function(e) {
        try {
          const dataUrl = e.target.result;
          
          // Store the data URL in localStorage for persistence
          localStorage.setItem('currentChapterPDF', dataUrl);
          localStorage.setItem('currentChapterName', uploadedFile.name);
          
          if (onUpload) {
            onUpload(dataUrl, uploadedFile.name);
          }
          
          setError('');
          alert('PDF uploaded successfully!');
          setIsUploading(false);
        } catch (storageError) {
          console.error('Storage error:', storageError);
          setError('File too large for local storage. In production, this would be handled by a proper file server.');
          setIsUploading(false);
        }
      };
      
      reader.onerror = function() {
        setError('Failed to read file. Please try again.');
        setIsUploading(false);
      };
      
      // Read file as data URL (base64)
      reader.readAsDataURL(uploadedFile);
      
    } catch (err) {
      setError('Upload failed. Please try again.');
      setIsUploading(false);
    }
  };

  const handleLogout = () => {
    setIsAuthenticated(false);
    setPassword('');
    setUploadedFile(null);
    setError('');
  };

  if (!isAuthenticated) {
    return (
      <div style={{
        background: 'linear-gradient(135deg, #2c1810 0%, #3d2817 100%)',
        border: '1px solid #8b4513',
        borderRadius: '15px',
        padding: '20px',
        color: '#f4f1e8',
        maxWidth: '400px',
        margin: '20px auto'
      }}>
        <h3 style={{ 
          color: '#d4af37', 
          fontSize: '1.5rem',
          marginBottom: '1rem',
          textAlign: 'center'
        }}>
          🔐 Admin Access
        </h3>
        <form onSubmit={handlePasswordSubmit}>
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Enter password..."
            style={{
              width: '100%',
              padding: '12px',
              marginBottom: '15px',
              background: 'rgba(244, 241, 232, 0.1)',
              border: '1px solid rgba(212, 175, 55, 0.3)',
              borderRadius: '8px',
              color: '#f4f1e8',
              fontSize: '1rem',
              fontFamily: 'inherit'
            }}
          />
          {error && (
            <p style={{ color: '#ff6b6b', marginBottom: '10px', textAlign: 'center' }}>
              {error}
            </p>
          )}
          <button
            type="submit"
            style={{
              width: '100%',
              background: 'linear-gradient(45deg, #8b6914, #d4af37)',
              border: 'none',
              padding: '12px',
              borderRadius: '8px',
              color: '#1a1a2e',
              fontSize: '1rem',
              fontWeight: 'bold',
              cursor: 'pointer'
            }}
          >
            🔑 Access Upload
          </button>
        </form>
      </div>
    );
  }

  return (
    <div style={{
      background: 'linear-gradient(135deg, #2c1810 0%, #3d2817 100%)',
      border: '1px solid #8b4513',
      borderRadius: '15px',
      padding: '20px',
      color: '#f4f1e8',
      maxWidth: '500px',
      margin: '20px auto'
    }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
        <h3 style={{ 
          color: '#d4af37', 
          fontSize: '1.5rem',
          margin: '0'
        }}>
          📚 Upload Chapter PDF
        </h3>
        <button
          onClick={handleLogout}
          style={{
            background: 'transparent',
            border: '1px solid #d4af37',
            color: '#d4af37',
            padding: '5px 10px',
            borderRadius: '5px',
            cursor: 'pointer',
            fontSize: '0.8rem'
          }}
        >
          Logout
        </button>
      </div>
      
      <div style={{ marginBottom: '20px' }}>
        <input
          type="file"
          accept=".pdf"
          onChange={handleFileSelect}
          style={{
            width: '100%',
            padding: '12px',
            background: 'rgba(244, 241, 232, 0.1)',
            border: '1px solid rgba(212, 175, 55, 0.3)',
            borderRadius: '8px',
            color: '#f4f1e8',
            fontSize: '1rem'
          }}
        />
      </div>

      {uploadedFile && (
        <div style={{
          background: 'rgba(212, 175, 55, 0.1)',
          padding: '15px',
          borderRadius: '8px',
          marginBottom: '15px',
          border: '1px solid rgba(212, 175, 55, 0.3)'
        }}>
          <p style={{ margin: '0 0 10px 0', color: '#d4af37' }}>
            <strong>Selected:</strong> {uploadedFile.name}
          </p>
          <p style={{ margin: '0', color: '#b8b5a6', fontSize: '0.9rem' }}>
            Size: {(uploadedFile.size / 1024 / 1024).toFixed(2)} MB
          </p>
        </div>
      )}

      {error && (
        <p style={{ color: '#ff6b6b', marginBottom: '15px', textAlign: 'center' }}>
          {error}
        </p>
      )}

      <button
        onClick={handleUpload}
        disabled={!uploadedFile || isUploading}
        style={{
          width: '100%',
          background: uploadedFile && !isUploading 
            ? 'linear-gradient(45deg, #8b6914, #d4af37)' 
            : '#666',
          border: 'none',
          padding: '12px',
          borderRadius: '8px',
          color: '#1a1a2e',
          fontSize: '1rem',
          fontWeight: 'bold',
          cursor: uploadedFile && !isUploading ? 'pointer' : 'not-allowed'
        }}
      >
        {isUploading ? '📤 Uploading...' : '📤 Upload PDF'}
      </button>
    </div>
  );
};

export default PDFUpload;

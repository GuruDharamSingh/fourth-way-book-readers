import React, { useState } from 'react';
import { Worker, Viewer } from '@react-pdf-viewer/core';
import { defaultLayoutPlugin } from '@react-pdf-viewer/default-layout';
import '@react-pdf-viewer/core/lib/styles/index.css';
import '@react-pdf-viewer/default-layout/lib/styles/index.css';

const PDFViewer = ({ pdfUrl, isOpen, onClose }) => {
  const [error, setError] = useState('');
  
  const defaultLayoutPluginInstance = defaultLayoutPlugin({
    sidebarTabs: (defaultTabs) => [
      defaultTabs[0], // Thumbnails tab
      defaultTabs[1], // Bookmarks tab
    ],
  });

  const handleDocumentLoad = () => {
    setError('');
  };

  const handleDocumentError = (error) => {
    console.error('PDF loading error:', error);
    setError('Failed to load PDF. Please try uploading the file again.');
  };

  if (!isOpen) return null;

  return (
    <div style={{
      position: 'fixed',
      top: 0,
      left: 0,
      right: 0,
      bottom: 0,
      backgroundColor: 'rgba(0, 0, 0, 0.8)',
      zIndex: 1000,
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      padding: '20px'
    }}>
      <div style={{
        backgroundColor: '#1a1a2e',
        borderRadius: '10px',
        border: '2px solid #d4af37',
        width: '90%',
        height: '90%',
        maxWidth: '1200px',
        maxHeight: '800px',
        position: 'relative',
        overflow: 'hidden'
      }}>
        {/* Close button */}
        <button
          onClick={onClose}
          style={{
            position: 'absolute',
            top: '10px',
            right: '10px',
            background: '#d4af37',
            border: 'none',
            borderRadius: '50%',
            width: '30px',
            height: '30px',
            cursor: 'pointer',
            zIndex: 1001,
            fontSize: '18px',
            fontWeight: 'bold',
            color: '#1a1a2e'
          }}
        >
          ×
        </button>

        {/* PDF Viewer */}
        <div style={{ 
          width: '100%', 
          height: '100%',
          padding: '10px',
          paddingTop: '50px'
        }}>
          {error ? (
            <div style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              height: '100%',
              color: '#ff6b6b',
              textAlign: 'center',
              fontSize: '1.2rem'
            }}>
              <div>
                <p>{error}</p>
                <button
                  onClick={onClose}
                  style={{
                    background: '#d4af37',
                    border: 'none',
                    padding: '10px 20px',
                    borderRadius: '5px',
                    color: '#1a1a2e',
                    cursor: 'pointer',
                    marginTop: '10px'
                  }}
                >
                  Close
                </button>
              </div>
            </div>
          ) : (
            <Worker workerUrl="https://unpkg.com/pdfjs-dist@3.11.174/build/pdf.worker.min.js">
              <Viewer
                fileUrl={pdfUrl}
                plugins={[defaultLayoutPluginInstance]}
                onDocumentLoad={handleDocumentLoad}
                onDocumentLoadError={handleDocumentError}
                theme={{
                  theme: 'dark'
                }}
              />
            </Worker>
          )}
        </div>
      </div>
    </div>
  );
};

export default PDFViewer;

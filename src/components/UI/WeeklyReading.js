import React, { useState, useEffect } from 'react';
import PDFViewer from './PDFViewer';
import PDFUpload from './PDFUpload';
import MeetingCard from './MeetingCard';

const WeeklyReading = () => {
  const [isPDFViewerOpen, setIsPDFViewerOpen] = useState(false);
  const [currentPDFUrl, setCurrentPDFUrl] = useState(null);
  const [showUpload, setShowUpload] = useState(false);

  // Load saved PDF from localStorage on component mount
  useEffect(() => {
    const savedPDF = localStorage.getItem('currentChapterPDF');
    if (savedPDF) {
      setCurrentPDFUrl(savedPDF);
    } else {
      // Fallback to a sample PDF for demonstration
      setCurrentPDFUrl('https://mozilla.github.io/pdf.js/web/compressed.tracemonkey-pldi-09.pdf');
    }
  }, []);

  const handleViewChapter = () => {
    if (currentPDFUrl) {
      setIsPDFViewerOpen(true);
    } else {
      alert('No PDF available. Please upload a chapter PDF first.');
    }
  };

  const handlePDFUpload = (fileUrl, fileName) => {
    setCurrentPDFUrl(fileUrl);
    // You could also update the chapter info here if needed
  };

  const currentWeek = {
    chapter: "Chapter 12: The First Descent of Beelzebub Upon the Planet Earth",
    pages: "Pages 156-184",
    summary: "In this profound chapter, we witness Beelzebub's first observations of the strange beings inhabiting Earth, setting the stage for deeper contemplations on human nature and consciousness."
  };

  return (
    <div style={{
      background: '#0f1419',
      padding: '60px 20px',
      borderTop: '2px solid #d4af37'
    }}>
      <div style={{ maxWidth: '1200px', margin: '0 auto' }}>
        <h2 style={{
          textAlign: 'center',
          color: '#f4f1e8',
          fontSize: '2.5rem',
          marginBottom: '3rem',
          fontFamily: 'serif',
          fontWeight: '300'
        }}>
          📖 This Week's Reading
        </h2>
        
        <div style={{ display: 'flex', gap: '20px', flexWrap: 'wrap' }}>
          <div style={{ flex: 1, minWidth: '300px' }}>
            <div style={{
              background: 'linear-gradient(135deg, #1a1a2e 0%, #16213e 100%)',
              border: '1px solid #d4af37',
              borderRadius: '15px',
              color: '#f4f1e8',
              height: '100%',
              padding: '20px'
            }}>
              <h3 style={{ 
                color: '#d4af37', 
                fontSize: '1.5rem',
                marginBottom: '1rem',
                fontFamily: 'serif'
              }}>
                {currentWeek.chapter}
              </h3>
              <p style={{ 
                fontSize: '1.1rem', 
                marginBottom: '1rem',
                color: '#b8b5a6'
              }}>
                {currentWeek.pages}
              </p>
              <p style={{ 
                lineHeight: '1.6',
                marginBottom: '2rem',
                color: '#d1d1d1'
              }}>
                {currentWeek.summary}
              </p>
              <button 
                onClick={handleViewChapter}
                style={{
                background: currentPDFUrl 
                  ? 'linear-gradient(45deg, #8b4513, #a0522d)' 
                  : 'linear-gradient(45deg, #666, #888)',
                border: 'none',
                borderRadius: '20px',
                color: '#f4f1e8',
                padding: '10px 20px',
                cursor: 'pointer',
                marginRight: '10px'
              }}>
                � View Current Chapter
              </button>
              <button 
                onClick={() => setShowUpload(!showUpload)}
                style={{
                background: 'transparent',
                border: '2px solid #d4af37',
                borderRadius: '20px',
                color: '#d4af37',
                padding: '8px 16px',
                cursor: 'pointer',
                fontSize: '0.9rem'
              }}>
                {showUpload ? '🔼 Hide Upload' : '📤 Upload PDF'}
              </button>
            </div>
          </div>
          
          <div style={{ flex: 1, minWidth: '300px' }}>
            {/* Meeting Card with RSVP Integration */}
            <MeetingCard 
              meeting={{
                id: 'weekly-reading-july-27', // This will come from Firestore
                title: 'Weekly Reading Circle',
                description: 'Contemplative discussion & reflection on Beelzebub\'s Tales',
                date: new Date('2024-07-27T19:00:00'), // Will be Firestore timestamp
                duration: '90 minutes',
                format: 'Discussion',
                chapter: currentWeek.chapter,
                preparation: 'Read quietly, take notes, meditate on the content',
                location: 'Online/In-Person',
                attendees: [], // Will be populated from Firestore
                interested: [],
                notAttending: []
              }}
              user={null} // Will be populated when auth is connected
              onRSVP={(meetingId, rsvpType) => {
                console.log('RSVP:', meetingId, rsvpType);
                // Will handle RSVP updates here
              }}
            />
          </div>
        </div>

        {/* PDF Upload Section */}
        {showUpload && (
          <PDFUpload onUpload={handlePDFUpload} />
        )}

        {/* PDF Viewer Modal */}
        <PDFViewer 
          pdfUrl={currentPDFUrl}
          isOpen={isPDFViewerOpen}
          onClose={() => setIsPDFViewerOpen(false)}
        />
      </div>
    </div>
  );
};

export default WeeklyReading;

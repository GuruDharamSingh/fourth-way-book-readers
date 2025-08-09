import React, { useState } from 'react';

const Forum = () => {
  const [newPostTitle, setNewPostTitle] = useState('');
  const [newPostContent, setNewPostContent] = useState('');

  const posts = [
    {
      id: 1,
      author: "Sarah M.",
      avatar: "🧘‍♀️",
      time: "2 hours ago",
      title: "Thoughts on Beelzebub's observations of human automatism",
      content: "The way Gurdjieff describes our mechanical nature through Beelzebub's eyes is both humbling and awakening. I found myself questioning my own automatic responses...",
      replies: 7,
      likes: 12
    },
    {
      id: 2,
      author: "Michael R.",
      avatar: "🔍",
      time: "1 day ago",
      title: "The significance of the three-centered being concept",
      content: "I'm struggling to understand the practical application of the intellectual, emotional, and moving centers. How do we begin to observe these in ourselves?",
      replies: 15,
      likes: 8
    }
  ];

  return (
    <div style={{
      background: 'linear-gradient(180deg, #0f1419 0%, #1a1a2e 100%)',
      padding: '60px 20px',
      minHeight: '80vh'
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
          🗣️ Circle Discussions
        </h2>

        {/* New Post Form */}
        <div style={{
          background: 'linear-gradient(135deg, #2c1810 0%, #3d2817 100%)',
          border: '1px solid #d4af37',
          borderRadius: '15px',
          marginBottom: '2rem',
          padding: '25px'
        }}>
          <h3 style={{ color: '#d4af37', marginBottom: '1rem', fontFamily: 'serif' }}>
            💭 Share Your Contemplations
          </h3>
          <input
            type="text"
            placeholder="What insights are arising from this week's reading?"
            value={newPostTitle}
            onChange={(e) => setNewPostTitle(e.target.value)}
            style={{
              width: '100%',
              padding: '12px',
              marginBottom: '1rem',
              background: 'rgba(244, 241, 232, 0.1)',
              border: '1px solid rgba(212, 175, 55, 0.3)',
              borderRadius: '8px',
              color: '#f4f1e8',
              fontSize: '1rem'
            }}
          />
          <textarea
            placeholder="Share your reflections, questions, or insights from the reading..."
            value={newPostContent}
            onChange={(e) => setNewPostContent(e.target.value)}
            rows={4}
            style={{
              width: '100%',
              padding: '12px',
              marginBottom: '1rem',
              background: 'rgba(244, 241, 232, 0.1)',
              border: '1px solid rgba(212, 175, 55, 0.3)',
              borderRadius: '8px',
              color: '#f4f1e8',
              fontSize: '1rem',
              resize: 'vertical'
            }}
          />
          <button style={{
            background: 'linear-gradient(45deg, #d4af37, #f4d03f)',
            border: 'none',
            borderRadius: '20px',
            color: '#1a1a2e',
            fontWeight: 'bold',
            padding: '10px 20px',
            cursor: 'pointer'
          }}>
            🕯️ Share Reflection
          </button>
        </div>

        {/* Forum Posts */}
        {posts.map(post => (
          <div key={post.id} style={{
            background: 'linear-gradient(135deg, #1a1a2e 0%, #16213e 100%)',
            border: '1px solid rgba(212, 175, 55, 0.2)',
            borderRadius: '12px',
            marginBottom: '1.5rem',
            padding: '20px',
            transition: 'transform 0.2s ease, box-shadow 0.2s ease',
            cursor: 'pointer'
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.transform = 'translateY(-2px)';
            e.currentTarget.style.boxShadow = '0 8px 25px rgba(212, 175, 55, 0.1)';
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.transform = 'translateY(0)';
            e.currentTarget.style.boxShadow = 'none';
          }}>
            <div style={{ display: 'flex', alignItems: 'center', marginBottom: '1rem' }}>
              <span style={{ fontSize: '2rem', marginRight: '12px' }}>{post.avatar}</span>
              <div>
                <h4 style={{ 
                  color: '#d4af37', 
                  margin: '0 0 5px 0',
                  fontSize: '1rem',
                  fontWeight: 'bold'
                }}>
                  {post.author}
                </h4>
                <span style={{ color: '#888', fontSize: '0.9rem' }}>{post.time}</span>
              </div>
            </div>
            
            <h3 style={{ 
              color: '#f4f1e8', 
              marginBottom: '1rem',
              fontSize: '1.3rem',
              fontFamily: 'serif',
              fontWeight: '400'
            }}>
              {post.title}
            </h3>
            
            <p style={{ 
              color: '#d1d1d1', 
              lineHeight: '1.6',
              marginBottom: '1.5rem'
            }}>
              {post.content}
            </p>
            
            <div style={{ 
              display: 'flex', 
              gap: '20px',
              borderTop: '1px solid rgba(212, 175, 55, 0.1)',
              paddingTop: '15px'
            }}>
              <span style={{ color: '#888', fontSize: '0.9rem' }}>
                💬 {post.replies} replies
              </span>
              <span style={{ color: '#888', fontSize: '0.9rem' }}>
                ❤️ {post.likes} insights
              </span>
              <button style={{
                background: 'transparent',
                border: '1px solid rgba(212, 175, 55, 0.5)',
                borderRadius: '15px',
                color: '#d4af37',
                fontSize: '0.8rem',
                marginLeft: 'auto',
                padding: '5px 15px',
                cursor: 'pointer'
              }}>
                Join Discussion
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default Forum;

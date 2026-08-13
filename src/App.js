import React, { useState, useEffect } from 'react';
import { supabase } from './supabaseClient';

function App() {
  const [profiles, setProfiles] = useState([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchProfiles();
  }, []);

  async function fetchProfiles() {
    setLoading(true);
    // Fetch all profiles from Supabase
    const { data, error } = await supabase.from('profiles').select('*');
    if (error) {
      console.error('Error fetching profiles:', error);
    } else {
      setProfiles(data || []);
    }
    setLoading(false);
  }

  async function handleSwipe(status) {
    const currentProfile = profiles[currentIndex];
    if (!currentProfile) return;

    // Get current logged in user (or fallback for testing)
    const { data: { user } } = await supabase.auth.getUser();
    const userId = user?.id || 'demo-user-id';

    // 1. Record the swipe
    await supabase.from('swipes').insert([
      { swiper_id: userId, swiped_id: currentProfile.id, status }
    ]);

    // 2. Check for mutual match if liked
    if (status === 'like') {
      const { data } = await supabase
        .from('swipes')
        .select('*')
        .eq('swiper_id', currentProfile.id)
        .eq('swiped_id', userId)
        .eq('status', 'like');

      if (data && data.length > 0) {
        await supabase.from('matches').insert([
          { user1_id: userId, user2_id: currentProfile.id }
        ]);
        alert(`🎉 It's a Match with ${currentProfile.full_name}!`);
      }
    }

    // Move to next card
    setCurrentIndex((prev) => prev + 1);
  }

  const currentProfile = profiles[currentIndex];

  return (
    <div style={{ textAlign: 'center', padding: '40px 20px', fontFamily: 'Arial, sans-serif', backgroundColor: '#f5f7fb', minHeight: '100vh' }}>
      <h1 style={{ color: '#e91e63', marginBottom: '30px' }}>🔥 LoversPoint</h1>

      {loading ? (
        <p>Loading profiles...</p>
      ) : currentProfile ? (
        <div style={{
          border: '1px solid #e0e0e0',
          borderRadius: '16px',
          padding: '24px',
          maxWidth: '340px',
          margin: '0 auto',
          backgroundColor: '#ffffff',
          boxShadow: '0 4px 20px rgba(0,0,0,0.08)'
        }}>
          <img 
            src={currentProfile.photo_url || 'https://via.placeholder.com/300x300?text=No+Photo'} 
            alt={currentProfile.full_name} 
            style={{ width: '100%', height: '300px', objectFit: 'cover', borderRadius: '12px' }} 
          />
          <h2 style={{ marginTop: '16px', marginBottom: '8px' }}>{currentProfile.full_name || 'Anonymous User'}</h2>
          <p style={{ color: '#666', fontSize: '14px', height: '40px' }}>{currentProfile.bio || 'No bio provided yet.'}</p>
          
          <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '20px' }}>
            <button 
              onClick={() => handleSwipe('dislike')} 
              style={{ width: '48%', padding: '12px', backgroundColor: '#f44336', color: '#fff', border: 'none', borderRadius: '8px', cursor: 'pointer', fontWeight: 'bold' }}
            >
              ❌ Pass
            </button>
            <button 
              onClick={() => handleSwipe('like')} 
              style={{ width: '48%', padding: '12px', backgroundColor: '#4caf50', color: '#fff', border: 'none', borderRadius: '8px', cursor: 'pointer', fontWeight: 'bold' }}
            >
              💚 Like
            </button>
          </div>
        </div>
      ) : (
        <div style={{ backgroundColor: '#fff', padding: '30px', borderRadius: '12px', maxWidth: '340px', margin: '0 auto' }}>
          <h3>No more profiles!</h3>
          <p style={{ color: '#777' }}>Check back later for new matches in your area.</p>
        </div>
      )}
    </div>
  );
}

export default App;
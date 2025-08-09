import React from 'react';
import './App.css';
import Hero from './components/UI/Hero';
import WeeklyReading from './components/UI/WeeklyReading';
// import Forum from './components/UI/Forum'; // Temporarily removed from site
import Footer from './components/UI/Footer';
import MeetingsSection from './components/UI/MeetingsSection';

function App() {
  return (
    <div className="App">
      <Hero />
      <WeeklyReading />
      {/* <Forum /> */} {/* Temporarily removed from site */}
      <MeetingsSection />
      <Footer />
    </div>
  );
}

export default App;

import React from 'react';
import './App.css';
import Hero from './components/UI/Hero';
import WeeklyReading from './components/UI/WeeklyReading';
import Forum from './components/UI/Forum';
import Footer from './components/UI/Footer';

function App() {
  return (
    <div className="App">
      <Hero />
      <WeeklyReading />
      <Forum />
      <Footer />
    </div>
  );
}

export default App;

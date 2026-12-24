import { useState } from 'react';
import { Route, Routes, useLocation } from 'react-router-dom';
import { AnimatePresence } from 'framer-motion';
import Navbar from './components/Navbar.jsx';
import MusicPlayer from './components/MusicPlayer.jsx';
import Home, { Intro } from './pages/Home.jsx';
import OurStory from './pages/OurStory.jsx';
import Soundtrack from './pages/Soundtrack.jsx';
import { useMusic } from './context/MusicContext.jsx';

export default function App() {
  const location = useLocation();
  const music = useMusic();

  const [entered, setEntered] = useState(
    () =>
      sessionStorage.getItem('entered') === '1' || location.pathname !== '/'
  );

  // Triggered by a direct user click so browsers permit audio playback.
  const handleEnter = () => {
    sessionStorage.setItem('entered', '1');
    setEntered(true);
    music.playIndex(0);
  };

  if (!entered) {
    return <Intro onEnter={handleEnter} />;
  }

  return (
    <>
      <Navbar />

      <AnimatePresence mode="wait">
        <Routes location={location} key={location.pathname}>
          <Route path="/" element={<Home />} />
          <Route path="/story" element={<OurStory />} />
          <Route path="/soundtrack" element={<Soundtrack />} />
        </Routes>
      </AnimatePresence>

      <MusicPlayer />
    </>
  );
}

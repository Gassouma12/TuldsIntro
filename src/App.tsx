import { useState, useEffect, useRef } from 'react'
import WelcomePage from './components/WelcomePage'
import TransitionModal from './components/TransitionModal'
import HomePage from './components/HomePage'
import SoundPromptModal from './components/SoundPromptModal'
import VolumeControl from './components/VolumeControl'
import bgMusic from './assets/Katyusha.mp3'

type PageState = 'welcome' | 'transition' | 'home'

function App() {
  const [currentPage, setCurrentPage] = useState<PageState>('welcome')
  const [showSoundModal, setShowSoundModal] = useState(false)
  const [soundEnabled, setSoundEnabled] = useState(false)
  const [volume, setVolume] = useState(0.5)
  const [isMuted, setIsMuted] = useState(false)
  const audioRef = useRef<HTMLAudioElement | null>(null)

  useEffect(() => {
    // Check localStorage on mount
    const savedPreference = localStorage.getItem('tulds_sound_preference')
    if (savedPreference === null) {
      setShowSoundModal(true)
    } else {
      const isEnabled = savedPreference === 'enabled'
      setSoundEnabled(isEnabled)
      if (isEnabled) {
        // Attempt autoplay if previously allowed. Realistically, browsers might still block it without a fresh interaction.
        setTimeout(() => {
          if (audioRef.current) {
            audioRef.current.play().catch(e => {
              console.log('Autoplay blocked pending user interaction:', e);
              // Setup a one-time global event listener to start audio on the first user interaction
              const playOnInteract = () => {
                audioRef.current?.play().catch(console.error);
                document.removeEventListener('click', playOnInteract);
                document.removeEventListener('keydown', playOnInteract);
                document.removeEventListener('touchstart', playOnInteract);
              };
              document.addEventListener('click', playOnInteract);
              document.addEventListener('keydown', playOnInteract);
              document.addEventListener('touchstart', playOnInteract);
            });
          }
        }, 500);
      }
    }
  }, [])

  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.volume = isMuted ? 0 : volume;
    }
  }, [volume, isMuted])

  const handleSoundChoice = (enabled: boolean) => {
    localStorage.setItem('tulds_sound_preference', enabled ? 'enabled' : 'disabled')
    setSoundEnabled(enabled)
    setShowSoundModal(false)
    if (enabled && audioRef.current) {
      audioRef.current.play().catch(e => console.error('Playback error:', e))
    }
  }

  const toggleMute = () => {
    if (!soundEnabled && isMuted) {
      // If user tries to unmute but it wasn't enabled initially
      setSoundEnabled(true)
      localStorage.setItem('tulds_sound_preference', 'enabled')
      if (audioRef.current) audioRef.current.play().catch(console.error)
    }
    setIsMuted(!isMuted)
  }

  const handleEnterGate = () => {
    setCurrentPage('transition')
  }

  const handleTransitionComplete = () => {
    setCurrentPage('home')
  }

  return (
    <>
      <audio ref={audioRef} src={bgMusic} loop />

      {showSoundModal && (
        <SoundPromptModal 
          isOpen={showSoundModal} 
          onChoice={handleSoundChoice} 
        />
      )}

      <VolumeControl 
        volume={volume} 
        setVolume={setVolume} 
        isMuted={isMuted || !soundEnabled} 
        toggleMute={toggleMute} 
        isVisible={!showSoundModal}
      />

      {!showSoundModal && currentPage === 'welcome' && <WelcomePage onEnter={handleEnterGate} />}
      {!showSoundModal && currentPage === 'home' && <HomePage />}
      {!showSoundModal && (
        <TransitionModal 
          isOpen={currentPage === 'transition'} 
          onComplete={handleTransitionComplete} 
        />
      )}
    </>
  )
}

export default App



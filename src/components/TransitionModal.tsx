import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import logoWhite from '../assets/whitelogo.png';

interface TransitionModalProps {
    isOpen: boolean;
    onComplete: () => void;
}

const TransitionModal = ({ isOpen, onComplete }: TransitionModalProps) => {
    const [animationStage, setAnimationStage] = useState<'initial' | 'beat1' | 'pause1' | 'beat2' | 'pause2' | 'slide' | 'hold' | 'exit'>('initial');

    useEffect(() => {
        if (!isOpen) return;

        console.log('TransitionModal opened, starting animation sequence');

        // Create heartbeat sound using Web Audio API
        const createHeartbeatSound = async () => {
            try {
                const AudioContextClass = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
                const audioContext = new AudioContextClass();

                // Resume audio context (required for autoplay policy)
                await audioContext.resume();

                const playBeat = () => {
                    const oscillator = audioContext.createOscillator();
                    const gainNode = audioContext.createGain();

                    oscillator.connect(gainNode);
                    gainNode.connect(audioContext.destination);

                    oscillator.frequency.value = 80; // Low frequency for heartbeat
                    oscillator.type = 'sine';

                    gainNode.gain.setValueAtTime(0, audioContext.currentTime);
                    gainNode.gain.linearRampToValueAtTime(0.3, audioContext.currentTime + 0.05);
                    gainNode.gain.linearRampToValueAtTime(0, audioContext.currentTime + 0.15);

                    oscillator.start(audioContext.currentTime);
                    oscillator.stop(audioContext.currentTime + 0.15);
                };

                // First heartbeat (2 quick pumps)
                playBeat();
                setTimeout(playBeat, 200);

                // Second heartbeat after 1 sec pause (2 more pumps)
                setTimeout(() => {
                    playBeat();
                    setTimeout(playBeat, 200);
                }, 1800); // 1 sec pause after first beat completes
            } catch (error) {
                console.error('Audio playback failed:', error);
            }
        };

        createHeartbeatSound();

        // Animation timing sequence
        const timers = [
            setTimeout(() => {
                console.log('Stage: beat1');
                setAnimationStage('beat1');
            }, 50),
            setTimeout(() => {
                console.log('Stage: pause1');
                setAnimationStage('pause1');
            }, 800),
            setTimeout(() => {
                console.log('Stage: beat2');
                setAnimationStage('beat2');
            }, 1800),
            setTimeout(() => {
                console.log('Stage: pause2');
                setAnimationStage('pause2');
            }, 2600),
            setTimeout(() => {
                console.log('Stage: slide - should start smooth transition to x: -60');
                setAnimationStage('slide');
            }, 3600),
            setTimeout(() => {
                console.log('Stage: hold');
                setAnimationStage('hold');
            }, 4400),
            setTimeout(() => {
                console.log('Stage: exit');
                setAnimationStage('exit');
            }, 6400),
            setTimeout(() => {
                console.log('Redirecting...');
                onComplete();
            }, 6900),
        ];

        return () => {
            timers.forEach(timer => clearTimeout(timer));
        };
    }, [isOpen, onComplete]);

    if (!isOpen) return null;

    return (
        <AnimatePresence>
            <motion.div
                className="fixed inset-0 z-[100] bg-black flex items-center justify-center overflow-hidden"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.3 }}
            >
                <motion.div
                    className="flex items-center justify-center gap-12 relative"
                    style={{ width: '100%', height: '100vh' }}
                    animate={
                        animationStage === 'exit' ? {
                            opacity: 0,
                            x: 200,
                            transition: {
                                duration: 0.5,
                                ease: "easeIn"
                            }
                        } : {
                            opacity: 1,
                            x: 0
                        }
                    }
                >
                    {/* Logo with heartbeat animation */}
                    <motion.img
                        src={logoWhite}
                        alt="Tu'LDS Logo"
                        className="h-[30vh] md:h-[40vh] lg:h-[50vh] w-auto object-contain z-10 max-w-[40vw] md:max-w-none"
                        style={{ position: 'absolute' }}
                        initial={{ scale: 0, opacity: 0, x: 0 }}
                        animate={{
                            scale: animationStage === 'initial' ? 1 :
                                animationStage === 'beat1' ? [1, 1.15, 0.95, 1.05, 1] :
                                    animationStage === 'beat2' ? [1, 1.15, 0.95, 1.05, 1] :
                                        1,
                            opacity: 1,
                            x: (animationStage === 'slide' || animationStage === 'hold' || animationStage === 'exit') 
                                ? (typeof window !== 'undefined' && window.innerWidth < 768 ? -80 : -180) 
                                : 0
                        }}
                        transition={{
                            scale: {
                                duration: (animationStage === 'beat1' || animationStage === 'beat2') ? 0.75 : 0.5,
                                times: (animationStage === 'beat1' || animationStage === 'beat2') ? [0, 0.2, 0.4, 0.7, 1] : undefined,
                                ease: (animationStage === 'beat1' || animationStage === 'beat2') ? "easeInOut" : "easeOut"
                            },
                            x: {
                                duration: (animationStage === 'slide' || animationStage === 'hold' || animationStage === 'exit') ? 0.8 : 0,
                                ease: [0.4, 0, 0.2, 1]
                            },
                            opacity: {
                                duration: 0.5
                            }
                        }}
                        onUpdate={(latest) => {
                            console.log('Logo animation state:', animationStage, 'x:', latest.x, 'scale:', latest.scale);
                        }}
                    />

                    {/* "Presents" text */}
                    <AnimatePresence>
                        {(animationStage === 'slide' || animationStage === 'hold' || animationStage === 'exit') && (
                            <motion.div
                                className="text-white text-2xl md:text-4xl lg:text-5xl font-light tracking-[0.2em] md:tracking-[0.3em] uppercase px-4"
                                style={{
                                    position: 'absolute',
                                    textShadow: '0 0 20px rgba(6, 182, 212, 0.5)'
                                }}
                                initial={{ opacity: 0, x: 100 }}
                                animate={{
                                    opacity: 1,
                                    x: typeof window !== 'undefined' && window.innerWidth < 768 ? 100 : 200,
                                }}
                                transition={{
                                    duration: 0.8,
                                    ease: [0.4, 0, 0.2, 1]
                                }}
                            >
                                Presents
                            </motion.div>
                        )}
                    </AnimatePresence>
                </motion.div>

                {/* Glow effect */}
                <motion.div
                    className="absolute inset-0 flex items-center justify-center pointer-events-none"
                    animate={
                        animationStage === 'beat1' || animationStage === 'beat2' ? {
                            opacity: [0, 0.6, 0],
                            scale: [0.8, 1.4, 1],
                        } : {}
                    }
                    transition={{
                        duration: 0.75,
                        times: [0, 0.4, 1],
                        ease: "easeOut"
                    }}
                >
                    <div className="w-[60vh] h-[60vh] rounded-full bg-cyan-500/30 blur-3xl" />
                </motion.div>
            </motion.div>
        </AnimatePresence>
    );
};

export default TransitionModal;

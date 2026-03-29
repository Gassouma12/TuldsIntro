import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

interface WelcomePageProps {
    onEnter: () => void;
}

const WelcomePage = ({ onEnter }: WelcomePageProps) => {
    const [buttonPosition, setButtonPosition] = useState({ x: 0, y: 0 });
    const [isScratching, setIsScratching] = useState(false);
    const [showInstruction, setShowInstruction] = useState(true);
    const [overlayRevealed, setOverlayRevealed] = useState(false);

    const canvasRef = useRef<HTMLCanvasElement>(null);
    const contextRef = useRef<CanvasRenderingContext2D | null>(null);
    const buttonAreaScratchedRef = useRef<Set<string>>(new Set());
    const buttonRef = useRef<HTMLButtonElement>(null);

    // Initialize canvas for scratch effect
    useEffect(() => {
        const canvas = canvasRef.current;
        if (!canvas) return;

        const ctx = canvas.getContext('2d', { willReadFrequently: true });
        if (!ctx) return;

        canvas.width = window.innerWidth;
        canvas.height = window.innerHeight;

        ctx.fillStyle = '#000000';
        ctx.fillRect(0, 0, canvas.width, canvas.height);

        const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
        const data = imageData.data;
        for (let i = 0; i < data.length; i += 4) {
            const noise = Math.random() * 15;
            data[i] = noise;
            data[i + 1] = noise;
            data[i + 2] = noise;
        }
        ctx.putImageData(imageData, 0, 0);

        contextRef.current = ctx;

        const handleResize = () => {
            canvas.width = window.innerWidth;
            canvas.height = window.innerHeight;
            ctx.fillStyle = '#000000';
            ctx.fillRect(0, 0, canvas.width, canvas.height);
        };

        window.addEventListener('resize', handleResize);
        return () => window.removeEventListener('resize', handleResize);
    }, []);

    // Generate random position on mount, avoiding hero content area
    useEffect(() => {
        const calculateRandomPosition = () => {
            const viewportWidth = window.innerWidth;
            const viewportHeight = window.innerHeight;

            const buttonWidth = 200;
            const buttonHeight = 60;
            const padding = 40;

            const heroCenterX = viewportWidth / 2;
            const heroCenterY = viewportHeight / 2;
            const heroWidth = Math.min(viewportWidth * 0.6, 800);
            const heroHeight = viewportHeight * 0.5;

            const heroLeft = heroCenterX - heroWidth / 2;
            const heroRight = heroCenterX + heroWidth / 2;
            const heroTop = heroCenterY - heroHeight / 2;
            const heroBottom = heroCenterY + heroHeight / 2;

            let randomX, randomY;
            let attempts = 0;
            const maxAttempts = 50;

            do {
                randomX = Math.random() * (viewportWidth - buttonWidth - padding * 2) + padding;
                randomY = Math.random() * (viewportHeight - buttonHeight - padding * 2) + padding;
                attempts++;

                const buttonCenterX = randomX + buttonWidth / 2;
                const buttonCenterY = randomY + buttonHeight / 2;

                const isOutsideHero =
                    buttonCenterX < heroLeft ||
                    buttonCenterX > heroRight ||
                    buttonCenterY < heroTop ||
                    buttonCenterY > heroBottom;

                if (isOutsideHero || attempts >= maxAttempts) {
                    break;
                }
            } while (attempts < maxAttempts);

            setButtonPosition({ x: randomX, y: randomY });
        };

        calculateRandomPosition();

        window.addEventListener('resize', calculateRandomPosition);
        return () => window.removeEventListener('resize', calculateRandomPosition);
    }, []);

    // Auto-hide instruction after 2 seconds
    useEffect(() => {
        const timer = setTimeout(() => {
            setShowInstruction(false);
        }, 2000);
        return () => clearTimeout(timer);
    }, []);

    // Scratch/reveal logic - marks all cells within scratch radius
    const scratch = (x: number, y: number) => {
        const ctx = contextRef.current;
        if (!ctx || overlayRevealed) return;

        const canvas = canvasRef.current;
        const button = buttonRef.current;
        if (!canvas || !button) return;

        const scratchRadius = 40;
        ctx.globalCompositeOperation = 'destination-out';
        ctx.beginPath();
        ctx.arc(x, y, scratchRadius, 0, Math.PI * 2);
        ctx.fill();

        const rect = button.getBoundingClientRect();
        const buttonLeft = rect.left;
        const buttonTop = rect.top;
        const buttonWidth = rect.width;
        const buttonHeight = rect.height;
        const buttonRight = buttonLeft + buttonWidth;
        const buttonBottom = buttonTop + buttonHeight;

        const gridSize = 8;
        let newCellsScratched = 0;

        const minCheckX = Math.max(buttonLeft, x - scratchRadius);
        const maxCheckX = Math.min(buttonRight, x + scratchRadius);
        const minCheckY = Math.max(buttonTop, y - scratchRadius);
        const maxCheckY = Math.min(buttonBottom, y + scratchRadius);

        for (let checkX = minCheckX; checkX <= maxCheckX; checkX += gridSize / 2) {
            for (let checkY = minCheckY; checkY <= maxCheckY; checkY += gridSize / 2) {
                if (checkX >= buttonLeft && checkX <= buttonRight &&
                    checkY >= buttonTop && checkY <= buttonBottom) {

                    const distance = Math.sqrt(Math.pow(checkX - x, 2) + Math.pow(checkY - y, 2));

                    if (distance <= scratchRadius) {
                        const relativeX = Math.floor((checkX - buttonLeft) / gridSize);
                        const relativeY = Math.floor((checkY - buttonTop) / gridSize);
                        const buttonKey = `${relativeX}_${relativeY}`;

                        if (!buttonAreaScratchedRef.current.has(buttonKey)) {
                            buttonAreaScratchedRef.current.add(buttonKey);
                            newCellsScratched++;
                        }
                    }
                }
            }
        }

        if (newCellsScratched > 0) {
            const totalButtonCellsX = Math.ceil(buttonWidth / gridSize);
            const totalButtonCellsY = Math.ceil(buttonHeight / gridSize);
            const totalButtonCells = totalButtonCellsX * totalButtonCellsY;

            const scratchedCells = buttonAreaScratchedRef.current.size;
            const buttonProgress = (scratchedCells / totalButtonCells) * 100;

            if (buttonProgress >= 70) {
                setOverlayRevealed(true);
            }
        }
    };

    const handleMouseDown = () => setIsScratching(true);
    const handleMouseUp = () => setIsScratching(false);

    const handleMouseMove = (e: React.MouseEvent<HTMLCanvasElement>) => {
        if (!isScratching) return;
        const canvas = canvasRef.current;
        if (!canvas) return;

        const rect = canvas.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;
        scratch(x, y);
    };

    const handleTouchStart = (e: React.TouchEvent<HTMLCanvasElement>) => {
        e.preventDefault();
        setIsScratching(true);

        const canvas = canvasRef.current;
        if (!canvas) return;

        const rect = canvas.getBoundingClientRect();
        const touch = e.touches[0];
        const x = touch.clientX - rect.left;
        const y = touch.clientY - rect.top;
        scratch(x, y);
    };

    const handleTouchMove = (e: React.TouchEvent<HTMLCanvasElement>) => {
        e.preventDefault();
        if (!isScratching) return;

        const canvas = canvasRef.current;
        if (!canvas) return;

        const rect = canvas.getBoundingClientRect();
        const touch = e.touches[0];
        const x = touch.clientX - rect.left;
        const y = touch.clientY - rect.top;
        scratch(x, y);
    };

    const handleTouchEnd = (e: React.TouchEvent<HTMLCanvasElement>) => {
        e.preventDefault();
        setIsScratching(false);
    };

    return (
        <div className="relative min-h-screen overflow-hidden">
            <div className="absolute inset-0">
                <div className="absolute inset-0 overflow-hidden pointer-events-none">
                    <motion.div
                        className="absolute w-[500px] h-[500px] rounded-full bg-gradient-to-r from-cyan-500/20 to-blue-500/20 blur-3xl"
                        animate={{
                            x: [0, 100, 0],
                            y: [0, -100, 0],
                            scale: [1, 1.2, 1],
                        }}
                        transition={{
                            duration: 15,
                            repeat: Infinity,
                            ease: "easeInOut"
                        }}
                        style={{ top: '10%', left: '10%' }}
                    />
                    <motion.div
                        className="absolute w-[600px] h-[600px] rounded-full bg-gradient-to-r from-purple-500/20 to-pink-500/20 blur-3xl"
                        animate={{
                            x: [0, -100, 0],
                            y: [0, 100, 0],
                            scale: [1, 1.3, 1],
                        }}
                        transition={{
                            duration: 20,
                            repeat: Infinity,
                            ease: "easeInOut"
                        }}
                        style={{ bottom: '10%', right: '10%' }}
                    />
                </div>

                <div className="absolute inset-0 bg-[linear-gradient(rgba(56,189,248,0.03)_1px,transparent_1px),linear-gradient(90deg,rgba(56,189,248,0.03)_1px,transparent_1px)] bg-[size:100px_100px] [mask-image:radial-gradient(ellipse_80%_50%_at_50%_50%,#000_70%,transparent_100%)]" />

                <div className="relative z-10 flex flex-col items-center justify-center min-h-screen px-6">
                    <motion.div
                        initial={{ opacity: 0, y: -50 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 1, ease: "easeOut" }}
                        className="text-center mb-12 max-w-4xl"
                    >
                        <motion.div
                            initial={{ opacity: 0, scale: 0.8 }}
                            animate={{ opacity: 1, scale: 1 }}
                            transition={{ delay: 0.3, duration: 0.8 }}
                            className="inline-block mb-6"
                        >
                            <div className="px-4 py-2 rounded-full bg-gradient-to-r from-cyan-500/10 to-purple-500/10 border border-cyan-500/20 backdrop-blur-sm">
                                <p className="text-sm font-medium text-cyan-400 tracking-wider uppercase">
                                    AIESEC Tunisia National Conference
                                </p>
                            </div>
                        </motion.div>

                        <motion.h1
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            transition={{ delay: 0.5, duration: 1 }}
                            className="text-6xl md:text-8xl lg:text-9xl font-bold mb-6 tracking-tight"
                        >
                            <span className="bg-gradient-to-r from-cyan-400 via-blue-500 to-purple-600 bg-clip-text text-transparent text-glow">
                                Tu'LDS
                            </span>
                        </motion.h1>

                        <motion.h2
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            transition={{ delay: 0.7, duration: 1 }}
                            className="text-4xl md:text-5xl font-bold mb-4 text-slate-200"
                        >
                            2K26
                        </motion.h2>

                        <motion.p
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            transition={{ delay: 0.9, duration: 1 }}
                            className="text-lg md:text-xl text-slate-400 max-w-2xl mx-auto leading-relaxed"
                        >
                            Where leadership meets innovation. Where delegates become changemakers.
                        </motion.p>
                    </motion.div>

                    {[...Array(12)].map((_, i) => {
                        const initialX = (i * 123.456) % window.innerWidth;
                        const initialY = (i * 234.567) % window.innerHeight;
                        const targetY = ((i + 1) * 345.678) % window.innerHeight;
                        const duration = 10 + (i * 1.5) % 10;
                        const delay = (i * 0.8) % 5;

                        return (
                            <motion.div
                                key={i}
                                className="absolute w-1 h-1 bg-cyan-400/40 rounded-full"
                                initial={{
                                    x: initialX,
                                    y: initialY,
                                    opacity: 0,
                                }}
                                animate={{
                                    y: [null, targetY],
                                    opacity: [0, 0.6, 0],
                                }}
                                transition={{
                                    duration: duration,
                                    repeat: Infinity,
                                    delay: delay,
                                }}
                            />
                        );
                    })}
                </div>

                <motion.div
                    initial={{ opacity: 0, scale: 0 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ delay: 1.2, duration: 0.8, type: "spring", stiffness: 200 }}
                    style={{
                        position: 'fixed',
                        left: `${buttonPosition.x}px`,
                        top: `${buttonPosition.y}px`,
                    }}
                    className="z-50"
                >
                    <motion.button
                        ref={buttonRef}
                        onClick={onEnter}
                        className="group relative px-8 py-4 overflow-hidden rounded-full font-semibold text-lg tracking-wide transition-all duration-300"
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                    >
                        <motion.div
                            className="absolute inset-0 bg-gradient-to-r from-cyan-500 via-blue-500 to-purple-600"
                            animate={{
                                backgroundPosition: ['0% 50%', '100% 50%', '0% 50%'],
                            }}
                            transition={{
                                duration: 3,
                                repeat: Infinity,
                                ease: "linear"
                            }}
                            style={{ backgroundSize: '200% 100%' }}
                        />

                        <motion.div
                            className="absolute inset-0 opacity-0 group-hover:opacity-100 blur-xl bg-gradient-to-r from-cyan-500 via-blue-500 to-purple-600 transition-opacity duration-300"
                            style={{ zIndex: -1 }}
                        />

                        <span className="relative z-10 text-white flex items-center gap-3">
                            Enter the Gate
                            <motion.svg
                                className="w-5 h-5"
                                fill="none"
                                stroke="currentColor"
                                viewBox="0 0 24 24"
                                animate={{ x: [0, 5, 0] }}
                                transition={{ duration: 1.5, repeat: Infinity }}
                            >
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7l5 5m0 0l-5 5m5-5H6" />
                            </motion.svg>
                        </span>

                        <motion.div
                            className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent"
                            animate={{
                                x: ['-200%', '200%'],
                            }}
                            transition={{
                                duration: 2,
                                repeat: Infinity,
                                ease: "easeInOut",
                                repeatDelay: 1,
                            }}
                        />
                    </motion.button>
                </motion.div>

                <motion.div
                    initial={{ opacity: 0, y: 50 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 1.5, duration: 1 }}
                    className="fixed bottom-8 left-0 right-0 flex justify-center items-center gap-8 px-6 z-20"
                >
                    <div className="flex items-center gap-2 text-slate-500 text-sm">
                        <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
                        <span>Ready to Begin</span>
                    </div>
                    <div className="h-4 w-px bg-slate-700" />
                    <div className="text-slate-500 text-sm">
                        2026 Edition
                    </div>
                </motion.div>
            </div>

            {/* Test button to trigger transition directly */}
            <motion.button
                onClick={onEnter}
                className="fixed top-8 right-8 z-[60] px-6 py-3 bg-cyan-500 hover:bg-cyan-600 text-white rounded-lg font-semibold shadow-lg transition-colors"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 1 }}
            >
                Test Transition
            </motion.button>

            <AnimatePresence>
                {!overlayRevealed && (
                    <>
                        {/* Green debug box showing button position */}
                        <motion.div
                            className="fixed z-[49] pointer-events-none"
                            style={{
                                left: `${buttonPosition.x}px`,
                                top: `${buttonPosition.y}px`,
                            }}
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            transition={{ delay: 1.2 }}
                        >
                            <div className="outline outline-4 outline-green-500 rounded-full px-8 py-4">
                                <span className="text-lg font-semibold opacity-0">Enter the Gate</span>
                                <span className="w-5 h-5 inline-block ml-3 opacity-0" />
                            </div>
                        </motion.div>

                        <motion.canvas
                            ref={canvasRef}
                            className="fixed inset-0 z-50 cursor-grab active:cursor-grabbing touch-none"
                            style={{
                                width: '100vw',
                                height: '100vh',
                                touchAction: 'none'
                            }}
                            onMouseDown={handleMouseDown}
                            onMouseUp={handleMouseUp}
                            onMouseMove={handleMouseMove}
                            onMouseLeave={handleMouseUp}
                            onTouchStart={handleTouchStart}
                            onTouchMove={handleTouchMove}
                            onTouchEnd={handleTouchEnd}
                            initial={{ opacity: 1 }}
                            exit={{
                                opacity: 0,
                                transition: { duration: 1, ease: "easeInOut" }
                            }}
                        />
                    </>
                )}
            </AnimatePresence>

            <AnimatePresence>
                {showInstruction && !overlayRevealed && (
                    <motion.div
                        className="fixed inset-0 z-[60] flex flex-col items-center justify-center pointer-events-none"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        transition={{ duration: 0.5 }}
                    >
                        <motion.div
                            className="text-center"
                            animate={{
                                y: [0, -10, 0],
                            }}
                            transition={{
                                duration: 2,
                                repeat: Infinity,
                                ease: "easeInOut"
                            }}
                        >
                            <motion.div
                                className="mb-4 flex justify-center"
                                animate={{
                                    scale: [1, 1.1, 1],
                                    rotate: [0, 5, -5, 0],
                                }}
                                transition={{
                                    duration: 1.5,
                                    repeat: Infinity,
                                    ease: "easeInOut"
                                }}
                            >
                                <svg
                                    className="w-12 h-12 text-cyan-400/80"
                                    fill="none"
                                    stroke="currentColor"
                                    viewBox="0 0 24 24"
                                >
                                    <path
                                        strokeLinecap="round"
                                        strokeLinejoin="round"
                                        strokeWidth={1.5}
                                        d="M7 11.5V14m0-2.5v-6a1.5 1.5 0 113 0m-3 6a1.5 1.5 0 00-3 0v2a7.5 7.5 0 0015 0v-5a1.5 1.5 0 00-3 0m-6-3V11m0-5.5v-1a1.5 1.5 0 013 0v1m0 0V11m0-5.5a1.5 1.5 0 013 0v3m0 0V11"
                                    />
                                </svg>
                            </motion.div>

                            <motion.p
                                className="text-lg md:text-xl font-light text-slate-300 tracking-wide"
                                animate={{
                                    opacity: [0.7, 1, 0.7],
                                }}
                                transition={{
                                    duration: 2,
                                    repeat: Infinity,
                                    ease: "easeInOut"
                                }}
                            >
                                Scratch the gate to reveal your path
                            </motion.p>

                            <motion.div
                                className="absolute inset-0 -z-10"
                                animate={{
                                    scale: [1, 1.2, 1],
                                    opacity: [0.3, 0.5, 0.3],
                                }}
                                transition={{
                                    duration: 3,
                                    repeat: Infinity,
                                    ease: "easeInOut"
                                }}
                            >
                                <div className="w-full h-full bg-cyan-500/20 blur-3xl" />
                            </motion.div>
                        </motion.div>
                    </motion.div>
                )}
            </AnimatePresence>

            <AnimatePresence>
                {!overlayRevealed && (
                    <motion.div
                        className="fixed inset-0 z-[45] pointer-events-none"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 0.3 }}
                        exit={{ opacity: 0 }}
                    >
                        <motion.div
                            className="absolute w-[800px] h-[800px] rounded-full bg-gradient-to-r from-indigo-900/30 to-purple-900/30 blur-3xl"
                            animate={{
                                x: ['-20%', '120%'],
                                y: ['-20%', '120%'],
                            }}
                            transition={{
                                duration: 20,
                                repeat: Infinity,
                                ease: "linear"
                            }}
                            style={{ top: '50%', left: '50%', transform: 'translate(-50%, -50%)' }}
                        />
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
};

export default WelcomePage;

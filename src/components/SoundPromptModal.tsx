import { motion, AnimatePresence } from 'framer-motion';

interface SoundPromptModalProps {
    isOpen: boolean;
    onChoice: (enabled: boolean) => void;
}

const SoundPromptModal = ({ isOpen, onChoice }: SoundPromptModalProps) => {
    return (
        <AnimatePresence>
            {isOpen && (
                <motion.div
                    className="fixed inset-0 z-[9999] flex flex-col items-center justify-center bg-black overflow-hidden"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0, transition: { duration: 0.8, ease: "easeInOut" } }}
                >
                    {/* Background effects from WelcomePage to blend in seamlessly */}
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

                    <motion.div
                        className="relative z-10 flex flex-col items-center justify-center text-center px-6 max-w-3xl"
                        initial={{ opacity: 0, scale: 0.95 }}
                        animate={{ opacity: 1, scale: 1 }}
                        transition={{ duration: 0.8, delay: 0.2 }}
                    >
                        <motion.div
                            animate={{ scale: [1, 1.1, 1] }}
                            transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
                            className="mb-8 p-6 rounded-full bg-slate-900/50 border border-slate-700/50 shadow-[0_0_30px_rgba(6,182,212,0.15)] backdrop-blur-md"
                        >
                            <svg className="w-16 h-16 text-cyan-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M15.536 8.464a5 5 0 010 7.072m2.828-9.9a9 9 0 010 12.728M5.586 15H4a1 1 0 01-1-1v-4a1 1 0 011-1h1.586l4.707-4.707C10.923 3.663 12 4.109 12 5v14c0 .891-1.077 1.337-1.707.707L5.586 15z" />
                            </svg>
                        </motion.div>

                        <h1 className="text-4xl md:text-6xl font-bold text-white mb-6 tracking-tight">
                            <span className="bg-gradient-to-r from-cyan-400 via-blue-500 to-purple-600 bg-clip-text text-transparent text-glow">
                                Tu'LDS 2K26
                            </span>
                        </h1>
                        
                        <h2 className="text-2xl md:text-3xl font-light text-slate-200 mb-6 tracking-wide">
                            Immersive Experience
                        </h2>
                        
                        <p className="text-lg md:text-xl text-slate-400 mb-12 font-light leading-relaxed">
                            For the ultimate journey, we highly recommend enabling sound.<br/>
                            Would you like to enter with audio?
                        </p>

                        <div className="flex flex-col sm:flex-row gap-6 justify-center w-full sm:w-auto">
                            <button
                                onClick={() => onChoice(true)}
                                className="px-8 py-4 bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-white rounded-full font-semibold text-lg transition-all relative overflow-hidden group shadow-[0_0_20px_rgba(6,182,212,0.4)] hover:shadow-[0_0_35px_rgba(6,182,212,0.6)]"
                            >
                                <span className="relative z-10 flex items-center justify-center gap-3">
                                    <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14.752 11.168l-3.197-2.132A1 1 0 0010 9.87v4.263a1 1 0 001.555.832l3.197-2.132a1 1 0 000-1.664z" />
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                                    </svg>
                                    Enable Sound
                                </span>
                            </button>
                            
                            <button
                                onClick={() => onChoice(false)}
                                className="px-8 py-4 bg-transparent hover:bg-slate-800/50 text-slate-300 rounded-full font-semibold text-lg transition-all border border-slate-700 hover:border-slate-500"
                            >
                                Continue in Silence
                            </button>
                        </div>
                    </motion.div>
                </motion.div>
            )}
        </AnimatePresence>
    );
};

export default SoundPromptModal;

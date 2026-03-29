const HomePage = () => {
    return (
        <div className="relative min-h-screen overflow-hidden bg-gradient-to-br from-slate-950 via-indigo-950 to-slate-950">
            {/* Animated background gradient orbs */}
            <div className="absolute inset-0 overflow-hidden pointer-events-none">
                <div className="absolute w-[500px] h-[500px] rounded-full bg-gradient-to-r from-cyan-500/20 to-blue-500/20 blur-3xl top-1/4 left-1/4" />
                <div className="absolute w-[600px] h-[600px] rounded-full bg-gradient-to-r from-purple-500/20 to-pink-500/20 blur-3xl bottom-1/4 right-1/4" />
            </div>

            {/* Grid overlay */}
            <div className="absolute inset-0 bg-[linear-gradient(rgba(56,189,248,0.03)_1px,transparent_1px),linear-gradient(90deg,rgba(56,189,248,0.03)_1px,transparent_1px)] bg-[size:100px_100px] [mask-image:radial-gradient(ellipse_80%_50%_at_50%_50%,#000_70%,transparent_100%)]" />

            {/* Content */}
            <div className="relative z-10 flex items-center justify-center min-h-screen px-6">
                <div className="text-center">
                    <p className="text-2xl md:text-3xl text-slate-400 font-light tracking-wide">
                        [ To Be Developed ]
                    </p>
                </div>
            </div>
        </div>
    );
};

export default HomePage;

import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Loader2 } from "lucide-react";

interface LoadingScreenProps {
  onComplete: () => void;
}

const LOADING_TASKS = [
  "Initializing InstaCity Core...",
  "Connecting to Gemini Search Grounding...",
  "Fetching Real-Time Instagram Data...",
  "Generating 3D Skyline Geometry...",
  "Applying Pixel-Perfect Textures...",
  "Simulating Urban Population...",
  "Syncing Global Leaderboards...",
  "Finalizing Urban Planning...",
  "InstaCity is Ready for Exploration."
];

export const LoadingScreen: React.FC<LoadingScreenProps> = ({ onComplete }) => {
  const [progress, setProgress] = useState(0);
  const [currentTaskIndex, setCurrentTaskIndex] = useState(0);
  const [isFinished, setIsFinished] = useState(false);

  useEffect(() => {
    const timer = setInterval(() => {
      setProgress((prev) => {
        if (prev >= 100) {
          clearInterval(timer);
          setIsFinished(true);
          return 100;
        }
        // Faster increment: 2-8% every 100ms
        const increment = Math.random() * 6 + 2;
        return Math.min(prev + increment, 100);
      });
    }, 100);

    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    // Update task based on progress
    const taskIndex = Math.floor((progress / 100) * LOADING_TASKS.length);
    setCurrentTaskIndex(Math.min(taskIndex, LOADING_TASKS.length - 1));
  }, [progress]);

  return (
    <motion.div 
      initial={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 1 }}
      className="fixed inset-0 z-[1000] bg-black flex flex-col items-center justify-center p-6 font-pixel uppercase overflow-hidden"
    >
      {/* Background Grid Effect */}
      <div className="absolute inset-0 opacity-10 pointer-events-none" 
        style={{ 
          backgroundImage: 'linear-gradient(#4ade80 1px, transparent 1px), linear-gradient(90deg, #4ade80 1px, transparent 1px)',
          backgroundSize: '40px 40px'
        }} 
      />

      <div className="w-full max-w-md relative z-10">
        <div className="mb-8 text-center">
          <h1 className="text-4xl text-accent font-bold tracking-tighter mb-2">INSTACITY</h1>
          <p className="text-[10px] text-muted tracking-widest">THE SOCIAL METROPOLIS</p>
        </div>

        {/* Progress Bar Container */}
        <div className="border-[3px] border-border p-1 bg-bg/50 mb-6">
          <div className="h-6 bg-bg relative overflow-hidden">
            <motion.div 
              className="h-full bg-accent"
              initial={{ width: 0 }}
              animate={{ width: `${progress}%` }}
              transition={{ ease: "linear" }}
            />
            <div className="absolute inset-0 flex items-center justify-center mix-blend-difference">
              <span className="text-[10px] font-bold text-white">{Math.floor(progress)}%</span>
            </div>
          </div>
        </div>

        {/* Task List (Terminal Style) */}
        <div className="h-32 overflow-hidden mb-8">
          <div className="space-y-1">
            {LOADING_TASKS.slice(0, currentTaskIndex + 1).map((task, i) => (
              <motion.div 
                key={i}
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                className={`text-[8px] flex items-center gap-2 ${i === currentTaskIndex ? 'text-accent' : 'text-dim'}`}
              >
                <span className="text-accent">{i === currentTaskIndex ? '>' : '✓'}</span>
                {task}
              </motion.div>
            ))}
          </div>
        </div>

        {/* Start Button */}
        <AnimatePresence>
          {isFinished && (
            <motion.button
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={onComplete}
              className="w-full py-4 bg-accent text-bg font-bold text-sm tracking-widest border-b-[6px] border-accent-dark active:border-b-0 active:translate-y-[6px] transition-all"
            >
              ENTER THE CITY
            </motion.button>
          )}
        </AnimatePresence>

        {!isFinished && (
          <div className="flex justify-center">
            <Loader2 className="animate-spin text-accent/30" size={24} />
          </div>
        )}
      </div>

      {/* Footer Info */}
      <div className="absolute bottom-8 left-0 right-0 text-center">
        <p className="text-[7px] text-dim tracking-widest">POWERED BY GEMINI SEARCH GROUNDING & THREE.JS</p>
      </div>
    </motion.div>
  );
};

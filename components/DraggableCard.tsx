import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { MessageCard } from '../types';
import { X, GripHorizontal } from 'lucide-react';

interface DraggableCardProps {
  card: MessageCard;
  onRemove: (id: string) => void;
  zIndex: number;
  onFocus: (id: string) => void;
}

export const DraggableCard: React.FC<DraggableCardProps> = ({ card, onRemove, zIndex, onFocus }) => {
  const [displayedText, setDisplayedText] = useState('');
  const [isTyping, setIsTyping] = useState(true);

  useEffect(() => {
    setDisplayedText('');
    setIsTyping(true);
    
    let currentIndex = 0;
    const fullText = card.text;
    // Faster typing for LCD, slower for paper (Typewriter)
    const speed = card.theme === 'lcd' ? 20 : 40; 
    
    const interval = setInterval(() => {
      if (currentIndex < fullText.length) {
        currentIndex++;
        setDisplayedText(fullText.slice(0, currentIndex));
      } else {
        setIsTyping(false);
        clearInterval(interval);
      }
    }, speed);

    return () => clearInterval(interval);
  }, [card.text, card.theme]);

  const cardStyles = card.theme === 'paper' 
    ? "bg-[#fdfbf7] text-slate-800 font-mono border border-slate-300 shadow-[2px_2px_5px_rgba(0,0,0,0.1)]"
    : "bg-slate-900 text-emerald-400 font-lcd border-2 border-slate-700 shadow-[0_0_15px_rgba(16,185,129,0.2)]";

  return (
    <motion.div
      drag
      dragMomentum={false}
      whileDrag={{ scale: 1.02, cursor: 'grabbing', rotate: 0 }}
      onPointerDown={() => onFocus(card.id)}
      // Initial state: Hidden "inside" the printer (negative Y relative to spawn point)
      initial={{ y: -180, opacity: 1, scale: 0.95 }}
      // Animate to: "Hanging out" of the printer
      animate={{ y: 0, opacity: 1, scale: 1 }}
      transition={{ 
        type: "tween", 
        duration: 2.5, // Slow extrusion matching audio
        ease: "linear" 
      }}
      className={`absolute w-72 md:w-80 p-4 rounded-sm cursor-grab flex flex-col gap-2 select-none origin-top ${cardStyles}`}
      style={{ 
        zIndex,
        left: card.x,
        top: card.y,
        // Add a slight paper curl effect
        transform: 'rotateX(10deg)' 
      }}
    >
      {/* Header / Handle */}
      <div className="flex justify-between items-center opacity-50 border-b border-current pb-1 mb-1">
        <div className="flex items-center gap-1">
          <GripHorizontal size={14} />
          <span className="text-xs uppercase tracking-widest">
            {card.theme === 'lcd' ? 'BEEPER' : 'TYPE-R'}
          </span>
        </div>
        <button 
          onClick={(e) => { e.stopPropagation(); onRemove(card.id); }}
          className="hover:opacity-100 transition-opacity bg-black/10 hover:bg-red-500/20 rounded p-0.5"
        >
          <X size={14} />
        </button>
      </div>

      {/* Content */}
      <div className="min-h-[60px] break-words relative">
        <span className="text-lg leading-relaxed whitespace-pre-wrap">
          {displayedText}
        </span>
        {isTyping && (
          <span className={`inline-block w-2 h-5 align-middle ml-1 ${card.theme === 'lcd' ? 'bg-emerald-400' : 'bg-slate-800'} animate-cursor-blink`} />
        )}
      </div>

      {/* Footer */}
      <div className="text-[10px] opacity-60 flex justify-between font-mono mt-2 pt-2 border-t border-current/10">
        <span>ID: {card.id.toUpperCase()}</span>
        <span>{card.timestamp}</span>
      </div>
    </motion.div>
  );
};
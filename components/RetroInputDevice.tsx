import React, { useState, useRef, useEffect } from 'react';
import { MessageCard, ProcessingState } from '../types';
import { Send, Shuffle, Printer, Trash2 } from 'lucide-react';
import { audioService } from '../services/audioService';

interface RetroInputDeviceProps {
  onPrint: (card: Omit<MessageCard, 'id' | 'x' | 'y'>) => void;
}

const RETRO_PHRASES = [
  "MEET AT MIDNIGHT",
  "THE EAGLE HAS LANDED",
  "CALL ME ASAP 911",
  "SYSTEM FAILURE 0x44",
  "FOLLOW THE WHITE RABBIT",
  "NO SIGNAL FOUND",
  "THEY ARE LISTENING",
  "DROP THE PACKAGE AT DOCK 4",
  "I KNOW WHAT YOU DID",
  "BLUE SCREEN OF DEATH",
  "INSERT COIN TO CONTINUE",
  "ERROR 404: REALITY NOT FOUND",
  "DONT LOOK BEHIND YOU",
  "THE CAKE IS A LIE",
  "PAGER LOW BATTERY",
  "SIGNAL LOST...",
  "WHO WATCHES THE WATCHMEN?",
  "WAKE UP NEO",
  "CONNECTION TERMINATED",
  "DATA CORRUPTED",
  "ACCESS DENIED",
  "THE OWL FLIES AT DUSK",
  "CHECK THE DISKETTE",
  "HACK THE PLANET",
  "GHOST IN THE MACHINE",
  "ASSET SECURED",
  "THE FUTURE IS NOW",
  "DISCONNECT IMMINENT"
];

export const RetroInputDevice: React.FC<RetroInputDeviceProps> = ({ onPrint }) => {
  const [text, setText] = useState('');
  const [status, setStatus] = useState<ProcessingState>(ProcessingState.IDLE);
  const [mode, setMode] = useState<'paper' | 'lcd'>('paper');
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const lastTextLength = useRef(0);

  const handlePrint = async () => {
    if (!text.trim()) return;
    
    // Play mechanical motor sound
    audioService.playPrintStart();
    
    setStatus(ProcessingState.PRINTING);
    
    // Trigger the print action in parent (spawn card) immediately
    // The card component itself will handle the slow slide-down animation
    const now = new Date();
    const timeString = now.toLocaleTimeString('en-US', { hour12: false, hour: '2-digit', minute: '2-digit' });
    const dateString = now.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });

    onPrint({
      text: text,
      timestamp: `${dateString} // ${timeString}`,
      theme: mode
    });

    // Clear input but keep status processing until the sound/animation would roughly finish
    // This prevents spamming while the "motor" is running
    setTimeout(() => {
      audioService.playPrintComplete();
      setText('');
      lastTextLength.current = 0;
      setStatus(ProcessingState.IDLE);
    }, 2500); // Matches AudioService duration
  };

  const handleRandomize = () => {
    setStatus(ProcessingState.PROCESSING);
    audioService.playSwipe();
    
    // Simulate a short processing delay for effect
    setTimeout(() => {
      const randomPhrase = RETRO_PHRASES[Math.floor(Math.random() * RETRO_PHRASES.length)];
      setText(randomPhrase);
      lastTextLength.current = randomPhrase.length;
      setStatus(ProcessingState.IDLE);
      
      if (textareaRef.current) {
        textareaRef.current.focus();
      }
    }, 300);
  };

  const handleTextChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    const newText = e.target.value;
    
    // Only play sound if length changed (typing)
    if (newText.length !== lastTextLength.current) {
      audioService.playKeystroke(mode);
    }
    
    lastTextLength.current = newText.length;
    setText(newText);
  };

  const handleFocus = () => {
    // Initialize audio context on user interaction
    audioService.warmUp();
  };

  // Auto-focus input
  useEffect(() => {
    if (status === ProcessingState.IDLE) {
      textareaRef.current?.focus();
    }
  }, [status]);

  return (
    <div className="relative w-full max-w-lg mx-auto z-50 flex flex-col items-center">
      {/* Device Chassis */}
      <div className="w-full bg-zinc-800 rounded-t-xl p-4 shadow-2xl border-x-8 border-t-8 border-zinc-900 relative overflow-hidden">
        
        {/* Metallic Grill Texture */}
        <div className="absolute top-0 left-0 right-0 h-4 bg-[url('data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAQAAAAECAYAAACp8Z5+AAAAIklEQVQIW2NkQAKrVq36zwjjgzhhYWGMYAEYB8RmROaABADeOQ8CXl/xfgAAAABJRU5ErkJggg==')] opacity-20 pointer-events-none" />

        {/* Top Bar - Branding & Status */}
        <div className="bg-zinc-900/80 h-12 rounded flex items-center px-3 justify-between border-b border-zinc-950 mb-4 shadow-inner">
          <div className="flex items-center gap-3">
            {/* LEDs */}
            <div className="flex gap-1.5">
               <div className={`w-2.5 h-2.5 rounded-full shadow-[0_0_5px_rgba(245,158,11,0.5)] ${status === ProcessingState.PRINTING ? 'bg-amber-500 animate-pulse' : 'bg-zinc-700'}`} />
               <div className={`w-2.5 h-2.5 rounded-full shadow-[0_0_5px_rgba(34,197,94,0.5)] ${status === ProcessingState.IDLE ? 'bg-green-500' : 'bg-zinc-700'}`} />
            </div>
            
            {/* Integrated Mode Toggle Switch */}
            <div className="flex bg-zinc-950 rounded p-0.5 gap-1 border border-zinc-800 ml-1">
               <button 
                 onClick={() => { setMode('paper'); audioService.playSwipe(); }}
                 className={`px-2 py-0.5 rounded-sm text-[10px] font-bold transition-colors ${mode === 'paper' ? 'bg-stone-300 text-zinc-900 shadow-sm' : 'text-zinc-600 hover:text-zinc-400'}`}
               >
                 PAPER
               </button>
               <button 
                 onClick={() => { setMode('lcd'); audioService.playSwipe(); }}
                 className={`px-2 py-0.5 rounded-sm text-[10px] font-bold transition-colors ${mode === 'lcd' ? 'bg-emerald-600 text-zinc-900 shadow-[0_0_10px_rgba(16,185,129,0.4)]' : 'text-zinc-600 hover:text-zinc-400'}`}
               >
                 LCD
               </button>
            </div>
          </div>
          
          <span className="text-zinc-500 text-xs font-bold tracking-[0.2em] font-sans hidden sm:inline">TERMINAL-X</span>
        </div>

        {/* Screen Area */}
        <div className="bg-zinc-950 p-1 rounded relative shadow-[0_2px_10px_rgba(0,0,0,0.5)]">
          
          {/* Input Display */}
          <div className={`w-full h-32 rounded-sm border-2 mb-4 p-4 transition-colors duration-500 overflow-hidden relative
            ${mode === 'lcd' 
              ? 'bg-emerald-950 border-zinc-800 shadow-[inset_0_0_30px_rgba(0,0,0,1)]' 
              : 'bg-[#eae6da] border-stone-500 shadow-[inset_0_2px_10px_rgba(0,0,0,0.2)]'
            }`}>
            
            {/* Screen reflection overlay */}
            <div className="absolute inset-0 bg-gradient-to-tr from-transparent via-white/5 to-transparent pointer-events-none z-10" />

            <textarea
              ref={textareaRef}
              value={text}
              onChange={handleTextChange}
              onFocus={handleFocus}
              placeholder={status === ProcessingState.PROCESSING ? "PROCESSING..." : "READY_"}
              disabled={status !== ProcessingState.IDLE}
              className={`w-full h-full bg-transparent resize-none outline-none text-xl relative z-20
                ${mode === 'lcd' 
                  ? 'text-emerald-500 font-lcd placeholder-emerald-700 selection:bg-emerald-900' 
                  : 'text-slate-900 font-mono placeholder-stone-400 selection:bg-stone-300'
                }`}
            />
          </div>

          {/* Controls */}
          <div className="grid grid-cols-4 gap-2 bg-zinc-900 p-2 rounded border-t border-zinc-800">
             <button
              onClick={() => { setText(''); lastTextLength.current = 0; audioService.playSwipe(); }}
              className="col-span-1 bg-zinc-800 hover:bg-red-900/30 text-zinc-400 hover:text-red-400 rounded p-2 flex flex-col items-center justify-center transition-all group active:scale-95"
             >
               <Trash2 className="w-4 h-4 mb-1" />
               <span className="text-[9px] font-bold">CLR</span>
             </button>

             <button
              onClick={handleRandomize}
              disabled={status !== ProcessingState.IDLE}
              className="col-span-1 bg-zinc-800 hover:bg-indigo-900/30 text-zinc-400 hover:text-indigo-400 rounded p-2 flex flex-col items-center justify-center transition-all group active:scale-95 disabled:opacity-50"
             >
               <Shuffle className={`w-4 h-4 mb-1 ${status === ProcessingState.PROCESSING ? 'animate-spin' : ''}`} />
               <span className="text-[9px] font-bold">RND</span>
             </button>

             <button
              onClick={handlePrint}
              disabled={status !== ProcessingState.IDLE || !text}
              className="col-span-2 bg-gradient-to-b from-stone-200 to-stone-400 hover:from-white hover:to-stone-300 text-zinc-900 rounded p-2 flex items-center justify-center gap-2 transition-all shadow-[0_2px_5px_rgba(0,0,0,0.3)] active:translate-y-0.5 active:shadow-none disabled:opacity-50 disabled:cursor-not-allowed border-t border-white/50"
             >
               <span className="font-bold tracking-widest text-xs font-mono">PRINT</span>
               {mode === 'paper' ? <Printer size={16} /> : <Send size={16} />}
             </button>
          </div>
        </div>
      </div>

      {/* The Mouth / Paper Slot */}
      <div className="w-[95%] bg-zinc-900 h-6 rounded-b-lg border-x-8 border-b-8 border-zinc-800 flex items-start justify-center relative z-50 shadow-2xl">
         <div className="w-[90%] h-3 bg-black rounded-b-md shadow-[inset_0_5px_10px_rgba(0,0,0,1)] border-t border-zinc-950 mt-[-2px]"></div>
      </div>
    </div>
  );
};

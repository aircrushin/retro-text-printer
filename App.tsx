import React, { useState, useCallback, useRef } from 'react';
import { RetroInputDevice } from './components/RetroInputDevice';
import { DraggableCard } from './components/DraggableCard';
import { MessageCard } from './types';

// Simple ID generator to avoid dependency issues
const generateId = () => Math.random().toString(36).substr(2, 9);

const App: React.FC = () => {
  const [cards, setCards] = useState<MessageCard[]>([]);
  const [topZIndex, setTopZIndex] = useState(10);
  const printerRef = useRef<HTMLDivElement>(null);

  const handlePrint = useCallback((cardData: Omit<MessageCard, 'id' | 'x' | 'y'>) => {
    let startX = window.innerWidth / 2 - 144; // Default centered (w-72 is ~288px)
    let startY = 250; // Default fallback

    // Calculate exact position of the printer "mouth"
    if (printerRef.current) {
        const rect = printerRef.current.getBoundingClientRect();
        // Center the card relative to the printer
        startX = rect.left + (rect.width / 2) - 144; // 144 is half of card width (w-72 = 18rem = 288px)
        // Start the card exactly at the bottom of the printer
        startY = rect.bottom - 10; 
    }

    const newCard: MessageCard = {
      id: generateId(),
      ...cardData,
      x: startX,
      y: startY,
    };
    
    setTopZIndex(prev => prev + 1);
    setCards((prev) => [...prev, newCard]);
  }, []);

  const removeCard = useCallback((id: string) => {
    setCards((prev) => prev.filter((c) => c.id !== id));
  }, []);

  const bringToFront = useCallback((id: string) => {
     setCards(prev => {
         const cardIndex = prev.findIndex(c => c.id === id);
         if (cardIndex < 0) return prev;
         const newCards = [...prev];
         const [card] = newCards.splice(cardIndex, 1);
         newCards.push(card);
         return newCards;
     });
  }, []);

  return (
    <div className="relative w-screen h-screen overflow-hidden bg-zinc-950 selection:bg-emerald-500/30">
      {/* Background Grid / Texture */}
      <div className="absolute inset-0 pointer-events-none opacity-10"
        style={{
          backgroundImage: `
            linear-gradient(to right, #444 1px, transparent 1px),
            linear-gradient(to bottom, #444 1px, transparent 1px)
          `,
          backgroundSize: '40px 40px'
        }}
      />
      <div className="absolute inset-0 pointer-events-none bg-gradient-to-t from-zinc-950 via-transparent to-zinc-950 opacity-80" />

      {/* Top Fixed Printer Section */}
      <div className="relative z-50 flex flex-col items-center pt-6 px-4 w-full pointer-events-none">
        <div className="pointer-events-auto w-full max-w-lg" ref={printerRef}>
          <RetroInputDevice onPrint={handlePrint} />
        </div>
      </div>

      {/* Canvas Area for Draggable Cards */}
      {/* Cards z-index starts at 10, Printer is at 50. Cards will slide out from *under* the printer visually if we manage z-index right */}
      <div className="absolute inset-0 overflow-hidden z-0">
        {cards.map((card, index) => (
          <DraggableCard 
            key={card.id} 
            card={card} 
            onRemove={removeCard} 
            zIndex={index + 10} 
            onFocus={bringToFront}
          />
        ))}
      </div>
      
      {/* Instructions & Footer */}
      <div className="absolute bottom-8 w-full text-center pointer-events-none z-40">
         <p className="text-zinc-600 font-mono text-[10px] tracking-[0.3em] uppercase animate-pulse">
          Input Message • Wait for Print • Drag to Workspace
        </p>
      </div>

      <div className="absolute bottom-4 right-6 text-right opacity-30 pointer-events-none z-40">
        <h1 className="font-lcd text-2xl text-emerald-500">FIX-BEEPER</h1>
        <p className="font-mono text-[10px] text-zinc-500">SYSTEM READY_</p>
      </div>
    </div>
  );
};

export default App;
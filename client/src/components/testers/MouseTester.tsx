import { useState, useCallback } from 'react';
import { motion } from 'framer-motion';
import { RotateCcw, ArrowUp, ArrowDown } from 'lucide-react';
import { Button } from '@/components/ui/button';

interface ClickStats {
  left: number;
  right: number;
  middle: number;
  back: number;
  forward: number;
  scrollUp: number;
  scrollDown: number;
}

export default function MouseTester() {
  const [activeButtons, setActiveButtons] = useState<Set<number>>(new Set());
  const [stats, setStats] = useState<ClickStats>({
    left: 0, right: 0, middle: 0, back: 0, forward: 0, scrollUp: 0, scrollDown: 0
  });
  const [lastScroll, setLastScroll] = useState<'up' | 'down' | null>(null);
  const [position, setPosition] = useState({ x: 0, y: 0 });

  const handleMouseDown = useCallback((e: React.MouseEvent) => {
    e.preventDefault();
    const button = e.button;
    
    setActiveButtons(prev => new Set(prev).add(button));
    
    setStats(prev => {
      const newStats = { ...prev };
      switch (button) {
        case 0: newStats.left++; break;
        case 1: newStats.middle++; break;
        case 2: newStats.right++; break;
        case 3: newStats.back++; break;
        case 4: newStats.forward++; break;
      }
      return newStats;
    });
  }, []);

  const handleMouseUp = useCallback((e: React.MouseEvent) => {
    e.preventDefault();
    setActiveButtons(prev => {
      const newSet = new Set(prev);
      newSet.delete(e.button);
      return newSet;
    });
  }, []);

  const handleWheel = useCallback((e: React.WheelEvent) => {
    const direction = e.deltaY < 0 ? 'up' : 'down';
    setLastScroll(direction);
    setStats(prev => ({
      ...prev,
      scrollUp: direction === 'up' ? prev.scrollUp + 1 : prev.scrollUp,
      scrollDown: direction === 'down' ? prev.scrollDown + 1 : prev.scrollDown,
    }));
    
    setTimeout(() => setLastScroll(null), 200);
  }, []);

  const handleMouseMove = useCallback((e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    setPosition({
      x: e.clientX - rect.left,
      y: e.clientY - rect.top,
    });
  }, []);

  const handleContextMenu = (e: React.MouseEvent) => {
    e.preventDefault();
  };

  const resetStats = () => {
    setStats({ left: 0, right: 0, middle: 0, back: 0, forward: 0, scrollUp: 0, scrollDown: 0 });
    setActiveButtons(new Set());
    setLastScroll(null);
  };

  const buttonNames = ['Esquerdo', 'Meio', 'Direito', 'Voltar', 'Avançar'];

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-7 gap-3">
        <div className="p-3 rounded-xl bg-card dark:bg-white/5 border border-border dark:border-white/10 text-center">
          <p className="text-xl font-bold text-purple-600 dark:text-purple-400">{stats.left}</p>
          <p className="text-xs text-muted-foreground dark:text-white/60">Esquerdo</p>
        </div>
        <div className="p-3 rounded-xl bg-card dark:bg-white/5 border border-border dark:border-white/10 text-center">
          <p className="text-xl font-bold text-purple-600 dark:text-purple-400">{stats.right}</p>
          <p className="text-xs text-muted-foreground dark:text-white/60">Direito</p>
        </div>
        <div className="p-3 rounded-xl bg-card dark:bg-white/5 border border-border dark:border-white/10 text-center">
          <p className="text-xl font-bold text-purple-600 dark:text-purple-400">{stats.middle}</p>
          <p className="text-xs text-muted-foreground dark:text-white/60">Meio</p>
        </div>
        <div className="p-3 rounded-xl bg-card dark:bg-white/5 border border-border dark:border-white/10 text-center">
          <p className="text-xl font-bold text-purple-600 dark:text-purple-400">{stats.back}</p>
          <p className="text-xs text-muted-foreground dark:text-white/60">Voltar</p>
        </div>
        <div className="p-3 rounded-xl bg-card dark:bg-white/5 border border-border dark:border-white/10 text-center">
          <p className="text-xl font-bold text-purple-600 dark:text-purple-400">{stats.forward}</p>
          <p className="text-xs text-muted-foreground dark:text-white/60">Avançar</p>
        </div>
        <div className="p-3 rounded-xl bg-card dark:bg-white/5 border border-border dark:border-white/10 text-center">
          <p className="text-xl font-bold text-emerald-600 dark:text-emerald-400">{stats.scrollUp}</p>
          <p className="text-xs text-muted-foreground dark:text-white/60">Scroll ↑</p>
        </div>
        <div className="p-3 rounded-xl bg-card dark:bg-white/5 border border-border dark:border-white/10 text-center">
          <p className="text-xl font-bold text-amber-600 dark:text-amber-400">{stats.scrollDown}</p>
          <p className="text-xs text-muted-foreground dark:text-white/60">Scroll ↓</p>
        </div>
      </div>

      <div className="flex flex-col lg:flex-row gap-6 items-center justify-center">
        <div 
          className="relative w-48 h-72 rounded-[60px] bg-gradient-to-b from-gray-200 to-gray-100 dark:from-white/10 dark:to-white/5 border border-gray-300 dark:border-white/20 overflow-hidden cursor-none select-none"
          onMouseDown={handleMouseDown}
          onMouseUp={handleMouseUp}
          onWheel={handleWheel}
          onContextMenu={handleContextMenu}
          onMouseMove={handleMouseMove}
          data-testid="mouse-test-area"
        >
          <motion.div
            animate={{
              backgroundColor: activeButtons.has(0) 
                ? 'rgba(147, 51, 234, 0.5)' 
                : 'rgba(0, 0, 0, 0.05)',
            }}
            className="absolute top-0 left-0 w-1/2 h-32 rounded-tl-[60px] border-r border-b border-gray-300 dark:border-white/10"
          />
          
          <motion.div
            animate={{
              backgroundColor: activeButtons.has(2) 
                ? 'rgba(147, 51, 234, 0.5)' 
                : 'rgba(0, 0, 0, 0.05)',
            }}
            className="absolute top-0 right-0 w-1/2 h-32 rounded-tr-[60px] border-b border-gray-300 dark:border-white/10"
          />

          <div className="absolute top-16 left-1/2 -translate-x-1/2 w-6 h-12 rounded-full bg-gray-300 dark:bg-white/10 border border-gray-400 dark:border-white/20 overflow-hidden">
            <motion.div
              animate={{
                backgroundColor: activeButtons.has(1) 
                  ? 'rgba(147, 51, 234, 0.5)' 
                  : lastScroll === 'up'
                    ? 'rgba(16, 185, 129, 0.5)'
                    : lastScroll === 'down'
                      ? 'rgba(245, 158, 11, 0.5)'
                      : 'transparent',
              }}
              className="absolute inset-0"
            />
            <motion.div
              animate={{
                y: lastScroll === 'up' ? -4 : lastScroll === 'down' ? 4 : 0,
              }}
              className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2"
            >
              {lastScroll === 'up' && <ArrowUp className="w-4 h-4 text-emerald-500" />}
              {lastScroll === 'down' && <ArrowDown className="w-4 h-4 text-amber-500" />}
            </motion.div>
          </div>

          <motion.div
            animate={{
              backgroundColor: activeButtons.has(3) 
                ? 'rgba(147, 51, 234, 0.5)' 
                : 'rgba(0, 0, 0, 0.05)',
            }}
            className="absolute left-0 top-36 w-3 h-8 rounded-r-lg border border-gray-300 dark:border-white/10"
          />
          <motion.div
            animate={{
              backgroundColor: activeButtons.has(4) 
                ? 'rgba(147, 51, 234, 0.5)' 
                : 'rgba(0, 0, 0, 0.05)',
            }}
            className="absolute left-0 top-48 w-3 h-8 rounded-r-lg border border-gray-300 dark:border-white/10"
          />

          <div className="absolute bottom-8 left-1/2 -translate-x-1/2 w-16 h-8 rounded-full bg-purple-500/20 blur-xl" />

          <p className="absolute bottom-4 left-0 right-0 text-center text-xs text-gray-500 dark:text-white/40">
            Clique aqui
          </p>
        </div>

        <div className="space-y-3">
          <h4 className="text-sm font-medium text-muted-foreground dark:text-white/60 text-center lg:text-left">Botões Ativos</h4>
          <div className="flex flex-wrap gap-2 justify-center lg:justify-start">
            {[0, 1, 2, 3, 4].map((button) => (
              <motion.div
                key={button}
                animate={{
                  scale: activeButtons.has(button) ? 1.1 : 1,
                }}
                className={`px-4 py-2 rounded-lg border transition-colors ${
                  activeButtons.has(button) 
                    ? 'bg-purple-100 dark:bg-purple-500/30 border-purple-300 dark:border-purple-500/50 text-purple-700 dark:text-purple-300' 
                    : 'bg-muted dark:bg-white/5 border-border dark:border-white/10 text-muted-foreground dark:text-white/40'
                }`}
              >
                {buttonNames[button]}
              </motion.div>
            ))}
          </div>

          <div className="p-4 rounded-xl bg-card dark:bg-white/5 border border-border dark:border-white/10">
            <p className="text-sm text-muted-foreground dark:text-white/60 mb-2">Posição do cursor</p>
            <p className="font-mono text-purple-600 dark:text-purple-400">
              X: {position.x.toFixed(0)} | Y: {position.y.toFixed(0)}
            </p>
          </div>
        </div>
      </div>

      <div className="flex justify-center">
        <Button onClick={resetStats} variant="outline" className="gap-2" data-testid="button-reset-mouse">
          <RotateCcw className="w-4 h-4" />
          Reiniciar Contagem
        </Button>
      </div>

      <p className="text-center text-sm text-muted-foreground dark:text-white/40">
        Clique na área do mouse para testar cada botão. Use a roda de rolagem para testar o scroll.
      </p>
    </div>
  );
}

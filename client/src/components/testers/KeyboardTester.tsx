import { useState, useEffect, useCallback } from 'react';
import { motion } from 'framer-motion';
import { RotateCcw } from 'lucide-react';
import { Button } from '@/components/ui/button';

interface KeyState {
  code: string;
  key: string;
  pressed: boolean;
  tested: boolean;
}

const KEYBOARD_LAYOUT = [
  ['Escape', 'F1', 'F2', 'F3', 'F4', 'F5', 'F6', 'F7', 'F8', 'F9', 'F10', 'F11', 'F12'],
  ['Backquote', 'Digit1', 'Digit2', 'Digit3', 'Digit4', 'Digit5', 'Digit6', 'Digit7', 'Digit8', 'Digit9', 'Digit0', 'Minus', 'Equal', 'Backspace'],
  ['Tab', 'KeyQ', 'KeyW', 'KeyE', 'KeyR', 'KeyT', 'KeyY', 'KeyU', 'KeyI', 'KeyO', 'KeyP', 'BracketLeft', 'BracketRight', 'Backslash'],
  ['CapsLock', 'KeyA', 'KeyS', 'KeyD', 'KeyF', 'KeyG', 'KeyH', 'KeyJ', 'KeyK', 'KeyL', 'Semicolon', 'Quote', 'Enter'],
  ['ShiftLeft', 'KeyZ', 'KeyX', 'KeyC', 'KeyV', 'KeyB', 'KeyN', 'KeyM', 'Comma', 'Period', 'Slash', 'ShiftRight'],
  ['ControlLeft', 'MetaLeft', 'AltLeft', 'Space', 'AltRight', 'MetaRight', 'ContextMenu', 'ControlRight'],
];

const KEY_LABELS: Record<string, string> = {
  Escape: 'Esc', Backquote: '`', Backspace: '⌫', Tab: 'Tab', Backslash: '\\',
  CapsLock: 'Caps', Enter: 'Enter', ShiftLeft: 'Shift', ShiftRight: 'Shift',
  ControlLeft: 'Ctrl', ControlRight: 'Ctrl', MetaLeft: '⊞', MetaRight: '⊞',
  AltLeft: 'Alt', AltRight: 'Alt', Space: 'Espaço', ContextMenu: '☰',
  BracketLeft: '[', BracketRight: ']', Semicolon: ';', Quote: "'",
  Comma: ',', Period: '.', Slash: '/', Minus: '-', Equal: '=',
  Digit1: '1', Digit2: '2', Digit3: '3', Digit4: '4', Digit5: '5',
  Digit6: '6', Digit7: '7', Digit8: '8', Digit9: '9', Digit0: '0',
  KeyQ: 'Q', KeyW: 'W', KeyE: 'E', KeyR: 'R', KeyT: 'T', KeyY: 'Y', KeyU: 'U',
  KeyI: 'I', KeyO: 'O', KeyP: 'P', KeyA: 'A', KeyS: 'S', KeyD: 'D', KeyF: 'F',
  KeyG: 'G', KeyH: 'H', KeyJ: 'J', KeyK: 'K', KeyL: 'L', KeyZ: 'Z', KeyX: 'X',
  KeyC: 'C', KeyV: 'V', KeyB: 'B', KeyN: 'N', KeyM: 'M',
};

const KEY_WIDTHS: Record<string, string> = {
  Backspace: 'w-20', Tab: 'w-16', Backslash: 'w-16', CapsLock: 'w-20',
  Enter: 'w-24', ShiftLeft: 'w-28', ShiftRight: 'w-28',
  ControlLeft: 'w-16', ControlRight: 'w-16', MetaLeft: 'w-12', MetaRight: 'w-12',
  AltLeft: 'w-12', AltRight: 'w-12', Space: 'w-64', ContextMenu: 'w-12',
};

export default function KeyboardTester() {
  const [keys, setKeys] = useState<Map<string, KeyState>>(new Map());
  const [lastKey, setLastKey] = useState<{ code: string; key: string } | null>(null);

  const handleKeyDown = useCallback((e: KeyboardEvent) => {
    e.preventDefault();
    setKeys(prev => {
      const newKeys = new Map(prev);
      newKeys.set(e.code, {
        code: e.code,
        key: e.key,
        pressed: true,
        tested: true,
      });
      return newKeys;
    });
    setLastKey({ code: e.code, key: e.key });
  }, []);

  const handleKeyUp = useCallback((e: KeyboardEvent) => {
    e.preventDefault();
    setKeys(prev => {
      const newKeys = new Map(prev);
      const existing = newKeys.get(e.code);
      if (existing) {
        newKeys.set(e.code, { ...existing, pressed: false });
      }
      return newKeys;
    });
  }, []);

  useEffect(() => {
    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);

    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
    };
  }, [handleKeyDown, handleKeyUp]);

  const resetTest = () => {
    setKeys(new Map());
    setLastKey(null);
  };

  const totalKeys = KEYBOARD_LAYOUT.flat().length;
  const testedKeys = Array.from(keys.values()).filter(k => k.tested).length;
  const progress = Math.round((testedKeys / totalKeys) * 100);

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="p-4 rounded-xl bg-card dark:bg-white/5 border border-border dark:border-white/10 text-center">
          <p className="text-2xl font-bold text-blue-600 dark:text-blue-400">{testedKeys}</p>
          <p className="text-sm text-muted-foreground dark:text-white/60">Teclas testadas</p>
        </div>
        <div className="p-4 rounded-xl bg-card dark:bg-white/5 border border-border dark:border-white/10 text-center">
          <p className="text-2xl font-bold text-foreground dark:text-white">{totalKeys}</p>
          <p className="text-sm text-muted-foreground dark:text-white/60">Total de teclas</p>
        </div>
        <div className="p-4 rounded-xl bg-card dark:bg-white/5 border border-border dark:border-white/10 text-center">
          <p className="text-2xl font-bold text-emerald-600 dark:text-emerald-400">{progress}%</p>
          <p className="text-sm text-muted-foreground dark:text-white/60">Progresso</p>
        </div>
        <div className="p-4 rounded-xl bg-card dark:bg-white/5 border border-border dark:border-white/10 text-center">
          <p className="text-lg font-mono text-purple-600 dark:text-purple-400 truncate">
            {lastKey ? lastKey.code : '-'}
          </p>
          <p className="text-sm text-muted-foreground dark:text-white/60">Última tecla</p>
        </div>
      </div>

      <div className="h-2 rounded-full bg-muted dark:bg-white/5 border border-border dark:border-white/10 overflow-hidden">
        <motion.div
          className="h-full bg-gradient-to-r from-blue-500 to-emerald-500"
          animate={{ width: `${progress}%` }}
          transition={{ type: 'spring', damping: 20 }}
        />
      </div>

      <div className="p-6 rounded-2xl bg-card dark:bg-white/[0.02] border border-border dark:border-white/10 overflow-x-auto">
        <div className="min-w-[800px] space-y-2">
          {KEYBOARD_LAYOUT.map((row, rowIndex) => (
            <div key={rowIndex} className="flex gap-1 justify-center">
              {row.map((keyCode) => {
                const keyState = keys.get(keyCode);
                const isPressed = keyState?.pressed;
                const isTested = keyState?.tested;
                const width = KEY_WIDTHS[keyCode] || 'w-10';
                const label = KEY_LABELS[keyCode] || keyCode;

                return (
                  <motion.div
                    key={keyCode}
                    animate={{
                      scale: isPressed ? 0.95 : 1,
                    }}
                    className={`${width} h-10 rounded-lg border flex items-center justify-center text-xs font-medium transition-all ${
                      isPressed 
                        ? 'bg-blue-500 dark:bg-blue-500/40 border-blue-500 dark:border-blue-500/50 text-white dark:text-blue-300' 
                        : isTested 
                          ? 'bg-emerald-100 dark:bg-emerald-500/20 border-emerald-300 dark:border-emerald-500/30 text-emerald-700 dark:text-emerald-400' 
                          : 'bg-muted dark:bg-white/5 border-border dark:border-white/10 text-muted-foreground dark:text-white/60'
                    }`}
                  >
                    {label}
                  </motion.div>
                );
              })}
            </div>
          ))}
        </div>
      </div>

      <div className="flex justify-center">
        <Button onClick={resetTest} variant="outline" className="gap-2" data-testid="button-reset-keyboard">
          <RotateCcw className="w-4 h-4" />
          Reiniciar Teste
        </Button>
      </div>

      <p className="text-center text-sm text-muted-foreground dark:text-white/40">
        Pressione as teclas do seu teclado para testá-las. Teclas testadas ficam verdes.
      </p>
    </div>
  );
}

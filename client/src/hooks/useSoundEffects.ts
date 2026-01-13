import { useCallback, useRef, useEffect, useState } from "react";

interface SoundOptions {
  volume?: number;
  enabled?: boolean;
}

class AudioPool {
  private pool: HTMLAudioElement[] = [];
  private currentIndex = 0;
  private poolSize = 3;

  constructor(src: string, poolSize = 3) {
    this.poolSize = poolSize;
    for (let i = 0; i < poolSize; i++) {
      const audio = new Audio(src);
      audio.preload = "auto";
      this.pool.push(audio);
    }
  }

  play(volume = 0.3) {
    const audio = this.pool[this.currentIndex];
    audio.volume = volume;
    audio.currentTime = 0;
    audio.play().catch(() => {});
    this.currentIndex = (this.currentIndex + 1) % this.poolSize;
  }
}

const SOUND_ENABLED_KEY = "grautek_sounds_enabled";

const sounds = {
  click: "data:audio/wav;base64,UklGRl4EAABXQVZFZm10IBAAAAABAAEARKwAAIhYAQACABAAZGF0YToEAAAAAAAQAB8AKQA0ADwARABIAEoASwBJAEUAPgA1ACkAHAAOAP//8P/g/9L/xP+3/6v/of+Y/5L/jf+K/4n/iv+N/5H/l/+f/6j/s//A/87/3v/v/wAAEQAjADQARABSAF8AaQBwAHYAeAB3AHMAawBiAFUARgA1ACIAEP/9/+r/1//E/7L/of+R/4P/dv9r/2P/XP9Y/1b/V/9a/2D/aP9z/4D/j/+g/7P/x//b//D/BQAbADAARQBZAGwAfQCNAJoApQCuALMAtgC2ALQArgCmAJsAjgB/AG0AWgBEAC4AFgD+/+b/zv+2/5//if9z/2D/Tv8+/zD/JP8b/xX/Ef8P/xD/FP8b/yT/MP8//1D/ZP96/5H/qv/E/97/+v8UADAASwBmAH8AlgCrAL4AzwDcAOcA8AD1APcA9wDzAOwA4wDWAMcAtQChAIoAcgBYADwAIAAC/+X/yP+q/47/cv9Y/z//KP8U/wH/8f7j/tj+z/7J/sX+xP7G/sr+0f7a/ub+9P4F/xj/LP9C/1r/cv+M/6f/wv/d//n/FAAvAEoAZAB8AJQA",
  hover: "data:audio/wav;base64,UklGRjQDAABXQVZFZm10IBAAAAABAAEARKwAAIhYAQACABAAZGF0YRADAAAAAAAFAAoADwAUABgAHAAfACIAJAAlACYAJgAlACMAIQAeABoAFgARAAwABgAAAP7/+P/y/+z/5v/g/9v/1//T/9D/zf/L/8r/yv/L/8z/zv/R/9X/2v/f/+X/7P/z//v/AQAJABEAGAAfACUAKwAwADQAOAA7AD0APwA/AD4APQA7ADgANQAxACwAJgAgABkAEgAKAAIA+v/y/+r/4f/Z/9H/yv/D/73/t/+y/67/q/+p/6f/pv+m/6f/qf+s/7D/tf+6/8D/x//P/9b/3//n/+//+P8AAAgAEAAYACAAJwAuADUAOwBAAEUASQBMAE4ATwBPAE4ATABJAEUAQAAaADMALAAlAB0AFQAMAAMAAADy/+f/3v/V/8z/xP+9/7f/sf+s/6j/pf+j/6L/ov+i/6T/p/+r/7D/tv+9/8T/zP/U/9z/5f/u//f/AAAJABIAGgAiACoAMQA3AD0AQgBGAEoATABOAE4ATgBMAEoARgBCADwANgAvACgAIAAXAA8ABgAAAPb/7P/i/9n/0P/I/8D/uf+z/67/qf+l/6L/oP+f/5//oP+i/6X/qf+u/7P/uf/A/8j/0P/Y/+D/6f/y//v/AAANABcAIAApADEAOAA+AEQASQBNAFAAUwBUAFQAUwBRAE4ASgBFAD8AOQA=",
  success: "data:audio/wav;base64,UklGRoYFAABXQVZFZm10IBAAAAABAAEARKwAAIhYAQACABAAZGF0YWIFAAAAAAAABwAOABUAHAAjACkALwA0ADkAPQBAAEMARQBGAEcARwBGAEQAQQA+ADoANQAwACoAJAAdABYADwAHAAAA+f/x/+n/4f/Z/9H/yv/D/7z/tv+w/6v/pv+i/57/m/+Y/5b/lP+T/5L/kv+T/5T/lv+Z/5z/oP+k/6n/rv+0/7r/wf/I/9D/1//f/+f/7//3/wAACAAPABcAHwAmAC0ANABAAEUASgBOAFIAVQBYAFoAXABdAF0AXABaAFgAVQBRAE0ASABDADwANQAuACYAHgAWAA0ABQAAAPX/6//h/9f/zf/D/7r/sf+o/6D/mP+R/4r/hP9//3r/dv9y/2//bP9q/2n/aP9o/2n/av9s/2//cv92/3r/f/+F/4v/kf+Y/5//pv+u/7b/vv/H/8//1//g/+n/8f/6/wIACwATABsAIgAqADEAOAA+AEQASgBPAFQAWABcAF8AYgBkAGUAZgBmAGUAZABiAF8AWwBXAFMADgBIAEIAPAA2AC8AKAAhABkAEgAKAAIA+//z/+v/4//c/9T/zf/G/7//uP+y/6v/pf+f/5r/lf+R/43/iv+H/4T/gv+B/4D/gP+A/4H/gv+E/4b/if+M/5D/lP+Z/57/o/+p/6//tf+8/8L/yf/Q/9f/3v/l/+z/8//6/wEACAAOABUAGwAhACcALQAyADgAPQBBAEYASgBNAFEAUwBWAFgAWQBaAFoAWgBZAFgAVgBUAFEATgBKAEYAQQA8ADcAMQArACUAHwAZABIACwAFAAAA+f/z/+3/5//h/9v/1f/Q/8r/xf/A/7v/t/+z/6//rP+p/6b/o/+h/5//nv+d/5z/nP+c/53/nv+f/6H/o/+m/6n/rP+w/7P/t/+8/8D/xf/K/8//1P/Z/97/4//o/+3/8v/3//z/AAAFAAoADgATABcAGwAfACMAJwAqAC4AMQA0ADcAOQA7AD0APwBAAEEAQQBCAEIAQQBAAD8APgA8ADoAOAA2ADMAMAAtACoAJwAjACAA",
  error: "data:audio/wav;base64,UklGRlYEAABXQVZFZm10IBAAAAABAAEARKwAAIhYAQACABAAZGF0YTIEAAAAAABl/wAA+v+V/wAA/v+R/wAA/P+Y/wAA9v+k/wAA7v+0/wAA5P/F/wAA1//X/wAAyP/o/wAAuP/4/wAAp/8IAACV/xYAAIL/JQAAEP80AABd/0IAAEP/TwAAKP9cAAAM/2gAAPD+dAAA0v6AAACy/4sAAJH/lgAAbv+hAABI/6wAACD/tgAA9/7AAAAMAPb/Jf/q/zwA3f9T/9D/ZgDB/3L/tf+HAJz/kf+I/6kAdf+w/1j/ygBL/88AJv/qAP/+BwHW/iQBq/5AAX7+WgFP/nIBHv6JAev9ngG2/bEBf/3CAUb90gEL/eABz/zsAZH89wFT/AACAv0IAq/9DgJa/hICBP8VArD/FgJeABUCDgETAsEBDwJ3AgoC",
  addToCart: "data:audio/wav;base64,UklGRqQFAABXQVZFZm10IBAAAAABAAEARKwAAIhYAQACABAAZGF0YYAFAAAAAAAACAAQABgAIAAnAC4ANQA7AEEARgBLAE8AUwBWAFgAWgBbAFsAWwBaAFgAVQBSAE4ASgBFAEAAPAA2ADEAKgAkAB0AFgAPAAgAAQD7//T/7P/l/97/1//Q/8n/wv+8/7b/sP+r/6b/of+d/5n/lf+S/4//jP+K/4j/h/+G/4X/hf+F/4b/h/+I/4r/jP+O/5H/lP+Y/5z/oP+k/6n/rv+z/7j/vf/C/8j/zf/T/9n/3v/k/+r/8P/2//z/AQAGAA0AEgAYAB4AJAAqAC8ANQBAAEYASwBQAFQAWABcAGAAYwBmAGkAawBtAG8AcABxAHEAcQBwAG8AbQBrAGkAZgBjAF8AWwBXAFIATQBIAEMAPgA4ADMALQAnACIAHAAWABAACgAEAP//+f/z/+3/5//h/9z/1v/R/8v/xv/B/7z/t/+z/67/qv+m/6L/nv+b/5f/lP+R/47/jP+K/4j/hv+F/4T/g/+C/4L/gv+C/4P/g/+E/4X/hv+I/4r/jP+P/5H/lP+X/5v/nv+i/6b/qv+u/7L/tv+7/7//xP/I/83/0v/X/9z/4f/m/+v/8P/1//r/AAAFAAoADgATABgAHQAhACYAKgAuADIANgA6AD0AQQBFAEYATAGQAE8AUgBVAFcAWQBbAFwAXQBeAF4AXgBeAF4AXQBcAFoAWQBXAFQAUgBPAEwASQBGAEIAPwA7ADcAMwAvACoAJgAhAB0AGAAUAPAACgAGAAEA/f/4//P/7//q/+b/4f/d/9j/1P/Q/8z/yP/E/8D/vP+5/7X/sv+v/6z/qf+m/6T/ov+g/57/nP+b/5r/mf+Y/5j/mP+Y/5j/mf+a/5v/nP+d/5//of+j/6X/p/+q/6z/r/+y/7X/uP+7/77/wf/F/8n/zf/Q/9T/2P/b/9//4//n/+v/7//z//b/+v/+/wEABQAIAAsADwASABUAGAAbAB4AIQAjACYAKAArAC0ALwAxADMANQA3ADgAOgA7ADwAPQA+AD4APwA/AD8APwA/AD8APgA+AD0APAA7ADkAOAA2ADQAMQA/AC0AKQA=",
  pop: "data:audio/wav;base64,UklGRpQCAABXQVZFZm10IBAAAAABAAEARKwAAIhYAQACABAAZGF0YXACAAAAAAAAFAApAD4AUgBnAHsAjgCgALIAwwDSAOEA7gD6AAUBDwEXAR4BJQELA/8A+ADwAOcA3QDSANIA5gCvAJwAiQB1AGEATgA7ACgAFgAEAPP/4v/R/8H/sf+i/5P/hf93/2v/X/9T/0j/Pv81/yz/Jf8e/xj/E/8O/wr/B/8F/wP/Av8B/wH/Av8D/wX/B/8K/w7/E/8Y/x7/Jf8s/zX/Pv9I/1P/X/9r/3f/hf+T/6L/sf/B/9H/4v/z/wQAFgAoADsATgBhAHUAiQCcAK8AwgDUAOUA9gAGARYBJQEzAUABTQFYAWMBbAF1AX0BhAGKAY8BkwGXAZoBnAGdAZ4BnQGcAZoBmAGUAZABiwGFAX8BeAFwAWcBXQFTAUgBPQExASUBGAELAf0A7wDgANEAwgCyAKIAkgCBAHEAYABQAD8ALwAeAA4A/v/t/93/zf+9/63/nv+O/3//b/9g/1H/Q/81/yj/Gv8N/wH/9f7q/t/+1f7L/sL+uf6x/qr+pP6e/pn+lf6R/o7+jP6K/on+if6J/or+DP+O/pL+lv6b/qD+pv6t/rT+vP7F/s7+1/7i/u3++P4E/xD/HP8p/zb/RP9S/2H/cP9//47/nv+u/77/zf/d/+3//f8MABwALAA8AEsAWgBpAHgAhgCUAKIAr="
};

export function useSoundEffects(options: SoundOptions = {}) {
  const { volume = 0.3, enabled = true } = options;
  const [soundEnabled, setSoundEnabled] = useState(() => {
    if (typeof window === "undefined") return enabled;
    const stored = localStorage.getItem(SOUND_ENABLED_KEY);
    return stored !== null ? stored === "true" : enabled;
  });
  
  const audioPoolsRef = useRef<Map<string, AudioPool>>(new Map());

  useEffect(() => {
    localStorage.setItem(SOUND_ENABLED_KEY, String(soundEnabled));
  }, [soundEnabled]);

  useEffect(() => {
    Object.entries(sounds).forEach(([key, src]) => {
      if (!audioPoolsRef.current.has(key)) {
        audioPoolsRef.current.set(key, new AudioPool(src));
      }
    });
  }, []);

  const playSound = useCallback(
    (soundName: keyof typeof sounds, customVolume?: number) => {
      if (!soundEnabled) return;
      const pool = audioPoolsRef.current.get(soundName);
      if (pool) {
        pool.play(customVolume ?? volume);
      }
    },
    [soundEnabled, volume]
  );

  const playClick = useCallback(() => playSound("click", 0.2), [playSound]);
  const playHover = useCallback(() => playSound("hover", 0.1), [playSound]);
  const playSuccess = useCallback(() => playSound("success", 0.3), [playSound]);
  const playError = useCallback(() => playSound("error", 0.3), [playSound]);
  const playAddToCart = useCallback(() => playSound("addToCart", 0.25), [playSound]);
  const playPop = useCallback(() => playSound("pop", 0.15), [playSound]);

  const toggleSound = useCallback(() => {
    setSoundEnabled((prev) => !prev);
  }, []);

  return {
    playClick,
    playHover,
    playSuccess,
    playError,
    playAddToCart,
    playPop,
    soundEnabled,
    toggleSound,
  };
}


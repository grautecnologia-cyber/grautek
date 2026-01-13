import { useState, useEffect, useCallback } from 'react';
import { Monitor, X, ChevronLeft, ChevronRight, Maximize2, Grid3X3, Palette, Sun, Contrast, Focus, Move } from 'lucide-react';
import { Button } from '@/components/ui/button';

type TestType = 'colors' | 'gradients' | 'deadpixels' | 'sharpness' | 'contrast' | 'geometry';

interface TestConfig {
  id: TestType;
  name: string;
  icon: typeof Monitor;
  description: string;
}

const tests: TestConfig[] = [
  { id: 'colors', name: 'Cores', icon: Palette, description: 'Teste de reprodução de cores' },
  { id: 'gradients', name: 'Gradientes', icon: Sun, description: 'Teste de transição de cores' },
  { id: 'deadpixels', name: 'Pixels Mortos', icon: Grid3X3, description: 'Detectar pixels defeituosos' },
  { id: 'sharpness', name: 'Nitidez', icon: Focus, description: 'Teste de nitidez e foco' },
  { id: 'contrast', name: 'Contraste', icon: Contrast, description: 'Teste de contraste e brilho' },
  { id: 'geometry', name: 'Geometria', icon: Move, description: 'Teste de geometria e alinhamento' },
];

const solidColors = [
  { name: 'Vermelho', color: '#FF0000' },
  { name: 'Verde', color: '#00FF00' },
  { name: 'Azul', color: '#0000FF' },
  { name: 'Branco', color: '#FFFFFF' },
  { name: 'Preto', color: '#000000' },
  { name: 'Ciano', color: '#00FFFF' },
  { name: 'Magenta', color: '#FF00FF' },
  { name: 'Amarelo', color: '#FFFF00' },
];

export default function MonitorTester() {
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [currentTest, setCurrentTest] = useState<TestType | null>(null);
  const [colorIndex, setColorIndex] = useState(0);
  const [showControls, setShowControls] = useState(true);

  const enterFullscreen = useCallback(async () => {
    try {
      await document.documentElement.requestFullscreen();
      setIsFullscreen(true);
    } catch (err) {
      console.error('Fullscreen not supported:', err);
    }
  }, []);

  const exitFullscreen = useCallback(async () => {
    try {
      if (document.fullscreenElement) {
        await document.exitFullscreen();
      }
      setIsFullscreen(false);
      setCurrentTest(null);
    } catch (err) {
      console.error('Error exiting fullscreen:', err);
    }
  }, []);

  const startTest = useCallback((testId: TestType) => {
    setCurrentTest(testId);
    setColorIndex(0);
    enterFullscreen();
  }, [enterFullscreen]);

  const nextColor = useCallback(() => {
    setColorIndex((prev) => (prev + 1) % solidColors.length);
  }, []);

  const prevColor = useCallback(() => {
    setColorIndex((prev) => (prev - 1 + solidColors.length) % solidColors.length);
  }, []);

  useEffect(() => {
    const handleKeydown = (e: KeyboardEvent) => {
      if (!isFullscreen) return;
      
      switch (e.key) {
        case 'Escape':
          exitFullscreen();
          break;
        case 'ArrowRight':
        case ' ':
          nextColor();
          break;
        case 'ArrowLeft':
          prevColor();
          break;
        case 'h':
          setShowControls((prev) => !prev);
          break;
      }
    };

    const handleFullscreenChange = () => {
      if (!document.fullscreenElement) {
        setIsFullscreen(false);
        setCurrentTest(null);
      }
    };

    document.addEventListener('keydown', handleKeydown);
    document.addEventListener('fullscreenchange', handleFullscreenChange);
    
    return () => {
      document.removeEventListener('keydown', handleKeydown);
      document.removeEventListener('fullscreenchange', handleFullscreenChange);
    };
  }, [isFullscreen, exitFullscreen, nextColor, prevColor]);

  const renderTest = () => {
    switch (currentTest) {
      case 'colors':
      case 'deadpixels':
        return (
          <div 
            className="fixed inset-0 cursor-pointer"
            style={{ backgroundColor: solidColors[colorIndex].color }}
            onClick={nextColor}
          >
            {showControls && (
              <div className="absolute bottom-8 left-1/2 -translate-x-1/2 flex items-center gap-4 p-4 rounded-xl bg-black/80 backdrop-blur-sm">
                <Button size="icon" variant="ghost" onClick={(e) => { e.stopPropagation(); prevColor(); }} className="text-white hover:bg-white/20">
                  <ChevronLeft className="w-6 h-6" />
                </Button>
                <div className="text-white text-center min-w-[120px]">
                  <div className="text-lg font-medium">{solidColors[colorIndex].name}</div>
                  <div className="text-xs text-white/60">{colorIndex + 1} / {solidColors.length}</div>
                </div>
                <Button size="icon" variant="ghost" onClick={(e) => { e.stopPropagation(); nextColor(); }} className="text-white hover:bg-white/20">
                  <ChevronRight className="w-6 h-6" />
                </Button>
                <div className="w-px h-8 bg-white/20 mx-2" />
                <Button size="icon" variant="ghost" onClick={(e) => { e.stopPropagation(); exitFullscreen(); }} className="text-white hover:bg-white/20">
                  <X className="w-5 h-5" />
                </Button>
              </div>
            )}
            {showControls && (
              <div className="absolute top-4 right-4 text-white/40 text-xs">
                Pressione H para ocultar controles
              </div>
            )}
          </div>
        );

      case 'gradients':
        return (
          <div className="fixed inset-0" onClick={() => setColorIndex((prev) => (prev + 1) % 4)}>
            {colorIndex === 0 && (
              <div className="w-full h-full" style={{ background: 'linear-gradient(to right, #000000, #FFFFFF)' }} />
            )}
            {colorIndex === 1 && (
              <div className="w-full h-full" style={{ background: 'linear-gradient(to right, #FF0000, #00FF00, #0000FF)' }} />
            )}
            {colorIndex === 2 && (
              <div className="w-full h-full" style={{ background: 'linear-gradient(to right, #000000, #FF0000, #FFFF00, #00FF00, #00FFFF, #0000FF, #FF00FF, #FFFFFF)' }} />
            )}
            {colorIndex === 3 && (
              <div className="w-full h-full flex">
                <div className="flex-1" style={{ background: 'linear-gradient(to bottom, #FF0000, #000000)' }} />
                <div className="flex-1" style={{ background: 'linear-gradient(to bottom, #00FF00, #000000)' }} />
                <div className="flex-1" style={{ background: 'linear-gradient(to bottom, #0000FF, #000000)' }} />
              </div>
            )}
            {showControls && (
              <div className="absolute bottom-8 left-1/2 -translate-x-1/2 flex items-center gap-4 p-4 rounded-xl bg-black/80 backdrop-blur-sm">
                <div className="text-white text-center">
                  <div className="text-lg font-medium">Gradiente {colorIndex + 1}</div>
                  <div className="text-xs text-white/60">Clique para próximo</div>
                </div>
                <Button size="icon" variant="ghost" onClick={(e) => { e.stopPropagation(); exitFullscreen(); }} className="text-white hover:bg-white/20">
                  <X className="w-5 h-5" />
                </Button>
              </div>
            )}
          </div>
        );

      case 'sharpness':
        return (
          <div className="fixed inset-0 bg-white flex items-center justify-center" onClick={() => exitFullscreen()}>
            <svg viewBox="0 0 400 400" className="w-full h-full max-w-[80vh] max-h-[80vh]">
              {Array.from({ length: 20 }).map((_, i) => (
                <g key={i}>
                  <line x1={200} y1={200} x2={200 + 180 * Math.cos((i * 18 * Math.PI) / 180)} y2={200 + 180 * Math.sin((i * 18 * Math.PI) / 180)} stroke="black" strokeWidth="1" />
                </g>
              ))}
              {[40, 80, 120, 160].map((r) => (
                <circle key={r} cx={200} cy={200} r={r} fill="none" stroke="black" strokeWidth="1" />
              ))}
              <text x={200} y={380} textAnchor="middle" fill="black" fontSize="12">Teste de Nitidez - Linhas devem estar nítidas</text>
            </svg>
            {showControls && (
              <div className="absolute bottom-8 left-1/2 -translate-x-1/2 flex items-center gap-4 p-4 rounded-xl bg-black/80 backdrop-blur-sm">
                <div className="text-white text-center">
                  <div className="text-lg font-medium">Teste de Nitidez</div>
                  <div className="text-xs text-white/60">Linhas devem estar bem definidas</div>
                </div>
                <Button size="icon" variant="ghost" onClick={(e) => { e.stopPropagation(); exitFullscreen(); }} className="text-white hover:bg-white/20">
                  <X className="w-5 h-5" />
                </Button>
              </div>
            )}
          </div>
        );

      case 'contrast':
        return (
          <div className="fixed inset-0 bg-gray-500 flex flex-wrap" onClick={() => setColorIndex((prev) => (prev + 1) % 3)}>
            {colorIndex === 0 && (
              <div className="w-full h-full flex">
                {Array.from({ length: 16 }).map((_, i) => {
                  const gray = Math.round((i / 15) * 255);
                  return (
                    <div 
                      key={i} 
                      className="flex-1 h-full" 
                      style={{ backgroundColor: `rgb(${gray}, ${gray}, ${gray})` }}
                    />
                  );
                })}
              </div>
            )}
            {colorIndex === 1 && (
              <div className="w-full h-full grid grid-cols-8 grid-rows-4">
                {Array.from({ length: 32 }).map((_, i) => {
                  const gray = Math.round((i / 31) * 255);
                  return (
                    <div 
                      key={i} 
                      className="flex items-center justify-center text-xs"
                      style={{ 
                        backgroundColor: `rgb(${gray}, ${gray}, ${gray})`,
                        color: gray > 127 ? 'black' : 'white'
                      }}
                    >
                      {gray}
                    </div>
                  );
                })}
              </div>
            )}
            {colorIndex === 2 && (
              <div className="w-full h-full flex items-center justify-center bg-gray-900">
                <div className="grid grid-cols-5 gap-4 p-8">
                  {[0, 5, 10, 15, 20].map((val) => (
                    <div 
                      key={val}
                      className="w-24 h-24 flex items-center justify-center text-white text-xs rounded"
                      style={{ backgroundColor: `rgb(${val}, ${val}, ${val})` }}
                    >
                      RGB({val})
                    </div>
                  ))}
                </div>
                <div className="absolute bottom-20 text-white/60 text-sm">
                  Você consegue ver todos os quadrados? Isso indica bom contraste em tons escuros.
                </div>
              </div>
            )}
            {showControls && (
              <div className="absolute bottom-8 left-1/2 -translate-x-1/2 flex items-center gap-4 p-4 rounded-xl bg-black/80 backdrop-blur-sm">
                <div className="text-white text-center">
                  <div className="text-lg font-medium">Teste de Contraste {colorIndex + 1}/3</div>
                  <div className="text-xs text-white/60">Clique para próximo</div>
                </div>
                <Button size="icon" variant="ghost" onClick={(e) => { e.stopPropagation(); exitFullscreen(); }} className="text-white hover:bg-white/20">
                  <X className="w-5 h-5" />
                </Button>
              </div>
            )}
          </div>
        );

      case 'geometry':
        return (
          <div className="fixed inset-0 bg-black" onClick={() => setColorIndex((prev) => (prev + 1) % 2)}>
            {colorIndex === 0 && (
              <svg viewBox="0 0 1920 1080" className="w-full h-full" preserveAspectRatio="none">
                {Array.from({ length: 49 }).map((_, i) => (
                  <line key={`v${i}`} x1={i * 40} y1={0} x2={i * 40} y2={1080} stroke="white" strokeWidth="1" />
                ))}
                {Array.from({ length: 28 }).map((_, i) => (
                  <line key={`h${i}`} x1={0} y1={i * 40} x2={1920} y2={i * 40} stroke="white" strokeWidth="1" />
                ))}
                <rect x={100} y={100} width={1720} height={880} fill="none" stroke="red" strokeWidth="2" />
                <line x1={960} y1={0} x2={960} y2={1080} stroke="red" strokeWidth="2" />
                <line x1={0} y1={540} x2={1920} y2={540} stroke="red" strokeWidth="2" />
              </svg>
            )}
            {colorIndex === 1 && (
              <svg viewBox="0 0 1920 1080" className="w-full h-full" preserveAspectRatio="none">
                <circle cx={960} cy={540} r={500} fill="none" stroke="white" strokeWidth="2" />
                <circle cx={960} cy={540} r={400} fill="none" stroke="white" strokeWidth="1" />
                <circle cx={960} cy={540} r={300} fill="none" stroke="white" strokeWidth="1" />
                <circle cx={960} cy={540} r={200} fill="none" stroke="white" strokeWidth="1" />
                <circle cx={960} cy={540} r={100} fill="none" stroke="white" strokeWidth="1" />
                <line x1={460} y1={540} x2={1460} y2={540} stroke="red" strokeWidth="2" />
                <line x1={960} y1={40} x2={960} y2={1040} stroke="red" strokeWidth="2" />
              </svg>
            )}
            {showControls && (
              <div className="absolute bottom-8 left-1/2 -translate-x-1/2 flex items-center gap-4 p-4 rounded-xl bg-black/80 backdrop-blur-sm">
                <div className="text-white text-center">
                  <div className="text-lg font-medium">Teste de Geometria</div>
                  <div className="text-xs text-white/60">Linhas devem estar retas e círculos redondos</div>
                </div>
                <Button size="icon" variant="ghost" onClick={(e) => { e.stopPropagation(); exitFullscreen(); }} className="text-white hover:bg-white/20">
                  <X className="w-5 h-5" />
                </Button>
              </div>
            )}
          </div>
        );

      default:
        return null;
    }
  };

  if (isFullscreen && currentTest) {
    return renderTest();
  }

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
        {tests.map((test) => {
          const Icon = test.icon;
          return (
            <button
              key={test.id}
              onClick={() => startTest(test.id)}
              className="group p-6 rounded-xl bg-card dark:bg-white/5 border border-border dark:border-white/10 hover:border-primary/50 dark:hover:border-rose-500/50 transition-all duration-300 text-left"
              data-testid={`button-test-${test.id}`}
            >
              <div className="w-12 h-12 rounded-lg bg-primary/10 dark:bg-rose-500/20 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                <Icon className="w-6 h-6 text-primary dark:text-rose-400" />
              </div>
              <h3 className="font-semibold text-foreground dark:text-white mb-1">{test.name}</h3>
              <p className="text-sm text-muted-foreground dark:text-white/60">{test.description}</p>
            </button>
          );
        })}
      </div>

      <div className="p-4 rounded-xl bg-muted/50 dark:bg-white/5 border border-border dark:border-white/10">
        <div className="flex items-start gap-3">
          <Maximize2 className="w-5 h-5 text-primary dark:text-rose-400 mt-0.5" />
          <div>
            <h4 className="font-medium text-foreground dark:text-white mb-1">Modo Tela Cheia</h4>
            <p className="text-sm text-muted-foreground dark:text-white/60">
              Os testes serão executados em tela cheia para melhor análise. Use as setas do teclado para navegar, 
              H para ocultar controles e ESC para sair.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

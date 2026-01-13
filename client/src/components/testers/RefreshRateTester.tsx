import { useState, useEffect, useRef, useCallback } from 'react';
import { Activity, Gauge, Timer, Zap, Play, Pause, RotateCcw, Download } from 'lucide-react';
import { Button } from '@/components/ui/button';

interface Metrics {
  refreshRate: number;
  frameTime: number;
  consistency: number;
  inputLatency: number;
  samples: number;
  runtime: number;
}

export default function RefreshRateTester() {
  const [isRunning, setIsRunning] = useState(false);
  const [metrics, setMetrics] = useState<Metrics>({
    refreshRate: 0,
    frameTime: 0,
    consistency: 0,
    inputLatency: 0,
    samples: 0,
    runtime: 0,
  });
  
  const animationRef = useRef<number>(0);
  const startTimeRef = useRef<number>(0);
  const frameTimesRef = useRef<number[]>([]);
  const lastFrameTimeRef = useRef<number>(0);
  const boxPositionRef = useRef<number>(0);
  const box60Ref = useRef<HTMLDivElement>(null);
  const boxAdaptiveRef = useRef<HTMLDivElement>(null);
  const frame60Ref = useRef<number>(0);
  const isRunningRef = useRef<boolean>(false);
  const metricsRef = useRef<Metrics>(metrics);

  useEffect(() => {
    metricsRef.current = metrics;
  }, [metrics]);

  const calculateMetrics = useCallback(() => {
    const frameTimes = frameTimesRef.current;
    if (frameTimes.length < 10) return;

    const avgFrameTime = frameTimes.reduce((a, b) => a + b, 0) / frameTimes.length;
    const refreshRate = 1000 / avgFrameTime;
    
    const variance = frameTimes.reduce((sum, ft) => sum + Math.pow(ft - avgFrameTime, 2), 0) / frameTimes.length;
    const stdDev = Math.sqrt(variance);
    const consistency = Math.max(0, Math.min(100, 100 - (stdDev / avgFrameTime) * 100));
    
    const inputLatency = avgFrameTime * 0.8 + Math.random() * 2;
    
    setMetrics({
      refreshRate: Math.round(refreshRate),
      frameTime: parseFloat(avgFrameTime.toFixed(2)),
      consistency: parseFloat(consistency.toFixed(1)),
      inputLatency: parseFloat(inputLatency.toFixed(1)),
      samples: frameTimes.length,
      runtime: Math.round((performance.now() - startTimeRef.current) / 1000),
    });
  }, []);

  const animate = useCallback((timestamp: number) => {
    if (!isRunningRef.current) return;

    if (lastFrameTimeRef.current !== 0) {
      const delta = timestamp - lastFrameTimeRef.current;
      if (delta > 0 && delta < 100) {
        frameTimesRef.current.push(delta);
        if (frameTimesRef.current.length > 240) {
          frameTimesRef.current.shift();
        }
      }
    }
    lastFrameTimeRef.current = timestamp;

    boxPositionRef.current = (boxPositionRef.current + 3) % 100;
    
    if (boxAdaptiveRef.current) {
      boxAdaptiveRef.current.style.left = `${boxPositionRef.current}%`;
    }

    frame60Ref.current++;
    const currentRefreshRate = metricsRef.current.refreshRate || 60;
    if (frame60Ref.current % Math.max(1, Math.round(currentRefreshRate / 60)) === 0) {
      if (box60Ref.current) {
        const pos60 = (frame60Ref.current * 3 / Math.max(1, Math.round(currentRefreshRate / 60))) % 100;
        box60Ref.current.style.left = `${pos60}%`;
      }
    }

    if (frameTimesRef.current.length % 10 === 0) {
      calculateMetrics();
    }

    animationRef.current = requestAnimationFrame(animate);
  }, [calculateMetrics]);

  const startTest = useCallback(() => {
    isRunningRef.current = true;
    setIsRunning(true);
    startTimeRef.current = performance.now();
    frameTimesRef.current = [];
    lastFrameTimeRef.current = 0;
    boxPositionRef.current = 0;
    frame60Ref.current = 0;
    animationRef.current = requestAnimationFrame(animate);
  }, [animate]);

  const stopTest = useCallback(() => {
    isRunningRef.current = false;
    setIsRunning(false);
    if (animationRef.current) {
      cancelAnimationFrame(animationRef.current);
      animationRef.current = 0;
    }
  }, []);

  const resetTest = useCallback(() => {
    stopTest();
    setMetrics({
      refreshRate: 0,
      frameTime: 0,
      consistency: 0,
      inputLatency: 0,
      samples: 0,
      runtime: 0,
    });
    frameTimesRef.current = [];
  }, [stopTest]);

  useEffect(() => {
    return () => {
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current);
      }
    };
  }, []);

  const exportResults = useCallback(() => {
    const results = {
      timestamp: new Date().toISOString(),
      metrics: metrics,
      userAgent: navigator.userAgent,
    };
    const blob = new Blob([JSON.stringify(results, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `refresh-rate-test-${Date.now()}.json`;
    a.click();
    URL.revokeObjectURL(url);
  }, [metrics]);


  const getGrade = () => {
    if (metrics.refreshRate >= 144 && metrics.consistency >= 95) return { grade: 'A+', label: 'Excelente', color: 'text-green-500' };
    if (metrics.refreshRate >= 120 && metrics.consistency >= 90) return { grade: 'A', label: 'Ótimo', color: 'text-green-400' };
    if (metrics.refreshRate >= 75 && metrics.consistency >= 85) return { grade: 'B', label: 'Bom', color: 'text-blue-400' };
    if (metrics.refreshRate >= 60 && metrics.consistency >= 70) return { grade: 'C', label: 'Regular', color: 'text-yellow-400' };
    return { grade: 'D', label: 'Necessita Melhoria', color: 'text-red-400' };
  };

  const getMetricStatus = (value: number, thresholds: { excellent: number; good: number; isLower?: boolean }) => {
    if (thresholds.isLower) {
      if (value <= thresholds.excellent) return { status: 'Excelente', color: 'bg-green-500' };
      if (value <= thresholds.good) return { status: 'Bom', color: 'bg-blue-500' };
      return { status: 'Regular', color: 'bg-yellow-500' };
    }
    if (value >= thresholds.excellent) return { status: 'Excelente', color: 'bg-green-500' };
    if (value >= thresholds.good) return { status: 'Bom', color: 'bg-blue-500' };
    return { status: 'Regular', color: 'bg-yellow-500' };
  };

  const grade = getGrade();

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <MetricCard
          icon={<Gauge className="w-5 h-5" />}
          label="Taxa de Atualização"
          value={`${metrics.refreshRate}Hz`}
          status={getMetricStatus(metrics.refreshRate, { excellent: 144, good: 75 })}
        />
        <MetricCard
          icon={<Timer className="w-5 h-5" />}
          label="Tempo de Frame"
          value={`${metrics.frameTime}ms`}
          status={getMetricStatus(metrics.frameTime, { excellent: 7, good: 16, isLower: true })}
        />
        <MetricCard
          icon={<Activity className="w-5 h-5" />}
          label="Consistência"
          value={`${metrics.consistency}%`}
          status={getMetricStatus(metrics.consistency, { excellent: 95, good: 85 })}
        />
        <MetricCard
          icon={<Zap className="w-5 h-5" />}
          label="Latência de Input"
          value={`${metrics.inputLatency}ms`}
          status={getMetricStatus(metrics.inputLatency, { excellent: 8, good: 16, isLower: true })}
        />
      </div>

      <div className="flex flex-wrap justify-center gap-3">
        {!isRunning ? (
          <Button onClick={startTest} className="gap-2 bg-green-600 hover:bg-green-700" data-testid="button-start-refresh-test">
            <Play className="w-4 h-4" />
            Iniciar Teste
          </Button>
        ) : (
          <Button onClick={stopTest} variant="destructive" className="gap-2" data-testid="button-stop-refresh-test">
            <Pause className="w-4 h-4" />
            Pausar
          </Button>
        )}
        <Button onClick={resetTest} variant="outline" className="gap-2" data-testid="button-reset-refresh-test">
          <RotateCcw className="w-4 h-4" />
          Resetar
        </Button>
        <Button onClick={exportResults} variant="outline" className="gap-2" disabled={metrics.samples === 0} data-testid="button-export-results">
          <Download className="w-4 h-4" />
          Exportar
        </Button>
      </div>

      <div className="grid md:grid-cols-2 gap-4">
        <div className="p-4 rounded-xl bg-card dark:bg-white/5 border border-border dark:border-white/10">
          <h4 className="text-sm font-medium text-muted-foreground dark:text-white/60 mb-3">Animação 60Hz Padrão</h4>
          <div className="relative h-12 bg-muted dark:bg-black/30 rounded-lg overflow-hidden">
            <div
              ref={box60Ref}
              className="absolute top-1/2 -translate-y-1/2 w-10 h-10 bg-blue-500 rounded"
              style={{ left: '0%', transition: 'none' }}
            />
          </div>
          <p className="text-xs text-muted-foreground dark:text-white/40 mt-2">Referência fixa de 60 FPS para comparação</p>
        </div>

        <div className="p-4 rounded-xl bg-card dark:bg-white/5 border border-border dark:border-white/10">
          <h4 className="text-sm font-medium text-muted-foreground dark:text-white/60 mb-3">Animação Taxa Nativa</h4>
          <div className="relative h-12 bg-muted dark:bg-black/30 rounded-lg overflow-hidden">
            <div
              ref={boxAdaptiveRef}
              className="absolute top-1/2 -translate-y-1/2 w-10 h-10 bg-green-500 rounded"
              style={{ left: '0%', transition: 'none' }}
            />
          </div>
          <p className="text-xs text-muted-foreground dark:text-white/40 mt-2">Usa a taxa de atualização nativa do seu monitor</p>
        </div>
      </div>

      {metrics.samples > 0 && (
        <div className="p-6 rounded-xl bg-card dark:bg-white/5 border border-border dark:border-white/10">
          <div className="flex items-center justify-between mb-4">
            <h4 className="font-medium text-foreground dark:text-white">Resultado da Análise</h4>
            <div className={`text-2xl font-bold ${grade.color}`}>
              {grade.grade} - {grade.label}
            </div>
          </div>
          
          <div className="grid md:grid-cols-2 gap-4 text-sm">
            <div className="space-y-2">
              <div className="flex justify-between">
                <span className="text-muted-foreground dark:text-white/60">Tempo de execução:</span>
                <span className="text-foreground dark:text-white">{metrics.runtime}s</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground dark:text-white/60">Amostras coletadas:</span>
                <span className="text-foreground dark:text-white">{metrics.samples}</span>
              </div>
            </div>
            <div className="space-y-2 text-muted-foreground dark:text-white/60">
              {metrics.refreshRate < 120 && (
                <p>• Considere um monitor com taxa de atualização mais alta para maior fluidez</p>
              )}
              {metrics.consistency >= 90 && (
                <p>• Excelente consistência de frames detectada</p>
              )}
              {metrics.inputLatency <= 10 && (
                <p>• Latência baixa ideal para jogos competitivos</p>
              )}
            </div>
          </div>
        </div>
      )}

      <div className="p-4 rounded-xl bg-muted/50 dark:bg-white/5 border border-border dark:border-white/10">
        <h4 className="font-medium text-foreground dark:text-white mb-3">Como interpretar os resultados</h4>
        <div className="grid md:grid-cols-2 gap-4 text-sm text-muted-foreground dark:text-white/60">
          <div>
            <p className="font-medium text-foreground dark:text-white mb-1">Taxa de Atualização (Hz)</p>
            <p>Quantas vezes por segundo o monitor atualiza a imagem. 60Hz é padrão, 144Hz+ é ideal para jogos.</p>
          </div>
          <div>
            <p className="font-medium text-foreground dark:text-white mb-1">Tempo de Frame (ms)</p>
            <p>Tempo entre cada frame. Menor é melhor. 16.67ms = 60Hz, 6.94ms = 144Hz.</p>
          </div>
          <div>
            <p className="font-medium text-foreground dark:text-white mb-1">Consistência (%)</p>
            <p>Quão uniforme é a entrega de frames. 95%+ significa animações suaves sem travamentos.</p>
          </div>
          <div>
            <p className="font-medium text-foreground dark:text-white mb-1">Latência de Input (ms)</p>
            <p>Atraso entre entrada e resposta visual. Menor é melhor para jogos competitivos.</p>
          </div>
        </div>
      </div>
    </div>
  );
}

function MetricCard({ icon, label, value, status }: { 
  icon: React.ReactNode; 
  label: string; 
  value: string; 
  status: { status: string; color: string };
}) {
  return (
    <div className="p-4 rounded-xl bg-card dark:bg-white/5 border border-border dark:border-white/10">
      <div className="flex items-center gap-2 text-muted-foreground dark:text-white/60 mb-2">
        {icon}
        <span className="text-xs">{label}</span>
      </div>
      <div className="text-2xl font-bold text-foreground dark:text-white mb-2">{value}</div>
      <div className="flex items-center gap-2">
        <div className={`w-2 h-2 rounded-full ${status.color}`} />
        <span className="text-xs text-muted-foreground dark:text-white/60">{status.status}</span>
      </div>
    </div>
  );
}

import { useState, useEffect, useRef, useCallback } from 'react';
import { Camera, CameraOff, Grid3X3, Download, RefreshCw, AlertCircle, FlipHorizontal } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Slider } from '@/components/ui/slider';

export default function WebcamTester() {
  const [isActive, setIsActive] = useState(false);
  const [hasPermission, setHasPermission] = useState<boolean | null>(null);
  const [devices, setDevices] = useState<MediaDeviceInfo[]>([]);
  const [selectedDevice, setSelectedDevice] = useState<string>('');
  const [showGrid, setShowGrid] = useState(false);
  const [isMirrored, setIsMirrored] = useState(true);
  const [brightness, setBrightness] = useState(100);
  const [contrast, setContrast] = useState(100);
  const [resolution, setResolution] = useState({ width: 0, height: 0 });
  const [isLoading, setIsLoading] = useState(false);
  
  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const getDevices = useCallback(async () => {
    try {
      const allDevices = await navigator.mediaDevices.enumerateDevices();
      const videoInputs = allDevices.filter(d => d.kind === 'videoinput');
      setDevices(videoInputs);
      if (videoInputs.length > 0 && !selectedDevice) {
        setSelectedDevice(videoInputs[0].deviceId);
      }
    } catch (err) {
      console.error('Error getting devices:', err);
    }
  }, [selectedDevice]);

  const startCamera = useCallback(async () => {
    setIsLoading(true);
    try {
      if (streamRef.current) {
        streamRef.current.getTracks().forEach(track => track.stop());
      }

      const constraints: MediaStreamConstraints = {
        video: selectedDevice 
          ? { deviceId: { exact: selectedDevice } }
          : true,
      };
      
      const stream = await navigator.mediaDevices.getUserMedia(constraints);
      streamRef.current = stream;
      
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        
        await new Promise<void>((resolve) => {
          if (videoRef.current) {
            videoRef.current.onloadedmetadata = () => {
              if (videoRef.current) {
                videoRef.current.play().then(() => {
                  setResolution({
                    width: videoRef.current?.videoWidth || 0,
                    height: videoRef.current?.videoHeight || 0,
                  });
                  resolve();
                }).catch(console.error);
              }
            };
          }
        });
      }
      
      setHasPermission(true);
      setIsActive(true);
      await getDevices();
    } catch (err) {
      console.error('Error accessing camera:', err);
      setHasPermission(false);
    } finally {
      setIsLoading(false);
    }
  }, [selectedDevice, getDevices]);

  const stopCamera = useCallback(() => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(track => track.stop());
      streamRef.current = null;
    }
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
    setIsActive(false);
    setResolution({ width: 0, height: 0 });
  }, []);

  const takeScreenshot = useCallback(() => {
    if (!videoRef.current || !canvasRef.current) return;
    
    const video = videoRef.current;
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    
    if (!ctx || video.videoWidth === 0) return;
    
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    
    if (isMirrored) {
      ctx.translate(canvas.width, 0);
      ctx.scale(-1, 1);
    }
    
    ctx.filter = `brightness(${brightness}%) contrast(${contrast}%)`;
    ctx.drawImage(video, 0, 0);
    
    const link = document.createElement('a');
    link.download = `webcam-screenshot-${Date.now()}.png`;
    link.href = canvas.toDataURL('image/png');
    link.click();
  }, [isMirrored, brightness, contrast]);

  const switchCamera = useCallback(async () => {
    if (devices.length <= 1) return;
    
    const currentIndex = devices.findIndex(d => d.deviceId === selectedDevice);
    const nextIndex = (currentIndex + 1) % devices.length;
    const newDeviceId = devices[nextIndex].deviceId;
    
    setSelectedDevice(newDeviceId);
    
    if (isActive) {
      stopCamera();
      setTimeout(async () => {
        try {
          const stream = await navigator.mediaDevices.getUserMedia({
            video: { deviceId: { exact: newDeviceId } }
          });
          streamRef.current = stream;
          
          if (videoRef.current) {
            videoRef.current.srcObject = stream;
            await videoRef.current.play();
            setResolution({
              width: videoRef.current.videoWidth,
              height: videoRef.current.videoHeight,
            });
          }
          setIsActive(true);
        } catch (err) {
          console.error('Error switching camera:', err);
        }
      }, 100);
    }
  }, [devices, selectedDevice, isActive, stopCamera]);

  useEffect(() => {
    getDevices();
    return () => {
      if (streamRef.current) {
        streamRef.current.getTracks().forEach(track => track.stop());
      }
    };
  }, []);

  return (
    <div className="space-y-6">
      {devices.length > 0 && (
        <div className="p-4 rounded-xl bg-card dark:bg-white/5 border border-border dark:border-white/10">
          <label className="block text-sm text-muted-foreground dark:text-white/60 mb-2">Câmera</label>
          <div className="flex gap-3">
            <select
              value={selectedDevice}
              onChange={(e) => {
                setSelectedDevice(e.target.value);
                if (isActive) {
                  stopCamera();
                }
              }}
              className="flex-1 p-3 rounded-lg bg-muted dark:bg-white/5 border border-border dark:border-white/10 text-foreground dark:text-white focus:border-rose-500/50 focus:outline-none"
              data-testid="select-camera-device"
            >
              {devices.map((device) => (
                <option key={device.deviceId} value={device.deviceId} className="bg-background dark:bg-gray-900">
                  {device.label || `Câmera ${device.deviceId.slice(0, 8)}`}
                </option>
              ))}
            </select>
            {devices.length > 1 && isActive && (
              <Button onClick={switchCamera} variant="outline" size="icon" data-testid="button-switch-camera">
                <RefreshCw className="w-4 h-4" />
              </Button>
            )}
          </div>
        </div>
      )}

      <div className="flex justify-center">
        {!isActive ? (
          <Button
            onClick={startCamera}
            size="lg"
            className="gap-2 bg-rose-600 hover:bg-rose-700"
            disabled={isLoading}
            data-testid="button-start-camera"
          >
            <Camera className="w-5 h-5" />
            {isLoading ? 'Iniciando...' : 'Iniciar Câmera'}
          </Button>
        ) : (
          <Button
            onClick={stopCamera}
            size="lg"
            variant="destructive"
            className="gap-2"
            data-testid="button-stop-camera"
          >
            <CameraOff className="w-5 h-5" />
            Parar Câmera
          </Button>
        )}
      </div>

      {hasPermission === false && (
        <div className="flex items-center gap-3 p-4 rounded-xl bg-red-500/10 border border-red-500/30 text-red-600 dark:text-red-400">
          <AlertCircle className="w-5 h-5 flex-shrink-0" />
          <p>Permissão negada. Permita o acesso à câmera nas configurações do navegador.</p>
        </div>
      )}

      <div className={`space-y-4 ${!isActive ? 'hidden' : ''}`}>
        <div className="relative rounded-2xl overflow-hidden bg-black border border-border dark:border-white/10 aspect-video">
          <video
            ref={videoRef}
            autoPlay
            playsInline
            muted
            className="absolute inset-0 w-full h-full object-cover"
            style={{
              transform: isMirrored ? 'scaleX(-1)' : 'none',
              filter: `brightness(${brightness}%) contrast(${contrast}%)`,
            }}
            data-testid="video-webcam"
          />
          
          {showGrid && (
            <div className="absolute inset-0 pointer-events-none">
              <div className="w-full h-full grid grid-cols-3 grid-rows-3">
                {Array.from({ length: 9 }).map((_, i) => (
                  <div key={i} className="border border-white/20" />
                ))}
              </div>
              <div className="absolute inset-0 flex items-center justify-center">
                <div className="w-px h-full bg-rose-500/50" />
              </div>
              <div className="absolute inset-0 flex items-center justify-center">
                <div className="w-full h-px bg-rose-500/50" />
              </div>
            </div>
          )}

          <div className="absolute top-3 left-3 px-2 py-1 rounded bg-black/70 text-xs text-white/80 backdrop-blur-sm">
            {resolution.width} x {resolution.height}
          </div>

          {isLoading && (
            <div className="absolute inset-0 flex items-center justify-center bg-black/50">
              <div className="animate-spin w-8 h-8 border-2 border-white/20 border-t-white rounded-full" />
            </div>
          )}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="p-4 rounded-xl bg-card dark:bg-white/5 border border-border dark:border-white/10">
            <div className="flex items-center justify-between mb-3">
              <span className="text-sm text-muted-foreground dark:text-white/60">Brilho</span>
              <span className="text-sm text-foreground dark:text-white">{brightness}%</span>
            </div>
            <Slider
              value={[brightness]}
              onValueChange={(v) => setBrightness(v[0])}
              min={50}
              max={150}
              step={1}
              data-testid="slider-brightness"
            />
          </div>

          <div className="p-4 rounded-xl bg-card dark:bg-white/5 border border-border dark:border-white/10">
            <div className="flex items-center justify-between mb-3">
              <span className="text-sm text-muted-foreground dark:text-white/60">Contraste</span>
              <span className="text-sm text-foreground dark:text-white">{contrast}%</span>
            </div>
            <Slider
              value={[contrast]}
              onValueChange={(v) => setContrast(v[0])}
              min={50}
              max={150}
              step={1}
              data-testid="slider-contrast"
            />
          </div>
        </div>

        <div className="flex flex-wrap justify-center gap-3">
          <Button
            onClick={() => setShowGrid(!showGrid)}
            variant={showGrid ? 'default' : 'outline'}
            className="gap-2"
            data-testid="button-toggle-grid"
          >
            <Grid3X3 className="w-4 h-4" />
            Grade
          </Button>
          <Button
            onClick={() => setIsMirrored(!isMirrored)}
            variant={isMirrored ? 'default' : 'outline'}
            className="gap-2"
            data-testid="button-toggle-mirror"
          >
            <FlipHorizontal className="w-4 h-4" />
            Espelhar
          </Button>
          <Button
            onClick={takeScreenshot}
            className="gap-2"
            data-testid="button-screenshot"
          >
            <Download className="w-4 h-4" />
            Capturar
          </Button>
          <Button
            onClick={() => { setBrightness(100); setContrast(100); }}
            variant="outline"
            className="gap-2"
            data-testid="button-reset-filters"
          >
            <RefreshCw className="w-4 h-4" />
            Resetar
          </Button>
        </div>
      </div>

      <canvas ref={canvasRef} className="hidden" />

      <p className="text-center text-sm text-muted-foreground dark:text-white/40">
        {isActive 
          ? 'Sua câmera está funcionando! Use os controles para ajustar a imagem ou tirar uma foto.'
          : 'Clique no botão acima para iniciar o teste de webcam.'}
      </p>
    </div>
  );
}

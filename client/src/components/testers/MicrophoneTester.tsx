import { useState, useEffect, useRef, useCallback } from 'react';
import { motion } from 'framer-motion';
import { Mic, MicOff, Volume2, Play, Square, AlertCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';

export default function MicrophoneTester() {
  const [isListening, setIsListening] = useState(false);
  const [hasPermission, setHasPermission] = useState<boolean | null>(null);
  const [volume, setVolume] = useState(0);
  const [maxVolume, setMaxVolume] = useState(0);
  const [isRecording, setIsRecording] = useState(false);
  const [audioUrl, setAudioUrl] = useState<string | null>(null);
  const [devices, setDevices] = useState<MediaDeviceInfo[]>([]);
  const [selectedDevice, setSelectedDevice] = useState<string>('');
  
  const streamRef = useRef<MediaStream | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const audioContextRef = useRef<AudioContext | null>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const animationRef = useRef<number>(0);

  const getDevices = useCallback(async () => {
    try {
      const allDevices = await navigator.mediaDevices.enumerateDevices();
      const audioInputs = allDevices.filter(d => d.kind === 'audioinput');
      setDevices(audioInputs);
      if (audioInputs.length > 0 && !selectedDevice) {
        setSelectedDevice(audioInputs[0].deviceId);
      }
    } catch (err) {
      console.error('Error getting devices:', err);
    }
  }, [selectedDevice]);

  const startListening = useCallback(async () => {
    try {
      const constraints: MediaStreamConstraints = {
        audio: selectedDevice ? { deviceId: { exact: selectedDevice } } : true,
      };
      
      const stream = await navigator.mediaDevices.getUserMedia(constraints);
      streamRef.current = stream;
      setHasPermission(true);
      setIsListening(true);

      audioContextRef.current = new AudioContext();
      analyserRef.current = audioContextRef.current.createAnalyser();
      analyserRef.current.fftSize = 256;

      const source = audioContextRef.current.createMediaStreamSource(stream);
      source.connect(analyserRef.current);

      const updateVolume = () => {
        if (!analyserRef.current) return;
        
        const dataArray = new Uint8Array(analyserRef.current.frequencyBinCount);
        analyserRef.current.getByteFrequencyData(dataArray);
        
        const average = dataArray.reduce((a, b) => a + b) / dataArray.length;
        const normalizedVolume = Math.min(100, (average / 128) * 100);
        
        setVolume(normalizedVolume);
        setMaxVolume(prev => Math.max(prev, normalizedVolume));
        
        animationRef.current = requestAnimationFrame(updateVolume);
      };

      updateVolume();
      await getDevices();
    } catch (err) {
      console.error('Error accessing microphone:', err);
      setHasPermission(false);
    }
  }, [selectedDevice, getDevices]);

  const stopListening = useCallback(() => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(track => track.stop());
      streamRef.current = null;
    }
    if (audioContextRef.current) {
      audioContextRef.current.close();
      audioContextRef.current = null;
    }
    cancelAnimationFrame(animationRef.current);
    setIsListening(false);
    setVolume(0);
  }, []);

  const startRecording = useCallback(() => {
    if (!streamRef.current) return;
    
    chunksRef.current = [];
    mediaRecorderRef.current = new MediaRecorder(streamRef.current);
    
    mediaRecorderRef.current.ondataavailable = (e) => {
      if (e.data.size > 0) {
        chunksRef.current.push(e.data);
      }
    };
    
    mediaRecorderRef.current.onstop = () => {
      const blob = new Blob(chunksRef.current, { type: 'audio/webm' });
      const url = URL.createObjectURL(blob);
      setAudioUrl(url);
    };
    
    mediaRecorderRef.current.start();
    setIsRecording(true);
  }, []);

  const stopRecording = useCallback(() => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop();
      setIsRecording(false);
    }
  }, [isRecording]);

  useEffect(() => {
    getDevices();
    return () => {
      stopListening();
      if (audioUrl) {
        URL.revokeObjectURL(audioUrl);
      }
    };
  }, [getDevices, stopListening, audioUrl]);

  const volumeBars = 20;
  const activeBars = Math.round((volume / 100) * volumeBars);

  return (
    <div className="space-y-6">
      {devices.length > 0 && (
        <div className="p-4 rounded-xl bg-card dark:bg-white/5 border border-border dark:border-white/10">
          <label className="block text-sm text-muted-foreground dark:text-white/60 mb-2">Dispositivo de entrada</label>
          <select
            value={selectedDevice}
            onChange={(e) => {
              setSelectedDevice(e.target.value);
              if (isListening) {
                stopListening();
              }
            }}
            className="w-full p-3 rounded-lg bg-muted dark:bg-white/5 border border-border dark:border-white/10 text-foreground dark:text-white focus:border-amber-500/50 focus:outline-none"
            data-testid="select-microphone-device"
          >
            {devices.map((device) => (
              <option key={device.deviceId} value={device.deviceId} className="bg-background dark:bg-gray-900">
                {device.label || `Microfone ${device.deviceId.slice(0, 8)}`}
              </option>
            ))}
          </select>
        </div>
      )}

      <div className="flex flex-col items-center gap-6">
        {!isListening ? (
          <Button
            onClick={startListening}
            size="lg"
            className="gap-2 bg-amber-600 hover:bg-amber-700"
            data-testid="button-start-microphone"
          >
            <Mic className="w-5 h-5" />
            Iniciar Teste de Microfone
          </Button>
        ) : (
          <Button
            onClick={stopListening}
            size="lg"
            variant="destructive"
            className="gap-2"
            data-testid="button-stop-microphone"
          >
            <MicOff className="w-5 h-5" />
            Parar Teste
          </Button>
        )}

        {hasPermission === false && (
          <div className="flex items-center gap-3 p-4 rounded-xl bg-red-500/10 border border-red-500/30 text-red-600 dark:text-red-400">
            <AlertCircle className="w-5 h-5" />
            <p>Permissão negada. Permita o acesso ao microfone nas configurações do navegador.</p>
          </div>
        )}
      </div>

      {isListening && (
        <div className="p-6 rounded-2xl bg-card dark:bg-white/[0.02] border border-border dark:border-white/10">
          <div className="flex items-end justify-center gap-1 h-32 mb-4">
            {Array.from({ length: volumeBars }).map((_, i) => (
              <motion.div
                key={i}
                animate={{
                  height: i < activeBars ? `${20 + (i / volumeBars) * 80}%` : '10%',
                  backgroundColor: i < activeBars 
                    ? i > volumeBars * 0.8 
                      ? 'rgb(239, 68, 68)' 
                      : i > volumeBars * 0.6 
                        ? 'rgb(245, 158, 11)' 
                        : 'rgb(16, 185, 129)'
                    : 'rgba(128, 128, 128, 0.2)',
                }}
                transition={{ type: 'spring', damping: 15 }}
                className="w-3 rounded-t"
              />
            ))}
          </div>

          <div className="space-y-2">
            <div className="flex justify-between text-sm text-muted-foreground dark:text-white/60">
              <span>Volume</span>
              <span>{volume.toFixed(0)}%</span>
            </div>
            <div className="h-3 rounded-full bg-muted dark:bg-white/5 border border-border dark:border-white/10 overflow-hidden">
              <motion.div
                animate={{ width: `${volume}%` }}
                className={`h-full ${
                  volume > 80 ? 'bg-red-500' : volume > 60 ? 'bg-amber-500' : 'bg-emerald-500'
                }`}
                transition={{ type: 'spring', damping: 15 }}
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4 mt-4">
            <div className="p-3 rounded-lg bg-muted dark:bg-white/5 text-center">
              <p className="text-2xl font-bold text-emerald-600 dark:text-emerald-400">{volume.toFixed(1)}%</p>
              <p className="text-xs text-muted-foreground dark:text-white/60">Volume Atual</p>
            </div>
            <div className="p-3 rounded-lg bg-muted dark:bg-white/5 text-center">
              <p className="text-2xl font-bold text-amber-600 dark:text-amber-400">{maxVolume.toFixed(1)}%</p>
              <p className="text-xs text-muted-foreground dark:text-white/60">Volume Máximo</p>
            </div>
          </div>

          <div className="flex justify-center gap-3 mt-6">
            {!isRecording ? (
              <Button onClick={startRecording} className="gap-2" data-testid="button-start-recording">
                <Play className="w-4 h-4" />
                Gravar
              </Button>
            ) : (
              <Button onClick={stopRecording} variant="destructive" className="gap-2" data-testid="button-stop-recording">
                <Square className="w-4 h-4" />
                Parar Gravação
              </Button>
            )}
          </div>

          {audioUrl && (
            <div className="mt-4 p-4 rounded-lg bg-muted dark:bg-white/5 border border-border dark:border-white/10">
              <p className="text-sm text-muted-foreground dark:text-white/60 mb-2 flex items-center gap-2">
                <Volume2 className="w-4 h-4" />
                Reproduzir gravação
              </p>
              <audio controls src={audioUrl} className="w-full" data-testid="audio-playback" />
            </div>
          )}
        </div>
      )}

      <p className="text-center text-sm text-muted-foreground dark:text-white/40">
        {isListening 
          ? 'Fale no microfone para ver o nível de volume. Use a gravação para testar a qualidade do áudio.'
          : 'Clique no botão acima para iniciar o teste de microfone.'}
      </p>
    </div>
  );
}

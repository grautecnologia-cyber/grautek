import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Gamepad2, Keyboard, Mouse, Mic, Camera, ArrowLeft, Monitor, Gauge } from 'lucide-react';
import { Link } from 'wouter';
import { Button } from '@/components/ui/button';
import GamepadTester from '@/components/testers/GamepadTester';
import KeyboardTester from '@/components/testers/KeyboardTester';
import MouseTester from '@/components/testers/MouseTester';
import MicrophoneTester from '@/components/testers/MicrophoneTester';
import WebcamTester from '@/components/testers/WebcamTester';
import MonitorTester from '@/components/testers/MonitorTester';
import RefreshRateTester from '@/components/testers/RefreshRateTester';

type TestType = 'gamepad' | 'keyboard' | 'mouse' | 'microphone' | 'webcam' | 'monitor' | 'refreshrate' | null;

interface TestOption {
  id: TestType;
  name: string;
  description: string;
  icon: typeof Gamepad2;
  gradient: string;
  accentColor: string;
}

const testOptions: TestOption[] = [
  {
    id: 'monitor',
    name: 'Teste de Monitor',
    description: 'Teste cores, gradientes, pixels mortos, nitidez e contraste',
    icon: Monitor,
    gradient: 'from-cyan-600/20 via-cyan-500/10 to-transparent',
    accentColor: 'text-cyan-400',
  },
  {
    id: 'refreshrate',
    name: 'Taxa de Atualização',
    description: 'Teste Hz, input lag, latência e consistência de frames',
    icon: Gauge,
    gradient: 'from-orange-600/20 via-orange-500/10 to-transparent',
    accentColor: 'text-orange-400',
  },
  {
    id: 'gamepad',
    name: 'Teste de Controle',
    description: 'Teste botões, analógicos, triggers e vibração do seu gamepad',
    icon: Gamepad2,
    gradient: 'from-emerald-600/20 via-emerald-500/10 to-transparent',
    accentColor: 'text-emerald-400',
  },
  {
    id: 'keyboard',
    name: 'Teste de Teclado',
    description: 'Verifique se todas as teclas do seu teclado estão funcionando',
    icon: Keyboard,
    gradient: 'from-blue-600/20 via-blue-500/10 to-transparent',
    accentColor: 'text-blue-400',
  },
  {
    id: 'mouse',
    name: 'Teste de Mouse',
    description: 'Teste botões, scroll e botões laterais do seu mouse',
    icon: Mouse,
    gradient: 'from-purple-600/20 via-purple-500/10 to-transparent',
    accentColor: 'text-purple-400',
  },
  {
    id: 'microphone',
    name: 'Teste de Microfone',
    description: 'Verifique se seu microfone está captando áudio corretamente',
    icon: Mic,
    gradient: 'from-amber-600/20 via-amber-500/10 to-transparent',
    accentColor: 'text-amber-400',
  },
  {
    id: 'webcam',
    name: 'Teste de Webcam',
    description: 'Verifique se sua câmera está funcionando e veja a qualidade da imagem',
    icon: Camera,
    gradient: 'from-rose-600/20 via-rose-500/10 to-transparent',
    accentColor: 'text-rose-400',
  },
];

export default function EquipmentTest() {
  const [selectedTest, setSelectedTest] = useState<TestType>(null);

  const renderTester = () => {
    switch (selectedTest) {
      case 'gamepad':
        return <GamepadTester />;
      case 'keyboard':
        return <KeyboardTester />;
      case 'mouse':
        return <MouseTester />;
      case 'microphone':
        return <MicrophoneTester />;
      case 'webcam':
        return <WebcamTester />;
      case 'monitor':
        return <MonitorTester />;
      case 'refreshrate':
        return <RefreshRateTester />;
      default:
        return null;
    }
  };

  const selectedOption = testOptions.find(opt => opt.id === selectedTest);

  return (
    <div className="min-h-screen bg-background">
      <div className="sticky top-0 z-50 bg-background/80 backdrop-blur-lg border-b border-border dark:border-white/10">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center gap-4">
            {selectedTest ? (
              <Button
                variant="ghost"
                size="icon"
                onClick={() => setSelectedTest(null)}
                data-testid="button-back-to-tests"
              >
                <ArrowLeft className="w-5 h-5" />
              </Button>
            ) : (
              <Link href="/">
                <Button variant="ghost" size="icon" data-testid="button-back-home">
                  <ArrowLeft className="w-5 h-5" />
                </Button>
              </Link>
            )}
            <div>
              <h1 className="text-xl font-bold text-foreground dark:text-white">
                {selectedTest ? selectedOption?.name : 'Teste seu Equipamento'}
              </h1>
              <p className="text-sm text-muted-foreground dark:text-white/60">
                {selectedTest ? selectedOption?.description : 'Ferramentas gratuitas para testar seus dispositivos'}
              </p>
            </div>
          </div>
        </div>
      </div>

      <div className="container mx-auto px-4 py-8">
        <AnimatePresence mode="wait">
          {!selectedTest ? (
            <motion.div
              key="menu"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4"
            >
              {testOptions.map((option, index) => {
                const Icon = option.icon;
                return (
                  <motion.button
                    key={option.id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.05 }}
                    onClick={() => setSelectedTest(option.id)}
                    className="relative p-6 rounded-2xl bg-card dark:bg-white/[0.02] backdrop-blur-sm border border-border dark:border-white/10 
                               hover:border-primary/50 dark:hover:border-white/20 transition-all duration-300 group text-left overflow-hidden"
                    data-testid={`button-test-${option.id}`}
                  >
                    <div className={`absolute inset-0 bg-gradient-to-br ${option.gradient} opacity-0 group-hover:opacity-100 transition-opacity duration-300`} />
                    
                    <div className="relative z-10">
                      <div className={`w-14 h-14 rounded-xl bg-gradient-to-br ${option.gradient} border border-border dark:border-white/10 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform duration-300`}>
                        <Icon className={`w-7 h-7 ${option.accentColor}`} strokeWidth={1.5} />
                      </div>
                      <h3 className="text-lg font-semibold text-foreground dark:text-white mb-2">{option.name}</h3>
                      <p className="text-sm text-muted-foreground dark:text-white/60">{option.description}</p>
                    </div>

                    <div className="absolute right-4 top-1/2 -translate-y-1/2 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                      <div className="w-8 h-8 rounded-full bg-muted dark:bg-white/10 flex items-center justify-center">
                        <ArrowLeft className="w-4 h-4 text-foreground dark:text-white rotate-180" />
                      </div>
                    </div>
                  </motion.button>
                );
              })}
            </motion.div>
          ) : (
            <motion.div
              key="tester"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
            >
              {renderTester()}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}

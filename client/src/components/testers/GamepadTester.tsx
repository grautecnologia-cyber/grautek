import { useState, useEffect, useRef, useCallback } from 'react';
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Slider } from "@/components/ui/slider";
import { Gamepad2, Vibrate, Circle, RefreshCw, Wifi, WifiOff, Settings } from "lucide-react";
import xboxControllerImage from "@assets/controle_robot_white_xbox_series_xbox_one_1459_1_efe6ae873dbdd92a51f594b4ef347887.webp";

interface GamepadState {
  connected: boolean;
  id: string;
  timestamp: number;
  buttons: GamepadButton[];
  axes: number[];
  mapping: string;
  vibrationActuator: GamepadHapticActuator | null;
}

interface ButtonConfig {
  [key: string]: { cx: number; cy: number; r: number };
}

const DEFAULT_BUTTON_CONFIG: ButtonConfig = {
  leftStick: { cx: 28.0, cy: 36.5, r: 6.0 },
  rightStick: { cx: 61.0, cy: 48.5, r: 6.0 },
  dpadUp: { cx: 38.0, cy: 46.5, r: 3.5 },
  dpadDown: { cx: 37.5, cy: 57.0, r: 3.5 },
  dpadLeft: { cx: 34.5, cy: 50.0, r: 3.5 },
  dpadRight: { cx: 46.5, cy: 49.5, r: 3.5 },
  buttonA: { cx: 72.5, cy: 42.0, r: 3.0 },
  buttonB: { cx: 79.0, cy: 36.0, r: 3.0 },
  buttonX: { cx: 66.5, cy: 35.0, r: 3.0 },
  buttonY: { cx: 72.5, cy: 29.5, r: 3.0 },
  lb: { cx: 27.0, cy: 22.0, r: 2.0 },
  rb: { cx: 71.0, cy: 22.0, r: 2.0 },
  lt: { cx: 19.0, cy: 23.0, r: 2.0 },
  rt: { cx: 80.5, cy: 23.0, r: 2.0 },
  view: { cx: 44.0, cy: 36.5, r: 2.0 },
  menu: { cx: 57.0, cy: 36.0, r: 2.0 },
  xbox: { cx: 50.5, cy: 27.0, r: 4.0 },
};

export default function GamepadTester() {
  const [gamepads, setGamepads] = useState<(GamepadState | null)[]>([null, null, null, null]);
  const [selectedGamepad, setSelectedGamepad] = useState<number | null>(null);
  const [vibrationIntensity, setVibrationIntensity] = useState([0.5]);
  const [vibrationDuration, setVibrationDuration] = useState([200]);
  const [isVibrating, setIsVibrating] = useState(false);
  const [showCalibration, setShowCalibration] = useState(false);
  const [buttonConfig, setButtonConfig] = useState<ButtonConfig>(DEFAULT_BUTTON_CONFIG);
  const animationRef = useRef<number | null>(null);

  // Load button config from localStorage
  useEffect(() => {
    const saved = localStorage.getItem('gamepadButtonConfig');
    if (saved) {
      try {
        setButtonConfig(JSON.parse(saved));
      } catch (e) {
        console.error('Failed to load button config', e);
      }
    }
  }, []);

  // Save button config to localStorage
  const updateButtonConfig = (key: string, value: Partial<ButtonConfig[string]>) => {
    const updated = {
      ...buttonConfig,
      [key]: { ...buttonConfig[key], ...value },
    };
    setButtonConfig(updated);
    localStorage.setItem('gamepadButtonConfig', JSON.stringify(updated));
  };

  const resetCalibration = () => {
    setButtonConfig(DEFAULT_BUTTON_CONFIG);
    localStorage.removeItem('gamepadButtonConfig');
  };

  const updateGamepads = useCallback(() => {
    const gps = navigator.getGamepads();
    const newStates: (GamepadState | null)[] = [null, null, null, null];
    
    for (let i = 0; i < 4; i++) {
      const gp = gps[i];
      if (gp) {
        newStates[i] = {
          connected: true,
          id: gp.id,
          timestamp: gp.timestamp,
          buttons: [...gp.buttons],
          axes: [...gp.axes],
          mapping: gp.mapping,
          vibrationActuator: (gp as any).vibrationActuator || null,
        };
        if (selectedGamepad === null) {
          setSelectedGamepad(i);
        }
      }
    }
    
    setGamepads(newStates);
    animationRef.current = requestAnimationFrame(updateGamepads);
  }, [selectedGamepad]);

  useEffect(() => {
    const handleConnect = (e: GamepadEvent) => {
      console.log("Gamepad connected:", e.gamepad.id);
      if (selectedGamepad === null) {
        setSelectedGamepad(e.gamepad.index);
      }
    };

    const handleDisconnect = (e: GamepadEvent) => {
      console.log("Gamepad disconnected:", e.gamepad.id);
      if (selectedGamepad === e.gamepad.index) {
        setSelectedGamepad(null);
      }
    };

    window.addEventListener("gamepadconnected", handleConnect);
    window.addEventListener("gamepaddisconnected", handleDisconnect);
    
    animationRef.current = requestAnimationFrame(updateGamepads);

    return () => {
      window.removeEventListener("gamepadconnected", handleConnect);
      window.removeEventListener("gamepaddisconnected", handleDisconnect);
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current);
      }
    };
  }, [updateGamepads]);

  const triggerVibration = async (gamepadIndex: number) => {
    const gps = navigator.getGamepads();
    const gp = gps[gamepadIndex];
    if (!gp) return;

    setIsVibrating(true);
    const intensity = vibrationIntensity[0];
    const duration = vibrationDuration[0];

    try {
      if ((gp as any).vibrationActuator) {
        await (gp as any).vibrationActuator.playEffect("dual-rumble", {
          startDelay: 0,
          duration: duration,
          weakMagnitude: intensity,
          strongMagnitude: intensity,
        });
      } else if ((gp as any).hapticActuators && (gp as any).hapticActuators.length > 0) {
        await (gp as any).hapticActuators[0].pulse(intensity, duration);
      }
    } catch (err) {
      console.log("Vibration not supported:", err);
    }

    setTimeout(() => setIsVibrating(false), duration);
  };

  const activeGamepad = selectedGamepad !== null ? gamepads[selectedGamepad] : null;

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {gamepads.map((gp, index) => (
          <Card 
            key={index}
            className={`cursor-pointer transition-all duration-200 ${
              selectedGamepad === index 
                ? 'ring-2 ring-green-500 bg-green-500/10' 
                : gp?.connected 
                  ? 'hover:ring-1 hover:ring-green-500/50' 
                  : 'opacity-50'
            }`}
            onClick={() => gp?.connected && setSelectedGamepad(index)}
            data-testid={`gamepad-slot-${index}`}
          >
            <CardContent className="p-4 text-center">
              <div className="flex items-center justify-center gap-2 mb-2">
                {gp?.connected ? (
                  <Wifi className="w-5 h-5 text-green-500" />
                ) : (
                  <WifiOff className="w-5 h-5 text-muted-foreground" />
                )}
                <span className="font-mono text-sm">{index + 1}</span>
              </div>
              <p className="text-xs text-muted-foreground truncate">
                {gp?.connected ? gp.id.substring(0, 30) : "Nenhum detectado"}
              </p>
            </CardContent>
          </Card>
        ))}
      </div>
      {!activeGamepad && (
        <Card className="border-dashed">
          <CardContent className="py-16 text-center">
            <Gamepad2 className="w-16 h-16 mx-auto mb-4 text-muted-foreground animate-pulse" />
            <h3 className="text-xl font-semibold mb-2">Conecte seu controle e pressione botões para começar...</h3>
            <p className="text-muted-foreground max-w-md mx-auto">
              Este testador detecta automaticamente controles Xbox, PlayStation, Nintendo e outros compatíveis com a API Gamepad do navegador.
            </p>
          </CardContent>
        </Card>
      )}
      {activeGamepad && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          
          <Card className="lg:col-span-2">
            <CardHeader className="pb-3 flex items-center justify-between flex-row">
              <CardTitle className="flex items-center gap-2 text-lg">
                <Gamepad2 className="w-5 h-5 text-green-500" />
                Visualização do Controle
              </CardTitle>
              <Button
                variant="outline"
                size="sm"
                onClick={() => setShowCalibration(!showCalibration)}
                className="gap-2"
                data-testid="button-calibration"
              >
                <Settings className="w-4 h-4" />
                {showCalibration ? 'Fechar' : 'Calibrar'}
              </Button>
            </CardHeader>
            <CardContent>
              <ControllerVisual 
                buttons={activeGamepad.buttons} 
                axes={activeGamepad.axes}
                buttonConfig={buttonConfig}
              />
            </CardContent>
          </Card>

          {showCalibration && (
            <Card className="lg:col-span-2">
              <CardHeader className="pb-3">
                <CardTitle className="text-lg">Calibração de Botões</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 max-h-96 overflow-y-auto">
                  {Object.entries(buttonConfig).map(([key, config]) => (
                    <div key={key} className="space-y-2 p-3 bg-card border rounded-lg">
                      <h4 className="text-sm font-semibold capitalize">
                        {key.replace(/([A-Z])/g, ' $1').trim()}
                      </h4>
                      <div className="space-y-1 text-xs">
                        <div className="flex justify-between">
                          <span>X: {config.cx.toFixed(1)}</span>
                          <Slider
                            value={[config.cx]}
                            onValueChange={(val) => updateButtonConfig(key, { cx: val[0] })}
                            min={0}
                            max={100}
                            step={0.5}
                            className="w-24"
                          />
                        </div>
                        <div className="flex justify-between">
                          <span>Y: {config.cy.toFixed(1)}</span>
                          <Slider
                            value={[config.cy]}
                            onValueChange={(val) => updateButtonConfig(key, { cy: val[0] })}
                            min={0}
                            max={100}
                            step={0.5}
                            className="w-24"
                          />
                        </div>
                        <div className="flex justify-between">
                          <span>R: {config.r.toFixed(1)}</span>
                          <Slider
                            value={[config.r]}
                            onValueChange={(val) => updateButtonConfig(key, { r: val[0] })}
                            min={1}
                            max={10}
                            step={0.5}
                            className="w-24"
                          />
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
                <Button 
                  onClick={resetCalibration} 
                  variant="outline" 
                  className="w-full mt-4"
                  data-testid="button-reset-calibration"
                >
                  <RefreshCw className="w-4 h-4 mr-2" />
                  Restaurar Padrão
                </Button>
              </CardContent>
            </Card>
          )}

          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="flex items-center gap-2 text-lg">
                <Gamepad2 className="w-5 h-5 text-green-500" />
                Informações do Controle
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Nome:</span>
                  <span className="font-mono text-xs max-w-[200px] truncate">{activeGamepad.id}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Mapeamento:</span>
                  <Badge variant="outline">{activeGamepad.mapping || "Nenhum"}</Badge>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Timestamp:</span>
                  <span className="font-mono text-xs">{activeGamepad.timestamp.toFixed(2)}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Botões:</span>
                  <span>{activeGamepad.buttons.length}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Eixos:</span>
                  <span>{activeGamepad.axes.length}</span>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="flex items-center gap-2 text-lg">
                <Vibrate className="w-5 h-5 text-green-500" />
                Vibração
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Intensidade:</span>
                  <span>{Math.round(vibrationIntensity[0] * 100)}%</span>
                </div>
                <Slider
                  value={vibrationIntensity}
                  onValueChange={setVibrationIntensity}
                  min={0}
                  max={1}
                  step={0.1}
                  className="w-full"
                  data-testid="slider-vibration-intensity"
                />
              </div>
              <div className="space-y-2">
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Duração:</span>
                  <span>{vibrationDuration[0]}ms</span>
                </div>
                <Slider
                  value={vibrationDuration}
                  onValueChange={setVibrationDuration}
                  min={50}
                  max={1000}
                  step={50}
                  className="w-full"
                  data-testid="slider-vibration-duration"
                />
              </div>
              <Button 
                onClick={() => selectedGamepad !== null && triggerVibration(selectedGamepad)}
                disabled={isVibrating}
                className="w-full"
                data-testid="button-vibrate"
              >
                <Vibrate className={`w-4 h-4 mr-2 ${isVibrating ? 'animate-pulse' : ''}`} />
                {isVibrating ? 'Vibrando...' : 'Testar Vibração'}
              </Button>
            </CardContent>
          </Card>

          <Card className="lg:col-span-2">
            <CardHeader className="pb-3">
              <CardTitle className="text-lg">Botões</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-4 sm:grid-cols-6 md:grid-cols-8 lg:grid-cols-10 gap-2">
                {activeGamepad.buttons.map((button, index) => (
                  <div 
                    key={index}
                    className={`relative flex flex-col items-center justify-center p-2 rounded-lg border transition-all duration-100 ${
                      button.pressed 
                        ? 'bg-green-500 border-green-400 text-white shadow-lg shadow-green-500/30' 
                        : 'bg-card border-border'
                    }`}
                    data-testid={`button-state-${index}`}
                  >
                    <span className="text-xs font-mono mb-1">B{index}</span>
                    <div className="w-full h-1 bg-muted rounded-full overflow-hidden">
                      <div 
                        className="h-full bg-green-500 transition-all duration-75"
                        style={{ width: `${button.value * 100}%` }}
                      />
                    </div>
                    <span className="text-[10px] font-mono mt-1 opacity-70">
                      {button.value.toFixed(2)}
                    </span>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          <Card className="lg:col-span-2">
            <CardHeader className="pb-3">
              <CardTitle className="flex items-center gap-2 text-lg">
                <Circle className="w-5 h-5 text-green-500" />
                Eixos Analógicos
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {activeGamepad.axes.length >= 2 && (
                  <AnalogStickVisualizer 
                    x={activeGamepad.axes[0]} 
                    y={activeGamepad.axes[1]} 
                    label="Analógico Esquerdo"
                    testId="left-stick"
                  />
                )}
                {activeGamepad.axes.length >= 4 && (
                  <AnalogStickVisualizer 
                    x={activeGamepad.axes[2]} 
                    y={activeGamepad.axes[3]} 
                    label="Analógico Direito"
                    testId="right-stick"
                  />
                )}
              </div>
              
              <div className="mt-6 grid grid-cols-2 sm:grid-cols-4 gap-4">
                {activeGamepad.axes.map((axis, index) => (
                  <div key={index} className="space-y-1" data-testid={`axis-value-${index}`}>
                    <div className="flex justify-between text-xs">
                      <span className="text-muted-foreground">Axis {index}</span>
                      <span className="font-mono">{axis.toFixed(4)}</span>
                    </div>
                    <div className="h-2 bg-muted rounded-full overflow-hidden">
                      <div 
                        className="h-full bg-green-500 transition-all duration-75"
                        style={{ 
                          width: `${Math.abs(axis) * 50}%`,
                          marginLeft: axis >= 0 ? '50%' : `${50 - Math.abs(axis) * 50}%`
                        }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          <Card className="lg:col-span-2">
            <CardHeader className="pb-3">
              <CardTitle className="flex items-center gap-2 text-lg">
                <RefreshCw className="w-5 h-5 text-green-500" />
                Teste de Circularidade
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {activeGamepad.axes.length >= 2 && (
                  <CircularityTest 
                    x={activeGamepad.axes[0]} 
                    y={activeGamepad.axes[1]} 
                    label="Esquerdo"
                    testId="circularity-left"
                  />
                )}
                {activeGamepad.axes.length >= 4 && (
                  <CircularityTest 
                    x={activeGamepad.axes[2]} 
                    y={activeGamepad.axes[3]} 
                    label="Direito"
                    testId="circularity-right"
                  />
                )}
              </div>
              <p className="text-xs text-muted-foreground mt-4 text-center">
                Gire o analógico em círculo completo. O teste verifica se as coordenadas máximas permanecem dentro do círculo de raio 1.
              </p>
            </CardContent>
          </Card>
        </div>
      )}
      <Card className="border-muted">
        <CardHeader className="pb-3">
          <CardTitle className="text-lg">Sobre o Teste de Gamepad</CardTitle>
        </CardHeader>
        <CardContent className="prose prose-sm dark:prose-invert max-w-none">
          <p className="text-muted-foreground">
            Este testador exibe o estado atual dos seus controles, entradas, joysticks e qualquer dispositivo 
            compatível com a API Gamepad HTML5. Também oferece controles de vibração e testes de circularidade 
            para os analógicos.
          </p>
          <p className="text-muted-foreground">
            Use o botão "Calibrar" para ajustar as posições e tamanhos dos botões em tempo real.
          </p>
        </CardContent>
      </Card>
    </div>
  );
}

function ControllerVisual({ buttons, axes, buttonConfig }: { buttons: GamepadButton[]; axes: number[]; buttonConfig: ButtonConfig }) {
  const isPressed = (index: number) => buttons[index]?.pressed || false;
  const getValue = (index: number) => buttons[index]?.value || 0;
  const bc = buttonConfig;

  return (
    <div className="flex justify-center">
      <div className="relative w-full max-w-lg">
        <img 
          src={xboxControllerImage} 
          alt="Xbox Controller" 
          className="w-full h-auto ml-[0px] mr-[0px] pl-[20px] pr-[20px] pt-[0px] pb-[0px] mt-[0px] mb-[0px]"
        />
        
        <svg 
          viewBox="0 0 100 100" 
          className="absolute inset-0 w-full h-full pointer-events-none"
          preserveAspectRatio="xMidYMid slice"
        >
          <defs>
            <filter id="glow">
              <feGaussianBlur stdDeviation="0.8" result="coloredBlur"/>
              <feMerge>
                <feMergeNode in="coloredBlur"/>
                <feMergeNode in="SourceGraphic"/>
              </feMerge>
            </filter>
          </defs>
          
          {/* Left Stick */}
          <circle 
            cx={bc.leftStick.cx + (axes[0] || 0) * 5} 
            cy={bc.leftStick.cy + (axes[1] || 0) * 5} 
            r={bc.leftStick.r}
            fill="#22c55e"
            opacity={Math.abs(axes[0] || 0) > 0.1 || Math.abs(axes[1] || 0) > 0.1 || isPressed(10) ? 0.9 : 0.3}
            filter="url(#glow)"
          />
          
          {/* Right Stick */}
          <circle 
            cx={bc.rightStick.cx + (axes[2] || 0) * 5} 
            cy={bc.rightStick.cy + (axes[3] || 0) * 5} 
            r={bc.rightStick.r}
            fill="#22c55e"
            opacity={Math.abs(axes[2] || 0) > 0.1 || Math.abs(axes[3] || 0) > 0.1 || isPressed(11) ? 0.9 : 0.3}
            filter="url(#glow)"
          />
          
          {/* D-Pad */}
          {isPressed(12) && <rect x={bc.dpadUp.cx - bc.dpadUp.r} y={bc.dpadUp.cy - bc.dpadUp.r} width={bc.dpadUp.r * 2} height={bc.dpadUp.r} rx="1" fill="#22c55e" opacity="0.9" filter="url(#glow)" />}
          {isPressed(13) && <rect x={bc.dpadDown.cx - bc.dpadDown.r} y={bc.dpadDown.cy - bc.dpadDown.r} width={bc.dpadDown.r * 2} height={bc.dpadDown.r} rx="1" fill="#22c55e" opacity="0.9" filter="url(#glow)" />}
          {isPressed(14) && <rect x={bc.dpadLeft.cx - bc.dpadLeft.r} y={bc.dpadLeft.cy - bc.dpadLeft.r} width={bc.dpadLeft.r} height={bc.dpadLeft.r * 2} rx="1" fill="#22c55e" opacity="0.9" filter="url(#glow)" />}
          {isPressed(15) && <rect x={bc.dpadRight.cx - bc.dpadRight.r} y={bc.dpadRight.cy - bc.dpadRight.r} width={bc.dpadRight.r} height={bc.dpadRight.r * 2} rx="1" fill="#22c55e" opacity="0.9" filter="url(#glow)" />}
          
          {/* ABXY Buttons */}
          {isPressed(0) && <circle cx={bc.buttonA.cx} cy={bc.buttonA.cy} r={bc.buttonA.r} fill="#22c55e" opacity="0.9" filter="url(#glow)" />}
          {isPressed(1) && <circle cx={bc.buttonB.cx} cy={bc.buttonB.cy} r={bc.buttonB.r} fill="#ef4444" opacity="0.9" filter="url(#glow)" />}
          {isPressed(2) && <circle cx={bc.buttonX.cx} cy={bc.buttonX.cy} r={bc.buttonX.r} fill="#3b82f6" opacity="0.9" filter="url(#glow)" />}
          {isPressed(3) && <circle cx={bc.buttonY.cx} cy={bc.buttonY.cy} r={bc.buttonY.r} fill="#eab308" opacity="0.9" filter="url(#glow)" />}
          
          {/* LB */}
          {isPressed(4) && <rect x={bc.lb.cx - bc.lb.r} y={bc.lb.cy - bc.lb.r} width={bc.lb.r * 4} height={bc.lb.r * 2} rx="2" fill="#22c55e" opacity="0.9" filter="url(#glow)" />}
          
          {/* RB */}
          {isPressed(5) && <rect x={bc.rb.cx - bc.rb.r * 2} y={bc.rb.cy - bc.rb.r} width={bc.rb.r * 4} height={bc.rb.r * 2} rx="2" fill="#22c55e" opacity="0.9" filter="url(#glow)" />}
          
          {/* LT */}
          {getValue(6) > 0.1 && <rect x={bc.lt.cx - bc.lt.r * 2} y={bc.lt.cy - bc.lt.r} width={bc.lt.r * 4} height={bc.lt.r * 2} rx="2" fill="#22c55e" opacity={getValue(6)} filter="url(#glow)" />}
          
          {/* RT */}
          {getValue(7) > 0.1 && <rect x={bc.rt.cx - bc.rt.r * 2} y={bc.rt.cy - bc.rt.r} width={bc.rt.r * 4} height={bc.rt.r * 2} rx="2" fill="#22c55e" opacity={getValue(7)} filter="url(#glow)" />}
          
          {/* View Button */}
          {isPressed(8) && <rect x={bc.view.cx - bc.view.r} y={bc.view.cy - bc.view.r} width={bc.view.r * 2} height={bc.view.r * 1.3} rx="1" fill="#22c55e" opacity="0.9" filter="url(#glow)" />}
          
          {/* Menu Button */}
          {isPressed(9) && <rect x={bc.menu.cx - bc.menu.r} y={bc.menu.cy - bc.menu.r} width={bc.menu.r * 2} height={bc.menu.r * 1.3} rx="1" fill="#22c55e" opacity="0.9" filter="url(#glow)" />}
          
          {/* Xbox Button */}
          {isPressed(16) && <circle cx={bc.xbox.cx} cy={bc.xbox.cy} r={bc.xbox.r} fill="#22c55e" opacity="0.9" filter="url(#glow)" />}
        </svg>
      </div>
    </div>
  );
}

function AnalogStickVisualizer({ x, y, label, testId }: { x: number; y: number; label: string; testId: string }) {
  return (
    <div className="flex flex-col items-center" data-testid={testId}>
      <span className="text-sm font-medium mb-2">{label}</span>
      <div className="relative w-32 h-32 rounded-full bg-muted border-2 border-border">
        <div className="absolute inset-2 rounded-full border border-border/50" />
        <div className="absolute inset-4 rounded-full border border-border/30" />
        <div 
          className="absolute w-6 h-6 rounded-full bg-green-500 shadow-lg shadow-green-500/30 transition-all duration-75"
          style={{
            left: `calc(50% + ${x * 40}px - 12px)`,
            top: `calc(50% + ${y * 40}px - 12px)`,
          }}
        />
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
          <div className="w-0.5 h-full bg-border/30" />
        </div>
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
          <div className="w-full h-0.5 bg-border/30" />
        </div>
      </div>
      <div className="mt-2 text-xs font-mono text-muted-foreground">
        X: {x.toFixed(3)} | Y: {y.toFixed(3)}
      </div>
    </div>
  );
}

function CircularityTest({ x, y, label, testId }: { x: number; y: number; label: string; testId: string }) {
  const [trail, setTrail] = useState<{ x: number; y: number }[]>([]);
  const [maxRadius, setMaxRadius] = useState(0);
  
  useEffect(() => {
    const radius = Math.sqrt(x * x + y * y);
    if (radius > 0.2) {
      setTrail(prev => {
        const newTrail = [...prev, { x, y }].slice(-100);
        return newTrail;
      });
      if (radius > maxRadius) {
        setMaxRadius(radius);
      }
    }
  }, [x, y, maxRadius]);

  const resetTest = () => {
    setTrail([]);
    setMaxRadius(0);
  };

  const isCircular = maxRadius <= 1.05;

  return (
    <div className="flex flex-col items-center" data-testid={testId}>
      <div className="flex items-center gap-2 mb-2">
        <span className="text-sm font-medium">{label}</span>
        <Badge variant={isCircular ? "default" : "destructive"} className="text-xs">
          {isCircular ? "OK" : "Fora"}
        </Badge>
      </div>
      <div className="relative w-32 h-32 rounded-full bg-muted border-2 border-border overflow-hidden">
        <svg className="absolute inset-0 w-full h-full">
          <circle cx="64" cy="64" r="50" fill="none" stroke="currentColor" strokeWidth="1" className="text-border" />
          {trail.map((point, i) => (
            <circle
              key={i}
              cx={64 + point.x * 50}
              cy={64 + point.y * 50}
              r="2"
              fill="#22c55e"
              opacity={0.3 + (i / trail.length) * 0.7}
            />
          ))}
          <circle
            cx={64 + x * 50}
            cy={64 + y * 50}
            r="4"
            fill="#22c55e"
          />
        </svg>
      </div>
      <div className="mt-2 flex items-center gap-2">
        <span className="text-xs font-mono text-muted-foreground">
          Max: {maxRadius.toFixed(3)}
        </span>
        <Button variant="ghost" size="sm" onClick={resetTest} className="h-6 px-2">
          <RefreshCw className="w-3 h-3" />
        </Button>
      </div>
    </div>
  );
}

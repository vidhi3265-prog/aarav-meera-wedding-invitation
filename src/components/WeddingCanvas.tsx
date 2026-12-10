import { useEffect, useRef, useState } from 'react';
import type { SceneStage } from '../data/weddingData';
import { WeddingSceneController } from '../three/WeddingSceneController';

interface WeddingCanvasProps {
  stage: SceneStage;
}

export function WeddingCanvas({ stage }: WeddingCanvasProps) {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const controllerRef = useRef<WeddingSceneController | null>(null);
  const [contextLost, setContextLost] = useState(false);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const controller = new WeddingSceneController(container, (lost) => {
      setContextLost(lost);
    });
    controllerRef.current = controller;

    return () => {
      controller.dispose();
      controllerRef.current = null;
    };
  }, []);

  useEffect(() => {
    controllerRef.current?.goToStage(stage, false);
  }, [stage]);

  return (
    <div className="relative h-full w-full overflow-hidden bg-[#120e24]">
      <div
        ref={mountRef}
        className="h-full w-full"
        aria-label="Interactive 3D Indian Wedding Courtyard"
      />
      {contextLost && (
        <div className="absolute inset-0 z-20 flex flex-col items-center justify-center bg-[#120e24]/95 px-6 text-center">
          <h2 className="font-display text-3xl text-[#f4c542]">
            3D Scene Paused
          </h2>
          <p className="mt-2 max-w-md text-sm text-[#e7dccb]">
            Your browser temporarily suspended graphics rendering. Reload the page to resume the courtyard tour.
          </p>
        </div>
      )}
    </div>
  );
}

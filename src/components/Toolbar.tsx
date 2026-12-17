import React, { useState, useRef, useEffect } from 'react';
import {
  MousePointer,
  Square,
  Circle,
  Star,
  Hexagon,
  Type,
  Hand,
  Crosshair,
  PenTool,
  Image as ImageIcon,
  CircleDot,
  Diamond,
  MousePointerClick,
} from 'lucide-react';
import { ToolType, VectorLayer } from '../types';

interface ToolbarProps {
  onOpenMcpModal?: () => void;
  activeTool: ToolType;
  onSelectTool: (tool: ToolType) => void;
  onAddLayer: (type: VectorLayer['type'], pos?: { x: number; y: number }, options?: any) => void;
  showGrid?: boolean;
  onToggleGrid?: () => void;
  snapToGrid?: boolean;
  onToggleSnap?: () => void;
  showSafeAreas?: boolean;
  onToggleSafeAreas?: () => void;
  onionSkin?: boolean;
  onToggleOnionSkin?: () => void;
  autoKeyframe?: boolean;
  onToggleAutoKeyframe?: () => void;
  selectedLayerIds?: string[];
  onOpenMotionPresets?: () => void;
  onAddKeyframe?: (type: 'rotation' | 'scale' | 'opacity' | 'position' | 'all') => void;
  isPlaying?: boolean;
  onTogglePlay?: () => void;
  onResetTime?: () => void;
  onUndo?: () => void;
  onRedo?: () => void;
  canUndo?: boolean;
  canRedo?: boolean;
  viewportZoom?: number;
  onSetViewportZoom?: (z: number) => void;
  onResetViewport?: () => void;
  position?: 'left' | 'right';
  onDismiss?: () => void;
}

export const Toolbar: React.FC<ToolbarProps> = ({
  activeTool,
  onSelectTool,
  onAddLayer,
  autoKeyframe = true,
  onToggleAutoKeyframe,
  selectedLayerIds = [],
  onAddKeyframe,
  position = 'left',
}) => {
  const [isShapeFlyoutOpen, setIsShapeFlyoutOpen] = useState(false);
  const [isKeyframeFlyoutOpen, setIsKeyframeFlyoutOpen] = useState(false);
  const [activeShapeType, setActiveShapeType] = useState<'rect' | 'circle' | 'star' | 'polygon'>('rect');

  const shapeFlyoutRef = useRef<HTMLDivElement>(null);
  const keyframeFlyoutRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const hasSelection = selectedLayerIds.length > 0;

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (shapeFlyoutRef.current && !shapeFlyoutRef.current.contains(e.target as Node)) {
        setIsShapeFlyoutOpen(false);
      }
      if (keyframeFlyoutRef.current && !keyframeFlyoutRef.current.contains(e.target as Node)) {
        setIsKeyframeFlyoutOpen(false);
      }
    };
    window.addEventListener('mousedown', handleClickOutside);
    return () => window.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const result = event.target?.result as string;
      if (result) {
        const img = new Image();
        img.onload = () => {
          let w = img.naturalWidth || 300;
          let h = img.naturalHeight || 200;
          const maxDim = 400;
          if (w > maxDim || h > maxDim) {
            if (w > h) {
              h = Math.round((h * maxDim) / w);
              w = maxDim;
            } else {
              w = Math.round((w * maxDim) / h);
              h = maxDim;
            }
          }
          onAddLayer('image', undefined, {
            src: result,
            width: w,
            height: h,
            fileName: file.name,
            mimeType: file.type || 'image/png',
          });
        };
        img.src = result;
      }
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  // Active shape icon
  const getShapeIcon = () => {
    switch (activeShapeType) {
      case 'circle':
        return Circle;
      case 'star':
        return Star;
      case 'polygon':
        return Hexagon;
      case 'rect':
      default:
        return Square;
    }
  };

  const ActiveShapeIcon = getShapeIcon();
  const isAnyShapeActive = ['rect', 'circle', 'star', 'polygon'].includes(activeTool);

  return (
    <aside
      aria-label="Barra de herramientas"
      className={`w-11 bg-zinc-950 flex flex-col items-center py-2 select-none z-20 shrink-0 relative ${
        position === 'left' ? 'border-r border-zinc-800' : 'border-l border-zinc-800'
      }`}
    >
      {/* Hidden file input for image/asset import */}
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*,.svg"
        onChange={handleImageUpload}
        className="hidden"
      />

      {/* 1. SELECCIÓN Y NAVEGACIÓN */}
      <div className="flex flex-col items-center gap-1 w-full px-1">
        <button
          type="button"
          onClick={() => onSelectTool('select')}
          title="Herramienta Mover / Selección (V)"
          aria-label="Herramienta Mover / Selección"
          aria-pressed={activeTool === 'select'}
          className={`w-8 h-8 rounded flex items-center justify-center transition-colors relative cursor-pointer ${
            activeTool === 'select'
              ? 'bg-blue-600 text-white'
              : 'text-zinc-400 hover:text-zinc-100 hover:bg-zinc-900'
          }`}
        >
          <MousePointer className="w-3.5 h-3.5" aria-hidden="true" />
          <span className="absolute bottom-0.5 right-0.5 text-[7px] font-mono opacity-50 font-bold leading-none">
            V
          </span>
        </button>

        <button
          type="button"
          onClick={() => onSelectTool('directSelect')}
          title="Herramienta Selección Directa (A)"
          aria-label="Herramienta Selección Directa"
          aria-pressed={activeTool === 'directSelect'}
          className={`w-8 h-8 rounded flex items-center justify-center transition-colors relative cursor-pointer ${
            activeTool === 'directSelect'
              ? 'bg-blue-600 text-white'
              : 'text-zinc-400 hover:text-zinc-100 hover:bg-zinc-900'
          }`}
        >
          <MousePointerClick className="w-3.5 h-3.5" aria-hidden="true" />
          <span className="absolute bottom-0.5 right-0.5 text-[7px] font-mono opacity-50 font-bold leading-none">
            A
          </span>
        </button>

        <button
          type="button"
          onClick={() => onSelectTool('hand')}
          title="Herramienta Mano / Desplazar (H o Barra espaciadora)"
          aria-label="Herramienta Mano / Desplazar"
          aria-pressed={activeTool === 'hand'}
          className={`w-8 h-8 rounded flex items-center justify-center transition-colors relative cursor-pointer ${
            activeTool === 'hand'
              ? 'bg-blue-600 text-white'
              : 'text-zinc-400 hover:text-zinc-100 hover:bg-zinc-900'
          }`}
        >
          <Hand className="w-3.5 h-3.5" aria-hidden="true" />
          <span className="absolute bottom-0.5 right-0.5 text-[7px] font-mono opacity-50 font-bold leading-none">
            H
          </span>
        </button>
      </div>

      {/* SUBTLE DIVIDER 1 */}
      <div className="w-5 h-[1px] bg-zinc-800/80 my-1.5 shrink-0" />

      {/* 2. CREACIÓN VECTORIAL */}
      <div className="flex flex-col items-center gap-1 w-full px-1">
        {/* Pen Tool (P) */}
        <button
          type="button"
          onClick={() => onSelectTool('pen')}
          title="Herramienta Pluma Vectorial (P)"
          aria-label="Herramienta Pluma Vectorial"
          aria-pressed={activeTool === 'pen'}
          className={`w-8 h-8 rounded flex items-center justify-center transition-colors relative cursor-pointer ${
            activeTool === 'pen'
              ? 'bg-blue-600 text-white'
              : 'text-zinc-400 hover:text-zinc-100 hover:bg-zinc-900'
          }`}
        >
          <PenTool className="w-3.5 h-3.5" aria-hidden="true" />
          <span className="absolute bottom-0.5 right-0.5 text-[7px] font-mono opacity-50 font-bold leading-none">
            P
          </span>
        </button>

        {/* Shapes Flyout Menu (R / Shape Flyout) */}
        <div className="relative" ref={shapeFlyoutRef}>
          <button
            type="button"
            onClick={() => {
              onSelectTool(activeShapeType as ToolType);
              setIsShapeFlyoutOpen(!isShapeFlyoutOpen);
            }}
            onContextMenu={(e) => {
              e.preventDefault();
              setIsShapeFlyoutOpen(true);
            }}
            title="Herramientas de Formas Geométricas (Clic derecho o clic para menú)"
            aria-label="Herramientas de Formas Geométricas"
            aria-expanded={isShapeFlyoutOpen}
            className={`w-8 h-8 rounded flex items-center justify-center transition-colors relative cursor-pointer ${
              isAnyShapeActive
                ? 'bg-blue-600 text-white'
                : 'text-zinc-400 hover:text-zinc-100 hover:bg-zinc-900'
            }`}
          >
            <ActiveShapeIcon className="w-3.5 h-3.5" aria-hidden="true" />
            <span className="absolute bottom-0.5 right-0.5 text-[6px] text-zinc-400 font-mono">
              ▾
            </span>
          </button>

          {/* Flyout Submenu */}
          {isShapeFlyoutOpen && (
            <div className="absolute left-10 top-0 bg-zinc-900 border border-zinc-800 rounded-lg p-1 shadow-2xl flex flex-col gap-0.5 z-50 min-w-[130px]">
              <div className="px-2 py-1 text-[9px] font-bold text-zinc-500 uppercase tracking-wider font-mono border-b border-zinc-800/80 mb-0.5">
                Formas Vectoriales
              </div>
              <button
                onClick={() => {
                  setActiveShapeType('rect');
                  onSelectTool('rect');
                  setIsShapeFlyoutOpen(false);
                }}
                className="flex items-center justify-between px-2 py-1 text-xs text-zinc-200 hover:text-white hover:bg-blue-600/80 rounded transition-colors"
              >
                <div className="flex items-center gap-2">
                  <Square className="w-3.5 h-3.5 text-blue-400" />
                  <span>Rectángulo</span>
                </div>
                <span className="text-[10px] font-mono text-zinc-400">R</span>
              </button>

              <button
                onClick={() => {
                  setActiveShapeType('circle');
                  onSelectTool('circle');
                  setIsShapeFlyoutOpen(false);
                }}
                className="flex items-center justify-between px-2 py-1 text-xs text-zinc-200 hover:text-white hover:bg-blue-600/80 rounded transition-colors"
              >
                <div className="flex items-center gap-2">
                  <Circle className="w-3.5 h-3.5 text-emerald-400" />
                  <span>Círculo</span>
                </div>
                <span className="text-[10px] font-mono text-zinc-400">O</span>
              </button>

              <button
                onClick={() => {
                  setActiveShapeType('star');
                  onSelectTool('star');
                  setIsShapeFlyoutOpen(false);
                }}
                className="flex items-center justify-between px-2 py-1 text-xs text-zinc-200 hover:text-white hover:bg-blue-600/80 rounded transition-colors"
              >
                <div className="flex items-center gap-2">
                  <Star className="w-3.5 h-3.5 text-amber-400" />
                  <span>Estrella</span>
                </div>
                <span className="text-[10px] font-mono text-zinc-400">S</span>
              </button>

              <button
                onClick={() => {
                  setActiveShapeType('polygon');
                  onSelectTool('polygon');
                  setIsShapeFlyoutOpen(false);
                }}
                className="flex items-center justify-between px-2 py-1 text-xs text-zinc-200 hover:text-white hover:bg-blue-600/80 rounded transition-colors"
              >
                <div className="flex items-center gap-2">
                  <Hexagon className="w-3.5 h-3.5 text-purple-400" />
                  <span>Polígono</span>
                </div>
                <span className="text-[10px] font-mono text-zinc-400">G</span>
              </button>
            </div>
          )}
        </div>
      </div>

      {/* SUBTLE DIVIDER 2 */}
      <div className="w-5 h-[1px] bg-zinc-800/80 my-1.5 shrink-0" />

      {/* 3. TIPOGRAFÍA Y CONTENIDO */}
      <div className="flex flex-col items-center gap-1 w-full px-1">
        {/* Text Tool (T) */}
        <button
          type="button"
          onClick={() => onSelectTool('text')}
          title="Herramienta Texto (T)"
          aria-label="Herramienta Texto"
          aria-pressed={activeTool === 'text'}
          className={`w-8 h-8 rounded flex items-center justify-center transition-colors relative cursor-pointer ${
            activeTool === 'text'
              ? 'bg-blue-600 text-white'
              : 'text-zinc-400 hover:text-zinc-100 hover:bg-zinc-900'
          }`}
        >
          <Type className="w-3.5 h-3.5" aria-hidden="true" />
          <span className="absolute bottom-0.5 right-0.5 text-[7px] font-mono opacity-50 font-bold leading-none">
            T
          </span>
        </button>

        {/* Image / Asset Import */}
        <button
          type="button"
          onClick={() => fileInputRef.current?.click()}
          title="Importar Imagen / Asset Vectorial"
          aria-label="Importar Imagen o Asset Vectorial"
          className="w-8 h-8 rounded flex items-center justify-center transition-colors relative cursor-pointer text-zinc-400 hover:text-zinc-100 hover:bg-zinc-900"
        >
          <ImageIcon className="w-3.5 h-3.5" aria-hidden="true" />
        </button>
      </div>

      {/* SUBTLE DIVIDER 3 */}
      <div className="w-5 h-[1px] bg-zinc-800/80 my-1.5 shrink-0" />

      {/* 4. MODIFICADORES Y KEYFRAMES */}
      <div className="flex flex-col items-center gap-1 w-full px-1">
        {/* Anchor Point Tool (Y) */}
        <button
          type="button"
          onClick={() => onSelectTool('anchorPoint')}
          title="Herramienta Punto de Anclaje (Y)"
          aria-label="Herramienta Punto de Anclaje"
          aria-pressed={activeTool === 'anchorPoint'}
          className={`w-8 h-8 rounded flex items-center justify-center transition-colors relative cursor-pointer ${
            activeTool === 'anchorPoint'
              ? 'bg-blue-600 text-white'
              : 'text-zinc-400 hover:text-zinc-100 hover:bg-zinc-900'
          }`}
        >
          <Crosshair className="w-3.5 h-3.5" aria-hidden="true" />
          <span className="absolute bottom-0.5 right-0.5 text-[7px] font-mono opacity-50 font-bold leading-none">
            Y
          </span>
        </button>

        {/* Auto-Keyframe Toggle */}
        {onToggleAutoKeyframe && (
          <button
            type="button"
            onClick={onToggleAutoKeyframe}
            title={`Auto-Keyframe (Alt+A): ${
              autoKeyframe
                ? 'ACTIVADO (Graba automáticamente cambios como keyframes)'
                : 'DESACTIVADO (Clic para activar)'
            }`}
            aria-label={`Auto-Keyframe (${autoKeyframe ? 'Activado' : 'Desactivado'})`}
            aria-pressed={autoKeyframe}
            className={`w-8 h-8 rounded flex items-center justify-center transition-colors relative cursor-pointer ${
              autoKeyframe
                ? 'bg-rose-500/20 text-rose-300 border border-rose-500/60'
                : 'text-zinc-500 hover:text-zinc-300 hover:bg-zinc-900 border border-transparent'
            }`}
          >
            <CircleDot className={`w-3.5 h-3.5 ${autoKeyframe ? 'text-rose-400' : 'text-zinc-500'}`} aria-hidden="true" />
          </button>
        )}

        {/* Quick Keyframe Inserter (When selection is active) */}
        {hasSelection && onAddKeyframe && (
          <div className="relative" ref={keyframeFlyoutRef}>
            <button
              type="button"
              onClick={() => setIsKeyframeFlyoutOpen(!isKeyframeFlyoutOpen)}
              title="Insertar Keyframe Manual en el tiempo actual"
              aria-label="Insertar Keyframe Manual"
              aria-expanded={isKeyframeFlyoutOpen}
              className={`w-8 h-8 rounded flex items-center justify-center transition-colors cursor-pointer ${
                isKeyframeFlyoutOpen
                  ? 'bg-blue-600 text-white'
                  : 'text-blue-400 bg-blue-950/40 border border-blue-800/60 hover:bg-blue-900/60'
              }`}
            >
              <Diamond className="w-3.5 h-3.5 fill-current" aria-hidden="true" />
            </button>

            {isKeyframeFlyoutOpen && (
              <div className="absolute left-10 top-0 bg-zinc-900 border border-zinc-800 rounded-lg p-1 shadow-2xl flex flex-col gap-0.5 z-50 min-w-[140px]">
                <div className="px-2 py-1 text-[9px] font-bold text-zinc-500 uppercase tracking-wider font-mono border-b border-zinc-800/80 mb-0.5">
                  Insertar Keyframe
                </div>
                <button
                  type="button"
                  onClick={() => {
                    onAddKeyframe('position');
                    setIsKeyframeFlyoutOpen(false);
                  }}
                  className="flex items-center justify-between px-2 py-1 text-xs text-zinc-200 hover:text-white hover:bg-blue-600/80 rounded"
                >
                  <span>Posición</span>
                  <span className="text-[10px] font-mono text-zinc-400">P</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onAddKeyframe('scale');
                    setIsKeyframeFlyoutOpen(false);
                  }}
                  className="flex items-center justify-between px-2 py-1 text-xs text-zinc-200 hover:text-white hover:bg-blue-600/80 rounded"
                >
                  <span>Escala</span>
                  <span className="text-[10px] font-mono text-zinc-400">S</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onAddKeyframe('rotation');
                    setIsKeyframeFlyoutOpen(false);
                  }}
                  className="flex items-center justify-between px-2 py-1 text-xs text-zinc-200 hover:text-white hover:bg-blue-600/80 rounded"
                >
                  <span>Rotación</span>
                  <span className="text-[10px] font-mono text-zinc-400">R</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onAddKeyframe('opacity');
                    setIsKeyframeFlyoutOpen(false);
                  }}
                  className="flex items-center justify-between px-2 py-1 text-xs text-zinc-200 hover:text-white hover:bg-blue-600/80 rounded"
                >
                  <span>Opacidad</span>
                  <span className="text-[10px] font-mono text-zinc-400">T</span>
                </button>
                <div className="w-full h-[1px] bg-zinc-800 my-0.5" />
                <button
                  type="button"
                  onClick={() => {
                    onAddKeyframe('all');
                    setIsKeyframeFlyoutOpen(false);
                  }}
                  className="flex items-center justify-between px-2 py-1 text-xs text-amber-300 hover:text-white hover:bg-blue-600/80 rounded font-semibold"
                >
                  <span>Todas</span>
                  <span className="text-[10px] font-mono text-amber-400">All</span>
                </button>
              </div>
            )}
          </div>
        )}
      </div>
    </aside>
  );
};

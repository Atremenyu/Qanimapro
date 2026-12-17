import React, { useState, useEffect, useRef } from 'react';
import {
  Film,
  Edit2,
  Download,
  Layout,
  Columns,
  Rows,
  Move,
  AlignLeft,
  AlignCenter,
  AlignRight,
  Maximize2,
  Grid,
  Ruler,
  Magnet,
  Camera,
  Layers,
  ChevronDown,
  Check,
  Undo2,
  Redo2,
  Diamond,
  Crosshair,
} from 'lucide-react';
import { Composition, VectorLayer, EasingType, WorkspaceLayout, ToolType } from '../types';
import { MenuBar } from './MenuBar';
import { FigmaAlignAction } from '../utils/figmaTools';

interface TopNavProps {
  composition: Composition;
  onUpdateComposition: (updated: Partial<Composition>) => void;
  onNewBlankComposition: () => void;
  onOpenProjectJson: () => void;
  onSaveProjectJson: () => void;
  onImportSvg: (svgString: string) => void;
  onOpenPsdModal?: () => void;
  onOpenExportModal: () => void;
  onOpenPresetModal: () => void;
  onOpenCompSettings: () => void;
  onOpenShortcutsModal: () => void;
  onUndo: () => void;
  onRedo: () => void;
  canUndo: boolean;
  canRedo: boolean;
  selectedLayerIds: string[];
  onSelectLayer: (layerId: string | null, multi?: boolean) => void;
  onAddLayer: (type: VectorLayer['type']) => void;
  onDuplicateLayer: (layerId: string) => void;
  onDeleteLayer: (layerId: string) => void;
  onReorderLayer: (layerId: string, direction: 'front' | 'back' | 'forward' | 'backward') => void;
  onApplyTransformAction?: (action: 'center' | 'centerAnchor' | 'flipH' | 'flipV' | 'reset') => void;
  onApplyEffect?: (effect: 'trim' | 'repeater' | 'wiggle' | 'glow' | 'invert') => void;
  onApplyEasingToSelected?: (easing: EasingType) => void;
  currentTime?: number;
  isPlaying?: boolean;
  onTogglePlay?: () => void;
  onResetTime?: () => void;
  viewportZoom?: number;
  onSetViewportZoom?: (zoom: number) => void;
  onResetViewport?: () => void;
  showGrid?: boolean;
  onToggleGrid?: () => void;
  showRulers?: boolean;
  onToggleRulers?: () => void;
  snapToGrid?: boolean;
  onToggleSnap?: () => void;
  showSafeAreas?: boolean;
  onToggleSafeAreas?: () => void;
  onionSkin?: boolean;
  onToggleOnionSkin?: () => void;
  autoKeyframe?: boolean;
  onToggleAutoKeyframe?: () => void;
  onOpenMotionPresets?: () => void;
  onAddKeyframe?: (type: 'rotation' | 'scale' | 'opacity' | 'position' | 'all') => void;
  onOpenKeyframeGuide?: () => void;
  onOpenLearningGuide?: (section?: any) => void;
  onStartInteractiveTour?: () => void;
  onOpenRealtimeModal?: () => void;
  onOpenCommandPalette?: () => void;
  activeLayoutId?: string;
  activeWorkspaceLayout?: WorkspaceLayout;
  allWorkspaceLayouts?: WorkspaceLayout[];
  onSelectWorkspaceLayout?: (layout: WorkspaceLayout) => void;
  onOpenWorkspaceManager?: () => void;
  onQuickSaveWorkspace?: () => void;
  onResetDefaultWorkspace?: () => void;
  toolbarVisible?: boolean;
  onToggleToolbarVisible?: () => void;
  inspectorVisible?: boolean;
  onToggleInspectorVisible?: () => void;
  timelineVisible?: boolean;
  onToggleTimelineVisible?: () => void;
  inspectorPosition?: 'left' | 'right';
  onToggleInspectorPosition?: () => void;
  toolbarPosition?: 'left' | 'right';
  onToggleToolbarPosition?: () => void;
  onOpenReframeModal?: () => void;
  onApplyFigmaAlign?: (action: FigmaAlignAction, alignToCanvas?: boolean) => void;
  onOpenMcpModal?: () => void;
  activeTool?: ToolType;
  onSelectTool?: (tool: ToolType) => void;
}

export const TopNav: React.FC<TopNavProps> = ({
  composition,
  onUpdateComposition,
  onNewBlankComposition,
  onOpenProjectJson,
  onSaveProjectJson,
  onImportSvg,
  onOpenPsdModal,
  onOpenExportModal,
  onOpenPresetModal,
  onOpenCompSettings,
  onOpenShortcutsModal,
  onOpenReframeModal,
  onOpenMcpModal,
  onApplyFigmaAlign,
  onUndo,
  onRedo,
  canUndo,
  canRedo,
  selectedLayerIds,
  onSelectLayer,
  onAddLayer,
  onDuplicateLayer,
  onDeleteLayer,
  onReorderLayer,
  onApplyTransformAction,
  onApplyEffect,
  onApplyEasingToSelected,
  isPlaying = false,
  onTogglePlay,
  onResetTime,
  viewportZoom = 1,
  onSetViewportZoom,
  onResetViewport,
  showGrid = true,
  onToggleGrid,
  showRulers = true,
  onToggleRulers,
  snapToGrid = false,
  onToggleSnap,
  showSafeAreas = false,
  onToggleSafeAreas,
  onionSkin = false,
  onToggleOnionSkin,
  autoKeyframe = true,
  onToggleAutoKeyframe,
  onOpenMotionPresets,
  onAddKeyframe,
  onOpenKeyframeGuide,
  onOpenLearningGuide,
  onStartInteractiveTour,
  activeLayoutId = 'layout_default',
  allWorkspaceLayouts = [],
  onSelectWorkspaceLayout,
  onOpenWorkspaceManager,
  onQuickSaveWorkspace,
  onResetDefaultWorkspace,
  toolbarVisible = true,
  onToggleToolbarVisible,
  inspectorVisible = true,
  onToggleInspectorVisible,
  timelineVisible = true,
  onToggleTimelineVisible,
  inspectorPosition = 'right',
  onToggleInspectorPosition,
  toolbarPosition = 'left',
  onToggleToolbarPosition,
}) => {
  const [isEditingName, setIsEditingName] = useState(false);
  const [nameInput, setNameInput] = useState(composition.name);
  const [isZoomDropdownOpen, setIsZoomDropdownOpen] = useState(false);
  const zoomDropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setNameInput(composition.name);
  }, [composition.name]);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (zoomDropdownRef.current && !zoomDropdownRef.current.contains(e.target as Node)) {
        setIsZoomDropdownOpen(false);
      }
    };
    window.addEventListener('mousedown', handleClickOutside);
    return () => window.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleNameSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (nameInput.trim()) {
      onUpdateComposition({ name: nameInput.trim() });
    }
    setIsEditingName(false);
  };

  return (
    <header className="relative z-40 flex flex-col w-full select-none shrink-0 bg-zinc-950 border-b border-zinc-800">
      {/* TIER 1: GLOBAL STUDIO MENU STRIP (32px) */}
      <div className="h-8 px-2.5 flex items-center justify-between gap-3 border-b border-zinc-800/80 bg-zinc-950 text-xs">
        {/* Left: Brand + Project Title + MenuBar */}
        <div className="flex items-center gap-2 min-w-0">
          <div className="flex items-center gap-1.5 shrink-0 pr-1">
            <div className="w-5 h-5 rounded bg-blue-600 flex items-center justify-center">
              <Film className="w-3 h-3 text-white" aria-hidden="true" />
            </div>
            <span className="font-bold text-zinc-100 tracking-tight hidden sm:inline">
              VectorMotion
            </span>
          </div>

          <div className="w-[1px] h-3.5 bg-zinc-800 shrink-0" />

          {/* Inline Project Rename */}
          {isEditingName ? (
            <form onSubmit={handleNameSubmit} className="flex items-center">
              <input
                type="text"
                aria-label="Nombre del proyecto"
                value={nameInput}
                onChange={(e) => setNameInput(e.target.value)}
                onBlur={handleNameSubmit}
                autoFocus
                className="bg-zinc-900 border border-blue-500 text-zinc-100 px-1.5 py-0.5 rounded text-xs focus:outline-none w-36 font-medium"
              />
            </form>
          ) : (
            <button
              type="button"
              onClick={() => {
                setNameInput(composition.name);
                setIsEditingName(true);
              }}
              title="Clic para renombrar proyecto"
              aria-label={`Renombrar proyecto: ${composition.name}`}
              className="flex items-center gap-1 text-xs text-zinc-400 hover:text-zinc-200 px-1.5 py-0.5 rounded hover:bg-zinc-900 transition-colors max-w-[160px] truncate cursor-pointer font-medium"
            >
              <span className="truncate">{composition.name}</span>
              <Edit2 className="w-2.5 h-2.5 text-zinc-500 shrink-0" aria-hidden="true" />
            </button>
          )}

          <div className="w-[1px] h-3.5 bg-zinc-800 shrink-0 hidden md:block" />

          {/* Studio Standard Menus */}
          <MenuBar
            className="hidden md:flex items-center gap-0.5 select-none relative z-40 text-xs"
            composition={composition}
            onUpdateComposition={onUpdateComposition}
            onNewBlankComposition={onNewBlankComposition}
            onOpenProjectJson={onOpenProjectJson}
            onSaveProjectJson={onSaveProjectJson}
            onImportSvg={onImportSvg}
            onOpenPsdModal={onOpenPsdModal}
            onOpenExportModal={onOpenExportModal}
            onOpenPresetModal={onOpenPresetModal}
            onOpenCompSettings={onOpenCompSettings}
            onOpenShortcutsModal={onOpenShortcutsModal}
            onOpenReframeModal={onOpenReframeModal}
            onOpenMcpModal={onOpenMcpModal}
            onApplyFigmaAlign={onApplyFigmaAlign}
            onUndo={onUndo}
            onRedo={onRedo}
            canUndo={canUndo}
            canRedo={canRedo}
            selectedLayerIds={selectedLayerIds}
            onSelectLayer={onSelectLayer}
            onAddLayer={onAddLayer}
            onDuplicateLayer={onDuplicateLayer}
            onDeleteLayer={onDeleteLayer}
            onReorderLayer={onReorderLayer}
            onApplyTransformAction={onApplyTransformAction}
            onApplyEffect={onApplyEffect}
            onApplyEasingToSelected={onApplyEasingToSelected}
            isPlaying={isPlaying}
            onTogglePlay={onTogglePlay}
            onResetTime={onResetTime}
            viewportZoom={viewportZoom}
            onSetViewportZoom={onSetViewportZoom}
            onResetViewport={onResetViewport}
            showGrid={showGrid}
            onToggleGrid={onToggleGrid}
            showRulers={showRulers}
            onToggleRulers={onToggleRulers}
            snapToGrid={snapToGrid}
            onToggleSnap={onToggleSnap}
            showSafeAreas={showSafeAreas}
            onToggleSafeAreas={onToggleSafeAreas}
            onionSkin={onionSkin}
            onToggleOnionSkin={onToggleOnionSkin}
            autoKeyframe={autoKeyframe}
            onToggleAutoKeyframe={onToggleAutoKeyframe}
            onOpenMotionPresets={onOpenMotionPresets}
            onAddKeyframe={onAddKeyframe}
            onOpenKeyframeGuide={onOpenKeyframeGuide}
            onOpenLearningGuide={onOpenLearningGuide}
            onStartInteractiveTour={onStartInteractiveTour}
            activeLayoutId={activeLayoutId}
            allLayouts={allWorkspaceLayouts}
            onSelectLayout={onSelectWorkspaceLayout}
            onOpenWorkspaceManager={onOpenWorkspaceManager}
            onQuickSaveWorkspace={onQuickSaveWorkspace}
            onResetDefaultWorkspace={onResetDefaultWorkspace}
            toolbarVisible={toolbarVisible}
            onToggleToolbarVisible={onToggleToolbarVisible}
            inspectorVisible={inspectorVisible}
            onToggleInspectorVisible={onToggleInspectorVisible}
            timelineVisible={timelineVisible}
            onToggleTimelineVisible={onToggleTimelineVisible}
            inspectorPosition={inspectorPosition}
            onToggleInspectorPosition={onToggleInspectorPosition}
            toolbarPosition={toolbarPosition}
            onToggleToolbarPosition={onToggleToolbarPosition}
          />
        </div>

        {/* Center: Workspace Panels Toggle Icons (Toolbar, Timeline, Inspector) */}
        <div className="flex items-center gap-0.5 bg-zinc-900 border border-zinc-800 rounded p-0.5 shrink-0">
          {onToggleToolbarVisible && (
            <button
              type="button"
              onClick={onToggleToolbarVisible}
              title={`Barra de Herramientas (${toolbarVisible ? 'Visible' : 'Oculta'})`}
              aria-label={`Alternar barra de herramientas (${toolbarVisible ? 'visible' : 'oculta'})`}
              aria-pressed={toolbarVisible}
              className={`p-1 rounded transition-colors cursor-pointer ${
                toolbarVisible ? 'bg-zinc-800 text-blue-400' : 'text-zinc-500 hover:text-zinc-300'
              }`}
            >
              <Columns className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
          )}
          {onToggleTimelineVisible && (
            <button
              type="button"
              onClick={onToggleTimelineVisible}
              title={`Línea de Tiempo (${timelineVisible ? 'Visible' : 'Oculta'})`}
              aria-label={`Alternar línea de tiempo (${timelineVisible ? 'visible' : 'oculta'})`}
              aria-pressed={timelineVisible}
              className={`p-1 rounded transition-colors cursor-pointer ${
                timelineVisible ? 'bg-zinc-800 text-blue-400' : 'text-zinc-500 hover:text-zinc-300'
              }`}
            >
              <Rows className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
          )}
          {onToggleInspectorVisible && (
            <button
              type="button"
              onClick={onToggleInspectorVisible}
              title={`Inspector de Propiedades (${inspectorVisible ? 'Visible' : 'Oculto'})`}
              aria-label={`Alternar inspector de propiedades (${inspectorVisible ? 'visible' : 'oculto'})`}
              aria-pressed={inspectorVisible}
              className={`p-1 rounded transition-colors cursor-pointer ${
                inspectorVisible ? 'bg-zinc-800 text-blue-400' : 'text-zinc-500 hover:text-zinc-300'
              }`}
            >
              <Layout className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
          )}
        </div>

        {/* Right: Reframe + Undo/Redo + Export CTA */}
        <div className="flex items-center gap-2 shrink-0">
          {onOpenReframeModal && (
            <button
              type="button"
              onClick={onOpenReframeModal}
              title={`Dimensiones activas: ${composition.width} × ${composition.height} px (Clic para reframe)`}
              aria-label={`Dimensiones del lienzo: ${composition.width} por ${composition.height} píxeles`}
              className="hidden sm:flex items-center gap-1.5 text-[11px] font-mono tabular-nums text-zinc-300 hover:text-white bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 px-2 py-0.5 rounded transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              <Move className="w-3 h-3 text-zinc-400" aria-hidden="true" />
              <span>{composition.width}×{composition.height}</span>
            </button>
          )}

          <div className="flex items-center gap-0.5">
            <button
              type="button"
              onClick={onUndo}
              disabled={!canUndo}
              title="Deshacer (Ctrl+Z)"
              aria-label="Deshacer"
              className={`p-1 rounded transition-colors cursor-pointer ${
                canUndo ? 'text-zinc-300 hover:text-white hover:bg-zinc-800' : 'text-zinc-600 opacity-40 cursor-not-allowed'
              }`}
            >
              <Undo2 className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={onRedo}
              disabled={!canRedo}
              title="Rehacer (Ctrl+Y)"
              aria-label="Rehacer"
              className={`p-1 rounded transition-colors cursor-pointer ${
                canRedo ? 'text-zinc-300 hover:text-white hover:bg-zinc-800' : 'text-zinc-600 opacity-40 cursor-not-allowed'
              }`}
            >
              <Redo2 className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
          </div>

          <button
            type="button"
            onClick={onOpenExportModal}
            className="flex items-center gap-1.5 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-500 px-3 py-1 rounded transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            <Download className="w-3 h-3" aria-hidden="true" />
            <span>Exportar</span>
          </button>
        </div>
      </div>

      {/* TIER 2: AFTER EFFECTS VIEWER & CONTEXT STRIP (34px) */}
      <div className="h-8.5 px-2.5 bg-zinc-900/75 flex items-center justify-between gap-3 text-xs select-none">
        {/* Left: Viewer Guides & Contextual Layer Actions */}
        <div className="flex items-center gap-1.5 min-w-0 overflow-x-auto custom-scrollbar">
          {/* Canvas Viewer Toggles */}
          <div className="flex items-center gap-0.5 shrink-0" role="group" aria-label="Ayudas visuales del monitor">
            {onToggleGrid && (
              <button
                type="button"
                onClick={onToggleGrid}
                title={`Cuadrícula (${showGrid ? 'Activa' : 'Oculta'})`}
                aria-label="Mostrar cuadrícula"
                aria-pressed={showGrid}
                className={`p-1.5 rounded transition-colors cursor-pointer ${
                  showGrid ? 'text-blue-400 bg-blue-950/50' : 'text-zinc-500 hover:text-zinc-200 hover:bg-zinc-800'
                }`}
              >
                <Grid className="w-3.5 h-3.5" aria-hidden="true" />
              </button>
            )}
            {onToggleRulers && (
              <button
                type="button"
                onClick={onToggleRulers}
                title={`Reglas métricas (${showRulers ? 'Activas' : 'Ocultas'})`}
                aria-label="Mostrar reglas métricas"
                aria-pressed={showRulers}
                className={`p-1.5 rounded transition-colors cursor-pointer ${
                  showRulers ? 'text-blue-400 bg-blue-950/50' : 'text-zinc-500 hover:text-zinc-200 hover:bg-zinc-800'
                }`}
              >
                <Ruler className="w-3.5 h-3.5" aria-hidden="true" />
              </button>
            )}
            {onToggleSnap && (
              <button
                type="button"
                onClick={onToggleSnap}
                title={`Ajustar a guías / Snap (${snapToGrid ? 'Activo' : 'Inactivo'})`}
                aria-label="Ajustar a guías"
                aria-pressed={snapToGrid}
                className={`p-1.5 rounded transition-colors cursor-pointer ${
                  snapToGrid ? 'text-blue-400 bg-blue-950/50' : 'text-zinc-500 hover:text-zinc-200 hover:bg-zinc-800'
                }`}
              >
                <Magnet className="w-3.5 h-3.5" aria-hidden="true" />
              </button>
            )}
            {onToggleSafeAreas && (
              <button
                type="button"
                onClick={onToggleSafeAreas}
                title={`Áreas seguras de difusión (${showSafeAreas ? 'Activas' : 'Inactivas'})`}
                aria-label="Mostrar áreas seguras"
                aria-pressed={showSafeAreas}
                className={`p-1.5 rounded transition-colors cursor-pointer ${
                  showSafeAreas ? 'text-blue-400 bg-blue-950/50' : 'text-zinc-500 hover:text-zinc-200 hover:bg-zinc-800'
                }`}
              >
                <Camera className="w-3.5 h-3.5" aria-hidden="true" />
              </button>
            )}
            {onToggleOnionSkin && (
              <button
                type="button"
                onClick={onToggleOnionSkin}
                title={`Papel cebolla / Onion Skin (${onionSkin ? 'Activo' : 'Inactivo'})`}
                aria-label="Activar papel cebolla"
                aria-pressed={onionSkin}
                className={`p-1.5 rounded transition-colors cursor-pointer ${
                  onionSkin ? 'text-amber-400 bg-amber-950/40' : 'text-zinc-500 hover:text-zinc-200 hover:bg-zinc-800'
                }`}
              >
                <Layers className="w-3.5 h-3.5" aria-hidden="true" />
              </button>
            )}
          </div>

          <div className="w-[1px] h-3.5 bg-zinc-800 shrink-0" />

          {/* Context-Aware Section: Selection Tools vs Composition Summary */}
          {selectedLayerIds.length > 0 ? (
            <div className="flex items-center gap-1.5 shrink-0">
              <span className="text-[11px] font-mono tabular-nums text-blue-400 font-semibold px-1.5">
                {selectedLayerIds.length === 1 ? '1 capa' : `${selectedLayerIds.length} capas`}
              </span>

              {onApplyFigmaAlign && (
                <div className="flex items-center gap-0.5 border-l border-zinc-800 pl-1.5">
                  <button
                    type="button"
                    onClick={() => onApplyFigmaAlign('alignLeft', true)}
                    title="Alinear al borde izquierdo del lienzo"
                    aria-label="Alinear a la izquierda"
                    className="p-1 text-zinc-400 hover:text-zinc-100 hover:bg-zinc-800 rounded transition-colors cursor-pointer"
                  >
                    <AlignLeft className="w-3.5 h-3.5" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    onClick={() => onApplyFigmaAlign('alignCenterH', true)}
                    title="Centrar horizontalmente en el lienzo"
                    aria-label="Centrar horizontalmente"
                    className="p-1 text-zinc-400 hover:text-zinc-100 hover:bg-zinc-800 rounded transition-colors cursor-pointer"
                  >
                    <AlignCenter className="w-3.5 h-3.5" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    onClick={() => onApplyFigmaAlign('alignRight', true)}
                    title="Alinear al borde derecho del lienzo"
                    aria-label="Alinear a la derecha"
                    className="p-1 text-zinc-400 hover:text-zinc-100 hover:bg-zinc-800 rounded transition-colors cursor-pointer"
                  >
                    <AlignRight className="w-3.5 h-3.5" aria-hidden="true" />
                  </button>
                </div>
              )}

              {onApplyTransformAction && (
                <button
                  type="button"
                  onClick={() => onApplyTransformAction('center')}
                  title="Centrar capa en el lienzo (C)"
                  aria-label="Centrar capa en el lienzo"
                  className="px-2 py-0.5 rounded text-[11px] text-zinc-300 hover:text-white hover:bg-zinc-800 flex items-center gap-1 transition-colors cursor-pointer whitespace-nowrap"
                >
                  <Crosshair className="w-3 h-3 text-zinc-400" aria-hidden="true" />
                  <span>Centrar</span>
                </button>
              )}

              {onAddKeyframe && (
                <button
                  type="button"
                  onClick={() => onAddKeyframe('all')}
                  title="Insertar Keyframe en el tiempo actual (K)"
                  aria-label="Insertar keyframe en todas las propiedades"
                  className="px-2 py-0.5 rounded text-[11px] text-amber-300 hover:text-white bg-amber-950/30 hover:bg-amber-600/80 border border-amber-500/30 flex items-center gap-1 transition-colors cursor-pointer whitespace-nowrap"
                >
                  <Diamond className="w-3 h-3 fill-current" aria-hidden="true" />
                  <span>Keyframe</span>
                </button>
              )}
            </div>
          ) : (
            <button
              type="button"
              onClick={onOpenCompSettings}
              title="Ajustes de composición (Ctrl+K)"
              className="flex items-center gap-2 px-1.5 py-0.5 rounded text-[11px] font-mono tabular-nums text-zinc-400 hover:text-zinc-200 hover:bg-zinc-800/60 transition-colors cursor-pointer whitespace-nowrap"
            >
              <span>{composition.width}×{composition.height} px</span>
              <span className="text-zinc-600">·</span>
              <span>{composition.duration}s</span>
              <span className="text-zinc-600">·</span>
              <span>{composition.fps} fps</span>
            </button>
          )}
        </div>

        {/* Right: Viewport Zoom & Fit */}
        <div className="flex items-center gap-1.5 shrink-0">
          {onResetViewport && (
            <button
              type="button"
              onClick={onResetViewport}
              title="Ajustar lienzo al monitor (Ctrl+0)"
              aria-label="Ajustar lienzo al monitor"
              className="px-2 py-0.5 rounded bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 text-zinc-300 hover:text-white flex items-center gap-1 transition-colors cursor-pointer text-[11px] whitespace-nowrap"
            >
              <Maximize2 className="w-3 h-3 text-zinc-400" aria-hidden="true" />
              <span className="hidden sm:inline">Ajustar</span>
            </button>
          )}

          <div className="relative" ref={zoomDropdownRef}>
            <button
              type="button"
              onClick={() => setIsZoomDropdownOpen(!isZoomDropdownOpen)}
              title="Ajustar zoom del monitor"
              aria-label={`Zoom del monitor: ${Math.round(viewportZoom * 100)}%`}
              aria-expanded={isZoomDropdownOpen}
              className="px-2 py-0.5 rounded bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 text-zinc-300 hover:text-white flex items-center gap-1 transition-colors cursor-pointer text-[11px]"
            >
              <span className="font-mono tabular-nums">{Math.round(viewportZoom * 100)}%</span>
              <ChevronDown className="w-3 h-3 text-zinc-500" aria-hidden="true" />
            </button>

            {isZoomDropdownOpen && (
              <div className="absolute right-0 top-full mt-1 w-36 bg-zinc-900 border border-zinc-800 rounded-md shadow-2xl py-1 z-50 text-xs">
                {[0.5, 0.75, 1, 1.25, 1.5, 2].map((z) => (
                  <button
                    type="button"
                    key={z}
                    onClick={() => {
                      if (onSetViewportZoom) onSetViewportZoom(z);
                      setIsZoomDropdownOpen(false);
                    }}
                    className="w-full px-3 py-1 text-left text-zinc-300 hover:text-white hover:bg-blue-600 flex items-center justify-between cursor-pointer font-mono tabular-nums"
                  >
                    <span>{z * 100}%</span>
                    {Math.abs(viewportZoom - z) < 0.05 && <Check className="w-3 h-3 text-white" aria-hidden="true" />}
                  </button>
                ))}
                <div className="h-[1px] bg-zinc-800 my-1" />
                <button
                  type="button"
                  onClick={() => {
                    if (onResetViewport) onResetViewport();
                    setIsZoomDropdownOpen(false);
                  }}
                  className="w-full px-3 py-1 text-left text-blue-400 hover:text-white hover:bg-blue-600 cursor-pointer"
                >
                  Ajustar a Pantalla
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
};

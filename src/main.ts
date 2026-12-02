import './style.css';
import { WORLD_HEIGHT, WORLD_WIDTH } from './data/world';
import { loadAllGameAssets } from './engine/assetLoader';
import { SoundEngine } from './engine/audio';
import { RenderState, WorldRenderer } from './engine/renderer';
import { GamePanelTab, GameWorldState } from './engine/worldState';
import { OriginType } from './types/game';
import { renderDialogueLayer } from './ui/dialogueUI';
import { renderHud } from './ui/hud';
import { MobileControlsUI } from './ui/mobileControls';
import { PanelsUI } from './ui/panels';
import { escHtml, renderStartScreen } from './ui/startScreen';
import { WorldMapUI } from './ui/worldMapUI';

const canvas = document.getElementById('game-canvas') as HTMLCanvasElement;
const hudLayer = document.getElementById('hud-layer')!;
const mobileLayer = document.getElementById('mobile-layer')!;
const panelLayer = document.getElementById('panel-layer')!;
const dialogueLayer = document.getElementById('dialogue-layer')!;
const startLayer = document.getElementById('start-layer')!;
const toastLayer = document.getElementById('toast-layer')!;

const renderer = new WorldRenderer(canvas);
const sound = new SoundEngine();
const panels = new PanelsUI(panelLayer);
const worldMap = new WorldMapUI(panelLayer);

const minimapCanvas = document.createElement('canvas');
minimapCanvas.id = 'minimap-canvas';
minimapCanvas.width = 180;
minimapCanvas.height = 108;
minimapCanvas.title = 'Nhấp lên bản đồ nhỏ để chạy tới vị trí đó';

let world: GameWorldState | null = null;
let hudNeedsRefresh = true;
let pointerAimX = 0;
let pointerAimY = 0;

minimapCanvas.addEventListener('click', (e) => {
  if (!world || panels.activeTab || worldMap.isOpen || world.activeStoryEvent) return;
  const rect = minimapCanvas.getBoundingClientRect();
  const wx = Math.max(40, Math.min(WORLD_WIDTH - 40, ((e.clientX - rect.left) / rect.width) * WORLD_WIDTH));
  const wy = Math.max(40, Math.min(WORLD_HEIGHT - 40, ((e.clientY - rect.top) / rect.height) * WORLD_HEIGHT));
  world.handleWorldClick(wx, wy, 'right');
});

void loadAllGameAssets(() => {
  if (world) {
    hudNeedsRefresh = true;
    renderDialogueLayer(dialogueLayer, world);
  }
});

const keys = new Set<string>();

function showToast(msg: string): void {
  const el = document.createElement('div');
  el.className = 'toast-msg';
  el.innerHTML = escHtml(msg);
  toastLayer.appendChild(el);
  if (toastLayer.children.length > 4) {
    toastLayer.removeChild(toastLayer.firstChild!);
  }
  setTimeout(() => {
    el.remove();
  }, 3000);
}

const mobileControls = new MobileControlsUI(mobileLayer, {
  onAttack: () => {
    if (!world) return;
    world.basicAttack(world.player.x + world.player.facingX * 60, world.player.y + world.player.facingY * 60);
  },
  onDash: () => world?.dash(),
  onInteract: () => world?.interactNearby(),
  onSkill0: () => {
    if (!world) return;
    world.castSkillSlot(0, world.player.x + world.player.facingX * 90, world.player.y + world.player.facingY * 90);
  },
});

function isTypingInField(): boolean {
  const active = document.activeElement;
  if (!active) return false;
  const tag = active.tagName;
  return tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT';
}

function getKeyboardMove(): { x: number; y: number } {
  if (isTypingInField() || panels.activeTab || worldMap.isOpen) return { x: 0, y: 0 };
  let x = 0;
  let y = 0;
  if (keys.has('KeyW') || keys.has('ArrowUp')) y -= 1;
  if (keys.has('KeyS') || keys.has('ArrowDown')) y += 1;
  if (keys.has('KeyA') || keys.has('ArrowLeft')) x -= 1;
  if (keys.has('KeyD') || keys.has('ArrowRight')) x += 1;
  return { x, y };
}

function startSession(origin: OriginType, playerName: string, savedData?: ReturnType<typeof GameWorldState.loadFromLocalStorage>): void {
  world = new GameWorldState(
    origin,
    playerName,
    showToast,
    () => {
      hudNeedsRefresh = true;
    },
    sound,
  );
  if (savedData) {
    world.importSaveData(savedData);
    showToast(`Đã tải hành trình của ${world.player.name}!`);
  }
  hudNeedsRefresh = true;
  renderDialogueLayer(dialogueLayer, world);
}

renderStartScreen(
  startLayer,
  (origin, name) => startSession(origin, name),
  () => {
    const saved = GameWorldState.loadFromLocalStorage();
    if (saved) {
      startSession(saved.player.origin, saved.player.name, saved);
    }
  },
);

// Keyboard & Mouse input
window.addEventListener('keydown', (e) => {
  keys.add(e.code);
  if (!world || isTypingInField()) return;

  if (e.code === 'Escape') {
    if (worldMap.isOpen) {
      worldMap.close();
    } else if (panels.activeTab) {
      panels.close();
    } else if (world.activeNpcDialog) {
      world.activeNpcDialog = null;
      renderDialogueLayer(dialogueLayer, world);
    }
    return;
  }

  if (e.code === 'KeyM' && !e.repeat) {
    if (panels.activeTab) panels.close();
    worldMap.toggle(world);
    return;
  }

  if (panels.activeTab || worldMap.isOpen) return;

  if (e.code === 'ShiftLeft' || e.code === 'ShiftRight') {
    if (!e.repeat) world.setSprinting(true);
    return;
  }

  switch (e.code) {
    case 'Space':
      e.preventDefault();
      world.dash();
      break;
    case 'KeyJ':
      world.basicAttack(world.player.x + world.player.facingX * 60, world.player.y + world.player.facingY * 60);
      break;
    case 'KeyE':
      world.interactNearby();
      renderDialogueLayer(dialogueLayer, world);
      break;
    case 'KeyC':
      if (!e.repeat) world.toggleSit();
      break;
    case 'KeyF':
      if (!e.repeat) world.toggleMeditation();
      break;
    case 'KeyB':
      world.breakthrough();
      break;
    case 'KeyQ':
      world.toggleAutoCombat();
      break;
    case 'Digit1':
      world.castSkillSlot(0, pointerAimX || world.player.x + world.player.facingX * 100, pointerAimY || world.player.y + world.player.facingY * 100);
      break;
    case 'Digit2':
      world.castSkillSlot(1, pointerAimX || world.player.x + world.player.facingX * 100, pointerAimY || world.player.y + world.player.facingY * 100);
      break;
    case 'Digit3':
      world.castSkillSlot(2, pointerAimX || world.player.x + world.player.facingX * 100, pointerAimY || world.player.y + world.player.facingY * 100);
      break;
    case 'Digit4':
      world.castSkillSlot(3, pointerAimX || world.player.x + world.player.facingX * 100, pointerAimY || world.player.y + world.player.facingY * 100);
      break;
  }
});

window.addEventListener('keyup', (e) => {
  keys.delete(e.code);
  if (world && (e.code === 'ShiftLeft' || e.code === 'ShiftRight')) {
    world.setSprinting(false);
  }
});

window.addEventListener('blur', () => {
  keys.clear();
  world?.setSprinting(false);
});

canvas.addEventListener('mousemove', (e) => {
  const pos = renderer.screenToWorld(e.clientX, e.clientY);
  pointerAimX = pos.x;
  pointerAimY = pos.y;
  if (world && !panels.activeTab && !worldMap.isOpen && !world.activeStoryEvent) {
    const hovered = world.handleWorldHover(pos.x, pos.y);
    canvas.style.cursor =
      hovered?.kind === 'npc' || hovered?.kind === 'resource' ? 'pointer' : 'crosshair';
  }
});

canvas.addEventListener('contextmenu', (e) => {
  e.preventDefault();
});

canvas.addEventListener('mousedown', (e) => {
  if (!world || panels.activeTab || worldMap.isOpen || world.activeStoryEvent) return;
  const pos = renderer.screenToWorld(e.clientX, e.clientY);
  pointerAimX = pos.x;
  pointerAimY = pos.y;
  if (e.button === 0) {
    world.handleWorldClick(pos.x, pos.y, 'left');
    renderDialogueLayer(dialogueLayer, world);
  } else if (e.button === 2) {
    world.handleWorldClick(pos.x, pos.y, 'right');
  }
});

// Main 60fps loop
let lastTime = performance.now();
let hudTimer = 0;
let lastDialogKey = '';
let lastPosture = '';

function tick(now: number): void {
  const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000));
  lastTime = now;

  if (world) {
    const km = getKeyboardMove();
    const moveX = km.x !== 0 ? km.x : mobileControls.input.moveX;
    const moveY = km.y !== 0 ? km.y : mobileControls.input.moveY;

    if (!panels.activeTab && !worldMap.isOpen && !world.activeStoryEvent) {
      world.update(dt, moveX, moveY);
    }

    const renderState: RenderState = {
      player: world.player,
      resources: world.resources,
      enemies: world.enemies,
      npcs: world.npcs,
      buildings: world.sect.buildings,
      stall: world.stall,
      projectiles: world.projectiles,
      slashes: world.slashes,
      skillEffects: world.skillEffects,
      afterimages: world.afterimages,
      clickRipples: world.clickRipples,
      particles: world.particles,
      floatingTexts: world.floatingTexts,
      groundLoot: world.groundLoot,
      activeTrial: world.activeTrial,
      selectedTarget: world.selectedTarget,
      hoveredTarget: world.hoveredTarget,
      screenShake: world.screenShake,
      trauma: world.trauma,
      shakeEnabled: world.shakeEnabled,
      cameraSnapRequested: world.cameraSnapRequested,
      onCameraSnapped: () => {
        if (world) world.cameraSnapRequested = false;
      },
      dt,
      worldTimeSec: world.worldTimeSec,
    };

    renderer.render(renderState);

    if (world.player.posture !== lastPosture) {
      lastPosture = world.player.posture;
      hudNeedsRefresh = true;
    }

    hudTimer += dt;
    if (hudNeedsRefresh || hudTimer >= 0.2) {
      hudTimer = 0;
      hudNeedsRefresh = false;
      renderHud(hudLayer, world, mobileControls.enabled, {
        onOpenTab: (tab: GamePanelTab) => {
          if (!world) return;
          if (worldMap.isOpen) worldMap.close();
          panels.open(tab, world);
        },
        onBreakthrough: () => world?.breakthrough(),
        onToggleMeditation: () => world?.toggleMeditation(),
        onToggleSit: () => world?.toggleSit(),
        onToggleSprint: () => world?.toggleSprint(),
        onOpenWorldMap: () => {
          if (!world) return;
          if (panels.activeTab) panels.close();
          worldMap.open(world);
        },
        onToggleAuto: () => world?.toggleAutoCombat(),
        onToggleMobileMode: () => {
          mobileControls.setEnabled(!mobileControls.enabled);
          hudNeedsRefresh = true;
        },
        onToggleBgm: () => {
          sound.toggleBgm();
          hudNeedsRefresh = true;
        },
        onCastSkill: (slot: number) => {
          if (!world) return;
          world.castSkillSlot(
            slot,
            world.player.x + world.player.facingX * 100,
            world.player.y + world.player.facingY * 100,
          );
        },
        onExitTrial: () => world?.leaveTrial(),
        onInteract: () => {
          if (!world) return;
          world.interactNearby();
          renderDialogueLayer(dialogueLayer, world);
        },
      });
      const miniSlot = document.getElementById('hud-minimap-slot');
      if (miniSlot && minimapCanvas.parentElement !== miniSlot) {
        miniSlot.appendChild(minimapCanvas);
      }
      const dialogKey = world.activeStoryEvent
        ? `s:${world.activeStoryEvent.id}`
        : world.activeNpcDialog
          ? `n:${world.activeNpcDialog.id}`
          : '';
      if (dialogKey !== lastDialogKey) {
        lastDialogKey = dialogKey;
        renderDialogueLayer(dialogueLayer, world);
      }
    }

    if (minimapCanvas.isConnected) {
      renderer.renderMinimapCanvas(minimapCanvas, renderState);
    }
  }

  requestAnimationFrame(tick);
}

requestAnimationFrame(tick);

---
name: xianxia-2d-art-vfx
description: >-
  Project-specific guide for Võ Luyện Đỉnh Phong 2D Sandbox Tu Tiên graphics,
  AI sprite chroma-keying, seamless terrain tiling, Y-sorted 2.5D rendering,
  skill VFX, equipment visuals, recipe-free physics crafting, and emoji-free SVG UI.
  Use when adding or modifying characters, maps, skills, equipment visuals, or UI.
---

# Võ Luyện Đỉnh Phong 2D Art, VFX & Architecture Skill

This skill encodes the visual, rendering, and architectural conventions of `c:\TuTienTruyen`.

## 1. AI Sprite & Terrain Pipeline (`src/engine/assetLoader.ts`)
- **Character & Scenery Sprites:** Generate full-body 2D Xianxia ink-wash sprites on a flat solid `#FF00FF` background with no ground shadows, no text, and generous outer margins. Store in `public/assets/*.jpg` and register in `SPRITE_PATHS`.
- **Chroma-Keying:** `chromaKeyImageData` runs flood-fill from image borders AND enclosed neon-magenta pockets (`r > 180 && b > 180 && g < 105`), then applies magenta de-spill and tight-crops to feet for ground alignment. Never erase white, jade, or crimson robes.
- **Terrain Backgrounds:** Generate pure top-down orthographic ground textures, store as `public/assets/bg_*.jpg`, and bake into 512x512 mirrored `2x2` seamless patterns via `createSeamlessTileCanvas` with a subtle darkening veil (`0.16–0.28`) so white/gold HUD labels stay crisp.

## 2. 2.5D Rendering, Y-Sorting & Equipment Visuals (`src/engine/renderer.ts`)
- **Y-Sorting:** Every standing entity (scenery props, sect buildings, stalls, resources, NPCs, enemies, player) must be pushed into `drawables` sorted by foot `sortY` before drawing.
- **Live Equipment Rendering:** When `player.equipped` changes (`weapon`, `armor`, `artifact`), visually render:
  - `weapon`: Floating/swinging spirit blade in `weapon.color` that sweeps along the slash arc during `attackAnimTimer > 0`.
  - `armor`: Protective dashed aura ring + subtle body glow in `armor.color`.
  - `artifact`: Orbiting spirit pearl circling in pseudo-3D (`sin < 0` behind player, `sin >= 0` in front).
- **Scenery Landmarks:** Maintain multi-layer detail for Spirit Arrays (dual counter-rotating Bagua/hexagram rings), Steles (Bia Phá Bi fractured fist cracks, Bia Thí Luyện glowing glyphs), Taiji courtyard S-curve, bronze censers, and glowing lanterns.

## 3. Combat Juice & Click Targeting (`src/engine/combat.ts`, `src/engine/targeting.ts`)
- **3-Hit Combo:** Cycle `attackComboStep` (`0 -> 1 -> 2 -> 0`), alternating sweep directions and triggering a wide ring shockwave + `1.25x` damage + subtle `screenShake` on the finisher.
- **Skill VFX:** Spawn distinct `SkillVisualEffect` (`ring`, `sigil`, `crack`, `lightning`, `beam`), `Afterimage` trails, and shaped `Projectile` (`crescent`, `ice_wave`, `fireball`).
- **Human-Height Hitboxes:** `pickEntityAt` tests `[y - height .. y + 18]` so clicking heads/torsos selects NPCs and enemies reliably.

## 4. UI & Typography Standards (`src/ui/`, `index.html`, `src/style.css`)
- **Zero Emojis:** Never place Unicode emojis in `src/ui/*.ts`. Always use thin-stroke SVG icons from `uiIcon()` / `getSkillIcon()` in `src/ui/icons.ts`.
- **Sans-Serif Only:** Use `'Be Vietnam Pro', sans-serif` across both HTML/CSS and Canvas `ctx.font` calls.
- **Zero Fixed Crafting Recipes:** Never hardcode item-ID recipes in `src/engine/physicsCraft.ts`; compute all outcomes continuously from `MaterialProps`, temperature, pressure, duration, and Wu Xing harmony.

## Validation Checklist
1. Run `npm test` (all Vitest suites pass).
2. Run `npm run build` (`tsc --noEmit && vite build` exits 0).
3. Verify zero emojis or serif fonts in `src/ui/*.ts` and `index.html`.

import { getRealm } from '../data/realms';
import { getSprite, SpriteKey } from '../engine/assetLoader';
import { getNpcSpriteKey } from '../engine/renderer';
import { GameWorldState } from '../engine/worldState';
import { uiIcon } from './icons';
import { escHtml } from './startScreen';

function getSpeakerSpriteKey(speakerName: string): SpriteKey {
  if (speakerName.includes('Tô Nhan') || speakerName.includes('Lâm')) return 'npc_female';
  if (speakerName.includes('Chu Phú Quý')) return 'hero_merchant';
  if (speakerName.includes('Mã Hùng')) return 'enemy_bandit';
  if (speakerName.includes('Lý Thanh Phong') || speakerName.includes('Dương Khai')) return 'hero_disciple';
  return 'npc_elder';
}

function renderPortraitHtml(key: SpriteKey, borderColor: string): string {
  const sprite = getSprite(key);
  if (!sprite) return '';
  return `
    <img src="${sprite.portraitDataUrl}" alt="portrait"
      style="width:72px; height:72px; object-fit:cover; border-radius:8px; border:1.5px solid ${borderColor}; background:rgba(16,24,30,0.9); flex-shrink:0;" />
  `;
}

export function renderDialogueLayer(container: HTMLElement, world: GameWorldState): void {
  if (world.activeStoryEvent) {
    const ev = world.activeStoryEvent;
    const portrait = renderPortraitHtml(getSpeakerSpriteKey(ev.speakerName), 'var(--gold)');
    container.innerHTML = `
      <div class="dialogue-box">
        <div style="display:flex; gap:12px; align-items:flex-start;">
          ${portrait}
          <div style="flex:1; min-width:0;">
            <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:6px;">
              <div>
                <span style="color:var(--gold-bright); font-size:15.5px; font-weight:700;">
                  ${escHtml(ev.speakerName)}
                </span>
                <span style="font-size:11.5px; color:var(--jade-bright); margin-left:8px;">
                  ${escHtml(ev.speakerTitle)}
                </span>
              </div>
              <span style="font-size:11px; color:var(--paper-dim); display:inline-flex; align-items:center; gap:4px;">
                ${uiIcon('scroll', 12)} ${escHtml(ev.title)}
              </span>
            </div>

            <div style="font-size:13px; line-height:1.55; color:var(--paper); margin-bottom:12px;">
              ${ev.lines.map((l) => `<p style="margin-bottom:6px;">${escHtml(l)}</p>`).join('')}
            </div>

            <div style="display:flex; flex-direction:column; gap:6px;">
              ${ev.choices
                .map(
                  (c, idx) => `
                <button class="btn-ink primary" data-choice-idx="${idx}" style="justify-content:space-between; text-align:left; padding:8px 12px;">
                  <span>${escHtml(c.label)}</span>
                  <span style="font-size:11px; color:#f9e4b7; opacity:0.85;">${escHtml(c.hint)}</span>
                </button>
              `,
                )
                .join('')}
            </div>
          </div>
        </div>
      </div>
    `;

    container.querySelectorAll('[data-choice-idx]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const idx = Number(btn.getAttribute('data-choice-idx'));
        const choice = ev.choices[idx];
        if (choice) {
          world.resolveStoryChoice(choice);
          renderDialogueLayer(container, world);
        }
      });
    });
    return;
  }

  if (world.activeNpcDialog) {
    const npc = world.activeNpcDialog;
    const realm = getRealm(npc.realmIndex);
    const giftable = world.player.inventory.slice(0, 4);
    const portrait = renderPortraitHtml(getNpcSpriteKey(npc), npc.color);

    container.innerHTML = `
      <div class="dialogue-box">
        <div style="display:flex; gap:12px; align-items:flex-start;">
          ${portrait}
          <div style="flex:1; min-width:0;">
            <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:6px;">
              <div>
                <span style="color:${npc.color}; font-size:15.5px; font-weight:700;">
                  ${escHtml(npc.name)}
                </span>
                <span style="font-size:11.5px; color:var(--paper-dim); margin-left:8px;">
                  ${escHtml(npc.title)} • ${escHtml(realm.fullName)}
                </span>
              </div>
              <div style="display:flex; gap:8px; align-items:center;">
                <span style="font-size:11.5px; color:var(--jade-bright);">Hảo cảm: ${npc.affinity}</span>
                <button id="npc-dlg-close" class="panel-close">${uiIcon('close', 12)} Đóng</button>
              </div>
            </div>

            <p style="font-size:13px; line-height:1.5; margin-bottom:8px; color:var(--paper);">
              "${escHtml(npc.dialogueGreeting)}"
            </p>
            <p style="font-size:11.5px; color:var(--paper-dim); margin-bottom:10px;">
              ${escHtml(npc.bio)} (Ưa thích nguyên tố: ${npc.preferredElements.join(', ')})
            </p>

            <div style="display:flex; flex-wrap:wrap; gap:6px; align-items:center;">
              ${
                !npc.recruitedToSect
                  ? `<button id="npc-btn-recruit" class="btn-ink jade">${uiIcon('sect', 13)} Chiêu Mộ Vào Tông Môn</button>`
                  : `<span class="prop-pill" style="color:var(--jade-bright);">Đệ tử bổn tông</span>`
              }
              ${giftable
                .map(
                  (it) => `
                <button class="btn-ink sm" data-gift-uid="${it.uid}">${uiIcon('gift', 12)} Tặng ${escHtml(it.name)}</button>
              `,
                )
                .join('')}
            </div>
          </div>
        </div>
      </div>
    `;

    container.querySelector('#npc-dlg-close')?.addEventListener('click', () => {
      world.activeNpcDialog = null;
      renderDialogueLayer(container, world);
    });
    container.querySelector('#npc-btn-recruit')?.addEventListener('click', () => {
      world.recruitNpc(npc.id);
      renderDialogueLayer(container, world);
    });
    container.querySelectorAll('[data-gift-uid]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const uid = btn.getAttribute('data-gift-uid')!;
        world.giftNpcItem(npc.id, uid);
        renderDialogueLayer(container, world);
      });
    });
    return;
  }

  container.innerHTML = '';
}

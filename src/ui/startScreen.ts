import { ORIGINS } from '../data/realms';
import { GameWorldState } from '../engine/worldState';
import { OriginType } from '../types/game';
import { uiIcon } from './icons';

export function escHtml(str: string): string {
  return str
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

export function renderStartScreen(
  container: HTMLElement,
  onStartNew: (origin: OriginType, name: string) => void,
  onContinueSave: () => void,
): void {
  let selectedOrigin: OriginType = 'disciple';
  const hasSave = GameWorldState.hasLocalSave();

  const render = () => {
    container.innerHTML = `
      <div class="start-overlay">
        <div class="start-card">
          <div class="start-title">VÕ LUYỆN ĐỈNH PHONG: TỰ DO CÀN KHÔN</div>
          <div class="start-subtitle">
            Sandbox Tu Tiên 2D Màn Hình Ngang • Cốt Truyện Đại Hán Vương Triều &amp; Lăng Tiêu Các • Chế Tác Vật Lý Không Công Thức
          </div>

          <div style="display:flex; gap:10px; align-items:center; justify-content:center; flex-wrap:wrap; margin-bottom:14px;">
            <label style="color:var(--gold-bright); font-weight:700;">Đạo Hiệu Nhân Vật:</label>
            <input id="player-name-input" type="text" maxlength="20" value="Dương Khai" placeholder="Nhập tên nhân vật..."
              style="background:#0f161c; border:1px solid var(--gold); color:var(--paper); padding:7px 12px; border-radius:7px; width:220px; outline:none;" />
            ${
              hasSave
                ? `<button id="btn-continue-save" class="btn-ink jade">${uiIcon('save', 14)} Tiếp Tục Hành Trình Đã Lưu</button>`
                : ''
            }
          </div>

          <div style="font-size:12px; color:var(--paper-dim); text-align:center;">
            Chọn xuất thân khởi đầu (có thể tự do chuyển hướng bất kỳ lúc nào trong thế giới):
          </div>

          <div class="origin-grid">
            ${ORIGINS.map(
              (o) => `
              <div class="origin-card ${selectedOrigin === o.id ? 'selected' : ''}" data-origin="${o.id}">
                <div class="origin-tag">${escHtml(o.tag)}</div>
                <div style="font-size:15.5px; color:var(--gold-bright); font-weight:700;">
                  ${escHtml(o.title)}
                </div>
                <div style="font-size:11px; color:var(--jade-bright); font-weight:600;">${escHtml(o.subtitle)}</div>
                <div style="font-size:11.5px; color:var(--paper-dim); line-height:1.48;">
                  ${escHtml(o.description)}
                </div>
              </div>
            `,
            ).join('')}
          </div>

          <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:10px; border-top:1px solid rgba(255,255,255,0.08); padding-top:14px;">
            <div style="font-size:11.5px; color:var(--paper-dim);">
              <b>Điều khiển PC:</b> WASD / Chuột phải di chuyển • Chuột trái chọn NPC/Quái/Đánh • Space lướt • 1–4 Võ kỹ • E Tương tác • F Thiền • B Đột phá
            </div>
            <button id="btn-start-game" class="btn-ink primary" style="padding:9px 22px; font-size:13.5px;">
              ${uiIcon('swords', 15)} Bước Vào Giang Hồ
            </button>
          </div>
        </div>
      </div>
    `;

    const nameInput = container.querySelector('#player-name-input') as HTMLInputElement;
    container.querySelectorAll('.origin-card').forEach((card) => {
      card.addEventListener('click', () => {
        const oid = card.getAttribute('data-origin') as OriginType;
        selectedOrigin = oid;
        if (oid === 'disciple' && nameInput.value === 'Lâm Phong') {
          nameInput.value = 'Dương Khai';
        } else if (oid !== 'disciple' && nameInput.value === 'Dương Khai') {
          nameInput.value = 'Lâm Phong';
        }
        container.querySelectorAll('.origin-card').forEach((c) => c.classList.remove('selected'));
        card.classList.add('selected');
      });
    });

    container.querySelector('#btn-start-game')?.addEventListener('click', () => {
      const name = nameInput?.value.trim() || 'Vô Danh Đạo Hữu';
      container.innerHTML = '';
      onStartNew(selectedOrigin, name);
    });

    container.querySelector('#btn-continue-save')?.addEventListener('click', () => {
      container.innerHTML = '';
      onContinueSave();
    });
  };

  render();
}

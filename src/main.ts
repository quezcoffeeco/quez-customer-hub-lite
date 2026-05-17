import './style.css';
import { getSchedule } from './data/schedule';
import {
  getOfferState,
  reveal,
  markUsed,
  getOfferCode,
  getRevealMsRemaining,
  resetOfferState,
} from './data/offerState';
import { renderFresh } from './states/fresh';
import { renderRevealed } from './states/revealed';
import { renderExpired } from './states/expired';
import { formatTime, formatClock } from './utils/format';
import type { Schedule, OfferState } from './types';

// The Honey Drop — Google Forms endpoint (writes to a Google Sheet the owner controls).
const HONEY_DROP_ACTION = 'https://docs.google.com/forms/d/e/1FAIpQLScFIl5nD5JNzUJOM4acATYoJ6K9m-7o_1ABDg4K427o6AKnlQ/formResponse';
const HONEY_DROP_FIELD = 'entry.1353353321';

const app = document.querySelector<HTMLDivElement>('#app')!;
let schedule: Schedule;
let tickInterval: number | undefined;

function getStateOverride(): OfferState | null {
  const s = new URLSearchParams(window.location.search).get('state');
  return s === 'fresh' || s === 'revealed' || s === 'expired' ? s : null;
}

function shell(body: string): string {
  return `
    <main class="site-main">${body}</main>
    <footer class="site-footer">
      <p class="site-footer-tagline">Iowa-rooted · Veteran-owned</p>
      <p class="site-footer-fineprint">© 2026 Quez Coffee Co.</p>
    </footer>
  `;
}

function showToast(message: string) {
  const existing = document.querySelector('.toast');
  if (existing) existing.remove();
  const toast = document.createElement('div');
  toast.className = 'toast';
  toast.textContent = message;
  document.body.appendChild(toast);
  requestAnimationFrame(() => toast.classList.add('toast--visible'));
  setTimeout(() => {
    toast.classList.remove('toast--visible');
    setTimeout(() => toast.remove(), 300);
  }, 2500);
}

async function handleShare() {
  const url = `${window.location.origin}${window.location.pathname}?ref=1`;
  const shareData = {
    title: 'Quez Coffee Co.',
    text: 'Free size upgrade + sticker at Quez Coffee Co. — bring me and we both get one.',
    url,
  };
  if (navigator.share) {
    try {
      await navigator.share(shareData);
      return;
    } catch {
      // user cancelled or share failed — fall through to clipboard
    }
  }
  try {
    await navigator.clipboard.writeText(url);
    showToast('Link copied — text it to a friend!');
  } catch {
    showToast(url);
  }
}

function render() {
  const override = getStateOverride();
  const state = override ?? getOfferState();
  const code = getOfferCode();

  let body = '';
  if (state === 'fresh') body = renderFresh(schedule);
  else if (state === 'revealed') body = renderRevealed(schedule, code);
  else body = renderExpired(schedule);

  app.innerHTML = shell(body);

  if (state === 'fresh') {
    document.querySelectorAll<HTMLButtonElement>('.js-reveal').forEach(btn => {
      btn.addEventListener('click', () => {
        reveal();
        render();
      });
    });
  } else if (state === 'revealed') {
    document.querySelector<HTMLButtonElement>('#used-btn')?.addEventListener('click', () => {
      markUsed();
      stopTick();
      render();
    });
    startTick();
  } else if (state === 'expired') {
    document.querySelector<HTMLButtonElement>('#share-btn')?.addEventListener('click', handleShare);

    const form = document.querySelector<HTMLFormElement>('#honey-form');
    form?.addEventListener('submit', async e => {
      e.preventDefault();
      const input = document.querySelector<HTMLInputElement>('#honey-email');
      const submit = document.querySelector<HTMLButtonElement>('#honey-submit');
      const status = document.querySelector<HTMLParagraphElement>('#honey-status');

      const email = input?.value.trim() ?? '';
      if (!email || !/^\S+@\S+\.\S+$/.test(email)) {
        if (status) {
          status.textContent = 'Add a valid email.';
          status.classList.remove('honey-drop-status--success');
        }
        return;
      }

      if (submit) {
        submit.disabled = true;
        submit.textContent = 'Joining…';
      }
      if (status) {
        status.textContent = '';
        status.classList.remove('honey-drop-status--success');
      }

      // POST to Google Forms. Response is opaque (mode: 'no-cors') — we
      // can't read status, so we optimistically show success. The row lands
      // in the linked Google Sheet within a few seconds.
      const formData = new FormData();
      formData.append(HONEY_DROP_FIELD, email);
      try {
        await fetch(HONEY_DROP_ACTION, {
          method: 'POST',
          mode: 'no-cors',
          body: formData,
        });
      } catch {
        // Network failure only — opaque responses don't throw.
      }

      if (status) {
        status.textContent = "You're in. See you Monday.";
        status.classList.add('honey-drop-status--success');
      }
      if (input) {
        input.value = '';
        input.disabled = true;
      }
      if (submit) {
        submit.textContent = 'Joined';
      }
    });
  }

  if (override) renderDevBanner(override);
}

function startTick() {
  stopTick();
  const update = () => {
    const remaining = getRevealMsRemaining();
    const timerEl = document.querySelector('#timer-value');
    const clockEl = document.querySelector('#clock-value');
    if (timerEl) timerEl.textContent = formatTime(remaining);
    if (clockEl) clockEl.textContent = formatClock();
    if (remaining <= 0) {
      stopTick();
      render();
    }
  };
  update();
  tickInterval = window.setInterval(update, 500);
}

function stopTick() {
  if (tickInterval !== undefined) {
    window.clearInterval(tickInterval);
    tickInterval = undefined;
  }
}

function renderDevBanner(state: OfferState) {
  const existing = document.querySelector('.dev-banner');
  if (existing) existing.remove();
  const banner = document.createElement('div');
  banner.className = 'dev-banner';
  banner.innerHTML = `
    <span>preview: <strong>${state}</strong></span>
    <a href="?state=fresh">fresh</a>
    <a href="?state=revealed">revealed</a>
    <a href="?state=expired">expired</a>
    <a href="?reset=1">reset</a>
  `;
  document.body.appendChild(banner);
}

async function main() {
  if (new URLSearchParams(window.location.search).get('reset') === '1') {
    resetOfferState();
    window.location.href = window.location.pathname;
    return;
  }

  if (getStateOverride() === 'revealed' && !localStorage.getItem('quez_offer_revealed_at')) {
    reveal();
  }

  try {
    schedule = await getSchedule();
  } catch (err) {
    app.innerHTML = `<p style="padding:2rem;color:#A93226">Failed to load schedule.</p>`;
    console.error(err);
    return;
  }
  render();
}

main();

// DEV ONLY — temporary storage-clear button for testing the redemption flow.
// Remove this IIFE (and the .dev-clear-btn CSS rule) when ready for true launch.
(function devClearStorageButton() {
  const btn = document.createElement('button');
  btn.className = 'dev-clear-btn';
  btn.textContent = '🗑 Clear storage';
  btn.addEventListener('click', () => {
    resetOfferState();
    window.location.href = window.location.pathname;
  });
  document.body.appendChild(btn);
})();

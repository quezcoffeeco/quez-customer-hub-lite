import type { Schedule } from '../types';
import { findTodayStop } from '../data/schedule';
import { buildMapsUrl } from '../utils/format';

const ICON_PIN = `<svg class="icon" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 2C8 2 5 5 5 9c0 5 7 13 7 13s7-8 7-13c0-4-3-7-7-7zm0 9.5a2.5 2.5 0 110-5 2.5 2.5 0 010 5z"/></svg>`;
const ICON_CLOCK = `<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>`;
const ICON_TIMER = `<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 2h12M6 22h12M7 2v4l5 6-5 6v4M17 2v4l-5 6 5 6v4"/></svg>`;

export function renderRevealed(schedule: Schedule, code: string): string {
  const today = findTodayStop(schedule);
  const todayMapsUrl = today ? buildMapsUrl(today.location.name, today.location.address) : '';

  return `
    <section class="reveal-stage">
      <h1 class="reveal-stage-heading">Show this to the barista</h1>

      <div class="code-panel">
        <div class="code-shimmer" aria-hidden="true"></div>
        <p class="code-value">${code}</p>
        <p class="code-clock">${ICON_CLOCK} <span id="clock-value"></span></p>
      </div>

      <p class="timer">${ICON_TIMER} <span id="timer-value">24h 00m</span> remaining</p>

      <p class="reveal-stage-offer">Free size upgrade + Quez sticker</p>

      <p class="reveal-stage-reassurance">Code is saved on this device — closing the tab won't lose it.</p>

      <button class="btn-ghost btn-ghost--small" id="used-btn">I used it</button>
    </section>

    ${today ? `
      <section class="today-bar">
        <div class="today-bar-accent"></div>
        <div class="today-bar-inner">
          <p class="today-label">${ICON_PIN} We're parked here now</p>
          <h2 class="today-location">${today.location.name}</h2>
          <a class="today-address" href="${todayMapsUrl}" target="_blank" rel="noopener">${today.location.address}</a>
          <a class="btn-ghost" href="${todayMapsUrl}" target="_blank" rel="noopener">Get directions →</a>
        </div>
      </section>` : ''}
  `;
}

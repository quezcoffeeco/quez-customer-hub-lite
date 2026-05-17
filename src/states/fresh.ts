import type { Schedule } from '../types';
import { findTodayStop, findWeekStops } from '../data/schedule';
import { formatDateRange, formatDayDate, buildMapsUrl, isTodayInRange } from '../utils/format';

const ICON_PIN = `<svg class="icon" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 2C8 2 5 5 5 9c0 5 7 13 7 13s7-8 7-13c0-4-3-7-7-7zm0 9.5a2.5 2.5 0 110-5 2.5 2.5 0 010 5z"/></svg>`;
const ICON_HANDS = `<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 11V7a2 2 0 014 0v3M10 10V6a2 2 0 014 0v4M14 9V7a2 2 0 014 0v6a7 7 0 01-7 7H7l-4-4 7-2"/></svg>`;

function isReferral(): boolean {
  return new URLSearchParams(window.location.search).get('ref') === '1';
}

export function renderFresh(schedule: Schedule): string {
  const today = findTodayStop(schedule);
  const week = findWeekStops(schedule);
  const nextAfterToday = week.find(s => today === null || s.entry.start > today.entry.end);
  const referral = isReferral();

  const todayMapsUrl = today ? buildMapsUrl(today.location.name, today.location.address) : '';

  const todayBlock = today
    ? `
      <section class="today-bar">
        <div class="today-bar-accent"></div>
        <div class="today-bar-inner">
          <p class="today-label">${ICON_PIN} Today's stop</p>
          <h2 class="today-location">${today.location.name}</h2>
          <a class="today-address" href="${todayMapsUrl}" target="_blank" rel="noopener">
            ${today.location.address} · ${today.entry.hours}
          </a>
          <a class="btn-ghost" href="${todayMapsUrl}" target="_blank" rel="noopener">Get directions →</a>
          ${nextAfterToday ? `<p class="today-next">Next: ${nextAfterToday.location.name} · ${formatDayDate(nextAfterToday.entry.start)}</p>` : ''}
        </div>
      </section>`
    : `
      <section class="today-bar">
        <div class="today-bar-accent"></div>
        <div class="today-bar-inner">
          <p class="today-label">${ICON_PIN} Between stops today</p>
          ${nextAfterToday ? `
            <h2 class="today-location">Back ${formatDayDate(nextAfterToday.entry.start)} at ${nextAfterToday.location.name}</h2>
            <p class="today-meta">${nextAfterToday.entry.hours}</p>` : ''}
        </div>
      </section>`;

  return `
    ${referral ? `
      <aside class="ref-badge" role="note">
        ${ICON_HANDS}
        <span>Sent by a Quez customer — claim your own offer below.</span>
      </aside>` : ''}

    <section class="hero">
      <img class="hero-logo" src="${import.meta.env.BASE_URL}quez-seal.png" alt="Quez Coffee Co. — Est. 2026" width="280" height="274" />
      <h1 class="hero-headline">Mobile craft coffee. Iowa honey signatures.</h1>
      <p class="hero-story">Specialty espresso and pour-overs, plus a signature line sweetened with local wildflower honey. Poured for the community we came home to.</p>
      <div class="hero-scroll-cue" aria-hidden="true">↓</div>
    </section>

    <section class="reveal-section">
      <button class="btn-primary js-reveal">Claim your free upgrade</button>
      <p class="reveal-urgency">Founding-customer offer · limited time</p>
      <div class="value-stack">
        <ul class="value-stack-list">
          <li>
            <span class="value-stack-check">✓</span>
            <span class="value-stack-item">Free size upgrade</span>
            <span class="value-stack-price">$1.50 value</span>
          </li>
          <li>
            <span class="value-stack-check">✓</span>
            <span class="value-stack-item">Quez Coffee Co. sticker</span>
            <span class="value-stack-price">$3 value</span>
          </li>
        </ul>
        <p class="value-stack-total">You save <span class="emphasis">$4.50</span> — yours free, this visit only.</p>
        <p class="value-stack-trust">No purchase necessary · No email required</p>
      </div>
    </section>

    ${todayBlock}

    <section class="week">
      <h2 class="section-heading">Where to find us</h2>
      <ul class="week-list">
        ${week.map(s => `
          <li class="week-row ${isTodayInRange(s.entry.start, s.entry.end) ? 'week-row--today' : ''}">
            <span class="week-dates">${formatDateRange(s.entry.start, s.entry.end)}</span>
            <span class="week-location">${s.location.name}</span>
            <span class="week-hours">${s.entry.hours}</span>
          </li>
        `).join('')}
      </ul>
    </section>

    <section class="about">
      <h2 class="section-heading">About Quez</h2>
      <p class="about-body">
        Quez Coffee Co. is a veteran-owned mobile craft coffee bar serving a full
        specialty menu — with a signature line sweetened by Iowa wildflower honey
        from Des Moines apiaries, brewed with Iowa-roasted beans. Built for the
        community we serve.
      </p>
    </section>

    <section class="closing-cta">
      <div class="closing-cta-accent"></div>
      <div class="closing-cta-inner">
        <p class="closing-cta-eyebrow">Last call</p>
        <h2 class="closing-cta-heading">Your $4.50 is one tap away.</h2>
        <button class="btn-primary js-reveal">Claim your free upgrade</button>
        <p class="closing-cta-meta">Code is good for 24 hours after you tap. One per phone.</p>
      </div>
    </section>
  `;
}

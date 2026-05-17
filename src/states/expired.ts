import type { Schedule } from '../types';
import { findWeekStops } from '../data/schedule';
import { formatDateRange, isTodayInRange } from '../utils/format';
import { getExpirationReason } from '../data/offerState';

const ICON_MAIL = `<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 7l9 6 9-6"/></svg>`;
const ICON_SHARE = `<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><path d="M8.59 13.51l6.83 3.98M15.41 6.51l-6.82 3.98"/></svg>`;
const ICON_HANDS = `<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 11V7a2 2 0 014 0v3M10 10V6a2 2 0 014 0v4M14 9V7a2 2 0 014 0v6a7 7 0 01-7 7H7l-4-4 7-2"/></svg>`;

export function renderExpired(schedule: Schedule): string {
  const week = findWeekStops(schedule);
  const reason = getExpirationReason();

  // State-aware copy: 'used' vs 'timed-out'
  const punchHeadline = reason === 'timed-out'
    ? 'Life got busy? Happens.'
    : 'Hope the upgrade hit right.';

  const punchThanks = reason === 'used'
    ? `Seriously — thanks for being one of our first customers.`
    : '';

  const punchBody = reason === 'timed-out'
    ? `The offer expired, but the punch card's just as good — next visit, ask the barista. Your <span class="emphasis">10th drink</span> is on us, sticker included.`
    : `Next time you visit, ask the barista for a punch card — your <span class="emphasis">10th drink</span> is on us, sticker included.`;

  return `
    <section class="punch">
      <h1 class="punch-headline">${punchHeadline}</h1>
      ${punchThanks ? `<p class="punch-thanks">${punchThanks}</p>` : ''}
      <p class="punch-body">${punchBody}</p>
    </section>

    <section class="referral">
      <div class="referral-accent"></div>
      <div class="referral-inner">
        <p class="referral-eyebrow">${ICON_HANDS} Bring a friend</p>
        <h2 class="referral-headline">Both of you get a size upgrade on your next visit.</h2>
        <p class="referral-body">Share the link with a friend. They tap, claim their own offer, and you walk up together — both upgrades honored at the window. Just tell the barista you came as a plus-one.</p>
        <button class="btn-ghost btn-ghost--share" id="share-btn">
          ${ICON_SHARE} Share the link
        </button>
      </div>
    </section>

    <section class="honey-drop">
      <div class="honey-drop-accent"></div>
      <div class="honey-drop-inner">
        <p class="honey-drop-eyebrow">${ICON_MAIL} Get The Honey Drop</p>
        <h2 class="honey-drop-heading">Where we'll be all week, plus a quick note from Ryan.</h2>
        <p class="honey-drop-body">One email, every Monday, that's it. Be among the first Iowans to join.</p>
        <form class="honey-drop-form" id="honey-form" novalidate>
          <input type="email" class="honey-drop-input" id="honey-email" placeholder="your email" aria-label="Email address" required />
          <button type="submit" class="btn-primary btn-primary--small" id="honey-submit">Join</button>
        </form>
        <p class="honey-drop-status" id="honey-status" role="status" aria-live="polite"></p>
      </div>
    </section>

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

    <section class="state3-closing">
      <p class="state3-closing-line">See you at the window.</p>
    </section>
  `;
}

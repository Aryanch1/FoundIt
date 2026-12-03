import { todayIso, toIso } from './types';
import type { BoardItem } from './types';

function daysAgo(n: number): string { const d = new Date(); d.setDate(d.getDate() - n); return toIso(d); }

/** Seeded demo board — clearly labelled DEMO in the app, clearable from Settings. Items only, no animals. */
export function seedItems(): BoardItem[] {
  void todayIso();
  return [
    { id: 'demo-1', kind: 'lost', category: 'umbrella', colour: 'navy', title: 'Navy umbrella with wooden handle', place: 'Glassboro Library', date: daysAgo(1), description: 'Left by the reading tables on the ground floor. Wooden curved handle, small tear near one edge.', contactHint: 'Reply on this board', status: 'open', isDemo: true, mine: false },
    { id: 'demo-2', kind: 'found', category: 'wallet', colour: 'black', title: 'Black wallet, cards inside', place: 'Rowan Park entrance', date: daysAgo(0), description: 'Found on the bench by the park entrance. Cards are still inside. I will ask for the name on one card before handing it over.', contactHint: 'Reply on this board', status: 'open', isDemo: true, mine: false },
    { id: 'demo-3', kind: 'lost', category: 'keys', colour: 'silver', title: 'House keys on a blue ring', place: 'Main Street bus stop', date: daysAgo(2), description: 'Three silver keys on a blue ring with a small bottle opener. Lost between the bus stop and the bakery.', contactHint: 'Reply on this board', status: 'open', isDemo: true, mine: false },
    { id: 'demo-4', kind: 'found', category: 'bottle', colour: 'green', title: 'Green steel water bottle', place: 'Community gym', date: daysAgo(1), description: 'Green steel bottle left by the treadmills. Has a dent near the base and a hiking sticker.', contactHint: 'Reply on this board', status: 'open', isDemo: true, mine: false },
    { id: 'demo-5', kind: 'lost', category: 'earbuds', colour: 'white', title: 'White earbuds case, empty', place: 'Glassboro Library', date: daysAgo(0), description: 'White charging case only, earbuds were in my ears. Small scratch on the lid.', contactHint: 'Reply on this board', status: 'open', isDemo: true, mine: false },
    { id: 'demo-6', kind: 'found', category: 'idcard', colour: 'blue', title: 'Student ID card', place: 'Student centre cafe', date: daysAgo(1), description: 'Student ID card found under a cafe table. Handed to the cafe counter for safe keeping; show another ID to collect it.', contactHint: 'Ask at the cafe counter', status: 'open', isDemo: true, mine: false },
    { id: 'demo-7', kind: 'found', category: 'umbrella', colour: 'navy', title: 'Navy umbrella at the library desk', place: 'Glassboro Library', date: daysAgo(0), description: 'Navy umbrella handed in at the library front desk. Wooden handle. Ask at the desk and describe it to collect.', contactHint: 'Ask at the library desk', status: 'open', isDemo: true, mine: false },
  ];
}

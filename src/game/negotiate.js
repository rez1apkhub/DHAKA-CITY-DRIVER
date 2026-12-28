import {scaledFare143} from '../core/career146.js';
import { pick, rand, round5 } from '../core/util.js';
// Fare negotiation (pure logic). The passenger has a hidden maximum price and limited patience.
const NAMES = ['Rahim', 'Karim', 'Nusrat', 'Sumaiya', 'Tanvir', 'Farhana', 'Imran', 'Shirin', 'Jamal', 'Mitu', 'Arif', 'Rina'];
const TRAITS = [
  { id: 'normal', label: 'Student' , note: 'Budget-conscious.' },
  { id: 'normal', label: 'Market shopper', note: 'Standard expectations.' },
  { id: 'hurry', label: 'Office commuter', note: 'Time-sensitive.' },
  { id: 'normal', label: 'Relaxed passenger', note: 'Standard expectations.' },
  { id: 'hurry', label: 'In a hurry', note: 'Gets upset quickly if the ride is slow.' },
  { id: 'gentle', label: 'Elderly passenger', note: 'Hates bumps and collisions (penalties ×1.6).' },
];
export const fairFare = (km,tier="rickshaw",upgrades={}) => scaledFare143(round5(35 + km * 32),tier,upgrades);
export function createPassenger(km,tier="rickshaw",upgrades={}) {
  const fair = fairFare(km,tier,upgrades), t = pick(TRAITS);
  return { name: pick(NAMES), trait: t.id, traitLabel: t.label, traitNote: t.note, km, fair, offer: Math.max(20, round5(fair * rand(0.62, 0.88))), maxPay: fair * rand(0.95, 1.25), patience: 3, line: 'Bhai, will you go? I can pay this much.' };
}
/** Player proposes `amount`. Returns {result:'accept'|'counter'|'leave', fare?, line}. */
export function counterOffer(p, amount) {
  if (amount <= p.offer) return { result: 'accept', fare: amount, line: 'Okay, deal!' };
  if (amount <= p.maxPay) return { result: 'accept', fare: amount, line: 'Fine, let’s go.' };
  if (amount <= p.maxPay * 1.2 && p.patience > 1) {
    p.patience--; p.offer = round5(Math.min(p.maxPay, Math.max(p.offer, (p.offer + amount) / 2)));
    return { result: 'counter', line: `That’s too much. How about ${p.offer}?` };
  }
  return { result: 'leave', line: 'Too expensive! I’ll find another rickshaw.' };
}
export const startSatisfaction = (agreed, fair) => (agreed > fair * 1.15 ? 85 : 100);

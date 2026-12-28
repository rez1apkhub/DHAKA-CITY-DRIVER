import {speedForLevel} from '../core/driving44.js';
// Upgrade and customisation catalogue for the electric rickshaw.
export const UPGRADES = {
  motor: { name: 'Motor', icon: '⚙️', max: 5, base: 300, grow: 1.55, desc: 'Stronger hub motor: quicker acceleration.', effect: (l) => `+${l * 12}% acceleration` },
  battery: { name: 'Battery', icon: '🔋', max: 5, base: 350, grow: 1.55, desc: 'Better cells: less energy used per metre.', effect: (l) => `-${Math.round((1 - 1 / (1 + 0.18 * l)) * 100)}% energy use` },
  speed: { name: 'Top Speed', icon: '⚡', max: 5, base: 400, grow: 1.6, desc: 'Higher controller limit.', effect: (l) => `${Math.round(speedForLevel(l) * 3.6)} km/h max` },
  brake: { name: 'Brakes', icon: '🛑', max: 5, base: 250, grow: 1.5, desc: 'Shorter stopping distance.', effect: (l) => `+${l * 12}% braking` },
  suspension: { name: 'Suspension', icon: '🌀', max: 5, base: 300, grow: 1.5, desc: 'Absorbs potholes and impacts.', effect: (l) => `-${l * 15}% bump & crash discomfort` },
  steering: { name: 'Steering', icon: '🎯', max: 5, base: 250, grow: 1.5, desc: 'Sharper handling.', effect: (l) => `+${l * 8}% turn rate` },
  lighting: { name: 'Lighting', icon: '💡', max: 5, base: 200, grow: 1.5, desc: 'Brighter headlight beam for night driving.', effect: (l) => `headlight level ${l + 1}` },
};
export const upgradeCost = (key, level) => Math.round((UPGRADES[key].base * UPGRADES[key].grow ** level) / 5) * 5;

export const CUSTOMS = {
  body: { name: 'Body colour', items: [
    { id: 'lime', name: 'Easy-bike lime', color: 0x69b82e, price: 0 },
    { id: 'blue', name: 'Royal Blue', color: 0x1236b8, price: 0 },
    { id: 'red', name: 'Crimson', color: 0xb3162a, price: 400 },
    { id: 'green', name: 'Bottle Green', color: 0x0b7a3e, price: 400 },
    { id: 'black', name: 'Midnight', color: 0x1b1b26, price: 600 },
    { id: 'gold', name: 'Gold', color: 0xc99a14, price: 900 },
    { id: 'jade147', name: 'Metallic Jade', color: 0x168f80, price: 550 },
    { id: 'indigo147', name: 'Royal Indigo', color: 0x393b91, price: 650 },
  ] },
  seat: { name: 'Seat colour', items: [
    { id: 'black', name: 'Black', color: 0x272a29, price: 0 },
    { id: 'orange', name: 'Orange', color: 0xe0701f, price: 0 },
    { id: 'maroon', name: 'Maroon', color: 0x7a1f2b, price: 300 },
    { id: 'teal', name: 'Teal', color: 0x138a86, price: 300 },
    { id: 'cream', name: 'Cream', color: 0xe8d9b0, price: 350 },
  ] },
  roof: { name: 'Roof fringe', items: [
    { id: 'green', name: 'Lime Green', color: 0x8cf03a, price: 0 },
    { id: 'pink', name: 'Pink', color: 0xff5fa8, price: 200 },
    { id: 'yellow', name: 'Yellow', color: 0xffd633, price: 200 },
    { id: 'white', name: 'White', color: 0xffffff, price: 250 },
  ] },
  acc: { name: 'Accessories', items: [
    { id: 'flowers', name: 'Flower Garland', price: 250 },
    { id: 'flag', name: 'Bangladesh Flag', price: 150 },
    { id: 'tassels', name: 'Roof Tassels', price: 200 },
    { id: 'chrome', name: 'Chrome Bumper Wrap', price: 500 },
    { id: 'fairy', name: 'Fairy Lights', price: 350 },
    { id: 'piping147', name: 'Gold Roof & Side Trim', price: 280 },
    { id: 'badges147', name: 'Polished Side Badges', price: 320 },
  ] },
};

/** Derive the physical driving stats from the saved upgrade levels. */
export function vehicleStats(up) {
  return {
    maxSpeed: speedForLevel(up.speed), // m/s
    accel: 5.0 * (1 + 0.12 * up.motor),
    brake: 20 * (1 + 0.12 * up.brake),
    steer: 1.18 * (1 + 0.08 * up.steering),
    energyFactor: 1 / (1 + 0.18 * up.battery),
    bump: 1 - 0.15 * up.suspension,
    light: up.lighting,
  };
}

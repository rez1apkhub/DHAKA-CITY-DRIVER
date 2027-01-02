import {speedForLevel} from '../core/driving44.js';
// Upgrade and customisation catalogue for the electric rickshaw.
export const UPGRADES = {
  motor: { name: 'Motor', icon: '⚙️', max: 5, base: 300, grow: 1.55, desc: 'Stronger hub motor: quicker acceleration.', effect: (l) => `+${l * 12}% acceleration` },
  battery: { name: 'Battery', icon: '🔋', max: 5, base: 350, grow: 1.55, desc: 'Better cells: less energy used per metre.', effect: (l) => `-${Math.round((1 - 1 / (1 + 0.18 * l)) * 100)}% energy use` },
  speed: { name: 'Top Speed', icon: '⚡', max: 5, base: 400, grow: 1.6, desc: 'Higher controller limit.', effect: (l) => `${Math.round(speedForLevel(l) * 3.6)} km/h max` },
  brake: { name: 'Brakes', icon: '🛑', max: 5, base: 250, grow: 1.5, desc: 'Shorter stopping distance.', effect: (l) => `+${l * 12}% braking` },
  suspension: { name: 'Suspension', icon: '🌀', max: 5, base: 300, grow: 1.5, desc: 'Softens uneven road surfaces and collision impacts.', effect: (l) => `-${l * 15}% bump & crash discomfort` },
  steering: { name: 'Steering', icon: '🎯', max: 5, base: 250, grow: 1.5, desc: 'Sharper handling.', effect: (l) => `+${l * 8}% turn rate` },
  lighting: { name: 'Lighting', icon: '💡', max: 5, base: 200, grow: 1.5, desc: 'Brighter headlight beam for night driving.', effect: (l) => `headlight level ${l + 1}` },
};
export const upgradeCost = (key, level) => Math.round((UPGRADES[key].base * UPGRADES[key].grow ** level) / 5) * 5;

export const CUSTOMS = {
  body: { name: 'Body colour', items: [
    { id:'stock194', name:'Factory paint', price:0 },
    { id: 'lime', name: 'Easy-bike lime', color: 0x69b82e, price: 0 },
    { id: 'blue', name: 'Royal Blue', color: 0x1236b8, price: 0 },
    { id: 'red', name: 'Crimson', color: 0xb3162a, price: 400 },
    { id: 'green', name: 'Bottle Green', color: 0x0b7a3e, price: 400 },
    { id: 'black', name: 'Midnight', color: 0x1b1b26, price: 600 },
    { id: 'gold', name: 'Gold', color: 0xc99a14, price: 900 },
    { id: 'jade147', name: 'Metallic Jade', color: 0x168f80, price: 550 },
    { id: 'indigo147', name: 'Royal Indigo', color: 0x393b91, price: 650 },
    { id:'pearl194', name:'Pearl White', color:0xf1eee8, price:450 },
    { id:'silver194', name:'Titanium Silver', color:0xa9b4bb, price:500 },
    { id:'sky194', name:'Ocean Blue', color:0x18a3c8, price:350 },
    { id:'copper194', name:'Copper Orange', color:0xc66c31, price:450 },
    { id:'purple194', name:'Amethyst', color:0x8646ad, price:500 },
    { id:'rose194', name:'Rose Metallic', color:0xc94c75, price:500 },
    { id:'forest194', name:'Deep Forest', color:0x185849, price:350 },
    { id:'sand194', name:'Champagne', color:0xcabb94, price:500 },
  ] },
  seat: { name: 'Seat colour', items: [
    { id: 'black', name: 'Black', color: 0x272a29, price: 0 },
    { id: 'orange', name: 'Orange', color: 0xe0701f, price: 0 },
    { id: 'maroon', name: 'Maroon', color: 0x7a1f2b, price: 300 },
    { id: 'teal', name: 'Teal', color: 0x138a86, price: 300 },
    { id: 'cream', name: 'Cream', color: 0xe8d9b0, price: 350 },
    { id:'brown194', name:'Tan Leather', color:0x92623e, price:300 },
    { id:'navy194', name:'Navy', color:0x223d6e, price:250 },
    { id:'gray194', name:'Graphite', color:0x626b72, price:200 },
    { id:'wine194', name:'Wine Leather', color:0x541c35, price:300 },
  ] },
  roof: { name: 'Canopy / fringe', items: [
    {id:'stock194',name:'Factory canopy',price:0},
    { id: 'green', name: 'Lime Green', color: 0x8cf03a, price: 0 },
    { id: 'pink', name: 'Pink', color: 0xff5fa8, price: 200 },
    { id: 'yellow', name: 'Yellow', color: 0xffd633, price: 200 },
    { id: 'white', name: 'White', color: 0xffffff, price: 250 },
    { id:'black194',name:'Charcoal',color:0x34383c,price:0 },
    { id:'red194',name:'Burgundy',color:0x903647,price:220 },
    { id:'blue194',name:'Navy Blue',color:0x303f75,price:220 },
    { id:'gold194',name:'Golden Canopy',color:0xd4ad47,price:300 },
  ] },
  finish: {name:'Paint finish',items:[
    {id:'stock194',name:'Factory finish',price:0},
    {id:'gloss194',name:'High Gloss',price:250,roughness:.21,metalness:.22},
    {id:'matte194',name:'Matte',price:200,roughness:.91,metalness:.04},
    {id:'metal194',name:'Metallic',price:350,roughness:.34,metalness:.58},
    {id:'satin194',name:'Satin',price:200,roughness:.56,metalness:.15},
  ]},
  trim: {name:'Body trim',items:[
    {id:'stock194',name:'Factory trim',price:0},
    {id:'silver194',name:'Bright Silver',color:0xc2cbd0,price:220},
    {id:'gold194',name:'Gold Trim',color:0xe1b749,price:350},
    {id:'black194',name:'Blackout',color:0x25292d,price:180},
    {id:'copper194',name:'Bronze',color:0xb87842,price:250},
  ]},
  wheels: {name:'Wheel rims',items:[
    {id:'stock194',name:'Factory rims',price:0},
    {id:'chrome194',name:'Polished Chrome',color:0xd3dce1,price:220},
    {id:'black194',name:'Black Alloy',color:0x303740,price:200},
    {id:'gold194',name:'Gold Alloy',color:0xcfa743,price:350},
    {id:'white194',name:'Pearl Alloy',color:0xdfddd5,price:220},
  ]},
  decal: {name:'Body graphics',items:[
    {id:'stock194',name:'Original graphics',price:0},
    {id:'sport194',name:'Twin Sport Stripes',price:180,color:0xe7edf0},
    {id:'heritage194',name:'Red & Green Stripes',price:200,color:0x16794c},
    {id:'folk194',name:'Dhaka Folk Pattern',price:250,color:0xe3b74f},
    {id:'gold194',name:'Golden Pinstripe',price:180,color:0xd7ac48},
  ]},
  acc: { name: 'Accessories', items: [
    { id: 'flowers', name: 'Flower Garland', price: 250 },
    { id: 'flag', name: 'Bangladesh Flag', price: 150 },
    { id: 'tassels', name: 'Roof Tassels', price: 200 },
    { id: 'chrome', name: 'Chrome Bumper Wrap', price: 500 },
    { id: 'fairy', name: 'Fairy Lights', price: 350 },
    { id: 'piping147', name: 'Gold Roof & Side Trim', price: 280 },
    { id: 'badges147', name: 'Polished Side Badges', price: 320 },
    {id:'stepGlow194', name:'LED Side Skirt',price:280},
    {id:'roofMarker194', name:'Amber Roof Markers',price:200},
    {id:'rearReflect194', name:'Rear Reflector Strip',price:160},
    {id:'bumper194', name:'Decorative Bumper Guard',price:300}, 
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

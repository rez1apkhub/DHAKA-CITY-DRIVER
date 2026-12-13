// Mission, challenge, achievement, difficulty and rank definitions.
// Every objective type below is actually checked by evaluateObjectives() in game/driveGame.js.
export const DIFFICULTIES = [
  { id: 0, name: 'Beginner', vehicles: 9, obstacles: 4, ped: 0.05, speedMul: 0.8, unlockRides: 0 },
  { id: 1, name: 'Intermediate', vehicles: 15, obstacles: 7, ped: 0.09, speedMul: 0.9, unlockRides: 3 },
  { id: 2, name: 'Advanced', vehicles: 22, obstacles: 10, ped: 0.14, speedMul: 1.0, unlockRides: 10 },
  { id: 3, name: 'Expert', vehicles: 30, obstacles: 14, ped: 0.2, speedMul: 1.05, unlockRides: 25 },
];

// objective types: noCollision, satisfaction {min}, time {avg: min average m/s}, battery {maxUse: %}
export const MISSIONS = [
  { id: 'm1', title: 'First Fare', desc: 'Carry a passenger from Shyamoli to Mohammadpur.', from: 'shyamoli', to: 'mohammadpur', diff: 0, tod: 0.35, reward: 150, obj: [] },
  { id: 'm2', title: 'Gentle Ride', desc: 'Asad Gate to Sangsad Bhaban without a single collision.', from: 'asad-gate', to: 'sangsad-bhaban', diff: 0, tod: 0.4, reward: 200, obj: [{ type: 'noCollision' }] },
  { id: 'm3', title: 'Market Run', desc: 'Dhanmondi to New Market, keep the passenger 70%+ happy.', from: 'dhanmondi', to: 'new-market', diff: 0, tod: 0.5, reward: 250, obj: [{ type: 'satisfaction', min: 70 }] },
  { id: 'm4', title: 'Shopping Day', desc: 'Bashundhara City to Farmgate at a brisk pace.', from: 'bashundhara-city', to: 'farmgate', diff: 1, tod: 0.55, reward: 300, obj: [{ type: 'time', avg: 4.5 }] },
  { id: 'm5', title: 'University Road', desc: 'Shahbag to Gulistan, 80%+ satisfaction.', from: 'shahbag', to: 'gulistan', diff: 1, tod: 0.6, reward: 350, obj: [{ type: 'satisfaction', min: 80 }] },
  { id: 'm6', title: 'Energy Saver', desc: 'Mohakhali to Gulshan 1 using under 15% battery.', from: 'mohakhali', to: 'gulshan-1', diff: 1, tod: 0.5, reward: 400, obj: [{ type: 'battery', maxUse: 15 }] },
  { id: 'm7', title: 'Evening Rush', desc: 'Karwan Bazar to New Eskaton at sunset, no collisions.', from: 'karwan-bazar', to: 'new-eskaton', diff: 2, tod: 0.72, reward: 500, obj: [{ type: 'noCollision' }] },
  { id: 'm8', title: 'Old Dhaka Link', desc: 'Gulistan to Sadarghat, quickly and politely.', from: 'gulistan', to: 'sadarghat', diff: 2, tod: 0.45, reward: 550, obj: [{ type: 'time', avg: 4.5 }, { type: 'satisfaction', min: 75 }] },
  { id: 'm9', title: 'Eastern Gateway', desc: 'Sayedabad to Jatrabari, heavy traffic.', from: 'sayedabad', to: 'jatrabari', diff: 2, tod: 0.5, reward: 600, obj: [{ type: 'satisfaction', min: 80 }] },
  { id: 'm10', title: 'Night Owl', desc: 'Banani to Mirpur 10 after dark, no collisions.', from: 'banani', to: 'mirpur-10', diff: 3, tod: 0.02, reward: 800, obj: [{ type: 'noCollision' }] },
  { id: 'm11', title: 'North Star', desc: 'Pallabi to Uttara. Expert traffic, 85%+ satisfaction.', from: 'pallabi', to: 'uttara', diff: 3, tod: 0.55, reward: 1000, obj: [{ type: 'satisfaction', min: 85 }] },
  { id: 'm12', title: 'Grand Tour', desc: 'Uttara to Motijheel: the longest ride, under 60% battery.', from: 'uttara', to: 'motijheel', diff: 3, tod: 0.3, reward: 1500, obj: [{ type: 'battery', maxUse: 60 }, { type: 'noCollision' }] },
];

// Challenges: no negotiation; the reward is paid only if ALL objectives pass.
export const CHALLENGES = [
  { id: 'c1', title: 'Rush Hour Dash', desc: 'Farmgate to Shahbag in heavy traffic, fast.', from: 'farmgate', to: 'shahbag', diff: 2, tod: 0.3, reward: 400, obj: [{ type: 'time', avg: 5.5 }] },
  { id: 'c2', title: 'Clean Run', desc: 'Mohammadpur to Dhanmondi 15 with zero collisions.', from: 'mohammadpur', to: 'dhanmondi-15', diff: 1, tod: 0.5, reward: 300, obj: [{ type: 'noCollision' }] },
  { id: 'c3', title: 'Night Shift', desc: 'Motijheel to Gulshan 1 at night, 80%+ satisfaction.', from: 'motijheel', to: 'gulshan-1', diff: 2, tod: 0.0, reward: 600, obj: [{ type: 'satisfaction', min: 80 }] },
  { id: 'c4', title: 'Expert Gauntlet', desc: 'Agargaon to Banani in Expert traffic, no collisions.', from: 'agargaon', to: 'banani', diff: 3, tod: 0.6, reward: 900, obj: [{ type: 'noCollision' }] },
  { id: 'c5', title: 'Efficiency Master', desc: 'Mirpur 10 to Shyamoli on under 10% battery.', from: 'mirpur-10', to: 'shyamoli', diff: 1, tod: 0.5, reward: 500, obj: [{ type: 'battery', maxUse: 10 }] },
];

export const RANKS = [
  { name: 'Starting Officer', points: 0, hourly: 40 },
  { name: 'Experienced Officer', points: 150, hourly: 60 },
  { name: 'Senior Traffic Officer', points: 500, hourly: 90 },
  { name: 'Traffic Supervisor', points: 1200, hourly: 130 },
];

export const ACHIEVEMENTS = [
  { id: 'first', name: 'First Fare', desc: 'Complete 1 ride', test: (s) => s.stats.rides >= 1 },
  { id: 'ten', name: 'Regular Driver', desc: 'Complete 10 rides', test: (s) => s.stats.rides >= 10 },
  { id: 'earner', name: 'Big Earner', desc: 'Earn ৳5,000 in total', test: (s) => s.stats.earned >= 5000 },
  { id: 'clean', name: 'Smooth Operator', desc: '3 perfect rides (no collision, 90%+ satisfaction)', test: (s) => s.stats.perfect >= 3 },
  { id: 'tuner', name: 'Garage Regular', desc: 'Buy 5 performance upgrade levels', test: (s) => Object.values(s.upgrades).reduce((a, b) => a + b, 0) >= 5 },
  { id: 'explorer', name: 'City Explorer', desc: 'Deliver to 10 different places', test: (s) => s.stats.places.length >= 10 },
  { id: 'officer', name: 'On Duty', desc: 'Finish a police shift', test: (s) => s.police.shifts >= 1 },
  { id: 'chief', name: 'Traffic Supervisor', desc: 'Reach the top police rank', test: (s) => s.police.points >= RANKS[3].points },
  { id: 'challenger', name: 'Challenger', desc: 'Win 3 challenges', test: (s) => Object.keys(s.challengesDone).length >= 3 },
  { id: 'career', name: 'Career Complete', desc: 'Finish all career missions', test: (s) => MISSIONS.every((m) => s.missionsDone[m.id]) },
];
export const rankIndex = (points) => RANKS.reduce((r, k, i) => (points >= k.points ? i : r), 0);

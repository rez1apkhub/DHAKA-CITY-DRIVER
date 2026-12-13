// Shared world constants (kept separate so world.js and traffic.js do not import each other).
export const ROAD_HALF = 9;      // avenue spans x in [-9, 9]; lanes 3 m wide
export const WALK_EDGE = 13;     // outer edge of the sidewalk
export const LANES_SAME = [-7.5, -4.5, -1.5];   // direction of travel: -Z
export const LANES_ONC = [1.5, 4.5, 7.5];       // oncoming: +Z
export const SIDE_LEN = 72;      // length of every side street / goli
export const JUNCTION_GAP = 140; // distance between side-street junctions along the avenue
export const JUNCTION_START = 90;
export const HW = { street: 4.6, goli: 2.4 }; // half widths
// which side street / goli opens on the left (x<0) and right (x>0), cycling by junction index
export const JUNCTION_PATTERN = [['street', 'street'], ['goli', null], [null, 'goli'], ['street', null], ['goli', 'goli'], [null, 'street']];
export const junctionZ = (k) => -(JUNCTION_START + k * JUNCTION_GAP);
export const junctionSides = (k) => JUNCTION_PATTERN[((k % 6) + 6) % 6];

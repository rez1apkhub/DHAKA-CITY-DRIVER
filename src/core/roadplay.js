export const center = z => 23*Math.sin(z/62)+9*Math.sin(z/32);
export const yaw = z => Math.atan(23/62*Math.cos(z/62)+9/32*Math.cos(z/32));
export const lateBrake = (gap,speed,cruise) => gap < 1.5 ? 0 : gap < 2+speed*.22 ? Math.min(cruise,2) : cruise;
export const urgency = (elapsed,expected) => Math.max(0,Math.ceil(expected-elapsed));

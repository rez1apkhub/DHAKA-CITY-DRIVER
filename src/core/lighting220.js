// A minimum textured contribution prevents opaque black facades under deep
// shadows or the performance shader, while windows still brighten at night.
export const facadeEmission220=night=>.42+.46*Math.max(0,Math.min(1,night));
export const cityFill220=night=>.22+.12*Math.max(0,Math.min(1,night));

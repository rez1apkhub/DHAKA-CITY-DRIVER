// Mobile-only rendering policy. Physics and requested desktop quality are untouched.
export function antialias112(desktop,quality){return desktop||quality==='ultra';}
export function initialScale112(desktop,quality,memory){return !desktop&&Number.isFinite(memory)&&memory<=4&&quality!=='ultra'?.84:1;}
export function hudInterval112(mobile,scale){return mobile&&scale<.84?.28:.18;}
export function shadowDelay112(base,mobile,scale){return mobile?Math.max(base,scale<.84?650:350):base;}

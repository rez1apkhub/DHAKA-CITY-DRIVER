// Small inline vector control glyphs: sharp at any device pixel ratio; no extra image requests.
const paths={
 rotate:'<rect x="7" y="2" width="10" height="16" rx="2"/><path d="M4 8a8 8 0 0 0 9 14m-3-4 3 4 4-2"/>',
 camera:'<rect x="2" y="5" width="13" height="14" rx="2"/><path d="m15 10 7-4v12l-7-4"/>',
 pause:'<path d="M8 5v14M16 5v14" stroke-width="4"/>',
 play:'<path d="M8 5l12 7-12 7z" fill="currentColor" stroke="none"/>',
 light:'<path d="M9 5C4 5 3 9 3 12s1 7 6 7h2V5zM15 7h6M15 12h6M15 17h6"/>',
 sound:'<path d="M3 9h4l6-5v16l-6-5H3z"/><path class="wave92" d="M16 8q5 4 0 8M19 5q8 7 0 14"/><path class="mute92" d="m17 9 5 6m0-6-5 6"/>',
 horn:'<path d="M3 9h4l7-5v16l-7-5H3zM17 8q5 4 0 8"/>',
 left:'<path d="M20 12H4m7-7-7 7 7 7"/>',
 right:'<path d="M4 12h16m-7-7 7 7-7 7"/>',
 hazard:'<path d="m12 3 10 18H2zM12 9v5m0 3v.1"/>',
 reverse:'<path d="M12 3v17m-7-7 7 7 7-7"/>',
 brake:'<circle cx="12" cy="12" r="9"/><path d="M12 6v7m0 4v.1"/>',
 accel:'<path d="m5 12 7-7 7 7M5 19l7-7 7 7"/>',
 turbo:'<path d="m14 2-9 12h7l-2 8 9-12h-7z" fill="currentColor" stroke="none"/>'
};
export const icon92=name=>'<svg class="control-icon92 icon-'+name+'92" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+paths[name]+'</svg>';

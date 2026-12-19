export const MUSIC_TRACKS=Object.freeze([
 {file:'audio/dhoom-01.mp3',title:'Dhoom — Background Mix'},
 {file:'audio/dhoom-02.mp3',title:'Dhoom — Alternate Mix'},
 {file:'audio/dhoom-03.mp3',title:'Dhoom Again — Audio Edit'},
 {file:'audio/dhoom-04.mp3',title:'Dhoom 3 — BGM'},
 {file:'audio/dhoom-05.mp3',title:'Dhoom Machale — Violin Instrumental'},
]);
export const ORIGINAL_TRACK={file:'audio/night-drive.mp3',title:'Night Drive — Original'};
export function nextMusicIndex(i){return (i+1)%MUSIC_TRACKS.length;}
export function musicGain(volume,{enabled=true,on=true,call=false,siren=false}={}){
 return enabled&&on?Math.max(0,Math.min(1,Number(volume)||0))*(call?.35:1)*(siren?.25:1):0;
}

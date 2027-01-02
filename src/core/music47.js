export const MUSIC_TRACKS=Object.freeze([
 {file:'audio/dhoom-01.mp3',title:'Dhoom — supplied Turbo BGM'},
]);
export const ORIGINAL_TRACK={file:'audio/night-drive.mp3',title:'Night Drive — Original'};
// Restore the original cruise track from the existing game asset library.
export const NORMAL_TRACKS236=Object.freeze([ORIGINAL_TRACK]);
export function nextMusicIndex(i,tracks=MUSIC_TRACKS){return (i+1)%tracks.length;}
export function musicGain(volume,{enabled=true,on=true,call=false,siren=false,mode=null}={}){
 return enabled&&on?Math.max(0,Math.min(1,Number(volume)||0))*(call?.35:1)*(siren?.25:1)*(mode==='original'?.80:1):0;
}

export const MUSIC_TRACKS=Object.freeze([
 {file:'audio/dhaka-rush236.mp3',title:'Dhaka Rush — Original'},
 {file:'audio/dhaka-motion236.mp3',title:'City Motion — Original'},
]);
export const ORIGINAL_TRACK={file:'audio/night-drive.mp3',title:'Night Drive — Original'};
export const NORMAL_TRACKS236=Object.freeze([ORIGINAL_TRACK,{file:'audio/dhaka-cruise236.mp3',title:'Dhaka Cruise — Original'}]);
export function nextMusicIndex(i,tracks=MUSIC_TRACKS){return (i+1)%tracks.length;}
export function musicGain(volume,{enabled=true,on=true,call=false,siren=false}={}){
 return enabled&&on?Math.max(0,Math.min(1,Number(volume)||0))*(call?.35:1)*(siren?.25:1):0;
}

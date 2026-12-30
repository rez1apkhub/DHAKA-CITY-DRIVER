import * as THREE from 'three';
import {districtAt163} from '../core/district163.js';
import {hash169} from '../core/streetLife169.js';
const mod=(n,m)=>((n%m)+m)%m;
const smooth=t=>t*t*(3-2*t);
function noise(x,y,period){
 const ix=Math.floor(x),iy=Math.floor(y),u=smooth(x-ix),v=smooth(y-iy);
 const sample=(a,b)=>hash169(mod(a,period)*113+mod(b,period)*17,period);
 return (sample(ix,iy)*(1-u)+sample(ix+1,iy)*u)*(1-v)+(sample(ix,iy+1)*(1-u)+sample(ix+1,iy+1)*u)*v;
}
export function cloudData170(size=128){
 const a=new Uint8Array(size*size*4);
 for(let j=0;j<size;j++)for(let i=0;i<size;i++){
  const x=i/size,y=j/size,n=noise(x*8,y*8,8)*.56+noise(x*16,y*16,16)*.28+noise(x*32,y*32,32)*.16;
  const k=(j*size+i)*4;a[k]=Math.round(n*255);a[k+1]=Math.round(noise(x*5,y*5,5)*255);a[k+2]=255;a[k+3]=255;
 }
 return a;
}
export function cloudTexture170(){
 const t=new THREE.DataTexture(cloudData170(),128,128,THREE.RGBAFormat);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.magFilter=THREE.LinearFilter;t.minFilter=THREE.LinearMipMapLinearFilter;t.generateMipmaps=true;t.needsUpdate=true;return t;
}
// No post processing, screen-space reflection or added render pass. Replace
// per-pixel trigonometric noise with a small periodic cloud texture.
export const skyFragment170=`
uniform vec3 top;uniform vec3 bot;uniform float day;uniform float cloud;uniform float economy;uniform float clock;
uniform vec3 visualSun170;uniform float twilight170;uniform sampler2D cloudMap170;
varying float h;varying vec3 vDir;
void main(){
 vec3 d=normalize(vDir);vec3 s=normalize(visualSun170);
 float altitude=max(0.,d.y),angle=max(0.,dot(d,s));
 // Atmospheric palette with a clear blue zenith and a softly illuminated
 // horizon. One cloud lookup on the economy tier, two on higher tiers.
 float warm=twilight170*(1.-smoothstep(.50,.98,cloud));
 vec3 horizon=mix(bot,vec3(.78,.32,.115),warm*.24);
 vec3 zenith=mix(top,vec3(.055,.25,.51),day*(1.-warm)*.18);
 vec3 col=mix(horizon,zenith,smoothstep(-.025,.85,d.y));
 float horizonGlow=pow(max(0.,1.-abs(d.y)),8.);
 col+=vec3(.035,.022,.012)*horizonGlow*(1.-day);
 col+=vec3(.28,.12,.043)*pow(angle,7.)*warm*horizonGlow;
 // High cirrus and lower cumulus share the same periodic two-channel atlas.
 // Broad cloud masses and sunlit rims remain visible from ground cameras.
 vec2 uv=d.xz/(max(.10,d.y)+.23)*vec2(.31,.25)+vec2(clock*.00095,clock*.00045);
 vec2 tex=texture2D(cloudMap170,uv).rg;
 float n=tex.r;
 if(economy<.5){vec2 fine=texture2D(cloudMap170,uv*1.84+vec2(.11,.37)-vec2(clock*.0003,0.)).rg;n=mix(n,fine.r,.23);}
 float edge=.62-cloud*.27;
 float cover=smoothstep(edge,edge+.16,n)*smoothstep(.015,.21,altitude);
 float rim=smoothstep(edge-.025,edge+.035,n)*(1.-smoothstep(edge+.035,edge+.12,n));
 float cirrus=smoothstep(.70,.91,tex.g)*smoothstep(.05,.43,altitude)*(1.-cloud*.45);
 vec3 cloudShadow=mix(vec3(.065,.09,.14),vec3(.37,.44,.52),day);
 vec3 cloudLight=mix(vec3(.21,.26,.34),vec3(.95,.96,.92),day);
 cloudLight=mix(cloudLight,vec3(1.,.53,.27),warm*(.38+.56*angle));
 vec3 cloudColor=mix(cloudShadow,cloudLight,smoothstep(edge+.01,edge+.23,n+tex.g*.10));
 cloudColor+=vec3(.17,.13,.075)*rim*day*(.35+.65*angle);
 col=mix(col,cloudLight,cirrus*.19*day);
 col=mix(col,cloudColor,cover*(.42+.58*day));
 col=mix(col,mix(vec3(.053,.075,.11),vec3(.49,.54,.57),day),smoothstep(.52,.95,cloud)*.30);
 float clearSun=day*(1.-smoothstep(.45,.96,cloud))*(1.-cover*.80);
 col+=vec3(1.,.72,.38)*(pow(angle,28.)*.18+pow(angle,110.)*.24+smoothstep(.9987,.99955,angle)*1.8)*clearSun;
 gl_FragColor=vec4(col,1.);
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
}`;
export function cinematicTime170(t){
 t=((t%1)+1)%1;const solar=Math.sin((t-.25)*Math.PI*2);
 const twilight=Math.max(0,1-Math.abs(solar)/.48);
 return {twilight,solar};
}
// Architecture is selected by location rather than recycled chunk order.
// Material IDs refer to the existing ten shared façade textures.
const styles={modern:[9,9,1,7,9,0],commercial:[9,8,1,6,9,4],residential:[3,4,0,7,2,8],market:[2,6,8,4,0,3],transit:[1,8,0,6,9,7],civic:[0,8,7,1,4,3],heritage:[6,2,4,8,3,0],mixed:[0,2,9,3,8,6]};
export function architecture170(z,n,baseHeight){
 const d=districtAt163(z),style=styles[d.profile]??styles.mixed;
 const r=hash169(n,170),r2=hash169(n,171),facade=style[Math.floor(r*style.length)];
 const high=['modern','commercial'].includes(d.profile);
 return {profile:d.profile,facade,height:baseHeight*(high?(r2>.73?1.42:.91+r2*.28):.87+r2*.30),width:10.2+r*2.7,depth:9+hash169(n,172)*7,roof:high?(r>.62?'crown':'flat'):r>.70?'terrace':r>.4?'canopy':'flat',balcony:!high&&d.profile!=='transit'&&r>.15};
}

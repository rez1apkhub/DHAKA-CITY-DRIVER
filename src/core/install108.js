// Browser-managed PWA installation; never modify the game save.
export function createInstall108(win, onChange=()=>{}) {
  const key='dcd-pwa-installed108';
  const modes=['standalone','fullscreen','minimal-ui','window-controls-overlay'].map(m=>win.matchMedia?.(`(display-mode: ${m})`)).filter(Boolean);
  let prompt=null, busy=false, installed=false;
  const native=()=>win.location?.hostname==='appassets.androidplatform.net'||win.navigator?.standalone===true||modes.some(m=>m.matches);
  const saved=()=>{try{return win.localStorage.getItem(key)==='1';}catch{return false;}};
  const remember=()=>{installed=true;try{win.localStorage.setItem(key,'1');}catch{}};
  const visible=()=>!native()&&!installed&&(!!prompt||!saved());
  win.addEventListener('beforeinstallprompt',e=>{e.preventDefault();prompt=e;installed=false;try{win.localStorage.removeItem(key);}catch{}onChange();});
  win.addEventListener('appinstalled',()=>{prompt=null;remember();onChange();});
  for(const m of modes)m.addEventListener?.('change',()=>{if(native())remember();onChange();});
  if(native())remember();
  async function install(){
    if(!visible()||busy)return 'ignored';
    if(!prompt)return 'help';
    const event=prompt;prompt=null;busy=true;onChange();
    try{await event.prompt();const choice=await event.userChoice;if(choice?.outcome==='accepted'){remember();return 'accepted';}return 'dismissed';}
    catch{return 'help';}finally{busy=false;onChange();}
  }
  return {visible,install,isBusy:()=>busy};
}

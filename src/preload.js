const {contextBridge,ipcRenderer}=require('electron');
contextBridge.exposeInMainWorld('mactroll',{
 systemInfo:()=>ipcRenderer.invoke('system:info'),
 getSettings:()=>ipcRenderer.invoke('settings:get'),
 setPairPin:pin=>ipcRenderer.invoke('settings:set-pin',pin),
 setStopCode:code=>ipcRenderer.invoke('settings:set-stop-code',code),
 revoke:()=>ipcRenderer.invoke('settings:revoke'),
 stopLocal:()=>ipcRenderer.invoke('scene:stop-local'),
 connect:args=>ipcRenderer.invoke('controller:connect',args),
 sendScene:scene=>ipcRenderer.invoke('controller:send-scene',scene),
 stopRemote:()=>ipcRenderer.invoke('controller:stop'),
 openDataFolder:()=>ipcRenderer.invoke('app:open-data'),
 onStatus:callback=>ipcRenderer.on('connection:status',(_,data)=>callback(data)),
 onScene:callback=>ipcRenderer.on('scene:data',(_,data)=>callback(data))
});

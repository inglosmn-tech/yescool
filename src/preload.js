const {contextBridge,ipcRenderer}=require('electron');
contextBridge.exposeInMainWorld('mactroll',{
 systemInfo:()=>ipcRenderer.invoke('system:info'),
 getSettings:()=>ipcRenderer.invoke('settings:get'),
 setStopCode:(code)=>ipcRenderer.invoke('settings:set-stop-code',code),
 previewScene:(scene)=>ipcRenderer.invoke('scene:preview',scene),
 openDataFolder:()=>ipcRenderer.invoke('app:open-data')
});

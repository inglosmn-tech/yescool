const { app, BrowserWindow, ipcMain, dialog, shell } = require('electron');
const os = require('os');
const path = require('path');
const fs = require('fs');
let mainWindow;
const stateDir = path.join(app.getPath('userData'), 'mactroll');
const settingsPath = path.join(stateDir, 'settings.json');
function loadSettings(){ try { return JSON.parse(fs.readFileSync(settingsPath,'utf8')); } catch { return { trustedControllers: [], stopCode: '250101' }; } }
function saveSettings(s){ fs.mkdirSync(stateDir,{recursive:true}); fs.writeFileSync(settingsPath,JSON.stringify(s,null,2)); }
function createWindow(){
  mainWindow = new BrowserWindow({width:1180,height:780,minWidth:900,minHeight:620,backgroundColor:'#0b1020',title:'MacTroll',webPreferences:{preload:path.join(__dirname,'preload.js'),contextIsolation:true,nodeIntegration:false,sandbox:true}});
  mainWindow.loadFile(path.join(__dirname,'index.html'));
}
app.whenReady().then(()=>{createWindow();app.on('activate',()=>{if(BrowserWindow.getAllWindows().length===0)createWindow();});});
app.on('window-all-closed',()=>{if(process.platform!=='darwin')app.quit();});
ipcMain.handle('system:info',()=>({platform:process.platform,hostname:os.hostname(),version:app.getVersion()}));
ipcMain.handle('settings:get',()=>loadSettings());
ipcMain.handle('settings:set-stop-code',(_,code)=>{if(typeof code!=='string'||code.length<4||code.length>32)throw new Error('Stop code must be 4–32 characters');const s=loadSettings();s.stopCode=code;saveSettings(s);return true;});
ipcMain.handle('scene:preview',(_,scene)=>{if(!scene||typeof scene.title!=='string')throw new Error('Invalid scene');const preview=new BrowserWindow({fullscreen:true,alwaysOnTop:true,backgroundColor:'#10182c',webPreferences:{preload:path.join(__dirname,'preload.js'),contextIsolation:true,nodeIntegration:false,sandbox:true}});preview.loadFile(path.join(__dirname,'scene.html'),{query:{title:scene.title,message:String(scene.message||''),theme:String(scene.theme||'midnight')}});return true;});
ipcMain.handle('app:open-data',()=>shell.openPath(stateDir));

const {app,BrowserWindow,ipcMain,dialog,shell}=require('electron');
const os=require('os'),path=require('path'),fs=require('fs'),crypto=require('crypto');
const WebSocket=require('ws');
const PORT=47821, MAX_MEDIA=18*1024*1024;
let mainWindow,sceneWindow,server,controllerSocket;
const stateDir=path.join(app.getPath('userData'),'mactroll'),settingsPath=path.join(stateDir,'settings.json');
function settings(){try{return JSON.parse(fs.readFileSync(settingsPath,'utf8'));}catch{return {pairPin:'250101',trustedToken:'',trustedController:'',stopCode:'250101'};}}
function save(s){fs.mkdirSync(stateDir,{recursive:true});fs.writeFileSync(settingsPath,JSON.stringify(s,null,2));}
function sendStatus(status,detail=''){if(mainWindow&&!mainWindow.isDestroyed())mainWindow.webContents.send('connection:status',{status,detail});}
function openScene(scene){
  if(!scene||typeof scene!=='object')return;
  if(scene.image&&scene.image.length>MAX_MEDIA)throw new Error('Image is too large (18 MB maximum).');
  if(scene.audio&&scene.audio.length>MAX_MEDIA)throw new Error('Audio is too large (18 MB maximum).');
  if(sceneWindow&&!sceneWindow.isDestroyed())sceneWindow.close();
  sceneWindow=new BrowserWindow({fullscreen:true,alwaysOnTop:true,backgroundColor:'#080d1b',title:'MacTroll Scene',webPreferences:{preload:path.join(__dirname,'preload.js'),contextIsolation:true,nodeIntegration:false,sandbox:true}});
  sceneWindow.loadFile(path.join(__dirname,'scene.html'));
  sceneWindow.webContents.once('did-finish-load',()=>sceneWindow&&!sceneWindow.isDestroyed()&&sceneWindow.webContents.send('scene:data',scene));
  sceneWindow.on('closed',()=>{sceneWindow=null;});
}
function stopScene(){if(sceneWindow&&!sceneWindow.isDestroyed())sceneWindow.close();sceneWindow=null;}
function startCompanionServer(){
  server=new WebSocket.Server({host:'0.0.0.0',port:PORT,maxPayload:MAX_MEDIA+1024*1024});
  server.on('connection',socket=>{
    let authenticated=false;
    socket.on('message',async raw=>{
      let msg;try{msg=JSON.parse(raw.toString());}catch{return;}
      if(msg.type==='pair'){
        const s=settings();
        if(String(msg.pin)!==String(s.pairPin)){socket.send(JSON.stringify({type:'error',message:'Incorrect pairing PIN.'}));return;}
        const answer=await dialog.showMessageBox(mainWindow,{type:'question',buttons:['Approve controller','Deny'],defaultId:1,cancelId:1,title:'MacTroll pairing request',message:'Allow this Windows controller to send prank scenes to this Mac?',detail:'Only approve if you are expecting this request. You can revoke access at any time.'});
        if(answer.response!==0){socket.send(JSON.stringify({type:'error',message:'Pairing declined on the Mac.'}));socket.close();return;}
        s.trustedToken=crypto.randomBytes(32).toString('hex');s.trustedController=String(msg.device||'Windows controller').slice(0,80);save(s);
        authenticated=true;socket.send(JSON.stringify({type:'paired',token:s.trustedToken,device:os.hostname()}));sendStatus('connected',s.trustedController);return;
      }
      if(msg.type==='auth'){
        const s=settings();
        if(s.trustedToken&&msg.token===s.trustedToken){authenticated=true;socket.send(JSON.stringify({type:'authenticated',device:os.hostname()}));sendStatus('connected',s.trustedController||'Trusted controller');}
        else {socket.send(JSON.stringify({type:'error',message:'This controller is not trusted. Pair again on the Mac.'}));socket.close();}
        return;
      }
      if(!authenticated){socket.close();return;}
      if(msg.type==='scene'){try{openScene(msg.scene);socket.send(JSON.stringify({type:'ack',action:'scene'}));}catch(e){socket.send(JSON.stringify({type:'error',message:e.message}));}}
      if(msg.type==='stop'){stopScene();socket.send(JSON.stringify({type:'ack',action:'stop'}));}
      if(msg.type==='revoke'){const s=settings();s.trustedToken='';s.trustedController='';save(s);stopScene();socket.send(JSON.stringify({type:'ack',action:'revoke'}));socket.close();sendStatus('unpaired');}
    });
    socket.on('close',()=>{if(controllerSocket===socket)controllerSocket=null;sendStatus('disconnected');});
    socket.on('error',()=>sendStatus('disconnected'));
  });
  server.on('listening',()=>sendStatus('waiting',localAddresses().join(', ')+' · Port '+PORT));
  server.on('error',e=>sendStatus('error',e.message));
}
function localAddresses(){const out=[];for(const list of Object.values(os.networkInterfaces()))for(const n of list||[])if(n.family==='IPv4'&&!n.internal)out.push(n.address);return out;}
function createWindow(){
  mainWindow=new BrowserWindow({width:1320,height:860,minWidth:1000,minHeight:700,backgroundColor:'#090e1b',title:'MacTroll',webPreferences:{preload:path.join(__dirname,'preload.js'),contextIsolation:true,nodeIntegration:false,sandbox:true}});
  mainWindow.loadFile(path.join(__dirname,'index.html'));
}
app.whenReady().then(()=>{createWindow();if(process.platform==='darwin')startCompanionServer();});
app.on('window-all-closed',()=>{if(process.platform!=='darwin')app.quit();});
app.on('before-quit',()=>{stopScene();if(server)server.close();if(controllerSocket)controllerSocket.close();});
ipcMain.handle('system:info',()=>({platform:process.platform,hostname:os.hostname(),version:app.getVersion(),addresses:localAddresses(),port:PORT}));
ipcMain.handle('settings:get',()=>{const s=settings();return {pairPin:s.pairPin,hasTrusted:!!s.trustedToken,controller:s.trustedController,stopCode:s.stopCode};});
ipcMain.handle('settings:set-pin',(_,pin)=>{if(!/^\d{6}$/.test(String(pin)))throw new Error('PIN must be exactly 6 digits.');const s=settings();s.pairPin=String(pin);save(s);return true;});
ipcMain.handle('settings:revoke',()=>{const s=settings();s.trustedToken='';s.trustedController='';save(s);stopScene();if(controllerSocket)controllerSocket.close();sendStatus('unpaired');return true;});
ipcMain.handle('settings:set-stop-code',(_,code)=>{if(typeof code!=='string'||code.length<4||code.length>32)throw new Error('Stop code must be 4–32 characters');const s=settings();s.stopCode=code;save(s);return true;});
ipcMain.handle('scene:stop-local',()=>{stopScene();return true;});
ipcMain.handle('controller:connect',(_,args)=>new Promise((resolve,reject)=>{
  if(process.platform==='darwin')return reject(new Error('Use the Windows controller to connect to a Mac companion.'));
  if(!args||!/^[\d.]+$/.test(args.host))return reject(new Error('Enter the Mac IPv4 address.'));
  if(controllerSocket)controllerSocket.close();
  sendStatus('connecting','Connecting to '+args.host);
  const ws=new WebSocket('ws://'+args.host+':'+PORT,{maxPayload:MAX_MEDIA+1024*1024});controllerSocket=ws;
  const timer=setTimeout(()=>{ws.terminate();reject(new Error('Connection timed out. Check both devices are on the same Wi-Fi and allow MacTroll through the Mac firewall.'));},9000);
  ws.once('open',()=>{const s=settings();if(s.controllerToken)ws.send(JSON.stringify({type:'auth',token:s.controllerToken}));else ws.send(JSON.stringify({type:'pair',pin:String(args.pin||''),device:os.hostname()}));});
  ws.on('message',raw=>{let m;try{m=JSON.parse(raw.toString());}catch{return;}
    if(m.type==='paired'){const s=settings();s.controllerToken=m.token;s.pairedMac=m.device;save(s);clearTimeout(timer);sendStatus('connected',m.device);resolve({ok:true,device:m.device});}
    if(m.type==='authenticated'){clearTimeout(timer);sendStatus('connected',m.device);resolve({ok:true,device:m.device});}
    if(m.type==='error'){clearTimeout(timer);sendStatus('error',m.message);reject(new Error(m.message));}
    if(m.type==='ack')sendStatus('connected','Last action acknowledged: '+m.action);
  });
  ws.on('error',e=>{clearTimeout(timer);sendStatus('error',e.message);reject(e);});
  ws.on('close',()=>sendStatus('disconnected'));
}));
ipcMain.handle('controller:send-scene',(_,scene)=>{if(!controllerSocket||controllerSocket.readyState!==WebSocket.OPEN)throw new Error('Connect to the Mac first.');if(process.platform==='darwin')throw new Error('Pranks can only be sent from the Windows controller.');controllerSocket.send(JSON.stringify({type:'scene',scene}));return true;});
ipcMain.handle('controller:stop',()=>{if(controllerSocket&&controllerSocket.readyState===WebSocket.OPEN)controllerSocket.send(JSON.stringify({type:'stop'}));else throw new Error('Mac is not connected.');return true;});
ipcMain.handle('app:open-data',()=>shell.openPath(stateDir));

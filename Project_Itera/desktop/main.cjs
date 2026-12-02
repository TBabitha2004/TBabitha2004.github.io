const {app,BrowserWindow,Tray,Menu,nativeImage,ipcMain,protocol,net}=require('electron');
const path=require('node:path');
const {pathToFileURL}=require('node:url');
protocol.registerSchemesAsPrivileged([{scheme:'itera',privileges:{standard:true,secure:true,supportFetchAPI:true,corsEnabled:true}}]);
let main,widget,tray;
const frontend=()=>app.isPackaged?path.join(process.resourcesPath,'frontend'):path.join(__dirname,'../frontend');
app.whenReady().then(()=>{
 protocol.handle('itera',request=>{const url=new URL(request.url);const allowed=new Set(['index.html','style.css','app.js','scheduler.js','notes.js','cloud.js','sync-ui.js','manifest.json','icon.svg','sw.js']);const name=url.pathname.slice(1);if(url.hostname!=='local'||!allowed.has(name))return new Response('Not found',{status:404});return net.fetch(pathToFileURL(path.join(frontend(),name)).href);});
 const opts={webPreferences:{contextIsolation:true,nodeIntegration:false,sandbox:true,backgroundThrottling:false,preload:path.join(__dirname,'preload.cjs')}};
 main=new BrowserWindow({...opts,width:950,height:800});main.loadURL('itera://local/index.html'); for(const w of [main]){w.webContents.setWindowOpenHandler(({url})=>{if(/^https:\/\//i.test(url))require('electron').shell.openExternal(url);return {action:'deny'};});w.webContents.on('will-navigate',(e,url)=>{if(url!==w.webContents.getURL())e.preventDefault();});}
 widget=new BrowserWindow({...opts,width:340,height:480,frame:false,transparent:true,alwaysOnTop:true,skipTaskbar:true,show:false});widget.loadFile(path.join(__dirname,'widget.html'));
 const icon=nativeImage.createFromDataURL('data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+jRZkAAAAASUVORK5CYII=');
 tray=new Tray(icon.resize({width:16,height:16}));tray.setToolTip('Itera');tray.setContextMenu(Menu.buildFromTemplate([{label:'Open Itera',click:()=>main.show()},{label:'Toggle checklist',click:()=>widget.isVisible()?widget.hide():widget.show()},{label:'Quit',click:()=>{app.quitting=true;app.quit();}}]));tray.on('click',()=>widget.isVisible()?widget.hide():widget.show());
 for(const w of [main,widget])w.on('close',e=>{if(!app.quitting){e.preventDefault();w.hide();}});
 ipcMain.on('itera-notify',(e,data)=>{if(e.sender===main.webContents&&typeof data?.title==='string'&&typeof data?.body==='string'){const {Notification}=require('electron');if(Notification.isSupported())new Notification({title:data.title.slice(0,100),body:data.body.slice(0,250)}).show();}});
 ipcMain.on('itera-snapshot',(e,data)=>{if(e.sender===main.webContents)widget.webContents.send('itera-snapshot',data);});
 ipcMain.on('itera-request',e=>{if(e.sender===widget.webContents)main.webContents.send('itera-request');});
 ipcMain.on('itera-complete',(e,id)=>{if(e.sender===widget.webContents)main.webContents.send('itera-complete',id);});
 ipcMain.on('itera-open',e=>{if(e.sender===widget.webContents)main.show();});
});app.on('before-quit',()=>app.quitting=true);

// Opciones para abrir el navegador de las pruebas: el Chromium de Playwright si está instalado; si no, el Chrome o
// Chromium del sistema (CHROME=/ruta para elegir otro). Las pruebas no se conectan a internet: todo sale de localhost.
const fs=require("fs");
module.exports=()=>{try{const p=require("playwright").chromium.executablePath();if(p&&fs.existsSync(p))return {}}catch(_){}
  const c=[process.env.CHROME,"/usr/bin/google-chrome","/usr/bin/chromium","/usr/bin/chromium-browser","/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"].find(x=>x&&fs.existsSync(x));
  return c?{executablePath:c}:{}};

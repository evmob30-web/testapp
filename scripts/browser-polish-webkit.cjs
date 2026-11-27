/* Native WebKit taps plus Pointer Event drag paths; physical iOS devices are not emulated hardware. */
const {webkit,devices}=require('playwright'),polish=require('./browser-polish.cjs'),{inputFor}=require('./browser-mobile-webkit.cjs');
async function run(browser,errors){
 for(const [label,name,profile]of [['iPhone','phone',{...devices['iPhone 13'],viewport:{width:390,height:844},screen:{width:390,height:844},deviceScaleFactor:1}],['iPad','tablet',{...devices['iPad (gen 7) landscape'],deviceScaleFactor:1}]]){
  const t=await polish.make(browser,errors,name,{version:1,classId:'mage',level:3,hp:115,mana:110,x:0,z:22,quest:5,kills:['boss']},{profile,inputFactory:inputFor});
  try{await polish.hudAndSettings(t);console.log('WebKit '+label+': native ability/settings/dialogue taps, Canvas art, masks/rings, walking NPC, actual outcomes and quality persistence passed');}catch(e){await t.page.screenshot({path:'/tmp/emberwild-polish-webkit-failure.png'}).catch(()=>{});throw e;}finally{await t.context.close();}
 }
}
module.exports={run};
if(require.main===module)(async()=>{const browser=await webkit.launch({headless:true,...(process.env.EMBERWILD_WEBKIT_PATH?{executablePath:process.env.EMBERWILD_WEBKIT_PATH}:{})}),errors=[];try{await run(browser,errors);console.log(JSON.stringify({errors}));if(errors.length)process.exitCode=1;}finally{await browser.close();}})().catch(e=>{console.error(e);process.exit(1);});

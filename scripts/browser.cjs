const fs=require('node:fs'),path=require('node:path'),{pathToFileURL}=require('node:url');
const {chromium}=require('playwright');
const root=path.resolve(__dirname,'..'),out=path.join(root,'docs/evidence',process.env.MXH_EVIDENCE||'');
fs.mkdirSync(out,{recursive:true});
async function open(original=false,opts={}) {
 const browser=await chromium.launch({channel:process.env.MXH_BROWSER||'chrome',args:['--disable-background-timer-throttling']});
 const page=await browser.newPage({viewport:{width:1280,height:800},...opts});
 const errors=[];
 page.on('pageerror',e=>{console.error(e);errors.push(e.message)});
 page.on('console',m=>{if(m.type()==='error'&&!m.text().startsWith('Failed to load resource')){errors.push(m.text());console.error(m.text().slice(0,180))}});
 await page.route('https://**/*',r=>r.abort());
 const url=pathToFileURL(path.join(original?path.resolve(root,'../mago-x-hordas-original'):root,'index.html')).href;
 await page.goto(url);
 const ev=code=>page.evaluate(code);
 const shot=name=>page.screenshot({path:path.join(out,name+'.jpg'),quality:91});
 const start=(id='mage',mode=1)=>ev(`_selMode=${mode};_selDiff="medium";selectedClass.p1="${id}";selectedClass.p2="archer";bossRushMode=false;beginGame();clearTimeout(campaignChapterTimer);finishCampaignChapter(CAMPAIGN_CHAPTERS[1],campaignChapterToken);true`);
 return {browser,page,errors,ev,shot,start,url};
}
module.exports={open,out,root};
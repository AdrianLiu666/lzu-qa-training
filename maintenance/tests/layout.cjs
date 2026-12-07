const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
const assert=require('node:assert/strict');const path=require('node:path');const {pathToFileURL}=require('node:url');
(async()=>{const browser=await chromium.launch({headless:true,...(process.env.CHROME_PATH?{executablePath:process.env.CHROME_PATH}:{})});const page=await browser.newPage({viewport:{width:1440,height:900},offline:true});const errors=[];page.on('pageerror',e=>errors.push(e.message));const root=path.resolve(__dirname,'../../05-离线网页');const open=async name=>{const [file,anchor]=name.split('#');await page.goto(pathToFileURL(path.join(root,file)).href+(anchor?'#'+anchor:''))};
for(const width of [390,768,1024,1440]){await page.setViewportSize({width,height:900});for(const file of ['index.html','week1.html','week2.html','week3.html','week4.html','week5.html','week2-quiz.html','week4-quiz.html','week5-quiz.html','resources.html#templates']){await open(file);assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2),`${width}: ${file}`)}}
for(const width of [390,801,1024,1280,1440]){
 await page.setViewportSize({width,height:780});
 for(const week of [1,2]){
  await open(`week${week}.html#w${week}-p2`);
  const schedule=page.locator('.active .schedule-example');
  await schedule.waitFor();
  assert.ok(await schedule.evaluate(e=>e.scrollWidth<=e.clientWidth+1),`schedule overflow: ${week}, ${width}`);
  if(week===1){
   const lines=await schedule.locator('td[data-label="课程"],td[data-label="主要内容"]').evaluateAll(cells=>cells.map(cell=>{
    const range=new Range();range.selectNodeContents(cell);
    return new Set([...range.getClientRects()].filter(r=>r.width).map(r=>Math.round(r.top))).size;
   }));
   assert.deepEqual([lines[0],lines[2],lines[4]],[1,1,1],`course title split: ${width}`);
   if(width>=1280)assert.equal(lines[3],3,'Session 1 should display three topic groups');
  }
 }
}
await page.setViewportSize({width:1440,height:900});await open('resources.html#templates');
const table=page.locator('#templates .wide-table').filter({hasText:'CaseID'}).first();assert.equal(await table.locator('th').count(),9);assert.equal(await page.locator('#templates h1').count(),0);assert.ok(await table.evaluate(e=>e.scrollWidth>e.clientWidth));await table.focus();await page.keyboard.press('ArrowRight');await page.waitForFunction(()=>[...document.querySelectorAll('#templates .wide-table')].some(e=>e.textContent.includes('CaseID')&&e.scrollLeft>0));await table.evaluate(e=>e.scrollLeft=0);await page.screenshot({path:'/tmp/qa-template-desktop.png'});
await page.setViewportSize({width:390,height:844});await open('resources.html#templates');await page.reload();await page.locator('#templates').scrollIntoViewIfNeeded();await page.locator('#templates .wide-table').evaluateAll(items=>items.forEach(e=>e.scrollLeft=0));await page.screenshot({path:'/tmp/qa-template-mobile.png'});await page.emulateMedia({media:'print'});assert.equal(await page.locator('.workspace-nav:visible').count(),0);for(const region of await page.locator('#templates .table-scroll').all()) assert.ok(await region.evaluate(e=>e.scrollWidth<=e.clientWidth+2));assert.deepEqual(errors,[]);await page.emulateMedia({media:'screen'});
for(const [width,height] of [[900,600],[1024,768],[1440,900],[1920,1080]]){
 await page.setViewportSize({width,height});await open('week1.html#w1-p5');
 await page.evaluate(()=>window.scrollTo(0,document.documentElement.scrollHeight));
 const sidebar=await page.locator('.sidebar').evaluate(e=>({top:e.getBoundingClientRect().top,bottom:e.getBoundingClientRect().bottom,height:innerHeight,lane:getComputedStyle(e.parentElement,'::before').backgroundColor}));
 assert.ok(sidebar.top<=1&&sidebar.bottom>=height-1,`directory leaves a viewport gap: ${JSON.stringify(sidebar)}`);
 assert.notEqual(sidebar.lane,'rgba(0, 0, 0, 0)','directory background must continue down the full document');
 const scrollY=await page.evaluate(()=>window.scrollY);await page.locator('.sidebar').evaluate(e=>{e.scrollTop=e.scrollHeight});assert.equal(await page.evaluate(()=>window.scrollY),scrollY,'directory scrolling must not move the lesson');
}
await page.screenshot({path:'/tmp/qa-sidebar-long-page-fixed.png'});
console.log('Layout checks passed: four viewport widths, nine-column scrolling, keyboard access, print fit and long-page directory coverage.');await browser.close()})().catch(e=>{console.error(e);process.exit(1)});

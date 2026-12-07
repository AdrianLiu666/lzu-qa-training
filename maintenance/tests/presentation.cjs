const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
const assert=require('node:assert/strict');
const {pathToFileURL}=require('node:url');const path=require('node:path');
(async()=>{
 const browser=await chromium.launch({headless:true,...(process.env.CHROME_PATH?{executablePath:process.env.CHROME_PATH}:{})});
 try{
 const page=await browser.newPage({offline:true});const errors=[];page.on('pageerror',e=>errors.push(e.message));let checked=0;
 for(const [width,height] of [[390,844],[768,900],[900,600],[1024,768],[1280,720],[1440,900],[1920,1080]]){
  await page.setViewportSize({width,height});
  for(let week=1;week<=5;week++){
   await page.goto(pathToFileURL(path.resolve(__dirname,`../../05-离线网页/week${week}.html`)).href);
   const result=await page.evaluate(async()=>{
    const slides=window.QA_COURSE.weeks.find(w=>w.number===Number(document.body.dataset.week)).slides;const issues=[];
    for(const slide of slides){
     location.hash=slide.id;await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));
     const active=document.querySelector('.slide.active');
     if(active?.id!==slide.id){issues.push(slide.id+': navigation');continue;}
     if(document.documentElement.scrollWidth>innerWidth+2)issues.push(slide.id+': document overflow');
     if(active.scrollWidth>active.clientWidth+2)issues.push(slide.id+': slide overflow');
     for(const image of active.querySelectorAll('img')){await image.decode();const box=image.getBoundingClientRect(),parent=active.getBoundingClientRect();if(box.right>parent.right+2||box.left<parent.left-2)issues.push(slide.id+': image overflow');}
     if(getComputedStyle(active.querySelector('.prose')||active).fontSize==='0px')issues.push(slide.id+': hidden content');
    }
    return {count:slides.length,issues};
   });
   checked+=result.count;assert.deepEqual(result.issues,[],`${width}x${height}, Week ${week}`);
  }
 }
 for(const [width,height] of [[1280,720],[1440,900],[1920,1080]]){
  await page.setViewportSize({width,height});await page.goto(pathToFileURL(path.resolve(__dirname,'../../05-离线网页/week1.html')).href+'#w1-p8');
  const career=page.locator('#w1-p8');await career.waitFor({state:'visible'});
  const bottom=await page.locator('.deck-footer').evaluate(e=>e.getBoundingClientRect().bottom);assert.ok(bottom<=height+2,`Career slide should fit one screen at ${width}x${height}: ${bottom}`);
  await page.screenshot({path:`/tmp/qa-career-fit-${width}.png`});
 }
 assert.deepEqual(errors,[]);console.log(`Presentation checks passed: ${checked} slide/viewport combinations, seven window sizes, all five weeks; career slide fits three desktop sizes.`);
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exit(1)});

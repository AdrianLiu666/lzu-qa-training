import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';

const {marked}=await import(process.env.MARKED_MODULE || 'marked');
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'../../05-离线网页');
const sourceRoot=path.resolve(root,'..');
const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const resourceSpecs=[
 {id:'scheme',title:'五周实施方案',file:'01-培训安排/测试培训方案.md'},
 {id:'schedule',title:'15 场带教安排',file:'01-培训安排/测试每周带教安排.md'},
 {id:'scoring',title:'测试考核评分标准',file:'02-考核标准/测试考核评分标准.md'},
 {id:'templates',title:'测试计划、用例、Bug与报告模板',file:'04-配套材料/计划用例与报告模板.md'},
 {id:'tools',title:'环境、云效与日志操作参考',file:'04-配套材料/云效日志与工具参考.md'},
 {id:'outline',title:'测试考核标准大纲',file:'02-考核标准/测试考核标准大纲.md'},
 {id:'login',title:'登录六维度与测试方法示例',file:'04-配套材料/选学-登录测试方法示例.md'},
 {id:'cases',title:'十五场演示与练习卡',file:'04-配套材料/十五场演示与练习卡.md'},
 {id:'pr',title:'测试提测、执行与复测闭环',file:'04-配套材料/测试流程与模拟案例.md'},
 {id:'mentor',title:'讲师准备与考核执行',file:'04-配套材料/讲师准备与考核执行.md'},
 {id:'terms',title:'术语与阅读说明',file:'04-配套材料/术语与阅读说明.md'},
 {id:'user-prd',title:'用户需求快照：授课前确认规则与版本',file:'maintenance/snapshots/user-service/PRD.md'}
];
const resourceTargets=new Map(resourceSpecs.map(r=>[path.resolve(sourceRoot,r.file),r.id]));
resourceTargets.set(path.resolve(sourceRoot,'01-培训安排/测试培训大纲.md'),'scheme');
const externalLinkTargets=new Map([[path.resolve(sourceRoot,'README.md'),'resources.html']]);
const weekLinkTargets=new Map([
 ['03-每周课件/第1周-基础培训与完整闭环.md','week1.html'],
 ['03-每周课件/第2周-项目测试启动与独立记录.md','week2.html'],
 ['03-每周课件/第3周-持续测试、缺陷验证与回归.md','week3.html'],
 ['03-每周课件/第4周-项目测试、复测与回归实践.md','week4.html'],
 ['03-每周课件/第5周-测试报告、质量判断与复盘.md','week5.html'],
].map(([file,page])=>[path.resolve(sourceRoot,file),page]));
const definition=JSON.parse(fs.readFileSync(path.resolve(path.dirname(fileURLToPath(import.meta.url)),'../course-definition.json'),'utf8'));
const definitions=definition.weeks;

function rewriteLinks(rendered,baseDir){
 return rendered.replace(/href="([^"]+)"/g,(whole,href)=>{
  if(/^(?:https?:|mailto:|#)/.test(href))return whole;
  const [pathname,anchor='']=href.split('#');
  if(!pathname)return whole;
  const target=path.resolve(baseDir,decodeURIComponent(pathname));
  const external=externalLinkTargets.get(target);
  if(external)return `href="${external}${anchor?`#${anchor}`:''}"`;
  const weekPage=weekLinkTargets.get(target);
  if(weekPage)return `href="${weekPage}${anchor?`#${anchor}`:''}"`;
  const resourceId=resourceTargets.get(target);
  if(resourceId)return `href="resources.html#${resourceId}"`;
  if(target.startsWith(root+path.sep)&&fs.existsSync(target)){
   const relative=path.relative(root,target).split(path.sep).join('/');
   return `href="${relative}${anchor?`#${anchor}`:''}"`;
  }
  return whole;
 });
}
function html(markdown,baseDir=sourceRoot){
 return rewriteLinks(marked.parse(markdown,{gfm:true,breaks:false}),baseDir);
}
function chunks(markdown){
 const tokens=marked.lexer(markdown);let parts=[],current=[],size=0;
 const cost=t=>t.type==='space'?0:t.type==='code'?t.raw.length+40:t.type==='table'?t.raw.length+30:t.raw.length+16;
 for(const token of tokens){
  const weight=cost(token);
  if(size>0&&size+weight>340){parts.push(current.join(''));current=[];size=0;}
  current.push(token.raw);size+=weight;
 }
 if(current.join('').trim())parts.push(current.join(''));
 return parts.length?parts:[''];
}
for(const w of definitions){
 const raw=fs.readFileSync(path.join(sourceRoot,w.file),'utf8');
 const sections=[...raw.matchAll(/^## (.+)\n([\s\S]*?)(?=^## |$(?![\s\S]))/gm)].map(m=>({title:m[1],body:m[2]}));
 w.slides=[];
 function add(title,body,extra={}){
  const slide={id:`w${w.number}-p${w.slides.length+1}`,title,html:html(body,path.dirname(path.resolve(sourceRoot,w.file))),notes:'请学员先说明判断依据；两人分别操作与核对，随后交换。根据学员的说明提供反馈，按配套模板记录。',session:'本周概览',type:'本周概览',...extra};
  w.slides.push(slide);return slide;
 }
 add(w.title,`## ${w.subtitle}\n\n${w.dates}\n\n${w.ai}\n\n本周成果：${w.outcome}\n\n${w.number===1?"本周使用模拟材料与云效练习项目，不依赖开发提测或可运行业务版本。":"课堂示范采用模拟材料；实际测试以提测、环境和数据就绪为前提，复测还须确认修复部署。"}\n\n阅读说明：Week表示周，Session表示课次；其他术语见[术语说明](../04-配套材料/术语与阅读说明.md)。`,{cover:true,notes:'用当前周的实际任务开场，说明三场安排、完成条件和安全边界。'});
 for(const section of sections){
  if(/^Session [123]/.test(section.title)){
   const session='S'+section.title.match(/^Session ([123])/)[1];
   const subsections=[...section.body.matchAll(/^### (.+)\n([\s\S]*?)(?=^### |$(?![\s\S]))/gm)];
   const time=section.body.split('###')[0].trim();
   for(const sub of subsections){
    const type=sub[1].trim(),parts=chunks(sub[2]);
    for(const [i,part]of parts.entries()){
     add(`${type}${parts.length>1?' · '+(i+1)+'/'+parts.length:''}`,part,{session,type,sessionTitle:section.title,time,notes:type==='掌握情况检查'?sub[2].replaceAll(/[*#]/g,''):`本场：${section.title}\n${time}\n先独立记录判断，再查看示范与证据。${type==='实践任务'?'每名学员独立完成本场任务；模拟记录须注明来源，实际业务操作须先具备环境、版本和数据条件。':'区分课堂案例与真实项目版本。'}`});
    }
    if(type==='操作示范')add('互动练习 · 判断与验证','本页为固定课堂模型，不调用真实业务接口，不作为项目测试证据。请先记录判断，再完成操作并说明依据。',{session,type:'互动演示',sessionTitle:section.title,lab:w.labs[Number(session[1])-1],notes:'请学员先记录判断，操作后说明与预期的差异。重置练习并调整一个条件后再次验证；所有结果均为课堂模拟。'});
   }
  }else{
   for(const [i,part]of chunks(section.body).entries())add(section.title+(i?' · 续':''),part,{type:section.title.includes('准备')?'课前准备':'学习目标',notes:'根据本页确认范围和准备条件；条件不足时记录阻塞或未执行，不能填写虚构结果。'});
  }
 }
 const refs=Object.fromEntries(['S1','S2','S3'].map(s=>[s,w.slides.find(x=>x.session===s&&x.type==='学习要点')?.id]));
 for(const q of w.quiz){if(!refs[q.session])throw new Error(`Week ${w.number} ${q.session} 缺少“学习要点”页`);q.reference=refs[q.session];}
 add('本周自测与学习回顾',`完成8道自测题，逐题阅读解析并复习对应课件。自测成绩仅用于复习，不作为最终评分依据。\n\n结合本周案例或实际任务说明一项判断及依据；导师调整一个条件后，重新判断并说明理由。`,{session:'本周自测',type:'自测',quizLink:true,notes:'学员先独立作答，提交后查看反馈。自测不替代实际操作，最终评分按应届生测试岗考核标准执行。'});
}
const resources=resourceSpecs.map(r=>{const raw=fs.readFileSync(path.resolve(sourceRoot,r.file),'utf8');return {...r,html:html(raw,path.dirname(path.resolve(sourceRoot,r.file)))};});
fs.writeFileSync(path.join(root,'assets/content.js'),'window.QA_COURSE = '+JSON.stringify({version:definition.version,weeks:definitions,resources},null,2)+';\n');
function shell(title,page,week=0){return `<!doctype html>\n<html lang="zh-CN" data-theme="paper"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>${esc(title)} · 测试五周课堂</title><link rel="stylesheet" href="assets/style.css"><script defer src="assets/content.js"></script><script defer src="assets/app.js"></script></head><body data-page="${page}" data-week="${week}"><a class="skip" href="#main">跳到内容</a><div id="app"></div><noscript>请启用 JavaScript。课程使用本地脚本，不需要网络。</noscript></body></html>\n`;}
fs.writeFileSync(path.join(root,'index.html'),shell('课程总目录','index'));
fs.writeFileSync(path.join(root,'resources.html'),shell('随课参考材料','resources'));
for(const w of definitions){fs.writeFileSync(path.join(root,`week${w.number}.html`),shell(`Week ${w.number} ${w.title}`,'deck',w.number));fs.writeFileSync(path.join(root,`week${w.number}-quiz.html`),shell(`Week ${w.number} 自测`,'quiz',w.number));}
console.log(definitions.map(w=>`Week ${w.number}: ${w.slides.length}讲页 / ${w.labs.length}互动 / ${w.quiz.length}题`).join('\n'));

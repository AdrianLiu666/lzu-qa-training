import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';

const {marked}=await import(process.env.MARKED_MODULE || 'marked');
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'../../05-离线网页');
const sourceRoot=path.resolve(root,'..');
const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const resourceSpecs=[
 {id:'diagrams',title:'测试入门教学图示',file:'04-配套材料/教学图示.md'},
 {id:'mall-login-prd',title:'商城登录教学需求文档',file:'04-配套材料/商城登录教学需求文档.md'},
 {id:'project',title:'项目需求与版本核对',file:'04-配套材料/项目需求与版本核对.md'},
 {id:'scheme',title:'五周实施方案',file:'01-培训安排/测试培训方案.md'},
 {id:'schedule',title:'每周带教安排',file:'01-培训安排/测试每周带教安排.md'},
 {id:'scoring',title:'测试考核评分标准',file:'02-考核标准/测试考核评分标准.md'},
 {id:'templates',title:'测试计划、用例、Bug与报告模板',file:'04-配套材料/计划用例与报告模板.md'},
 {id:'tools',title:'云效、接口实操与日志取证',file:'04-配套材料/云效日志与工具参考.md'},
 {id:'outline',title:'测试考核标准大纲',file:'02-考核标准/测试考核标准大纲.md'},
 {id:'login',title:'选学 · 登录测试方法（独立案例）',file:'04-配套材料/选学-登录测试方法示例.md'},
 {id:'cases',title:'逐周演示与练习卡',file:'04-配套材料/逐周演示与练习卡.md'},
 {id:'pr',title:'测试提测、执行与复测闭环',file:'04-配套材料/测试流程与模拟案例.md'},
 {id:'mentor',title:'讲师准备、评分记录与校准示例',file:'04-配套材料/讲师准备与考核执行.md'},
 {id:'terms',title:'术语与阅读说明',file:'04-配套材料/术语与阅读说明.md'},
 {id:'user-prd',title:'用户服务需求摘录（待评审）',file:'maintenance/snapshots/user-service/PRD.md'}
];
const resourceTargets=new Map(resourceSpecs.map(r=>[path.resolve(sourceRoot,r.file),r.id]));
resourceTargets.set(path.resolve(sourceRoot,'01-培训安排/测试培训大纲.md'),'scheme');
const externalLinkTargets=new Map([[path.resolve(sourceRoot,'README.md'),'resources.html']]);
const weekLinkTargets=new Map([
 ['03-每周课件/第1周-基础培训与完整闭环.md','week1.html'],
 ['03-每周课件/第2周-全项目用例编写与评审.md','week2.html'],
 ['03-每周课件/第3周-持续测试、缺陷验证与回归.md','week3.html'],
 ['03-每周课件/第4周-项目测试、复测与回归实践.md','week4.html'],
 ['03-每周课件/第5周-项目成果核验与考核.md','week5.html'],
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
  if(resourceId)return `href="resources.html#${anchor||resourceId}"`;
  if(target.startsWith(root+path.sep)&&fs.existsSync(target)){
   const relative=path.relative(root,target).split(path.sep).join('/');
   return `href="${relative}${anchor?`#${anchor}`:''}"`;
  }
  return whole;
 });
}
function html(markdown,baseDir=sourceRoot){
 return rewriteLinks(marked.parse(markdown,{gfm:true,breaks:false}),baseDir).replace(/src="([^"]+)"/g,(whole,src)=>{
  if(/^(?:https?:|data:)/.test(src))return whole;
  const target=path.resolve(baseDir,decodeURIComponent(src));
  if(!target.startsWith(root+path.sep)||!fs.existsSync(target))throw new Error('Missing local image: '+src);
  return `${target.includes(path.sep+'diagrams'+path.sep)?'class="teaching-diagram" ':''}src="${path.relative(root,target).split(path.sep).join('/')}"`;
 }).replace(/(<img class="teaching-diagram" src="([^"]+)"[^>]*>)/g, '<a href="$2" target="_blank" rel="noopener" title="打开图示原图">$1</a>');
}
const labTitles = {
 caseDesign:'正向、反向与边界场景', bugFields:'云效缺陷字段', closureFlow:'缺陷关闭条件',
 scopePlan:'测试计划与准备', toolsFlow:'不同实现的独立验证', executionStatus:'执行状态判断',
 realCaseReview:'用例覆盖与评审', bugQuality:'缺陷描述与严重等级', regressionChoice:'复测与回归范围',
 reportChange:'跨版本证据与报告更新', qualityGrade:'测试结论与上线建议', scoreReview:'评分依据与补练', conceptCheck:'风险判断'
};
for(const w of definitions){
 const raw=fs.readFileSync(path.join(sourceRoot,w.file),'utf8');
 const sections=[...raw.matchAll(/^## (.+)\n([\s\S]*?)(?=^## |$(?![\s\S]))/gm)].map(m=>({title:m[1],body:m[2]}));
 w.sessions=sections.filter(s=>/^Session \d+ /.test(s.title)).map(s=>'S'+s.title.match(/^Session (\d+)/)[1]);
 w.slides=[];
 function add(title,body,extra={}){
  const slide={id:`w${w.number}-p${w.slides.length+1}`,title,html:html(body,path.dirname(path.resolve(sourceRoot,w.file))),notes:'围绕本页主题核对任务、依据和交付要求。',session:'本周概览',type:'本周概览',...extra};
  if(/^S[123]$/.test(extra.session)||extra.session==='课程导读')slide.html='<div class="case-example">'+slide.html+'</div>';
  if(body.includes('课后作业：商城登录测试用例设计'))slide.html='<div class="homework-example">'+slide.html+'</div>';
  if(extra.type==='课程安排')slide.html='<div class="schedule-example">'+slide.html+'</div>';
  if(title.startsWith('测试计划：'))slide.html='<div class="plan-example">'+slide.html+'</div>';
  w.slides.push(slide);return slide;
 }
 const dateRanges=['12.7–12.13','12.14–12.20','12.21–12.27','12.28–1.3','1.4–1.8'];
 const overview = w.number===1
  ? ['课程导读：介绍测试岗位与项目协作。','Session 1：基础概念、测试方法、用例设计及回归测试。','Session 2：云效Bug提交规范、测试计划、查看日志及相关文档填写。']
  : sections.filter(s=>/^Session \d+ /.test(s.title)).map(s=>s.title.replace(/^(Session \d+) /,'$1：'));
 const outcomeLines=w.number===1
  ? ['手工用例、测试计划、云效Bug及日志与执行记录。','复测回归记录、测试日报、项目测试报告及复盘。','完整练习于课后完成。']
  : [w.outcome];
 add(w.title,`Week ${w.number}（${dateRanges[w.number-1]}）\n\n${overview.map(t=>'- '+t).join('\n')}\n\n本周成果\n\n${outcomeLines.map(t=>'- '+t).join('\n')}`,{cover:true,notes:'介绍本周任务与成果，具体课程时间见排课安排。'});
 for(const section of sections){
  if(section.title.startsWith('课程导读 ')){
   for(const sub of section.body.matchAll(/^### (.+)\n([\s\S]*?)(?=^### |$(?![\s\S]))/gm)){
    add(sub[1].trim(),sub[2].trim(),{session:'课程导读',type:'课程导读',sessionTitle:section.title,time:section.body.split('###')[0].trim(),notes:'导读20分钟：岗位与工作3分钟、协作流程与重点10分钟、发展路线及学习要求7分钟。'});
   }
  }else if(/^Session \d+ /.test(section.title)){
   const session='S'+section.title.match(/^Session (\d+)/)[1];
   const subsections=[...section.body.matchAll(/^### (.+)\n([\s\S]*?)(?=^### |$(?![\s\S]))/gm)];
   const time=section.body.split('###')[0].replace(/<\/?(?:u|strong)\b[^>]*>/g,'').replaceAll('**','').trim();
   for(const sub of subsections){
    const sectionType=sub[1].trim();
    if(['掌握情况检查','评价记录'].includes(sectionType))continue;
    const checkTitle=sectionType==='实践任务'?'掌握情况检查':sectionType==='学员准备'?'评价记录':null;
    const check=checkTitle?subsections.find(item=>item[1].trim()===checkTitle):null;
    const type=check?(sectionType==='实践任务'?'实践任务与检查':'材料准备与核验要求'):sectionType;
    const body=check?'### '+(sectionType==='实践任务'?'任务要求':'准备材料')+'\n\n'+sub[2].trim()+'\n\n### 检查要点\n\n'+check[2].trim():sub[2].trim();
    const note=check
     ? (w.number===5?'按正式评分标准记录证据、提示和核验结果。':'按本页检查要点核对个人成果，反馈时指出依据和具体修改。')
     : '请学员先说明判断依据，再对照示范。区分教学案例与本批项目的实际规则。';
    add(type,body,{session,type,sessionTitle:section.title,time,notes:[section.title,time,note].join('\n')});
    if(type==='操作示范'||type==='核验方法'||(w.number===1&&type==='修复验证：复测与回归记录')) for(const [labIndex,lab] of w.labs.entries()) {
     if(w.number===1&&lab==='closureFlow'&&type!=='修复验证：复测与回归记录')continue;
     if(w.number===1&&type==='修复验证：复测与回归记录'&&lab!=='closureFlow')continue;
     if((w.labSessions?.[labIndex] || 'S'+(labIndex+1))!==session)continue;
     add((w.number===5?'考前复习 · ':'互动练习 · ')+labTitles[lab],'本页为固定课堂模型，不调用真实业务接口，不作为项目测试证据。请先记录判断，再完成操作并说明依据。',{session,type:'互动演示',sessionTitle:section.title,lab,notes:'请学员先记录判断，操作后说明与预期的差异。重置练习并调整一个条件后再次验证；所有结果均为课堂模拟。'});
    }
   }
  }else{
   add(section.title,section.body,{type:/排课|安排/.test(section.title)?'课程安排':'课前准备',notes:'核对本页日期、授课安排与准备要求。'});
  }
 }
 // Session and topic stay stable when pages move. Reject missing or ambiguous targets.
 for(const q of w.quiz){
  const targets=w.slides.filter(s=>s.session===q.session && s.title===q.topic);
  if(targets.length!==1)throw new Error(`Week ${w.number} ${q.session} 自测“${q.text}”须对应唯一讲页“${q.topic}”`);
  // Keep the key on the option itself so edits to the order cannot change the answer.
  const keys=q.options.filter(option=>typeof option?.correct==='string');
  q.answer=q.options.indexOf(keys[0]);
  q.options=q.options.map(option=>option?.correct??option);
  if(keys.length!==1 || q.options.length!==4 || new Set(q.options).size!==4 ||
     q.options.some(option=>typeof option!=='string'||!option.trim())){
   throw new Error(`自测选项或答案无效：${q.text}`);
  }
  q.reference=targets[0].id;
 }
 add('本周自测与学习回顾',`完成8道自测题，逐题阅读解析并复习对应课件。自测成绩仅用于复习，不作为最终评分依据。\n\n结合本周案例或实际任务说明一项判断及依据；导师调整一个条件后，重新判断并说明理由。`,{session:'本周自测',type:'自测',quizLink:true,notes:'学员先独立作答，提交后查看反馈。自测不替代实际操作，最终评分按应届生测试岗考核标准执行。'});
}
const resources=resourceSpecs.map(r=>{
 const file=path.resolve(sourceRoot,r.file);
 let raw=fs.readFileSync(file,'utf8');
 if(r.id==='user-prd'){
  // Keep the historical snapshot intact, but do not publish old development dates as course dates.
  const rules=raw.match(/^## 五、需求详情\n([\s\S]*?)^## 六、预期交付时间/m);
  if(!rules)throw new Error('请核对用户服务需求快照的章节');
  raw='摘自用户服务 V1.0 待评审草案，仅供核对。真实任务请查阅[项目需求与版本核对](../../../04-配套材料/项目需求与版本核对.md)，按本批确认规则执行。\n\n'+rules[1];
 }
 return {...r,html:html(raw,path.dirname(file))};
});
function publish(file,content){
 if(!process.argv.includes('--check'))return fs.writeFileSync(file,content);
 if(!fs.existsSync(file)||fs.readFileSync(file,'utf8')!==content){
  throw new Error('离线网页未同步，请重新构建 '+path.relative(sourceRoot,file));
 }
}
publish(path.join(root,'assets/content.js'),'window.QA_COURSE = '+JSON.stringify({version:definition.version,weeks:definitions,resources},null,2)+';\n');
function shell(title,page,week=0){return `<!doctype html>\n<html lang="zh-CN" data-theme="paper"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>${esc(title)} · 测试五周课堂</title><link rel="stylesheet" href="assets/style.css"><script defer src="assets/content.js"></script><script defer src="assets/app.js"></script></head><body data-page="${page}" data-week="${week}"><a class="skip" href="#main">跳到内容</a><div id="app"></div><noscript>请启用 JavaScript。课程使用本地脚本，不需要网络。</noscript></body></html>\n`;}
publish(path.join(root,'index.html'),shell('课程总目录','index'));
publish(path.join(root,'resources.html'),shell('随课参考材料','resources'));
for(const w of definitions){publish(path.join(root,`week${w.number}.html`),shell(`Week ${w.number} ${w.title}`,'deck',w.number));publish(path.join(root,`week${w.number}-quiz.html`),shell(`Week ${w.number} 自测`,'quiz',w.number));}
console.log(definitions.map(w=>`Week ${w.number}: ${w.slides.length}讲页 / ${w.labs.length}互动 / ${w.quiz.length}题`).join('\n'));

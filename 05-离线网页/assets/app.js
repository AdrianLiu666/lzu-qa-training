(() => {
'use strict';
const course=window.QA_COURSE,app=document.getElementById('app');
const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const button=(text,action,cls='')=>`<button type="button" class="${cls}" data-action="${action}">${text}</button>`;
const field=(id,label,control)=>`<label class="field" for="${id}"><span>${label}</span>${control}</label>`;
const input=(id,value='',type='text')=>`<input id="${id}" type="${type}" value="${esc(value)}" ${type==='number'?'min="1" max="100" step="1"':''}>`;
const select=(id,opts)=>`<select id="${id}">${opts.map(([v,t])=>`<option value="${v}">${t}</option>`).join('')}</select>`;
const area=id=>`<textarea id="${id}" placeholder="先写自己的判断；不要填写真实凭证或个人信息"></textarea>`;
function toast(text){let el=document.querySelector('.toast');if(!el){el=document.createElement('div');el.className='toast';el.setAttribute('role','status');document.body.append(el);}el.textContent=text;clearTimeout(toast.timer);toast.timer=setTimeout(()=>el.remove(),2500);}
const weekLabel=n=>'Week '+n;
const sessionLabel=(s,isClass)=>/^S[123]$/.test(s)?'Session '+s[1]:s;
function academyBrand(){return `<a class="academy-brand" href="index.html"><span class="brand-mark">测</span><span>质量测试课堂<small>QUALITY ASSURANCE</small></span></a>`;}
function workspaceNav(){const page=document.body.dataset.page;const quizWeek=course.weeks.find(w=>w.number===Number(document.body.dataset.week))?.number||course.weeks[0].number;return `<aside class="workspace-nav" aria-label="课程导航">${academyBrand()}<div class="nav-label">学习导航</div><nav><a class="workspace-link ${page==='index'?'current':''}" href="index.html"><span aria-hidden="true">▦</span>学习总览</a><a class="workspace-link ${page==='quiz'?'current':''}" href="week${quizWeek}-quiz.html"><span aria-hidden="true">◇</span>随堂自测</a><a class="workspace-link ${page==='resources'?'current':''}" href="resources.html"><span aria-hidden="true">▤</span>参考材料</a></nav><div class="nav-label">五周课程</div><nav class="journey-links">${course.weeks.map(w=>`<a href="week${w.number}.html"><span>0${w.number}</span>${esc(w.title)}</a>`).join('')}</nav><div class="nav-bottom"><strong>按需求设计，按证据判断。</strong>独立预期 · 业务证据 · 持续改进</div></aside>`;}
function header(extra=''){const deck=document.body.dataset.page==='deck',label={index:'学习总览',deck:'互动课堂',quiz:'随堂自测',resources:'参考材料'}[document.body.dataset.page];return `${deck?'':workspaceNav()}<header class="topbar">${deck?academyBrand():`<a class="breadcrumb" href="index.html">培训工作区 <span>／ ${label}</span></a>`}<div class="tools">${extra}${button('主题 · T','theme')}${button('打印','print')}</div></header>`;}
function formatTables(){
 document.querySelectorAll('.schedule-example table,.resource-document table').forEach(table=>{
  const labels=Array.from(table.tHead?.rows[0].cells||[],th=>th.textContent.trim());
  if(labels[0]!=='日期'||labels[1]!=='时间')return;
  table.classList.add('course-schedule');
  for(const row of table.tBodies[0].rows){
   for(const cell of row.cells)cell.dataset.label=labels[cell.cellIndex];
  }
 });
 document.querySelectorAll('.resource-document .prose table').forEach(table=>{
  if(table.parentElement.classList.contains('table-scroll'))return;
  const wide=table.querySelectorAll('thead th').length>=7;
  const wrap=document.createElement('div');wrap.className='table-scroll'+(wide?' wide-table':'');wrap.tabIndex=0;wrap.setAttribute('role','region');wrap.setAttribute('aria-label',wide?'测试用例表格，可左右滚动查看全部字段':'参考表格，内容超出时可左右滚动');
  table.parentNode.insertBefore(wrap,table);wrap.append(table);
  if(wide){const hint=document.createElement('p');hint.className='table-help';hint.textContent='表格包含完整用例字段，可左右滚动查看；点击表格区域后也可用左右方向键。打印时自动适应纸张宽度。';wrap.before(hint);}
 });
}
function wireCommon(){formatTables();if(document.body.dataset.page!=='deck')document.addEventListener('keydown',e=>{if(!e.ctrlKey&&!e.metaKey&&!e.altKey&&!/INPUT|TEXTAREA|SELECT/.test(e.target.tagName)&&e.key.toLowerCase()==='t')document.querySelector('[data-action="theme"]')?.click();});document.querySelectorAll('[data-action="theme"]').forEach(b=>b.addEventListener('click',()=>{document.documentElement.dataset.theme=document.documentElement.dataset.theme==='dark'?'paper':'dark';}));document.querySelectorAll('[data-action="print"]').forEach(b=>b.addEventListener('click',()=>window.print()));}
function index(){
 const count=course.weeks.reduce((n,w)=>n+w.slides.length,0),labs=course.weeks.reduce((n,w)=>n+w.labs.length,0),questions=course.weeks.reduce((n,w)=>n+w.quiz.length,0);
 app.innerHTML=header()+`<main class="wrap" id="main"><section class="page-intro"><div class="eyebrow">学习路线</div><h1>五周测试培训方案</h1><p>适用对象：应届生测试人员。目标：在导师指导下完成小功能测试闭环。</p></section><section class="hero"><div class="hero-copy"><div class="hero-kicker"><span>测试与实践</span> 理解需求，执行验证。</div><h2>四周培训与实践<br><em>第五周考核</em></h2><p>第1周基础培训，第2周完成全项目用例编写与评审，第3—4周执行测试并完成报告和复盘。具体排课见每周课件。</p><a class="button primary" href="week1.html">开启第一周 <span aria-hidden="true">↗</span></a></div><div class="hero-art" aria-hidden="true"><div class="orbit"><div class="center-node">测</div><span class="orbit-node node-one"><i>01</i>理解规则</span><span class="orbit-node node-two"><i>02</i>设计用例</span><span class="orbit-node node-three"><i>03</i>执行取证</span><span class="orbit-node node-four"><i>04</i>闭环复盘</span><small>质量思考与测试闭环</small></div></div></section><div class="metrics"><div><strong>${String(course.weeks.length).padStart(2,'0')}</strong><span>培训周次<br>循序渐进</span></div><div><strong>${count}</strong><span>课程讲页<br>理解与实践</span></div><div><strong>${labs}</strong><span>互动练习<br>情景判断与实操</span></div><div><strong>${questions}</strong><span>随堂自测<br>对应每周学习内容</span></div></div><div class="section-heading"><h2>五周课程安排 <small>THE CURRICULUM</small></h2><span>分阶段安排 · 按任务推进</span></div><section class="week-grid" aria-label="五周课程">${course.weeks.map(w=>`<article class="week-card"><div class="card-top"><span class="week-num">${weekLabel(w.number)}</span><span class="tag">${w.slides.length} 页 · ${w.labs.length} 次练习 · ${w.quiz.length} 道自测题</span></div><h2>${esc(w.title)}</h2><p>${esc(w.dates)} · ${esc(w.subtitle)}</p><div class="sessions">${w.sessions.map(s=>{const first=w.slides.find(x=>x.session===s);return `<a href="week${w.number}.html#${first.id}">${esc(first.sessionTitle)}</a>`;}).join('')}</div><p class="week-focus">${esc(w.focus)}</p><div class="actions"><a class="button primary" href="week${w.number}.html">进入本周课程 ↗</a><a class="button" href="week${w.number}-quiz.html">每周自测</a></div></article>`).join('')}</section><nav class="resource-tiles" aria-label="课堂参考"><a href="resources.html#scoring"><strong>应届生考核标准</strong><small>五维100分 · 统一取证 · 公平补练</small><span aria-hidden="true">↗</span></a><a href="resources.html#cases"><strong>课堂演示卡</strong><small>操作示范 · 实践任务 · 掌握检查</small><span aria-hidden="true">↗</span></a><a href="resources.html#tools"><strong>云效与日志</strong><small>计划 · Bug · 日志 · 文档</small><span aria-hidden="true">↗</span></a></nav><div class="callout course-boundary">互动结果均为固定课堂模型，不请求真实接口，不作为项目通过证据。每次先写自己的预期，再核对；不在课件内填写真实密码或 token（访问凭证）。</div><nav class="resource-list"><a href="resources.html#scheme">实施方案</a><a href="resources.html#project">项目需求与版本核对</a><a href="resources.html#scoring">考核标准</a><a href="resources.html#templates">简版模板</a><a href="resources.html#tools">工具与安全参考</a><a href="resources.html#terms">术语与阅读说明</a><a href="README.md">HTML 使用说明</a></nav><footer class="academy-footer"><span>质量保证 · 先明确预期，再执行测试</span><span>离线课堂 · ← → 翻页 · O 目录 · N 备注 · F 全屏 · T 主题</span></footer></main>`;
 wireCommon();
}
function labMarkup(id){
 const base=`<div class="simulation">课堂模拟 · 不调用业务接口 · 独立判断、操作验证并说明依据</div>`;
 const panels=(a,b)=>`<div class="lab-grid"><section class="lab-panel">${a}</section><section class="lab-panel">${b}</section></div>`;
 let body='';
 switch(id){
 case 'conceptCheck':body=panels(`<h3>质量意识：有限时间如何选择</h3><p>当前下单主流程尚未验证，时间只够检查两项。</p>${field('concept-direction','优先选择',select('concept-direction',[['','请选择'],['risk','下单主流程与库存不足拒绝'],['style','两个低风险样式细节'],['random','任意选择两个页面']]))}${field('concept-precondition','成功提示后应做什么',select('concept-precondition',[['','请选择'],['ready','核对订单、库存等业务结果'],['none','直接判通过']]))}${field('concept-note','说明风险依据、未测项与后续安排',area('concept-note'))}${button('核对判断','lab-run','primary')}`,`<h3>四项现场判断</h3><p>优先级、最终业务结果、未测结论、修复影响均应有依据。</p><p>现场先独立回答并说明理由。需要提示时，导师给一次针对性提示并记录。本页反馈不自动生成个人成绩。</p>`);break;
 case 'bugFields':body=panels(`<h3>云效 Bug 部分字段练习</h3>${field('bug-title','标题（模块／条件／错误结果）',input('bug-title'))}${field('bug-env','环境与版本',select('bug-env',[['','请选择'],['qa-r1','测试环境 / 第1版教学示例'],['prod','生产环境 / 未确认版本']]))}${field('bug-steps','前置与复现步骤',area('bug-steps'))}<label class="choice-row"><input type="checkbox" id="bug-evidence">已附请求／日志或数据证据，并脱敏</label>${field('bug-severity','严重等级',select('bug-severity',[['','请选择'],['p0','P0 致命'],['p1','P1 严重'],['p2','P2 一般'],['p3','P3 轻微']]))}${button('核对本页填写情况','lab-run','primary')}`,`<h3>正式提交云效前</h3><p>在云效记录中补全项目归属、预期结果及需求依据、实际结果和处理人。请同伴核对证据是否对应本次操作，并按记录尝试复现。</p><p>缺失信息先补齐；不能把猜测写成根因，也不能粘贴真实密码或 token（访问凭证）。</p>`);break;
 case 'toolsFlow':body=panels(`<h3>同一用例，两份实现</h3><p>初始库存均为5，购买6件应被拒绝，且不生成订单、不扣库存。A、B均拒绝购买，按各自请求查询均无新订单。A的库存仍为5，B的库存变为-1。</p>${field('tools-order','记录方式',select('tools-order',[['','请选择'],['right','A通过、B失败，各自记录版本与证据'],['copy','A通过，所以B也通过'],['merge','合并成一个无法区分项目的结果']]))}${field('tools-note','写明如何关联开发项目、版本和证据',area('tools-note'))}${button('核对独立记录','lab-run','primary')}`,`<h3>设计复用，执行独立</h3><p>同一需求共用基础用例，各实现分别确认入口、账号、初始数据和版本。</p><p>跨项目同类Bug分别记录，同一项目同一问题补充原记录。</p>`);break;
 case 'caseDesign':{
  const predictions=[['','请选择'],['invalid','格式校验失败，不提交验证'],['verify','格式合规，仍须验证凭据'],['success','验证成功，进入商城首页']];
  body=panels(`<h3>商城登录的账号长度下限</h3><p>账号须为6至20位，以字母开头且只含字母和数字。每次从未登录状态开始，服务可用，密码格式合规，但尚未确认账号和密码是否匹配。分别输入以下账号并提交。</p>
   ${field('case-short','abc12（5位）',select('case-short',predictions))}
   ${field('case-min','abc123（6位）',select('case-min',predictions))}
   ${field('case-above','abc1234（7位）',select('case-above',predictions))}
   <p>再试一次。已确认 abc123 已注册且状态正常，本次密码正确，服务可用。</p>
   ${field('case-valid','满足上述条件后，最终预期是什么？',select('case-valid',predictions))}
   ${button('核对预期','lab-run','primary')}`,
   `<h3>区分格式校验和登录结果</h3><p>前三次不知道账号是否注册，也不知道密码是否匹配。先判断仅凭输入格式能够确定什么。</p><p>向同伴说明哪一次验证了拒绝，哪一次能验证登录成功。边界值可以用于正向或反向场景。</p>`);
  break;
 }
 case 'reportChange':{
  const choices=(name,items)=>items.map(([value,label])=>`<label class="choice-row"><input type="radio" name="${name}" value="${value}">${label}</label>`).join('');
  body=panels(`<h3>报告提交后，支付配置发生变化</h3>
   <p>独立练习。上一版12条用例全部通过。新版本调整了支付回调配置，尚未验证。原始记录完整保留。</p>
   <fieldset><legend>怎样处理已有证据？</legend>${choices('report-evidence',[['copy','沿用全部通过结论，只更新版本号'],['scope','保留旧记录，核对影响后标明哪些证据仍适用'],['discard','删除旧版记录，所有结果改为失败']])}</fieldset>
   <fieldset><legend>怎样更新验收建议？</legend>${choices('report-decision',[['pass','代码未变，维持原建议'],['fail','尚未补测，直接判定支付失败'],['pending','说明未验证范围和风险，待补测后更新建议']])}</fieldset>
   ${field('report-note','写明要补测的场景、证据和跟进人',area('report-note'))}
   ${button('核对报告判断','lab-run','primary')}`,
   `<h3>用证据解释结论</h3><p>对照两个版本的配置和部署记录，说明从发起支付、接收回调到订单状态更新，哪些结果可能受影响。</p><p>同伴扮演接手人，检查能否依据你的说明找到原记录、准备数据并独立补测。</p>`);
  break;
 }
 case 'executionStatus':body=panels(`<h3>观察到的执行结果</h3>${field('exec-scenario','实际现象',select('exec-scenario',[['','请选择'],['same','应创建订单的下单请求返回 HTTP 200，按本次请求查询却没有新订单'],['down','计划周五开始，已到执行时间，版本仍未交付'],['notrun','计划周五开始，今天是周三，尚未开始执行'],['pass','响应、订单状态和库存数据均符合预期']]))}${field('exec-status','结果状态',select('exec-status',[['','请选择'],['pass','通过'],['fail','失败'],['blocked','阻塞'],['notrun','未执行']]))}${field('exec-evidence','证据或未执行原因',area('exec-evidence'))}${button('核对结果状态','lab-run','primary')}`,`<h3>四种状态</h3><p>通过、失败、阻塞、未执行必须与实际证据一致。</p><p>HTTP 200（请求成功状态码）不能证明业务结果正确；阻塞和未执行都不能记为通过。</p><pre data-lab-output>尚未录入执行结果。</pre>`);break;
 case 'closureFlow':body=panels(`<h3>模拟情景：开发反馈已修复并部署</h3>${field('close-next','下一步',select('close-next',[['','请选择'],['retest','确认修复版本，按原前置和步骤复测原问题'],['close','直接关闭 Bug'],['new','另提一条重复 Bug'],['ignore','先处理无关页面']]))}${field('close-regression','原问题复测通过后',select('close-regression',[['','请选择'],['related','执行相关正常、边界、状态／数据回归后判断关闭'],['one','只跑一条原用例就关闭'],['unrelated','只截全部无关页面']]))}${field('close-note','说明关闭条件',area('close-note'))}${button('核对闭环','lab-run','primary')}`,`<h3>缺陷处理流程</h3><p>发现 → 提交与确认 → 修复 → 明确修复版本 → 复测 → 相关回归 → 关闭或继续反馈。</p><p>修复未部署、原问题仍失败或回归出现新问题时，不提前关闭。</p>`);break;
 case 'scopePlan':body=panels(`<h3>项目测试计划要素</h3>${[['version','开发人、分支及部署版本'],['env','环境与入口'],['scope','范围、重点与不测项'],['gate','接收检查及完成条件'],['data','账号、数据及恢复方式'],['tools','工具、准备人及完成时间'],['schedule','各端分批提测、回归、验收与上线节点'],['owner','每日测试人员、内容、依赖和风险'],['bugs','用Bug目标数量代替范围']].map(([v,t])=>`<label class="choice-row"><input type="checkbox" name="scope" value="${v}">${t}</label>`).join('')}${field('scope-note','写明如何区分各开发实现',area('scope-note'))}${button('检查计划','lab-run','primary')}`,`<h3>先接收检查，再验证业务</h3><p>启动失败保留报错并反馈，可测部分继续，受阻范围如实记录。</p><p>范围与时间提前确认，变化保留记录；不按项目份数或Bug总数换分。</p>`);break;
 case 'realCaseReview':body=panels(`<h3>项目候选用例评审</h3><p>规则：库存 5，购买 6，应拒绝下单且库存不变。</p><p>候选用例：只检查“库存不足”提示存在。</p>${field('real-case-action','最合理的修改',select('real-case-action',[['','请选择'],['complete','补前置库存=5，并断言拒绝、订单不创建、库存仍为 5'],['title','只把标题写长'],['delete','删除该用例'],['actual','执行后按实际结果补预期']]))}${field('real-case-note','指出缺少的覆盖点',area('real-case-note'))}${button('核对评审意见','lab-run','primary')}`,`<h3>用例评审要点</h3><p>规则是否有依据？前置是否明确？步骤能否执行？预期是否覆盖最终业务结果和副作用？</p><p>用例覆盖度按关键规则和流程，不按用例条数。</p>`);break;
 case 'bugQuality':body=panels(`<h3>选择规范 Bug 表述</h3>${field('quality-title','标题',select('quality-title',[['','请选择'],['best','订单详情-库存为 0 时仍可提交-应拒绝但创建订单成功'],['bad','订单有问题'],['vague','测试发现异常，快来修']]))}${field('quality-severity','严重等级',select('quality-severity',[['','请选择'],['p0','P0 致命'],['p1','P1 严重'],['p2','P2 一般'],['p3','P3 轻微']]))}<label class="choice-row"><input type="checkbox" id="quality-evidence">证据能关联开发项目、版本、请求和时间（请求编号可获取时提供）</label>${field('quality-note','说明影响与依据',area('quality-note'))}${button('核对 Bug 质量','lab-run','primary')}`,`<h3>严重等级与修复优先级</h3><p>库存关键规则失效导致订单被错误创建，课堂按 P1 严重处理；实际以项目模板定义为准。</p><p>预期必须引用确认规则；实际要具体；证据不足时补充，不用可能、大概替代事实。</p>`);break;
 case 'regressionChoice':body=panels(`<h3>商城库存的复测与回归</h3><p>修复前在库存为5时错误拒绝购买5件。现已部署修复，每条用例从库存5开始。</p>${[['original','复测购买5件：应创建订单，库存为0'],['normal','回归购买1件：应创建订单，库存为4'],['lower','回归购买4件：应创建订单，库存为1'],['boundary','回归购买6件：应拒绝且无新订单，库存保持为5'],['state','按每次请求分别核对订单与库存记录'],['unrelated','所有无关页面截图']].map(([v,t])=>`<label class="choice-row"><input type="checkbox" name="reg" value="${v}">${t}</label>`).join('')}${field('reg-note','说明为什么选这些范围',area('reg-note'))}${button('检查回归范围','lab-run','primary')}`,`<h3>原问题复测与影响范围验证</h3><p>复测沿用原问题的条件和操作。回归根据修复影响选择相关场景，并核对每个场景的业务结果。</p><p>无关页面全量截图不自动提高回归价值。</p>`);break;
 case 'qualityGrade':body=panels(`<h3>分项目测试结论</h3>${field('grade-scenario','本轮事实',select('grade-scenario',[['','请选择'],['split','A约定范围通过；B仍有库存错误；C启动受阻'],['unmeasured','主流程通过，权限场景未测']]))}${field('grade-choice','报告表述',select('grade-choice',[['','请选择'],['split','A范围内通过；B记录开放缺陷；C记录阻塞及未测范围'],['limited','仅确认已测主流程，权限风险待验证'],['all','所有项目全部通过']]))}${field('grade-note','补充版本、证据与下一步',area('grade-note'))}${button('核对测试结论','lab-run','primary')}`,`<h3>报告依据</h3><p>各项目分别列出版本、范围、统计、全部未关闭Bug及影响、未测项和下一步。</p><p>不得把某份实现的通过结论用于其他项目。</p>`);break;
 case 'scoreReview':body=panels(`<h3>五维评分与补充机会</h3><p>同学甲的项目没有自然Bug，同学乙发现多条问题。</p>${field('score-result','公平处理方式',select('score-result',[['','请选择'],['right','按统一标准抽查；甲补统一Bug案例'],['zero','甲直接零分'],['count','乙按Bug总数累加'],['full','甲直接满分']]))}${[['scope','提前确认范围与任务差异'],['sample','统一抽查与评分档位'],['source','补练注明教学来源'],['evidence','证据来自本人实际操作']].map(([v,t])=>`<label class="choice-row"><input type="checkbox" name="score" value="${v}">${t}</label>`).join('')}${field('score-note','说明为什么不能按Bug数量排名',area('score-note'))}${button('核对评分口径','lab-run','primary')}`,`<h3>五维100分</h3><p>计划与用例30、执行记录30、Bug与修复25、质量意识10、报告说明复盘5。</p><p>一般项满分／半分／零分；待补充项完成后出最终成绩。教学结果不能关闭实际Bug。</p><pre data-lab-output>先判断，再核对。</pre>`);break;
 }
 return `<div class="lab" data-lab="${id}">${base}${body}<div class="actions">${button('重置本练习','lab-reset')}</div><div class="lab-result" aria-live="polite" data-result></div></div>`;
}
function need(lab,id){return lab.querySelector('#'+id).value.trim();}
function checked(lab,name){return [...lab.querySelectorAll(`input[name="${name}"]:checked`)].map(x=>x.value);}
function executeLab(lab){
 const id=lab.dataset.lab,result=lab.querySelector('[data-result]'),out=lab.querySelector('[data-lab-output]');let message='';
 const requirePrediction=name=>{if(!need(lab,name)){result.textContent='请先填写判断依据或相关证据，再查看反馈。';return false;}return true;};
 switch(id){
 case 'conceptCheck':{if(!requirePrediction('concept-note'))return;const direction=need(lab,'concept-direction'),pre=need(lab,'concept-precondition');message=(direction==='risk'&&pre==='ready'?'判断方向合理：先验证核心交易与重要异常，再核对业务数据。':'优先验证未测核心流程和高风险场景，不能只看成功提示。')+'\n导师继续核对风险理由、未测范围及后续安排。';break;}
 case 'bugFields': {
  const missing = [];
  if (!need(lab, 'bug-title')) missing.push('标题');
  if (need(lab, 'bug-env') !== 'qa-r1') missing.push('已确认的测试环境与版本');
  if (!need(lab, 'bug-steps')) missing.push('前置条件与复现步骤');
  if (!lab.querySelector('#bug-evidence').checked) missing.push('脱敏证据');
  if (!need(lab, 'bug-severity')) missing.push('严重等级');
  message = missing.length
    ? '请补充' + missing.join('、') + '。'
    : '本页五项均已填写或勾选。请同伴核对描述是否清楚、等级是否有依据，再按云效模板补齐完整记录。';
  break;
 }
 case 'toolsFlow':{if(!requirePrediction('tools-note'))return;const order=need(lab,'tools-order');message=(order==='right'?'独立记录正确：A通过，B失败，证据分别关联。':'应分别记录A通过、B失败，不能复制或合并执行结论。')+'\n书面说明由导师核对项目、版本和证据是否清楚。';break;}
 case 'caseDesign':{
  const expected={'case-short':'invalid','case-min':'verify','case-above':'verify','case-valid':'success'};
  if(Object.keys(expected).some(key=>!need(lab,key))){result.textContent='请先完成四项判断。';return;}
  const correct=Object.entries(expected).filter(([key,value])=>need(lab,key)===value).length;
  message=`答对 ${correct} / 4。5位低于下限，应提示格式错误且不提交验证。6位和7位符合格式，仍须验证账号和密码。\n最后一次已确认账号和密码匹配，应登录成功，进入商城首页并显示该会员昵称。`;
  break;
 }
 case 'reportChange':{
  const [evidence]=checked(lab,'report-evidence'),[decision]=checked(lab,'report-decision');
  if(!evidence||!decision){result.textContent='请先选择证据处理方式和验收建议。';return;}
  if(!requirePrediction('report-note'))return;
  message=(evidence==='scope'&&decision==='pending'?'两项选择符合题设。':'请重新核对证据范围和建议。')+
    '\n原报告只证明旧版结果。记录新配置、版本和影响范围，注明哪些旧证据仍适用。支付暂未验证，先说明风险。补测正常和重复回调，按订单核对支付记录、状态及库存，再附新证据更新建议。';
  break;
 }
 case 'executionStatus':{const scenario=need(lab,'exec-scenario'),status=need(lab,'exec-status');if(!requirePrediction('exec-evidence'))return;const expected={same:'fail',down:'blocked',notrun:'notrun',pass:'pass'}[scenario];const ok=scenario&&status===expected;message=(ok?'所选状态符合题设。':scenario?'应按实际现象记录：'+({same:'失败',down:'阻塞',notrun:'未执行',pass:'通过'}[scenario])+'。':'先选择实际现象。')+'\n阻塞或未执行必须保留原因和未验证范围，不能记通过。';if(out)out.textContent='实际现象：'+lab.querySelector('#exec-scenario option:checked').textContent+'\n所选状态：'+({pass:'通过',fail:'失败',blocked:'阻塞',notrun:'未执行'}[status]||'未选择')+'\n应记录状态：'+({pass:'通过',fail:'失败',blocked:'阻塞',notrun:'未执行'}[expected]||'请先选择实际现象')+'\n证据或原因：'+need(lab,'exec-evidence');break;}
 case 'closureFlow':{if(!requirePrediction('close-note'))return;const next=need(lab,'close-next'),reg=need(lab,'close-regression');message=(next==='retest'&&reg==='related'?'闭环方向合理：先在明确修复版本复测原问题，再完成相关回归并判断关闭。':'请核对以下要点：修复部署后先按原条件复测，原问题通过后仍需执行相关回归。')+'\n修复未部署、原问题仍失败或回归出现新问题时，不提前关闭。';break;}
 case 'scopePlan':{const items=checked(lab,'scope');if(!requirePrediction('scope-note'))return;const required=['version','env','scope','gate','data','tools','schedule','owner'];const missing=required.filter(x=>!items.includes(x));message=(missing.length===0&&!items.includes('bugs')?'本题所列计划要素已选全。':'请补齐各项计划要素，并取消以Bug数量代替范围的选项。')+'\n请按计划模板填写各端计划时间、工具准备及每日分工，由导师核对实际安排。';break;}
 case 'realCaseReview':{if(!requirePrediction('real-case-note'))return;const action=need(lab,'real-case-action');message=(action==='complete'?'评审方向合理：补齐前置，并同时断言拒绝、订单不创建和库存不变。':'应补前置库存快照，并把预期扩展到拒绝结果和库存副作用。')+'\n覆盖度按关键规则判断，不能只数用例条数。';break;}
 case 'bugQuality':{if(!requirePrediction('quality-note'))return;const title=need(lab,'quality-title'),severity=need(lab,'quality-severity'),evidence=lab.querySelector('#quality-evidence').checked;message=(title==='best'&&severity==='p1'&&evidence?'标题和等级选项符合题设，已勾选证据关联。':'请核对以下要点：标题应写模块／条件／错误结果；本题按 P1 严重；证据需可关联版本和请求。')+'\n实际严重等级以项目确认模板为准，严重等级不等于修复优先级。';break;}
 case 'regressionChoice':{if(!requirePrediction('reg-note'))return;const items=checked(lab,'reg'),required=['original','normal','lower','boundary','state'];const missing=required.filter(x=>!items.includes(x));message=(missing.length===0?'已选中原问题复测（买5件）和相关回归（买1件、4件、6件），并核对各次订单与库存。':'尚需补充的验证范围：'+missing.map(key=>({original:'买5件的原问题复测',normal:'买1件的正常下单回归',lower:'买4件的边界回归',boundary:'买6件的库存不足回归',state:'逐次核对订单与库存'}[key])).join('、')+'。')+(items.includes('unrelated')?'\n无关页面截图不自动提高回归价值。':'');break;}
 case 'qualityGrade':{if(!requirePrediction('grade-note'))return;const scenario=need(lab,'grade-scenario'),grade=need(lab,'grade-choice');const expected={split:'split',unmeasured:'limited'}[scenario];message=(scenario&&grade===expected?'测试结论与范围一致。':'请分别说明各实现的已测结果、开放问题及未测范围。')+'\n统计和结论需能追溯到对应版本的实际记录。';break;}
 case 'scoreReview':{if(!requirePrediction('score-note'))return;const value=need(lab,'score-result'),items=checked(lab,'score'),required=['scope','sample','source','evidence'];const ok=value==='right'&&required.every(x=>items.includes(x));message=ok?'评分口径正确：统一取证，机会不足补练，不按Bug总数排名。':'应按统一范围和抽查规则评价，补充缺少的机会并注明教学来源。';if(out)out.textContent='五维合计100分：30 + 30 + 25 + 10 + 5。';break;}
 }
 if(lab.querySelector('textarea') && !['bugFields','toolsFlow','conceptCheck','scopePlan'].includes(id)){
  message+='\n网页只核对选项。文字说明和证据内容请与同伴或导师核对。';
 }
 result.textContent=message;
 result.scrollIntoView({block:'nearest'});
}
function wireLab(lab){
 lab.addEventListener('input',()=>{
  lab.querySelector('[data-result]').textContent='';
  const out=lab.querySelector('[data-lab-output]');
  if(out)out.textContent='';
 });
 lab.querySelector('[data-action="lab-run"]').addEventListener('click',()=>executeLab(lab));
 lab.querySelector('[data-action="lab-reset"]').addEventListener('click',()=>{const fresh=document.createElement('div');fresh.innerHTML=labMarkup(lab.dataset.lab);const next=fresh.firstElementChild;lab.replaceWith(next);wireLab(next);});
}

function deck(w){
 let current=0,notesVisible=false;const count=w.slides.length;
 const toc=()=>w.slides.map((s,i)=>`${i===0||s.session!==w.slides[i-1].session?`<div class="session-label">${esc(s.sessionTitle || sessionLabel(s.session,w.number<=2))}</div>`:''}<button type="button" class="toc-button" data-goto="${i}"><span>${String(i+1).padStart(2,'0')}</span>${esc(s.title)}</button>`).join('');
 app.innerHTML=header(`${button('目录 · O','outline')}${button('备注 · N','notes')}${button('全屏 · F','fullscreen')}${button('连续阅读','reading')}`)+`<div class="classroom"><nav class="sidebar" aria-label="讲页目录"><div class="eyebrow" style="margin:4px 8px">${weekLabel(w.number)} / ${String(course.weeks.length).padStart(2,'0')}</div><h2>${esc(w.title)}</h2>${toc()}<div class="actions"><a href="week${w.number}-quiz.html">本周自测 →</a></div></nav><main class="stage" id="main" tabindex="-1"><div class="deck-meta"><span>${weekLabel(w.number)} · ${esc(w.subtitle)}</span><span>${count} 页 / ${w.sessions.length} ${w.number<=2?'节课':'个单元'}${w.slides.some(s=>s.session==='课程导读')?' + 课程导读':''} / ${w.labs.length} 次互动练习</span></div><div id="slides">${w.slides.map((s,i)=>`<section class="slide ${s.cover?'cover-slide':''}" id="${s.id}" aria-label="第 ${i+1} 页 ${esc(s.title)}"><div class="slide-header"><span class="eyebrow">${esc(s.sessionTitle ? sessionLabel(s.session,w.number<=2) : s.type)}</span><span class="tag">${String(i+1).padStart(2,'0')} / ${count}</span></div>${s.sessionTitle?`<div class="session-title">${esc(s.sessionTitle.replace(/^Session [123]\s+/,''))}</div>`:''}<${s.cover?'h1':'h2'}>${esc(s.title)}</${s.cover?'h1':'h2'}>${s.lab?labMarkup(s.lab):`<div class="prose">${s.html}</div>`}${s.quizLink?`<div class="actions"><a class="button primary" href="week${w.number}-quiz.html">开始本周 8 题自测</a></div>`:''}</section>`).join('')}</div><div class="progress-track"><div class="progress-bar"></div></div><footer class="deck-footer"><span class="key-hint">← → 翻页 · O 目录 · N 备注 · T 主题</span><div class="navigation">${button('← 上一页','prev')}<span id="position" aria-live="polite"></span>${button('下一页 →','next')}</div></footer><aside class="notes" id="speaker-notes" hidden><h3>讲师备注 · 学员先答，再看反馈</h3><div id="notes-content"></div></aside></main></div><dialog id="outline"><div class="card-top"><h2>${weekLabel(w.number)} · 本周课程目录</h2>${button('关闭','close-outline')}</div><div class="outline-grid">${toc()}</div></dialog>`;
 const slides=[...document.querySelectorAll('.slide')],dialog=document.getElementById('outline');
 function show(index,update=true){current=Math.max(0,Math.min(count-1,index));slides.forEach((el,i)=>{el.classList.toggle('active',i===current);el.setAttribute('aria-current',i===current?'page':'false');});document.querySelectorAll('[data-goto]').forEach(el=>{el.classList.toggle('current',Number(el.dataset.goto)===current);if(Number(el.dataset.goto)===current)el.setAttribute('aria-current','page');else el.removeAttribute('aria-current');});document.getElementById('position').textContent=`${current+1} / ${count}`;document.querySelector('[data-action="prev"]').disabled=current===0;document.querySelector('[data-action="next"]').disabled=current===count-1;document.querySelector('.progress-bar').style.width=`${(current+1)/count*100}%`;document.getElementById('notes-content').textContent=w.slides[current].notes;if(update){try{history.replaceState(null,'','#'+w.slides[current].id);}catch{}}if(document.body.classList.contains('reading')){
   slides[current].scrollIntoView({block:'start'});
  }else{
   // Long slides use document scrolling. Keep the sidebar's independent position.
   window.scrollTo(0,0);
  }
  const sidebar=document.querySelector('.sidebar'),item=sidebar.querySelector('.toc-button.current');
  const bounds=sidebar.getBoundingClientRect(),row=item.getBoundingClientRect();
  const bottom=Math.min(bounds.bottom,window.innerHeight);
  if(row.top<bounds.top)sidebar.scrollTop+=row.top-bounds.top;
  else if(row.bottom>bottom)sidebar.scrollTop+=row.bottom-bottom;
 }
 function fromHash(){const h=decodeURIComponent(location.hash.slice(1));if(h==='quiz'){location.href=`week${w.number}-quiz.html`;return;}const i=w.slides.findIndex(s=>s.id===h);if(i>=0)show(i,false);else show(0,false);}
 function toggleNotes(){notesVisible=!notesVisible;document.getElementById('speaker-notes').hidden=!notesVisible;document.querySelector('[data-action="notes"]').setAttribute('aria-expanded',String(notesVisible));if(notesVisible)document.getElementById('speaker-notes').scrollIntoView({block:'nearest'});}
 function fullscreen(){if(document.fullscreenElement)document.exitFullscreen?.();else document.documentElement.requestFullscreen?.().catch(()=>toast('此浏览器未允许全屏，可使用浏览器全屏模式。'));}
 document.querySelectorAll('[data-goto]').forEach(b=>b.addEventListener('click',()=>{if(dialog.open)dialog.close();show(Number(b.dataset.goto));}));
 document.querySelector('[data-action="prev"]').addEventListener('click',()=>show(current-1));document.querySelector('[data-action="next"]').addEventListener('click',()=>show(current+1));
 document.querySelector('[data-action="outline"]').addEventListener('click',()=>dialog.showModal());document.querySelector('[data-action="close-outline"]').addEventListener('click',()=>dialog.close());document.querySelector('[data-action="notes"]').addEventListener('click',toggleNotes);document.querySelector('[data-action="fullscreen"]').addEventListener('click',fullscreen);
 document.querySelector('[data-action="reading"]').addEventListener('click',e=>{const on=document.body.classList.toggle('reading');e.target.textContent=on?'逐页讲课':'连续阅读';show(current);});
 document.querySelectorAll('.lab').forEach(wireLab);wireCommon();
 document.addEventListener('keydown',e=>{if(e.ctrlKey||e.metaKey||e.altKey||/INPUT|TEXTAREA|SELECT/.test(e.target.tagName)||e.target.isContentEditable)return;if(dialog.open)return;const key=e.key.toLowerCase();if(['arrowright','pagedown'].includes(key)){e.preventDefault();show(current+1);}else if(['arrowleft','pageup'].includes(key)){e.preventDefault();show(current-1);}else if(key==='home'){e.preventDefault();show(0);}else if(key==='end'){e.preventDefault();show(count-1);}else if(key==='o'){e.preventDefault();dialog.showModal();}else if(key==='n'){e.preventDefault();toggleNotes();}else if(key==='f'){e.preventDefault();fullscreen();}else if(key==='t'){document.querySelector('[data-action="theme"]').click();}});
 window.addEventListener('hashchange',fromHash);fromHash();
}
function quiz(w){
 app.innerHTML=header(`<a class="button" href="week${w.number}.html">返回本周课件</a>`)+`<main id="main" class="wrap"><div class="quiz-header"><div class="eyebrow">${weekLabel(w.number)} / 自测与复习</div><h1>${esc(w.title)}</h1><p>先独立作答，再查看反馈。共 8 题，每题提供解析及对应课件链接。仅用于复习，不计入结业成绩，不用于排名，也不上传作答内容。</p></div><form id="quiz-form"><div class="quiz-grid">${w.quiz.map((q,i)=>`<fieldset class="question" data-question="${i}"><legend>问题 ${String(i+1).padStart(2,'0')} / 08 · ${sessionLabel(q.session)}</legend><h2>${esc(q.text)}</h2>${q.options.map((o,j)=>`<label><input type="radio" name="q${i}" value="${j}"><span>${String.fromCharCode(65+j)}. ${esc(o)}</span></label>`).join('')}<div class="feedback" data-feedback hidden></div></fieldset>`).join('')}</div><div class="actions"><button class="primary" type="submit">提交并查看解析</button><button type="button" data-action="quiz-reset">清空重做</button><a class="button" href="week${w.number}.html">返回本周课件</a></div><div class="quiz-summary" id="quiz-summary" role="status" aria-live="polite"></div></form><p class="footnote">刷新页面或清空作答将删除本页答案。答案不存储、不联网，不收集个人信息。</p></main>`;
 const form=document.getElementById('quiz-form'),summary=document.getElementById('quiz-summary');
 form.addEventListener('submit',e=>{e.preventDefault();let correct=0,answered=0;w.quiz.forEach((q,i)=>{const field=form.querySelector(`[data-question="${i}"]`),selected=form.querySelector(`input[name="q${i}"]:checked`),feedback=field.querySelector('[data-feedback]');field.querySelectorAll('label').forEach(l=>l.classList.remove('correct','incorrect'));if(selected)answered++;const ok=selected&&Number(selected.value)===q.answer;if(ok)correct++;if(selected)selected.closest('label').classList.add(ok?'correct':'incorrect');field.querySelector(`input[value="${q.answer}"]`).closest('label').classList.add('correct');feedback.hidden=false;feedback.innerHTML=`<strong>${!selected?'未作答':ok?'判断正确':'再核对依据'} · 参考 ${String.fromCharCode(65+q.answer)}</strong><p>${esc(q.explanation)}</p><a href="week${w.number}.html#${q.reference}">复习 ${sessionLabel(q.session)} · ${esc(q.topic)} →</a>`;});summary.textContent=`已作答 ${answered} / 8；正确 ${correct} / 8。${answered<8?'未作答题也已给出解释，可清空后重做。':''}\n请优先复习判断错误或需要提示的题，再独立完成一次条件变化后的验证。自测成绩不用于排名或结业评价。`;});
 function clearFeedback(){
  summary.textContent='';
  form.querySelectorAll('[data-feedback]').forEach(e=>{e.hidden=true;e.textContent='';});
  form.querySelectorAll('label').forEach(e=>e.classList.remove('correct','incorrect'));
 }
 form.addEventListener('change',()=>{if(summary.textContent)clearFeedback();});
 form.querySelector('[data-action="quiz-reset"]').addEventListener('click',()=>{form.reset();clearFeedback();toast('已清空本周作答，可重新独立练习。');});wireCommon();
}
if(!course||!Array.isArray(course.weeks)){app.textContent='本地课件文件未完整加载，请保留完整课件文件夹后重新打开。';return;}
const page=document.body.dataset.page,w=course.weeks.find(w=>w.number===Number(document.body.dataset.week));
if(page==='resources'){app.innerHTML=header()+`<main class="wrap" id="main"><div class="eyebrow">随课参考 · 离线快照</div><h1>准备材料与方法参考</h1><p>这些内容随 HTML 包一起保存，不需要网络加载。第一周使用商城登录需求和分模块模拟案例。第二周编写用例前，先查阅<a href="#project">项目需求与版本核对</a>，与导师确认本批规则和范围。实际执行前再核对部署版本、数据和权限。</p><nav class="resource-list">${course.resources.map(r=>`<a href="#${r.id}">${esc(r.title)}</a>`).join('')}</nav>${course.resources.map(r=>`<section class="resource-document" id="${r.id}"><h2>${esc(r.title)}</h2><div class="prose">${r.html.replace(/^<h1>[\s\S]*?<\/h1>\s*/,'')}</div></section>`).join('')}<section id="sources" class="callout">教学案例和待评审快照供练习与核对。真实项目以本批确认的需求为准，缺少的规则请列入问题清单。</section></main>`;wireCommon();if(location.hash)setTimeout(()=>document.getElementById(location.hash.slice(1))?.scrollIntoView(),0);}else if(page==='index')index();else if(w&&page==='deck')deck(w);else if(w&&page==='quiz')quiz(w);else app.textContent='未找到本周课程，请从课程首页进入。';
})();

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const root = path.resolve(__dirname, '../../05-离线网页');

function course() {
  const ctx = { window: {} };
  vm.runInNewContext(fs.readFileSync(path.join(root, 'assets/content.js'), 'utf8'), ctx);
  return JSON.parse(JSON.stringify(ctx.window.QA_COURSE));
}

test('V4.1 has five approved weeks with scheduled sessions, sections, quizzes and labs', () => {
  const data = course();
  assert.equal(data.version, '4.1');
  assert.equal(data.weeks.length, 5);

  const expectedTitles = [
    '基础培训与完整闭环',
    '全项目用例编写与评审',
    '持续测试、缺陷验证与回归',
    '项目测试、复测与回归实践',
    '项目成果核验与考核',
  ];

  for (const [i, w] of data.weeks.entries()) {
    assert.equal(w.number, i + 1);
    assert.equal(w.title, expectedTitles[i]);
    const keys = w.slides.map(s => s.session + '/' + s.title);
    assert.equal(new Set(keys).size, keys.length, 'duplicate title in the same course section');
    assert.ok(w.slides.every(s => !s.title.includes(' · 续')));
    if (w.number <= 2) {
      const schedule = w.slides.filter(s => /排课安排|任务与评审安排/.test(s.title));
      assert.equal(schedule.length, 1, 'schedule should remain a single page');
      assert.equal(schedule[0].type, '课程安排');
    }
    assert.equal(w.quiz.length, 8);
    assert.equal(w.labs.length, 3);

    const expectedSessions = w.number <= 2 ? ['S1', 'S2'] : ['S1', 'S2', 'S3'];
    assert.deepEqual(Array.from(w.sessions), expectedSessions);
    for (const session of expectedSessions) {
      for (const type of (w.number === 5 ? ['核验要点', '核验方法', '材料准备与核验要求'] : ['学习要点', '操作示范', '实践任务与检查'])) {
        assert.ok(
          w.slides.some((s) => s.session === session && s.type === type),
          `${w.number} ${session} ${type}`
        );
      }
    }

    const ids = new Set(w.slides.map((s) => s.id));
    assert.equal(ids.size, w.slides.length);
    for (const s of w.slides) assert.ok(s.notes && s.title);
    for (const q of w.quiz) {
      assert.equal(q.options.length, 4);
      assert.ok(q.answer >= 0 && q.answer < 4);
      assert.ok(q.explanation);
      assert.ok(ids.has(q.reference), `quiz reference not found: ${q.reference}`);
    }
    for (const lab of w.labs) {
      assert.ok(w.slides.some((s) => s.lab === lab), `lab not attached to slide: ${lab}`);
    }

    assert.ok(fs.existsSync(path.join(root, `week${w.number}.html`)));
    assert.ok(fs.existsSync(path.join(root, `week${w.number}-quiz.html`)));
  }

  const hardCoded = [
    'caseDesign', 'bugFields', 'closureFlow',
    'scopePlan', 'toolsFlow', 'executionStatus',
    'realCaseReview', 'bugQuality', 'regressionChoice',
    'qualityGrade', 'scoreReview', 'conceptCheck',
  ];
  assert.deepEqual([...new Set(data.weeks.flatMap((w) => w.labs))], hardCoded);
  assert.deepEqual(data.weeks[3].labs, data.weeks[2].labs);
  const thirdWeekQuestions = new Set(data.weeks[2].quiz.map(q => q.text));
  assert.ok(data.weeks[3].quiz.every(q => !thirdWeekQuestions.has(q.text)), 'Week 4 quiz should cover its own practice topics');
});

test('V4.1 teaching content covers the agreed concepts, tools and project loop', () => {
  const data = course();
  const all = JSON.stringify(data);
  for (const term of [
    '正向测试', '反向测试', '前置条件', '严重等级', '回归测试',
    '云效', '测试计划', 'traceId', 'requestId', '查看日志',
    '有效 Bug', '边界', '测试报告', '复盘',
  ]) {
    assert.ok(all.includes(term), `missing term: ${term}`);
  }

  const tools = data.resources.find((r) => r.id === 'tools');
  assert.ok(tools, 'tools resource missing');
  for (const term of ['云效', '测试计划', 'traceId', 'requestId', '查看日志', '文档']) {
    assert.ok(tools.html.includes(term), `tools resource missing: ${term}`);
  }
});

test('all distributed content uses the approved five-dimension standard', () => {
  const data = course();
  const scoring = data.resources.find(r => r.id === 'scoring');
  const outline = data.resources.find(r => r.id === 'outline');
  assert.ok(scoring && outline);
  for (const term of ['需求理解、测试计划与用例','测试执行与结果记录','Bug 提交与修复验证','质量意识','测试报告、结果说明与复盘','一次针对性提示','待补充']) {
    assert.ok(scoring.html.includes(term), term);
  }
  const all = JSON.stringify(data) + fs.readFileSync(path.join(root, 'assets/app.js'),'utf8');
  for (const obsolete of ['九维','七个维度','缺陷基线','原则性封顶','最高 59','B1 =','10.83','质量等级判断']) {
    assert.ok(!all.includes(obsolete), `obsolete rule: ${obsolete}`);
  }
  const week1 = JSON.stringify(data.weeks[0].slides);
  for (const term of ['测试计划','边界','查看日志','复测','测试日报','项目测试报告','复盘']) assert.ok(week1.includes(term), term);
  const week2 = JSON.stringify(data.weeks[1].slides);
  assert.ok(week2.includes('16:30—18:30') && week2.includes('2小时以内') && week2.includes('上周答疑'));
  assert.ok(!week2.includes('第一批') && !week2.includes('第二批'));
  assert.equal(new Set(data.weeks.map(w => w.focus)).size, 5);
  assert.ok(data.weeks.every(w => w.focus && !w.focus.includes('禁止使用AI')));
  const timingQuestion = data.weeks[1].quiz.find(q => q.text === '什么时候开始真实项目测试？');
  assert.equal(timingQuestion.options[timingQuestion.answer], '第3周按提测和环境条件开始');
  assert.ok(!JSON.stringify(data).includes('第2—5周'));

  for (const term of ['全项目','手工编写','四名学员','评审','云效']) assert.ok(week2.includes(term), term);
  // The offline scoring snapshot must come from the approved source, not the legacy redirect.
  assert.equal(scoring.file, '02-考核标准/测试考核评分标准.md');
  assert.equal(outline.file, '02-考核标准/测试考核标准大纲.md');
  for (const id of ['scheme', 'schedule', 'outline', 'scoring']) {
    const content = data.resources.find(r => r.id === id).html;
    assert.ok(content.includes('第2—4周') || content.includes('第3—4周') || content.includes('第3周（12月21—27日）'), `${id}: project testing period`);
    assert.ok(!content.includes('第2—5周'), `${id}: obsolete period`);
  }
  assert.ok(outline.html.includes('第1周观察课堂参与、练习完成和反馈改进情况'));
  assert.ok(outline.html.includes('全项目用例'));
  assert.ok(outline.html.includes('个人现场核验'));
});

test('portable course links stay inside the package and resource anchors exist', () => {
  const data = course();
  const ids = new Set(data.resources.map((r) => r.id));
  ids.add('sources');
  const fragments = [
    ...data.weeks.flatMap((w) => w.slides.map((s) => s.html)),
    ...data.resources.map((r) => r.html),
  ];
  for (const html of fragments) {
    for (const m of html.matchAll(/href="([^"]+)"/g)) {
      const href = m[1];
      if (/^https?:|^mailto:|^#/.test(href)) continue;
      const [file, anchor] = href.split('#');
      const target = path.resolve(root, decodeURIComponent(file));
      assert.ok(target.startsWith(root + path.sep), href);
      assert.ok(fs.existsSync(target), href);
      if (file === 'resources.html' && anchor) assert.ok(ids.has(anchor), href);
    }
  }

  const readme = fs.readFileSync(path.join(root, 'README.md'), 'utf8');
  const total = data.weeks.reduce((n, w) => n + w.slides.length, 0);
  assert.ok(readme.includes(`${total} 讲页`), 'README slide count is stale');
  assert.ok(readme.includes(`${data.weeks.reduce((n, w) => n + w.quiz.length, 0)} 道自测题`));
  assert.equal(data.resources.length, 14);
  for (const link of ['index.html', 'resources.html', 'security-xss.html']) {
    assert.ok(readme.includes(link), `README missing link: ${link}`);
  }
});

test('offline HTML pages use local script/style resources only', () => {
  for (const name of [
    'index.html', 'resources.html', 'week1.html', 'week2.html',
    'week3.html', 'week4.html', 'week1-quiz.html', 'week2-quiz.html',
    'week3-quiz.html', 'week4-quiz.html', 'week5.html', 'week5-quiz.html',
  ]) {
    const s = fs.readFileSync(path.join(root, name), 'utf8');
    assert.ok(s.includes('lang="zh-CN"'));
    for (const m of s.matchAll(/(?:src|href)="([^"]+)"/g)) {
      assert.ok(!/^https?:|^\/\//.test(m[1]), `${name}: ${m[1]}`);
    }
  }
  const js = fs.readFileSync(path.join(root, 'assets/app.js'), 'utf8');
  assert.ok(!/\bfetch\s*\(|XMLHttpRequest|WebSocket|eval\s*\(/.test(js));
});

test('cross-site scripting sandbox remains isolated from the real course data', () => {
  const sandbox = fs.readFileSync(path.join(root, 'security-xss.html'), 'utf8');
  assert.ok(sandbox.includes('sandbox="allow-scripts"'));
  assert.ok(!sandbox.includes('allow-same-origin'));
});

test('visible lesson titles use full Week and Session labels', () => {
  for (const w of course().weeks) {
    assert.ok(!/\bW[0-5]\b/.test(w.title));
    for (const slide of w.slides) {
      if (slide.sessionTitle) assert.ok(/^Session [123]/.test(slide.sessionTitle)||slide.session==='课程导读');
    }
  }
});

test('published course schedules match lesson names, times and instructors across sources', () => {
  const repo = path.resolve(root, '..');
  const read = file => fs.readFileSync(path.join(repo, file), 'utf8');
  const table = (text, header) => {
    const start = text.indexOf(header);
    assert.ok(start >= 0, `missing schedule table: ${header}`);
    return text.slice(start).split(/\n\s*\n/)[0].trim();
  };
  const documents = ['README.md', '01-培训安排/测试培训方案.md', '01-培训安排/测试每周带教安排.md'];
  const firstWeek = read('03-每周课件/第1周-基础培训与完整闭环.md');
  const secondWeek = read('03-每周课件/第2周-全项目用例编写与评审.md');
  for (const file of documents) {
    const text = read(file);
    assert.equal(table(text, '| 日期 | 时间 | 授课人 |'), table(firstWeek, '| 日期 | 时间 | 授课人 |'), `${file}: Week 1 schedule`);
    assert.equal(table(text, '| 日期 | 时间 | 课程或任务 |'), table(secondWeek, '| 日期 | 时间 | 课程或任务 |'), `${file}: Week 2 schedule`);
    for (const w of course().weeks.slice(2)) {
      const source = read(w.file);
      for (const m of source.matchAll(/^## Session ([123]) (.+)$/gm)) {
        assert.ok(text.includes(`| 第${w.number}周 | Session ${m[1]}：${m[2]} | 待确认 | 待确认 |`), `${file}: Week ${w.number}, Session ${m[1]}`);
      }
    }
  }
  for (const w of course().weeks) {
    const source = read('03-每周课件/' + path.basename(w.file));
    for (const slide of w.slides.filter(s => /^S[123]$/.test(s.session))) {
      assert.ok(source.includes(`## ${slide.sessionTitle}`), `offline session title differs: ${slide.sessionTitle}`);
    }
  }
});

const { chromium } = require(process.env.PLAYWRIGHT_MODULE || 'playwright');
const assert = require('node:assert/strict');
const path = require('node:path');
const fs = require('node:fs');
const vm = require('node:vm');
const { pathToFileURL } = require('node:url');

const root = path.resolve(__dirname, '../../05-离线网页');
const ctx = { window: {} };
vm.runInNewContext(fs.readFileSync(path.join(root, 'assets/content.js'), 'utf8'), ctx);
const weeks = ctx.window.QA_COURSE.weeks;

(async () => {
  const browser = await chromium.launch({
    headless: true,
    ...(process.env.CHROME_PATH ? { executablePath: process.env.CHROME_PATH } : {}),
  });
  const context = await browser.newContext({ viewport: { width: 1440, height: 900 }, offline: true });
  const page = await context.newPage();
  const errors = [];
  const network = [];
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('request', (r) => { if (/^https?:/.test(r.url())) network.push(r.url()); });

  const open = async (name) => {
    const [file, anchor] = name.split('#');
    return page.goto(pathToFileURL(path.join(root, file)).href + (anchor ? '#' + anchor : ''));
  };
  const active = () => page.locator('.slide.active');
  async function lab(week, id) {
    const s = weeks[week - 1].slides.find((x) => x.lab === id);
    assert.ok(s, `slide for lab ${id} missing`);
    await page.goto(pathToFileURL(path.join(root, `week${week}.html`)).href + '#' + s.id);
    return active().locator('.lab');
  }
  async function run(l) {
    await l.locator('[data-action="lab-run"]').click();
    return l.locator('[data-result]').innerText();
  }

  await open('index.html');
  assert.equal(await page.locator('.week-card').count(), weeks.length);
  assert.ok((await page.locator('.metrics').innerText()).includes(String(weeks.reduce((n,w)=>n+w.slides.length,0))));
  await page.screenshot({ path: '/tmp/qa-course-index.png', fullPage: true });

  await open('resources.html#tools');
  assert.ok(await page.locator('#tools').isVisible());
  assert.equal(await page.locator('.resource-document').count(), ctx.window.QA_COURSE.resources.length);
  assert.ok(await page.locator('#scoring').isVisible());

  let overflow = [];
  for (const w of weeks) {
    await open(`week${w.number}.html`);
    assert.equal(await page.locator('.sidebar > .eyebrow').innerText(), `WEEK ${w.number} / ${String(weeks.length).padStart(2, '0')}`);
    assert.equal(await active().locator('.slide-header .eyebrow').innerText(), '本周概览');
    assert.ok(!(await page.locator('body').innerText()).includes('导入'));
    assert.ok(!/\b[WS][1-4]\b/.test(await page.locator('body').innerText()));
    assert.equal(await page.locator('.slide.active').count(), 1);
    await page.keyboard.press('ArrowRight');
    assert.ok((await page.locator('#position').innerText()).startsWith('2 /'));
    await page.keyboard.press('n');
    assert.ok(await page.locator('#speaker-notes').isVisible());
    await page.keyboard.press('n');
    await page.keyboard.press('o');
    assert.ok(await page.locator('dialog').isVisible());
    await page.locator('[data-action="close-outline"]').click();
    await page.keyboard.press('t');
    assert.equal(await page.locator('html').getAttribute('data-theme'), 'dark');
    await page.keyboard.press('t');

    for (const s of w.slides) {
      await page.goto(pathToFileURL(path.join(root, `week${w.number}.html`)).href + '#' + s.id);
      const label = await active().locator('.slide-header .eyebrow').innerText();
      const title = await active().locator(':scope > h1, :scope > h2').innerText();
      assert.notEqual(label, title, `duplicate label/title: ${s.id}`);
      assert.ok(!/^(.+)\s*·\s*\1$/.test(label), `duplicate label: ${s.id}`);
      if (s.sessionTitle) {
        const topic = await active().locator('.session-title').innerText();
        assert.ok(!/Session [123]/i.test(topic), `repeated session number: ${s.id}`);
      }
      if (s.quizLink) {
        assert.equal(await active().locator('a').count(), 1, `duplicate quiz entry: ${s.id}`);
      }
      const data = await active().evaluate((el) => ({
        id: el.id,
        scroll: el.scrollHeight,
        client: el.clientHeight,
        wide: el.scrollWidth > el.clientWidth + 2,
      }));
      assert.ok(!data.wide, JSON.stringify(data));
      if (data.scroll > data.client + 8) {
        assert.ok(s.lab, `非互动讲页不应需要滚动：${s.id}`);
        overflow.push(data.id);
      }
    }

    await open(`week${w.number}-quiz.html`);
    assert.equal(await page.locator('.workspace-link.current').getAttribute('href'), `week${w.number}-quiz.html`);
    assert.equal(await page.locator('.question').count(), 8);
    for (let i = 0; i < 8; i++) {
      await page.locator(`input[name="q${i}"][value="${w.quiz[i].answer}"]`).check();
    }
    await page.locator('button[type="submit"]').click();
    assert.match(await page.locator('#quiz-summary').innerText(), /正确 8 \/ 8/);
    assert.equal(await page.locator('.feedback:visible').count(), 8);
    for (const [i,q] of w.quiz.entries()) {
      const feedback = page.locator('[data-feedback]').nth(i);
      assert.equal(await feedback.locator('a').getAttribute('href'), `week${w.number}.html#${q.reference}`);
      assert.ok((await feedback.innerText()).includes(q.topic));
      assert.ok((await feedback.innerText()).includes(`参考 ${'ABCD'[q.answer]}`));
    }
    await page.locator(`input[name="q0"][value="${(w.quiz[0].answer + 1) % 4}"]`).check();
    assert.equal(await page.locator('.feedback:visible, label.correct, label.incorrect').count(), 0);
    assert.equal(await page.locator('#quiz-summary').innerText(), '');
    await page.locator('[data-action="quiz-reset"]').click();
    assert.equal(await page.locator('input:checked').count(), 0);
    assert.equal(await page.locator('.feedback:visible').count(), 0);
    await page.locator(`input[name="q0"][value="${(w.quiz[0].answer + 1) % 4}"]`).check();
    await page.locator('button[type="submit"]').click();
    assert.match(await page.locator('#quiz-summary').innerText(), /已作答 1 \/ 8；正确 0 \/ 8/);
    await page.locator('[data-feedback] a').first().click();
    assert.equal(await active().getAttribute('id'), w.quiz[0].reference);
  }

  let l = await lab(5, 'conceptCheck');
  await l.locator('#concept-direction').selectOption('risk');
  await l.locator('#concept-precondition').selectOption('ready');
  await l.locator('#concept-note').fill('先验证下单主流程和库存不足，风险影响交易和库存。');
  assert.match(await run(l), /判断方向合理/);
  await l.locator('[data-action="lab-reset"]').click();
  assert.equal(await active().locator('#concept-note').inputValue(), '');

  l = await lab(1, 'bugFields');
  await l.locator('#bug-title').fill('库存足量下单遭拒');
  await l.locator('#bug-env').selectOption('qa-r1');
  await l.locator('#bug-steps').fill('库存5，买5件');
  await l.locator('#bug-evidence').check();
  await l.locator('#bug-severity').selectOption('p1');
  assert.match(await run(l), /本页五项均已填写或勾选/);

  l = await lab(2, 'toolsFlow');
  await l.locator('#tools-order').selectOption('right');
  await l.locator('#tools-note').fill('计划、用例、执行、Bug 和日志都关联同一版本与请求编号。');
  assert.match(await run(l), /独立记录正确/);
  await l.locator('#tools-order').selectOption('copy');
  assert.match(await run(l), /不能复制/);

  l = await lab(1, 'caseDesign');
  await l.locator('#case-short').selectOption('invalid');
  await l.locator('#case-min').selectOption('verify');
  await l.locator('#case-above').selectOption('verify');
  await l.locator('#case-valid').selectOption('success');
  assert.match(await run(l), /答对 4 \/ 4/);
  await l.locator('#case-min').selectOption('success');
  assert.match(await run(l), /答对 3 \/ 4/);

  l = await lab(2, 'executionStatus');
  await l.locator('#exec-scenario').selectOption('same');
  await l.locator('#exec-status').selectOption('fail');
  await l.locator('#exec-evidence').fill('响应 200 但订单列表无新增记录，记录请求时间与 traceId。');
  assert.match(await run(l), /所选状态符合题设/);
  assert.match(await l.locator('[data-lab-output]').innerText(), /所选状态：失败\n应记录状态：失败/);

  await l.locator('#exec-scenario').selectOption('pass');
  await l.locator('#exec-status').selectOption('pass');
  await l.locator('#exec-evidence').fill('未执行，无法提供证据');
  assert.equal(await l.locator('[data-result]').textContent(), '');
  const feedback = await run(l);
  assert.match(feedback, /证据内容请与同伴或导师核对/);
  assert.doesNotMatch(feedback, /结果状态与证据一致/);

  l = await lab(1, 'closureFlow');
  await l.locator('#close-next').selectOption('retest');
  await l.locator('#close-regression').selectOption('related');
  await l.locator('#close-note').fill('确认修复版本后按原前置复测，再完成相关回归才关闭。');
  assert.match(await run(l), /闭环方向合理/);

  l = await lab(2, 'scopePlan');
  for (const v of ['version', 'env', 'scope', 'gate', 'data', 'tools', 'schedule', 'owner']) {
    await l.locator(`input[name="scope"][value="${v}"]`).check();
  }
  await l.locator('#scope-note').fill('计划和用例统一记录被测版本与需求基线，变更时留痕。');
  assert.match(await run(l), /本题所列计划要素已选全/);
  await l.locator('input[name="scope"][value="bugs"]').check();
  assert.match(await run(l), /取消以Bug数量/);

  for (const practiceWeek of [3, 4]) {
    l = await lab(practiceWeek, 'realCaseReview');
    await l.locator('#real-case-action').selectOption('complete');
    await l.locator('#real-case-note').fill('候选用例缺少库存前置，也没有核对订单不创建和库存不变。');
    assert.match(await run(l), /评审方向合理/);
  }

  l = await lab(3, 'bugQuality');
  await l.locator('#quality-title').selectOption('best');
  await l.locator('#quality-severity').selectOption('p1');
  await l.locator('#quality-evidence').check();
  await l.locator('#quality-note').fill('库存关键规则失效导致错误订单创建，证据关联版本和请求编号。');
  assert.match(await run(l), /标题和等级选项符合题设/);

  for (const practiceWeek of [3, 4]) {
    l = await lab(practiceWeek, 'regressionChoice');
    for (const v of ['original', 'normal', 'lower', 'boundary', 'state']) {
      await l.locator(`input[name="reg"][value="${v}"]`).check();
    }
    await l.locator('#reg-note').fill('先复测原问题，再覆盖正常、边界和状态数据。');
    assert.match(await run(l), /原问题复测（买5件）和相关回归（买1件、4件、6件）/);
  }

  l = await lab(4, 'reportChange');
  await l.locator('[value="scope"]').check();
  await l.locator('[value="pending"]').check();
  await l.locator('#report-note').fill('记录支付配置，补测正常与重复回调，按订单核对支付和库存。');
  assert.match(await run(l), /两项选择符合题设/);
  await l.locator('[value="copy"]').check();
  assert.match(await run(l), /请重新核对证据范围和建议/);

  l = await lab(5, 'qualityGrade');
  await l.locator('#grade-scenario').selectOption('split');
  await l.locator('#grade-choice').selectOption('split');
  await l.locator('#grade-note').fill('分别说明A、B、C的版本、证据和下一步。');
  assert.match(await run(l), /测试结论与范围一致/);
  await l.locator('#grade-choice').selectOption('all');
  assert.match(await run(l), /分别说明/);

  l = await lab(5, 'scoreReview');
  await l.locator('#score-result').selectOption('right');
  for (const v of ['scope', 'sample', 'source', 'evidence']) {
    await l.locator(`input[name="score"][value="${v}"]`).check();
  }
  await l.locator('#score-note').fill('项目缺陷机会不同，统一抽查，缺少机会补练。');
  assert.match(await run(l), /评分口径正确/);
  assert.match(await l.locator('[data-lab-output]').innerText(), /100分/);
  await l.locator('#score-result').selectOption('zero');
  assert.match(await run(l), /补充缺少的机会/);
  await page.screenshot({ path: '/tmp/qa-course-lab.png', fullPage: true });

  await open('security-xss.html');
  await page.locator('#run').click();
  await page.frameLocator('#unsafe').locator('#marker').waitFor();
  assert.equal(await page.frameLocator('#unsafe').locator('#marker').innerText(), '脚本已执行');
  assert.equal(await page.frameLocator('#safe').locator('#marker').innerText(), '脚本未执行');
  assert.match(await page.frameLocator('#safe').locator('pre').innerText(), /script/);
  await page.screenshot({ path: '/tmp/qa-security-xss.png', fullPage: true });
  await page.locator('#reset').click();
  assert.equal(await page.frameLocator('#unsafe').locator('#marker').innerText(), '脚本未执行');

  await page.setViewportSize({ width: 390, height: 844 });
  await open('index.html');
  assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 2));
  await page.screenshot({ path: '/tmp/qa-course-mobile.png', fullPage: true });
  await open('week1.html');
  assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 2));
  await page.locator('[data-action="outline"]').click();
  assert.ok(await page.locator('dialog').isVisible());
  await page.locator('[data-action="close-outline"]').click();
  await page.locator('[data-action="next"]').click();
  assert.ok((await page.locator('#position').innerText()).startsWith('2 /'));
  // Reproduce navigation from the bottom of a long page, including the modal and keyboard.
  await page.setViewportSize({ width: 390, height: 720 });
  const daily = weeks[0].slides.findIndex(s => s.title.startsWith('测试日报：'));
  assert.ok(daily > 0);
  await open('week1.html#' + weeks[0].slides[daily].id);
  const bottom = () => page.evaluate(() => scrollTo(0, document.documentElement.scrollHeight));
  const visibleTitle = async (index) => {
    assert.equal(await active().getAttribute('id'), weeks[0].slides[index].id);
    const box = await active().locator(':scope > h2').boundingBox();
    assert.ok(box.y >= 0 && box.y + box.height <= 720, JSON.stringify(box));
  };
  await bottom();
  await page.locator('[data-action="next"]').click();
  await visibleTitle(daily+1);
  await bottom();
  await page.keyboard.press('ArrowLeft');
  await visibleTitle(daily);
  await bottom();
  await page.keyboard.press('o');
  await page.locator(`dialog [data-goto="${daily+1}"]`).click();
  await visibleTitle(daily+1);
  await page.locator('[data-action="reading"]').click();
  await page.keyboard.press('ArrowLeft');
  await visibleTitle(daily);
  await page.locator('[data-action="reading"]').click();
  await visibleTitle(daily);
  await page.emulateMedia({ media: 'print' });
  assert.equal(await page.locator('.slide:visible').count(), weeks[0].slides.length);

  assert.deepEqual(errors, []);
  assert.deepEqual(network, []);
  console.log(JSON.stringify({
    weeks: weeks.length,
    slides: weeks.reduce((n, w) => n + w.slides.length, 0),
    labs: weeks.reduce((n,w)=>n+w.labs.length,0),
    quizQuestions: weeks.reduce((n,w)=>n+w.quiz.length,0),
    offlineRequests: network.length,
    pageErrors: errors.length,
    scrollingSlides: overflow,
  }, null, 2));
  await browser.close();
})().catch((e) => { console.error(e); process.exit(1); });

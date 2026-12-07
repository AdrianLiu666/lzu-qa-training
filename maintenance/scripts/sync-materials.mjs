// Keep the readable Markdown copies in the distribution. Edit the source lessons
// and the implementation plan, then run this script before building the website.
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';

const root = fileURLToPath(new URL('../../', import.meta.url));
const read = file => fs.readFileSync(path.join(root, file), 'utf8');
const weeks = JSON.parse(read('maintenance/course-definition.json')).weeks;
const plan = '01-培训安排/测试培训方案.md';
const mentors = '01-培训安排/测试每周带教安排.md';
const cards = '04-配套材料/逐周演示与练习卡.md';
const check = process.argv.includes('--check');

function section(text, title) {
  const headings = [...text.matchAll(/^(#{2,3}) (.+)$/gm)];
  const matches = headings.filter(h => h[2] === title);
  if (matches.length !== 1) throw Error('请核对章节 ' + title);
  const h = matches[0];
  const end = headings.find(next => next.index > h.index && next[1].length <= h[1].length);
  return text.slice(h.index + h[0].length, end?.index).trim();
}
function replaceOnce(text, old, value) {
  if (!old || text.split(old).length !== 2) throw Error('无法唯一定位同步内容 ' + old.slice(0, 40));
  return text.replace(old, () => value);
}
function unitTable(text) {
  return text.match(/^\| 周次 \| 内容单元 \| 时间 \| 导师 \|\n(?:\|[^\n]+\n)+/m)?.[0];
}

const first = section(read(weeks[0].file), '第一周排课安排');
const secondTitle = '第二周任务与评审安排';
const second = section(read(weeks[1].file), secondTitle);
const units = unitTable(read(plan));
const updates = new Map();
for (const file of ['README.md', plan, mentors]) {
  let text = read(file);
  const local = value => file === 'README.md' ? value.replaceAll('](../', '](') : value;
  text = replaceOnce(text, section(text, file === mentors ? '第一周课程' : '第一周课程安排'), local(first));
  text = replaceOnce(text, section(text, secondTitle), local(second));
  updates.set(file, replaceOnce(text, unitTable(text), units));
}

const parts = [read(cards).split('\n## Week 1 · ')[0].trim()];
for (const week of weeks) {
  const lesson = read(week.file);
  const titles = [...lesson.matchAll(/^## (Session \d+ .+)$/gm)];
  if (!titles.length) throw Error('缺少授课单元 ' + week.file);
  for (const [, title] of titles) {
    const body = section(lesson, title);
    parts.push('## Week ' + week.number + ' · ' + title);
    const topics = week.number === 5 ? ['核验方法','学员准备','评价记录'] : ['操作示范','实践任务','掌握情况检查'];
    for (const topic of topics) parts.push('**' + topic + '**', section(body, topic));
  }
}
updates.set(cards, parts.join('\n\n') + '\n');
for (const [file, text] of updates) {
  if (text === read(file)) continue;
  if (check) {
    console.error('请运行 node maintenance/scripts/sync-materials.mjs 同步 ' + file);
    process.exitCode = 1;
  } else {
    fs.writeFileSync(path.join(root, file), text);
    console.log('已同步 ' + file);
  }
}

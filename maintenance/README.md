# 测试培训资料维护

## 修改来源

- 第一、二周的排课和表下说明在对应课件中修改。第三至第五周的单元表在培训方案中修改，单元名称应与课件标题一致。
- 同步脚本把以上内容写入根目录 README、培训方案和每周带教安排，并从五周课件提取示范、任务与检查要求，更新《逐周演示与练习卡》。练习卡的开头说明可单独维护。
- 在 `maintenance/course-definition.json` 中维护自测。每题四个选项，其中只有正确项写成 `{"correct":"选项文字"}`，其余三项直接写文字。构建时按选项位置生成答案，按单元和讲页标题查找唯一的复习页。修改后仍需人工对照需求和解析核实答案。
- 本批项目需求及交付版本在云效确认。更新《项目需求与版本核对》中的草案引用时，核对链接对应的提交和适用范围。离线参考页仅摘录用户服务快照中的需求详情，保留待评审标记。

## 生成与检查

构建需要 Node.js 和 marked，浏览器检查另需 Playwright 与 Chromium。使用已有依赖时，可通过 `MARKED_MODULE`、`PLAYWRIGHT_MODULE` 和 `CHROME_PATH` 指定模块或浏览器的本机路径。

```sh
node maintenance/scripts/sync-materials.mjs
node maintenance/scripts/build.mjs
node maintenance/scripts/sync-materials.mjs --check
node maintenance/scripts/build.mjs --check
node --test maintenance/tests/course.test.cjs
node maintenance/tests/browser.cjs
node maintenance/tests/layout.cjs
node maintenance/tests/presentation.cjs
```

两个 `--check` 命令只比对文件，发现不同步时返回错误。浏览器检查覆盖离线交互、表格和导航布局，以及五周讲页在七种窗口下的显示。

如需离线分发，可在验证通过后运行下列命令。压缩包生成在仓库根目录，包含资料导航和五个正式资料目录，仅供本地分发。

```sh
python3 maintenance/scripts/package.py
```

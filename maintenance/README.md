# 测试培训资料维护

培训文档位于仓库根目录的五个编号文件夹中。修改 Markdown 源稿或 `maintenance/course-definition.json` 后，在仓库根目录重新生成离线网页。构建会将 `maintenance/snapshots/user-service/PRD.md` 中的用户服务需求快照嵌入参考材料页面。

构建需要 Node.js 和 marked，浏览器检查另需 Playwright 与 Chromium。使用已有依赖时，可通过 `MARKED_MODULE`、`PLAYWRIGHT_MODULE` 和 `CHROME_PATH` 指定模块或浏览器的本机路径。

```sh
node maintenance/scripts/build.mjs
node --test maintenance/tests/course.test.cjs
node maintenance/tests/browser.cjs
node maintenance/tests/layout.cjs
```

如需离线分发，可在验证通过后运行下列命令。压缩包生成在仓库根目录，包含资料导航和五个正式资料目录，仅供本地分发。

```sh
python3 maintenance/scripts/package.py
```

# HFOI

合肥信息学竞赛成绩静态查询站，原生 HTML/CSS/JavaScript，无前端构建依赖。

## 本地预览与身份维护

安装 Node.js 22 或更新版本后，在本目录运行 `node tools/identity-server.cjs`。

- 身份核对：`http://127.0.0.1:4178/`
- 网站预览：`http://127.0.0.1:4178/index.html`
- 数据校验：`node tools/validate-data.cjs`
- 测试：`node --test tests/identity.test.cjs`

操作说明、数据结构和合并/拆分规则见 [身份维护说明](docs/identity-maintenance.md)。

## 拼音索引和离线查询

新增学生后运行以下命令补齐姓名全拼和首字母索引。已有姓名的人工读音保持优先。

```sh
python -m pip install pypinyin==0.55.0
python tools/update-pinyin.py
node tools/validate-data.cjs
node tools/build-offline.cjs
```

GitHub Pages 发布流程会自动补齐拼音索引并生成根目录的 hfoi-offline.html。
自建服务器发布时也需要运行这些步骤，并把生成文件加入公开目录。
选手页提供离线文件下载入口。文件可在浏览器直接打开，包含生成时的选手和比赛记录，支持姓名、全拼、首字母和学校搜索。
数据更新后需要重新生成、下载快照。

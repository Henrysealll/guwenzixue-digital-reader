# 古文字学教材数字阅读本

[在线阅读](https://henrysealll.github.io/guwenzixue-digital-reader/) ·
[颂壶](https://henrysealll.github.io/guwenzixue-digital-reader/#main-688/study-song) ·
[《合集》6057 正](https://henrysealll.github.io/guwenzixue-digital-reader/#main-275/study-6057)

这是武汉大学数智马拉松参赛展示版。
我选修古文字学时，恰逢萧老师最后一年开这门课。
我把课上读过的两篇材料做成认读练习，留作纪念，也供复习时使用。

![数字阅读本的桌面界面](demo-desktop.png)

## 试读颂壶

在颂壶的单字练习中，选择第 12 题，先口读或写下判断。
展开“核对教材”，再读整句第 1 题中的“王才周”。
打开“回看教材全图”，可以找到原拓上对应的字。
拿不准的题可以标记为“还需再认”，稍后集中复习。

| 材料 | 单字 | 词组 | 整句 | 全篇对读 | 合计 |
| --- | ---: | ---: | ---: | ---: | ---: |
| 《合集》6057 正 | 49 | 11 | 9 | 3 | 72 |
| 颂壶 | 113 | 19 | 12 | 1 | 145 |
| 合计 | 162 | 30 | 21 | 4 | 217 |

完整七章仅展示目录。阅读和检索范围为六份选段与字例。
练习条目按层次计数，复习队列不重复计算。
阅读进度、试读和自评保存在本机浏览器，不跨设备同步。

## 本地运行

下载仓库并解压，在项目根目录运行以下命令。

```sh
python -m http.server 8000 --bind 127.0.0.1
```

浏览器访问 http://127.0.0.1:8000/ 。
项目采用原生 HTML、CSS 和 JavaScript，无需构建或 API 密钥。
GitHub Pages 从 main 分支根目录自动发布。

- book.js 处理目录、按节加载、节选检索与图版缩放。
- study.js 和 reading-items.js 负责练习、原图定位和本地复习记录。
- content 存放选段，media 存放图版和字形，fonts 附字体许可。
- [查看手机界面](demo-mobile.png)

## 制作与来源

我负责选材、练习层次和交互设计，使用 ChatGPT 与 Codex 辅助编程和测试。
页面依据预置的教材释文供读者自行核对，不进行模型自动判分。

教材为肖圣中主编《古文字学》，高等教育出版社，2023 年。
[出版社书目](https://xuanshu.hep.com.cn/front/book/findBookDetails?bookId=62bc8e8b938b7cc2960eec91)。
本项目由选课学生整理。教材文字、拓片与图版沿用原书署名，权利归原权利人所有。
本仓库不含完整教材或原始 Word 文件。

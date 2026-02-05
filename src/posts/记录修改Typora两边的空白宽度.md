---
title: 记录修改Typora两边的空白宽度
date: 2025/06/21
excerpt: 修改Typora两边的空白宽度，调整阅读体验。
author: liujie
tags:
    - Typora
image:
---

打开主题文件夹下对应主题的css文件，修改```#write```样式

```
#write {
  padding-top: 100px;
  padding-bottom: 100px;
  color: var(--tw-prose-body);
  max-width: 95ch; // 修改此值
}
```


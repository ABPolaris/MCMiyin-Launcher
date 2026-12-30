---
type: fix
scope: download
packages:
  go@github.com/SuperQuail/MCMiyin-Launcher: patch
  npm@minecraft-miyin-launcher-ui: patch
---

下载页的远程内容筛选栏改为按「标签 + 控件」成组自动换行，窄窗口下不再把游戏版本输入框压到不可用或让筛选项横向溢出；筛选逻辑与列表的固定高度、内部滚动保持不变。

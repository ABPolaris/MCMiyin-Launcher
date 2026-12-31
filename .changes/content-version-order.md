---
type: fix
scope: content
packages:
  go@github.com/SuperQuail/MCMiyin-Launcher: patch
  npm@minecraft-miyin-launcher-ui: patch
---

远程内容详情里的版本列表统一由后端按发布时间降序返回：Modrinth 与 CurseForge 的接口返回顺序不同，之前直接透传导致列表有时旧到新、有时新到旧；现在两个来源都统一为新到旧，无法解析的时间排在末尾，相同时间保持来源顺序。

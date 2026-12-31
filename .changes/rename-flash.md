---
type: fix
scope: instances
packages:
  go@github.com/SuperQuail/MCMiyin-Launcher: patch
  npm@minecraft-miyin-launcher-ui: patch
---

修复重命名或复制实例成功后、实例列表刷新早于命名弹窗关闭时短暂误报「实例名称已存在」的问题：提交期间将刚提交的名称视为本次目标并禁用输入，成功后先关闭弹窗；补充组件回归测试。

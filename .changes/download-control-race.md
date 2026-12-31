---
type: fix
scope: download
packages:
  go@github.com/SuperQuail/MCMiyin-Launcher: patch
  npm@minecraft-miyin-launcher-ui: patch
---

修复下载任务在并发暂停 / 恢复 / 重新下载 / 取消时旧运行尚未退出就开出新一轮的竞态：控制操作会等旧的下载运行真正退出后再写入目标状态，切换期间拒绝其它控制操作，避免新旧两代运行同时改写同一份暂存文件与续传 sidecar 而留下内容错误的文件。

/* =========================================================
 * 工具：Docker 命令速查
 * 数据在 docker-data.js，通用构建逻辑在 js/lib/cmdref.js。
 * ========================================================= */
(function () {
  'use strict';

  var TB = window.Toolbox;
  if (!TB) return;

  var instance = null;

  TB.register({
    id: 'docker',
    group: '命令参考',
    title: 'Docker 命令',
    desc: '常用 Docker / Docker Compose 命令速查：支持搜索并查看含义、用法与示例',
    icon: 'i-docker',
    keywords: ['docker', '容器', '镜像', 'compose', 'dockerfile', 'container', 'image'],
    shortcuts: [
      { keys: ['Ctrl', 'F'], label: '聚焦搜索' }
    ],
    find: function () {
      if (instance && instance.find) return instance.find();
      return false;
    },
    mount: function (host) {
      instance = window.CmdRef.build({
        icon: 'i-docker',
        title: 'Docker 命令速查',
        desc: '常用 Docker / Docker Compose 命令参考：支持按关键词搜索，查看命令含义、用法与示例。',
        note: 'Docker 命令在本地展示，仅供参考；执行前请确认容器与镜像状态。',
        searchPlaceholder: '搜索命令、用途或关键词，如 run / 镜像 / compose…',
        searchAria: '搜索 Docker 命令',
        data: window.DockerData || { CATS: [], COMMANDS: [] }
      });
      host.appendChild(instance.root);
    }
  });
})();

/* =========================================================
 * 工具：Terraform 命令速查
 * 数据在 terraform-data.js，通用构建逻辑在 js/lib/cmdref.js。
 * ========================================================= */
(function () {
  'use strict';

  var TB = window.Toolbox;
  if (!TB) return;

  var instance = null;

  TB.register({
    id: 'terraform',
    group: '命令参考',
    title: 'Terraform 命令',
    desc: 'Terraform 初始化、计划应用、状态管理、变量、模块与调试速查',
    icon: 'i-terraform',
    keywords: ['terraform', 'iac', '基础设施', 'plan', 'apply', 'state', 'module'],
    shortcuts: [
      { keys: ['Ctrl', 'F'], label: '聚焦搜索' }
    ],
    find: function () {
      if (instance && instance.find) return instance.find();
      return false;
    },
    mount: function (host) {
      instance = window.CmdRef.build({
        icon: 'i-terraform',
        title: 'Terraform 命令速查',
        desc: 'Terraform 常用命令参考：支持按关键词搜索，查看命令含义、用法与示例。',
        note: 'Terraform 命令在本地展示，仅供参考；apply / destroy 前务必先 plan。',
        searchPlaceholder: '搜索命令、用途或关键词，如 plan / state / 变量…',
        searchAria: '搜索 Terraform 命令',
        data: window.TerraformData || { CATS: [], COMMANDS: [] }
      });
      host.appendChild(instance.root);
    }
  });
})();

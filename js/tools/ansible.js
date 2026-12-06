/* =========================================================
 * 工具：Ansible 命令速查
 * 数据在 ansible-data.js，通用构建逻辑在 js/lib/cmdref.js。
 * ========================================================= */
(function () {
  'use strict';

  var TB = window.Toolbox;
  if (!TB) return;

  var instance = null;

  TB.register({
    id: 'ansible',
    group: '命令参考',
    title: 'Ansible 命令',
    desc: 'Ansible ad-hoc、Playbook、变量事实、角色集合、Vault 与排错速查',
    icon: 'i-ansible',
    keywords: ['ansible', 'playbook', 'inventory', 'role', 'vault', '自动化', '配置管理'],
    shortcuts: [
      { keys: ['Ctrl', 'F'], label: '聚焦搜索' }
    ],
    find: function () {
      if (instance && instance.find) return instance.find();
      return false;
    },
    mount: function (host) {
      instance = window.CmdRef.build({
        icon: 'i-ansible',
        title: 'Ansible 命令速查',
        desc: 'Ansible 常用命令与 Playbook 语法参考：支持按关键词搜索，查看含义、用法与示例。',
        note: 'Ansible 命令在本地展示，仅供参考；执行前请确认 inventory 与权限。',
        searchPlaceholder: '搜索命令、模块或关键词，如 playbook / vault / 变量…',
        searchAria: '搜索 Ansible 命令',
        data: window.AnsibleData || { CATS: [], COMMANDS: [] }
      });
      host.appendChild(instance.root);
    }
  });
})();

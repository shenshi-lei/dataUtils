const fs=require('fs');
const p='D:/myWorkspace/dataUtils/js/tools/sql.js';
let c=fs.readFileSync(p,'utf8');
const old=`    var clearBtn = ui.miniButton('清空', {
      icon: 'i-trash',
      danger: true,
      onClick: function () {
        if (window.TextHistory && window.TextHistory.of(inputArea)) {
          window.TextHistory.of(inputArea).record();
        }
        inputArea.value = '';
        clearOutput('格式化结果将显示在这里');
        updateStats();
        refreshCheck();
      }
    });

    inputCol.appendChild(ui.colHead('输入', { badge: '0 行', actions: [pasteBtn, clearBtn] }));`;
const neu=`    var clearBtn = ui.miniButton('清空', {
      icon: 'i-trash',
      danger: true,
      onClick: function () {
        if (window.TextHistory && window.TextHistory.of(inputArea)) {
          window.TextHistory.of(inputArea).record();
        }
        inputArea.value = '';
        clearOutput('格式化结果将显示在这里');
        updateStats();
        refreshCheck();
      }
    });
    var downloadSqlBtn = ui.miniButton('下载', {
      icon: 'i-download',
      onClick: function () {
        var text = outputArea.value || inputArea.value || '';
        var blob = new Blob([text], { type: 'text/plain;charset=utf-8' });
        var a = document.createElement('a');
        a.href = URL.createObjectURL(blob);
        a.download = 'query.sql';
        document.body.appendChild(a); a.click(); a.remove();
        setTimeout(function(){ URL.revokeObjectURL(a.href); }, 0);
      }
    });

    inputCol.appendChild(ui.colHead('输入', { badge: '0 行', actions: [pasteBtn, clearBtn, downloadSqlBtn] }));`;
if(c.includes(old)){ fs.writeFileSync(p,c.replace(old,neu)); console.log('ok'); }
else {
  // fallback: insert after clearBtn definition
  const anchor = `    inputCol.appendChild(ui.colHead('输入', { badge: '0 行', actions: [pasteBtn, clearBtn] }));`;
  if(c.includes(anchor)){
    const btn = `    var downloadSqlBtn = ui.miniButton('下载', { icon: 'i-download', onClick: function () { var text = outputArea.value || inputArea.value || ''; var blob = new Blob([text], { type: 'text/plain;charset=utf-8' }); var a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = 'query.sql'; document.body.appendChild(a); a.click(); a.remove(); setTimeout(function(){ URL.revokeObjectURL(a.href); }, 0); } });\n`;
    c=c.replace(anchor, btn + `    inputCol.appendChild(ui.colHead('输入', { badge: '0 行', actions: [pasteBtn, clearBtn, downloadSqlBtn] }));`);
    fs.writeFileSync(p,c); console.log('ok-fallback');
  } else console.log('MISS');
}

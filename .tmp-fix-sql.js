const fs=require('fs');
let c=fs.readFileSync('D:/myWorkspace/dataUtils/js/tools/sql.js','utf8');
const old="    actions.appendChild(ui.miniButton('清空', { icon: 'i-trash', danger: true, onClick: function () { input.value = ''; output.value = ''; errorBox.textContent = ''; lintBox.innerHTML = ''; input.focus(); } }));";
const neu="    actions.appendChild(ui.miniButton('清空', { icon: 'i-trash', danger: true, onClick: function () { input.value = ''; output.value = ''; errorBox.textContent = ''; lintBox.innerHTML = ''; input.focus(); } }));\n    actions.appendChild(ui.miniButton('下载', { icon: 'i-download', onClick: function () { var blob=new Blob([output.value||input.value||''],{type:'text/plain;charset=utf-8'}); var a=document.createElement('a'); a.href=URL.createObjectURL(blob); a.download='query.sql'; document.body.appendChild(a); a.click(); a.remove(); setTimeout(function(){URL.revokeObjectURL(a.href);},0); } }));";
if(c.includes(old)){ fs.writeFileSync('D:/myWorkspace/dataUtils/js/tools/sql.js',c.replace(old,neu)); console.log('sql:ok'); } else console.log('sql:MISS');
let idx=fs.readFileSync('D:/myWorkspace/dataUtils/index.html','utf8');
['json-csv','json-yaml','sql'].forEach(b=>{ idx=idx.replace(new RegExp('js/tools/'+b+'\\.js\\?v=(\\d+)'), (m,n)=>'js/tools/'+b+'.js?v='+(+n+1)); });
fs.writeFileSync('D:/myWorkspace/dataUtils/index.html',idx); console.log('cache:ok');

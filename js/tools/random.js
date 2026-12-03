/* =========================================================
 * 工具：随机数生成器
 * 生成加密安全的随机整数、范围列表、抽样。本地生成。
 * ========================================================= */
(function () {
  'use strict';

  var TB = window.Toolbox;
  if (!TB) return;
  var ui = TB.ui;
  var B = window.Bytes;

  function randIntInclusive(min, max) {
    min = Math.floor(min); max = Math.floor(max);
    if (min > max) { var t = min; min = max; max = t; }
    var range = max - min + 1;
    if (range <= 0 || range > 0x7fffffff) throw new Error('范围过大或无效');
    // rejection sampling
    var limit = Math.floor(0x100000000 / range) * range;
    var buf = new Uint32Array(1);
    do { B.randomBytes(4); var arr = B.randomBytes(4); var v = (arr[0]|(arr[1]<<8)|(arr[2]<<16)|((arr[3]&0x7f)<<24)); } while (false); // not ideal
    // simpler: use crypto in chunks
    return min + cryptoRandBelow(range);
  }
  function cryptoRandBelow(n) {
    if (n <= 0) return 0;
    var bytes = 4;
    var max = Math.floor(0xFFFFFFFF / n) * n;
    var arr = new Uint32Array(1);
    while (true) {
      crypto.getRandomValues(arr);
      if (arr[0] < max) return arr[0] % n;
    }
  }
  function randInt(min, max) { return min + cryptoRandBelow(max - min + 1); }

  function build() {
    var root = ui.el('section', 't-page');
    root.appendChild(ui.head({ icon: 'i-shuffle', title: '随机数生成', desc: '使用 crypto.getRandomValues 生成加密安全随机整数，支持范围、不重复抽样、排序和统计。纯本地。', search: true }));

    var toolbar = ui.el('div', 't-toolbar');
    var options = ui.el('div', 't-options');
    var minInput = ui.el('input', 't-input'); minInput.type='number'; minInput.value='1'; minInput.style.width='100px';
    var maxInput = ui.el('input', 't-input'); maxInput.type='number'; maxInput.value='100'; maxInput.style.width='100px';
    var countInput = ui.el('input', 't-input'); countInput.type='number'; countInput.value='10'; countInput.min='1'; countInput.max='10000'; countInput.style.width='90px';
    var sepSel = ui.el('select', 't-select');
    [['换行', '\n'], ['逗号', ', '], ['空格', ' '], ['制表符', '\t']].forEach(function (p) { var o = ui.el('option','',p[0]); o.value=p[1]; sepSel.appendChild(o); });
    var noDupBox = ui.checkbox('不重复', { checked: false });
    var sortBox = ui.checkbox('升序排序', { checked: false });
    options.appendChild(ui.field('最小值', minInput));
    options.appendChild(ui.field('最大值', maxInput));
    options.appendChild(ui.field('数量', countInput));
    options.appendChild(ui.field('分隔符', sepSel));
    options.appendChild(noDupBox.label);
    options.appendChild(sortBox.label);
    toolbar.appendChild(options);
    var actions = ui.el('div','t-actions');
    actions.appendChild(ui.miniButton('查找',{icon:'i-search', onClick:function(){TB.find();}}));
    actions.appendChild(ui.miniButton('示例', { icon:'i-file', onClick:function(){ minInput.value='1'; maxInput.value='100'; countInput.value='10'; noDupBox.input.checked=false; sortBox.input.checked=false; gen(); } }));
    actions.appendChild(ui.miniButton('清空', { icon:'i-trash', danger:true, onClick:function(){ out.value=''; meta.textContent=''; statsRows.textContent=''; err.textContent=''; out.focus(); }}));
    var genBtn = ui.el('button','btn btn-primary btn-sm'); genBtn.type='button'; genBtn.appendChild(ui.icon('i-sparkles')); genBtn.appendChild(document.createTextNode('生成'));
    actions.appendChild(genBtn);
    toolbar.appendChild(actions);
    root.appendChild(toolbar);

    var cols = ui.el('div', 't-cols');

    var col = ui.el('section','t-col');
    col.appendChild(ui.colHead('结果', { actions:[ui.copyButton(function(){return out.value;},'复制')] }));
    var body = ui.el('div','t-col-body');
    var out = ui.textarea('', { readonly:true, label:'随机数' }); out.setAttribute('aria-label','随机数结果');
    out.classList.add('is-mono-big');
    body.appendChild(out);
    var meta = ui.el('div','t-stats'); body.appendChild(meta);
    var err = ui.el('p','t-error'); body.appendChild(err);
    col.appendChild(body);

    var right = ui.el('section', 't-col');
    right.appendChild(ui.colHead('统计与说明', { actions:[ui.copyButton(function(){ return statText(); }, '复制统计')] }));
    var rightBody = ui.el('div', 't-col-body');
    var statsRows = ui.el('div', 't-rows');
    rightBody.appendChild(statsRows);
    var note = ui.el('div', 't-note');
    note.appendChild(ui.icon('i-lock'));
    note.appendChild(ui.el('span', '', '使用 Web Crypto API 生成随机数，结果仅在本地浏览器内计算，不会上传。'));
    rightBody.appendChild(note);
    right.appendChild(rightBody);

    cols.appendChild(col); cols.appendChild(right);
    root.appendChild(cols);

    function statText() {
      var lines = [];
      statsRows.querySelectorAll('.t-row').forEach(function (r) {
        var k = r.querySelector('.t-row-key'); var v = r.querySelector('.t-row-val');
        if (k && v) lines.push(k.textContent + ': ' + v.textContent);
      });
      return lines.join('\n');
    }

    function addStat(k, v) {
      var row = ui.el('div', 't-row');
      row.appendChild(ui.el('div', 't-row-key', k));
      row.appendChild(ui.el('div', 't-row-val', String(v)));
      statsRows.appendChild(row);
    }

    function run() {
      err.textContent = ''; meta.textContent = ''; out.value = ''; statsRows.textContent = '';
      try {
        var min = parseInt(minInput.value,10), max = parseInt(maxInput.value,10);
        if (isNaN(min)||isNaN(max)) { err.textContent='请输入有效整数'; return; }
        if (min > max) { var t=min; min=max; max=t; minInput.value = min; maxInput.value = max; }
        var count = Math.max(1, Math.min(10000, parseInt(countInput.value,10)||10));
        countInput.value = count;
        var range = max - min + 1;
        if (range > 10000000 && noDupBox.input.checked) { err.textContent='范围过大，不适合不重复模式'; return; }
        var results = [];
        if (noDupBox.input.checked) {
          if (count > range) { err.textContent='不重复数量不能超过范围大小（范围 ' + range + '）'; return; }
          if (range <= 200000) {
            var pool = [];
            for (var i=min;i<=max;i++) pool.push(i);
            for (var j=pool.length-1;j>pool.length-1-count && j>0;j--) { var r = cryptoRandBelow(j+1); var tmp=pool[j]; pool[j]=pool[r]; pool[r]=tmp; }
            results = pool.slice(pool.length - count);
          } else {
            var seen = {};
            while (results.length < count) { var v = randInt(min,max); if (!seen[v]) { seen[v]=1; results.push(v); } }
          }
        } else {
          for (var k=0;k<count;k++) results.push(randInt(min,max));
        }
        if (sortBox.input.checked) results.sort(function(a,b){return a-b;});
        out.value = results.join(sepSel.value);
        meta.appendChild(ui.el('span','t-stat', results.length + ' 个'));
        meta.appendChild(ui.el('span','t-stat', '范围 [' + min + ', ' + max + ']'));
        meta.appendChild(ui.el('span','t-stat', noDupBox.input.checked ? '不重复' : '可重复'));

        var sum = 0, minV = results[0], maxV = results[0];
        var freq = {};
        for (var m=0;m<results.length;m++) { var rv=results[m]; sum+=rv; if(rv<minV)minV=rv; if(rv>maxV)maxV=rv; freq[rv]=(freq[rv]||0)+1; }
        var avg = sum / results.length;
        var uniq = Object.keys(freq).length;
        addStat('数量', results.length);
        addStat('最小值', minV);
        addStat('最大值', maxV);
        addStat('平均值', avg.toFixed(4).replace(/\.?0+$/,''));
        addStat('总和', sum);
        addStat('唯一值', uniq);
        addStat('重复值', results.length - uniq);
      } catch (e) { err.textContent = e && e.message ? e.message : String(e); }
    }

    genBtn.addEventListener('click', run);
    [minInput,maxInput,countInput].forEach(function(n){ n.addEventListener('change', run); });
    [noDupBox.input, sortBox.input, sepSel].forEach(function(n){ n.addEventListener('change', run); });
    run();
    return { root: root, run: run, focus: function(){minInput.focus();}, find: function(){out.focus(); return true;} };
  }

  var instance = null;
  TB.register({
    id: 'random',
    group: '生成器',
    title: '随机数生成',
    desc: '生成加密安全的随机整数与不重复抽样',
    icon: 'i-shuffle',
    keywords: ['random', 'number', '随机数', '抽样'],
    shortcuts: [{ keys:['Ctrl','Enter'], label:'生成' }, { keys:['Ctrl','F'], label:'查找' }],
    run: function(){ if(instance) instance.run(); },
    find: function(){ if(instance) return instance.find(); return false; },
    mount: function(host){ instance = build(); host.appendChild(instance.root); }
  });
})();
/* =========================================================
 * 工具：测试数据生成
 * 按字段生成姓名、邮箱、手机号、身份证、银行卡、地址等模拟数据，
 * 支持固定随机种子与 JSON / CSV / TSV / SQL / JS 输出。纯本地。
 * ========================================================= */
(function () {
  'use strict';

  var TB = window.Toolbox;
  if (!TB) return;
  var ui = TB.ui;

  var FIELDS = [
    { key: 'index', label: '序号', default: true },
    { key: 'name', label: '姓名', default: true },
    { key: 'email', label: '邮箱', default: true },
    { key: 'phone', label: '手机号', default: true },
    { key: 'idcard', label: '身份证号', default: false },
    { key: 'bankcard', label: '银行卡号', default: false },
    { key: 'company', label: '公司', default: true },
    { key: 'address', label: '地址', default: false },
    { key: 'date', label: '日期', default: true },
    { key: 'datetime', label: '日期时间', default: false },
    { key: 'uuid', label: 'UUID', default: false },
    { key: 'ip', label: 'IPv4', default: false },
    { key: 'amount', label: '金额', default: true },
    { key: 'active', label: '布尔值', default: true },
    { key: 'status', label: '状态', default: false },
    { key: 'note', label: '备注', default: false }
  ];

  var SURNAMES = '赵钱孙李周吴郑王冯陈褚卫蒋沈韩杨朱秦尤许何吕施张孔曹严华金魏陶姜谢邹喻柏水窦章云苏潘葛奚范彭郎鲁韦昌马苗凤花方俞任袁柳鲍史唐费廉岑薛雷贺倪汤滕殷罗毕郝邬安常乐于时傅皮卞齐康伍余元卜顾孟平黄和穆萧尹姚邵湛汪祁毛禹狄米贝明臧计伏成戴谈宋茅庞熊纪舒屈项祝董梁杜阮蓝闵席季麻强贾路娄危江童颜郭梅盛林刁钟徐邱骆高夏蔡田樊胡凌霍虞万支柯昝管卢莫经房裘缪干解应宗丁宣贲邓郁单杭洪包诸左石崔吉钮龚程嵇邢滑裴陆荣翁荀羊於惠甄曲家封芮羿储靳汲邴糜松井段富巫乌焦巴弓牧隗山谷车侯宓蓬全郗班仰秋仲伊宫宁仇栾暴甘钭厉戎祖武符刘景詹束龙叶幸司韶郜黎蓟薄印宿白怀蒲邰从鄂索咸籍赖卓蔺屠蒙池乔阴郁胥能苍双闻莘党翟谭贡劳逄姬申扶堵冉宰郦雍却璩桑桂濮牛寿通边扈燕冀郏浦尚农温别庄晏柴瞿阎充慕连茹习宦艾鱼容向古易慎戈廖庾终暨居衡步都耿满弘匡国文寇广禄阙东欧殳沃利蔚越夔隆师巩厍聂晁勾敖融冷訾辛阚那简饶空曾毋沙乜养鞠须丰巢关蒯相查后荆红游竺权逯盖益桓公';

  var GIVEN = ['伟', '芳', '娜', '敏', '静', '丽', '强', '磊', '军', '洋', '勇', '艳', '杰', '娟', '涛', '明', '超', '秀英', '霞', '平', '刚', '桂英', '文', '辉', '力', '子涵', '欣怡', '浩然', '雨桐', '梓涵', '宇轩', '一诺', '思远', '嘉怡', '博文', '若曦', '天佑', '诗涵', '俊杰', '晨曦'];

  var DOMAINS = ['example.com', 'test.com', 'mail.com', 'demo.cn', 'sample.org', 'corp.cn'];

  var PHONE_PREFIX = ['130', '131', '132', '133', '135', '136', '137', '138', '139', '150', '151', '152', '153', '155', '156', '157', '158', '159', '166', '170', '171', '176', '177', '178', '180', '181', '182', '183', '185', '186', '187', '188', '189', '191', '198', '199'];

  var CITY_PROVINCE = [
    '北京', '上海', '广州', '深圳', '杭州', '南京', '成都', '武汉', '西安', '苏州',
    '天津', '重庆', '长沙', '郑州', '青岛', '宁波', '厦门', '福州', '合肥', '济南'
  ];

  var STREET = ['中山路', '人民路', '解放路', '建设路', '长江路', '黄河路', '科技路', '创业路', '文华路', '和平街', '新华路', '滨江大道', '高新路', '文化街', '朝阳路'];

  var DISTRICTS = ['朝阳区', '海淀区', '浦东新区', '南山区', '西湖区', '鼓楼区', '武侯区', '江汉区', '雁塔区', '姑苏区'];

  var COMPANY_A = ['云启', '星河', '智联', '远航', '恒信', '博远', '华创', '的卢', '迅捷', '万象', '天工', '格物', '深蓝', '青禾', '长风', '新程'];
  var COMPANY_B = ['网络科技', '信息技术', '数据服务', '智能科技', '软件', '电子商务', '文化传媒', '供应链管理'];
  var COMPANY_C = ['有限公司', '股份有限公司', '集团有限公司', '（中国）有限公司'];

  var NOTES = ['测试数据，请勿用于生产', '随机生成', '示例记录', '仅供联调使用', '自动生成，人工复核', ''];

  var STATUS = ['active', 'inactive', 'pending', 'disabled'];

  var REGION_CODES = ['110101', '310101', '440305', '330106', '510107', '320102', '420106', '610113', '370102', '500103', '350203', '230103', '430104', '410105', '120101'];

  function mulberry32(seed) {
    var a = seed >>> 0;
    return function () {
      a |= 0;
      a = (a + 0x6D2B79F5) | 0;
      var t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  function randomInt(rand, min, max) {
    return min + Math.floor(rand() * (max - min + 1));
  }
  function pick(rand, list) {
    return list[Math.floor(rand() * list.length)];
  }
  function digits(rand, count) {
    var out = '';
    for (var i = 0; i < count; i++) out += String(Math.floor(rand() * 10));
    return out;
  }
  function pad(value, length) {
    var text = String(value);
    while (text.length < length) text = '0' + text;
    return text;
  }
  function dateParts(rand) {
    var start = Date.UTC(2020, 0, 1);
    var end = Date.UTC(2026, 11, 31);
    var time = start + Math.floor(rand() * (end - start));
    var date = new Date(time);
    return {
      date: date.getUTCFullYear() + '-' + pad(date.getUTCMonth() + 1, 2) + '-' + pad(date.getUTCDate(), 2),
      datetime: date.getUTCFullYear() + '-' + pad(date.getUTCMonth() + 1, 2) + '-' + pad(date.getUTCDate(), 2) +
        ' ' + pad(date.getUTCHours(), 2) + ':' + pad(date.getUTCMinutes(), 2) + ':' + pad(date.getUTCSeconds(), 2)
    };
  }

  function uuidv4(rand) {
    var bytes = [];
    for (var i = 0; i < 16; i++) bytes.push(Math.floor(rand() * 256));
    bytes[6] = (bytes[6] & 0x0f) | 0x40;
    bytes[8] = (bytes[8] & 0x3f) | 0x80;
    var hex = bytes.map(function (b) { return pad(b.toString(16), 2); });
    return hex.slice(0, 4).join('') + '-' + hex.slice(4, 6).join('') + '-' + hex.slice(6, 8).join('') +
      '-' + hex.slice(8, 10).join('') + '-' + hex.slice(10, 16).join('');
  }

  function idCheckDigit(first17) {
    var weights = [7, 9, 10, 5, 8, 4, 2, 1, 6, 3, 7, 9, 10, 5, 8, 4, 2];
    var codes = '10X98765432';
    var sum = 0;
    for (var i = 0; i < 17; i++) sum += Number(first17.charAt(i)) * weights[i];
    return codes.charAt(sum % 11);
  }

  function makeIdCard(rand) {
    var region = pick(rand, REGION_CODES);
    var year = randomInt(rand, 1970, 2005);
    var month = randomInt(rand, 1, 12);
    var day = randomInt(rand, 1, 28);
    var seq = digits(rand, 2) + String(randomInt(rand, 0, 9));
    var first17 = region + year + pad(month, 2) + pad(day, 2) + seq;
    return first17 + idCheckDigit(first17);
  }

  function luhnCheckDigit(partial) {
    var sum = 0;
    var double = true;
    for (var i = partial.length - 1; i >= 0; i--) {
      var d = Number(partial.charAt(i));
      if (double) {
        d *= 2;
        if (d > 9) d -= 9;
      }
      sum += d;
      double = !double;
    }
    return String((10 - (sum % 10)) % 10);
  }

  function makeBankCard(rand) {
    var brands = [
      { prefix: '4', length: 16 },
      { prefix: '51', length: 16 },
      { prefix: '52', length: 16 },
      { prefix: '53', length: 16 },
      { prefix: '622202', length: 16 },
      { prefix: '622848', length: 19 },
      { prefix: '35', length: 16 },
      { prefix: '6011', length: 16 }
    ];
    var brand = pick(rand, brands);
    var partial = brand.prefix + digits(rand, brand.length - brand.prefix.length - 1);
    return partial + luhnCheckDigit(partial);
  }

  function makeRow(rand, index, fields) {
    var row = {};
    var name = '';
    var birth = dateParts(rand);
    fields.forEach(function (key) {
      if (key === 'index') row.index = index + 1;
      else if (key === 'name') {
        name = pick(rand, SURNAMES.split('')) + pick(rand, GIVEN);
        row.name = name;
      } else if (key === 'email') {
        var ascii = 'user' + digits(rand, 4);
        row.email = ascii + '@' + pick(rand, DOMAINS);
      } else if (key === 'phone') row.phone = pick(rand, PHONE_PREFIX) + digits(rand, 8);
      else if (key === 'idcard') row.idcard = makeIdCard(rand);
      else if (key === 'bankcard') row.bankcard = makeBankCard(rand);
      else if (key === 'company') row.company = pick(rand, COMPANY_A) + pick(rand, COMPANY_B) + pick(rand, COMPANY_C);
      else if (key === 'address') row.address = pick(rand, CITY_PROVINCE) + '市' + pick(rand, DISTRICTS) + pick(rand, STREET) + randomInt(rand, 1, 999) + '号';
      else if (key === 'date') row.date = birth.date;
      else if (key === 'datetime') row.datetime = birth.datetime;
      else if (key === 'uuid') row.uuid = uuidv4(rand);
      else if (key === 'ip') row.ip = randomInt(rand, 1, 223) + '.' + randomInt(rand, 0, 255) + '.' + randomInt(rand, 0, 255) + '.' + randomInt(rand, 1, 254);
      else if (key === 'amount') row.amount = Number((rand() * 99999).toFixed(2));
      else if (key === 'active') row.active = rand() > 0.35;
      else if (key === 'status') row.status = pick(rand, STATUS);
      else if (key === 'note') row.note = pick(rand, NOTES);
    });
    return row;
  }

  function csvCell(value) {
    if (value === null || value === undefined) return '';
    if (typeof value === 'number' || typeof value === 'boolean') return String(value);
    return '"' + String(value).replace(/"/g, '""') + '"';
  }

  function toCsv(rows, fields, separator) {
    var lines = [fields.join(separator)];
    rows.forEach(function (row) {
      lines.push(fields.map(function (key) { return csvCell(row[key]); }).join(separator));
    });
    return lines.join('\n');
  }

  function toSql(rows, fields) {
    var columns = fields.map(function (key) { return '`' + key + '`'; }).join(', ');
    var lines = ['INSERT INTO `mock_data` (' + columns + ') VALUES'];
    var values = rows.map(function (row) {
      return fields.map(function (key) {
        var value = row[key];
        if (value === null || value === undefined) return 'NULL';
        if (typeof value === 'boolean') return value ? '1' : '0';
        if (typeof value === 'number') return String(value);
        return "'" + String(value).replace(/'/g, "''") + "'";
      });
    });
    return lines[0] + '\n' + values.map(function (list) { return '  (' + list.join(', ') + ')'; }).join(',\n') + ';';
  }

  function build() {
    var root = ui.el('section', 't-page');
    root.appendChild(ui.head({
      icon: 'i-shuffle',
      title: '测试数据生成',
      desc: '生成姓名、邮箱、手机号、身份证、银行卡、地址等模拟数据，输出 JSON / CSV / SQL。',
      search: true
    }));

    var toolbar = ui.el('div', 't-toolbar');
    var options = ui.el('div', 't-options');

    var countInput = ui.el('input', 't-input');
    countInput.type = 'number';
    countInput.min = '1';
    countInput.max = '1000';
    countInput.value = '10';
    countInput.style.width = '90px';
    countInput.setAttribute('aria-label', '生成条数');
    options.appendChild(ui.field('条数', countInput));

    var seedInput = ui.el('input', 't-input');
    seedInput.type = 'text';
    seedInput.placeholder = '留空随机';
    seedInput.style.width = '110px';
    seedInput.setAttribute('aria-label', '随机种子');
    options.appendChild(ui.field('种子', seedInput));

    var formatSeg = ui.segmented([
      { value: 'json', label: 'JSON' },
      { value: 'csv', label: 'CSV' },
      { value: 'tsv', label: 'TSV' },
      { value: 'sql', label: 'SQL' },
      { value: 'js', label: 'JS' }
    ], { value: 'json', ariaLabel: '输出格式', onChange: run });
    options.appendChild(formatSeg.root);
    toolbar.appendChild(options);

    var actions = ui.el('div', 't-actions');
    actions.appendChild(ui.miniButton('查找', { icon: 'i-search', onClick: function () { TB.find(); } }));
    actions.appendChild(ui.miniButton('全部字段', { icon: 'i-check', onClick: function () {
      checkboxes.forEach(function (box) { box.input.checked = true; });
      run();
    } }));
    actions.appendChild(ui.miniButton('重置', { icon: 'i-undo', onClick: function () {
      checkboxes.forEach(function (box, index) { box.input.checked = FIELDS[index].default; });
      countInput.value = '10'; seedInput.value = ''; run();
    } }));
    actions.appendChild(ui.miniButton('清空', { icon: 'i-trash', danger: true, onClick: function () {
      output.value = ''; err.textContent = ''; stats.textContent = '';
    } }));
    actions.appendChild(ui.miniButton('下载', { icon: 'i-download', onClick: function () {
      if (!output.value) { ui.toast('没有可下载的内容'); return; }
      var ext = { json: 'json', csv: 'csv', tsv: 'tsv', sql: 'sql', js: 'js' }[formatSeg.value] || 'txt';
      var mime = ext === 'json' ? 'application/json' : 'text/plain';
      ui.downloadText('test-data.' + ext, output.value, mime + ';charset=utf-8');
    } }));
    var runBtn = ui.el('button', 'btn btn-primary btn-sm');
    runBtn.type = 'button';
    runBtn.appendChild(ui.icon('i-sparkles'));
    runBtn.appendChild(document.createTextNode('生成'));
    actions.appendChild(runBtn);
    toolbar.appendChild(actions);
    root.appendChild(toolbar);

    var cols = ui.el('div', 't-cols');
    var left = ui.el('section', 't-col');
    left.appendChild(ui.colHead('字段'));
    var leftBody = ui.el('div', 't-col-body');
    var fieldBox = ui.el('div', 't-group');
    fieldBox.style.cssText = 'display:grid;grid-template-columns:repeat(auto-fill,minmax(110px,1fr));gap:8px 12px;';
    var checkboxes = [];
    FIELDS.forEach(function (field, index) {
      var box = ui.checkbox(field.label, { checked: field.default });
      checkboxes.push(box);
      fieldBox.appendChild(box.label);
      box.input.addEventListener('change', run);
    });
    leftBody.appendChild(fieldBox);
    leftBody.appendChild(ui.note('使用固定种子可重复生成同一批数据。身份证与银行卡均通过校验位，仅用于测试。', 'info', 'i-lock'));
    left.appendChild(leftBody);

    var right = ui.el('section', 't-col');
    right.appendChild(ui.colHead('生成结果', { actions: [ui.copyButton(function () { return output.value; }, '复制结果')] }));
    var rightBody = ui.el('div', 't-col-body');
    var output = ui.textarea('', { readonly: true, label: '生成的数据' });
    output.classList.add('is-mono-big');
    output.style.minHeight = '360px';
    rightBody.appendChild(output);
    var stats = ui.el('div', 't-stats');
    rightBody.appendChild(stats);
    var err = ui.el('p', 't-error');
    rightBody.appendChild(err);
    right.appendChild(rightBody);

    cols.appendChild(left); cols.appendChild(right);
    root.appendChild(cols);

    function addStat(label, value) {
      var span = ui.el('span', 't-stat');
      span.appendChild(document.createTextNode(label + ' '));
      span.appendChild(ui.el('b', '', String(value)));
      stats.appendChild(span);
    }

    function selectedFields() {
      var keys = [];
      checkboxes.forEach(function (box, index) {
        if (box.input.checked) keys.push(FIELDS[index].key);
      });
      return keys;
    }

    function run() {
      err.textContent = '';
      stats.textContent = '';
      output.value = '';

      var fields = selectedFields();
      if (!fields.length) { err.textContent = '请至少选择一个字段'; return; }

      var count = Math.floor(Number(countInput.value));
      if (!isFinite(count) || count < 1) { err.textContent = '条数需要大于 0'; return; }
      count = Math.min(1000, count);

      var seedText = seedInput.value.trim();
      var seed;
      if (seedText) {
        seed = 0;
        for (var i = 0; i < seedText.length; i++) seed = (seed * 31 + seedText.charCodeAt(i)) >>> 0;
        if (/^-?\d+$/.test(seedText)) seed = Number(seedText) >>> 0;
      } else {
        seed = (Date.now() ^ Math.floor(Math.random() * 0xffffffff)) >>> 0;
        seedInput.placeholder = '本次：' + seed;
      }

      var rand = mulberry32(seed);
      var rows = [];
      for (var r = 0; r < count; r++) rows.push(makeRow(rand, r, fields));

      try {
        if (formatSeg.value === 'json') output.value = JSON.stringify(rows, null, 2);
        else if (formatSeg.value === 'csv') output.value = toCsv(rows, fields, ',');
        else if (formatSeg.value === 'tsv') output.value = toCsv(rows, fields, '\t');
        else if (formatSeg.value === 'sql') output.value = toSql(rows, fields);
        else {
          output.value = 'const data = ' + JSON.stringify(rows, null, 2) + ';';
        }
      } catch (e) {
        err.textContent = e && e.message ? e.message : String(e);
        return;
      }

      addStat('条数', rows.length);
      addStat('字段', fields.length);
      addStat('种子', seed);
      addStat('大小', ui.formatBytes(new TextEncoder().encode(output.value).length));
    }

    runBtn.addEventListener('click', run);
    countInput.addEventListener('input', ui.debounce(run, 300));
    seedInput.addEventListener('input', ui.debounce(run, 300));
    formatSeg.root.addEventListener('change', run);

    run();

    return {
      root: root,
      run: run,
      focus: function () { countInput.focus(); countInput.select(); },
      find: function () { countInput.focus(); countInput.select(); return true; }
    };
  }

  var instance = null;
  TB.register({
    id: 'test-data',
    group: '生成器',
    title: '测试数据生成',
    desc: '生成姓名、邮箱、手机号、身份证、银行卡、地址等模拟数据',
    icon: 'i-shuffle',
    keywords: ['mock', 'faker', 'test', 'data', 'seed', '测试数据', '模拟数据', '随机'],
    shortcuts: [
      { keys: ['Ctrl', 'Enter'], label: '生成' },
      { keys: ['Ctrl', 'F'], label: '聚焦条数' }
    ],
    run: function () { if (instance) instance.run(); },
    find: function () { if (instance) return instance.find(); return false; },
    mount: function (host) { instance = build(); host.appendChild(instance.root); }
  });
})();

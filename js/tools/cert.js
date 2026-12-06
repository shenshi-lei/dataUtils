/* =========================================================
 * 工具：证书解析
 * 解析 PEM / DER X.509 证书：主体、签发者、SAN、有效期、密钥、
 * 扩展与 SHA-1 / SHA-256 指纹。纯本地，不上传证书。
 * ========================================================= */
(function () {
  'use strict';

  var TB = window.Toolbox;
  if (!TB) return;
  var ui = TB.ui;

  var OID_NAMES = {
    '2.5.4.3': 'CN',
    '2.5.4.4': 'SN',
    '2.5.4.5': 'serialNumber',
    '2.5.4.6': 'C',
    '2.5.4.7': 'L',
    '2.5.4.8': 'ST',
    '2.5.4.9': 'street',
    '2.5.4.10': 'O',
    '2.5.4.11': 'OU',
    '2.5.4.12': 'title',
    '2.5.4.17': 'postalCode',
    '2.5.4.42': 'GN',
    '2.5.4.46': 'dnQualifier',
    '1.2.840.113549.1.9.1': 'emailAddress',
    '0.9.2342.19200300.100.1.25': 'DC',
    '1.3.6.1.4.1.311.60.2.1.3': 'jurisdictionC'
  };

  var ALG_NAMES = {
    '1.2.840.113549.1.1.1': 'RSA',
    '1.2.840.113549.1.1.4': 'MD5 with RSA',
    '1.2.840.113549.1.1.5': 'SHA-1 with RSA',
    '1.2.840.113549.1.1.10': 'RSASSA-PSS',
    '1.2.840.113549.1.1.11': 'SHA-256 with RSA',
    '1.2.840.113549.1.1.12': 'SHA-384 with RSA',
    '1.2.840.113549.1.1.13': 'SHA-512 with RSA',
    '1.2.840.113549.1.1.14': 'SHA-224 with RSA',
    '1.2.840.10045.2.1': 'EC',
    '1.2.840.10045.4.1': 'ECDSA with SHA-1',
    '1.2.840.10045.4.3.2': 'ECDSA with SHA-256',
    '1.2.840.10045.4.3.3': 'ECDSA with SHA-384',
    '1.2.840.10045.4.3.4': 'ECDSA with SHA-512',
    '1.3.101.112': 'Ed25519',
    '1.3.101.113': 'Ed448',
    '1.2.840.10040.4.1': 'DSA'
  };

  var CURVE_NAMES = {
    '1.2.840.10045.3.1.7': 'P-256',
    '1.3.132.0.34': 'P-384',
    '1.3.132.0.35': 'P-521',
    '1.3.132.0.10': 'secp256k1',
    '1.2.840.10045.3.1.1': 'P-192'
  };

  var EXT_NAMES = {
    '2.5.29.14': 'Subject Key Identifier',
    '2.5.29.15': 'Key Usage',
    '2.5.29.17': 'Subject Alternative Name',
    '2.5.29.18': 'Issuer Alternative Name',
    '2.5.29.19': 'Basic Constraints',
    '2.5.29.30': 'Name Constraints',
    '2.5.29.31': 'CRL Distribution Points',
    '2.5.29.32': 'Certificate Policies',
    '2.5.29.33': 'Policy Mappings',
    '2.5.29.35': 'Authority Key Identifier',
    '2.5.29.36': 'Policy Constraints',
    '2.5.29.37': 'Extended Key Usage',
    '2.5.29.46': 'Freshest CRL',
    '2.5.29.54': 'Inhibit Any Policy',
    '1.3.6.1.5.5.7.1.1': 'Authority Information Access',
    '1.3.6.1.5.5.7.1.11': 'Subject Information Access',
    '1.3.6.1.4.1.11129.2.4.2': 'Certificate Transparency SCT'
  };

  var KU_BITS = ['digitalSignature', 'nonRepudiation', 'keyEncipherment', 'dataEncipherment', 'keyAgreement', 'keyCertSign', 'cRLSign', 'encipherOnly', 'decipherOnly'];
  var EKU_NAMES = {
    '1.3.6.1.5.5.7.3.1': 'serverAuth',
    '1.3.6.1.5.5.7.3.2': 'clientAuth',
    '1.3.6.1.5.5.7.3.3': 'codeSigning',
    '1.3.6.1.5.5.7.3.4': 'emailProtection',
    '1.3.6.1.5.5.7.3.8': 'timeStamping',
    '1.3.6.1.5.5.7.3.9': 'OCSPSigning',
    '2.5.29.37.0': 'anyExtendedKeyUsage'
  };

  function Reader(bytes, start, end) {
    this.bytes = bytes;
    this.pos = start || 0;
    this.end = end == null ? bytes.length : end;
  }
  Reader.prototype.read = function () {
    if (this.pos >= this.end) throw new Error('DER 数据提前结束');
    var tag = this.bytes[this.pos++];
    if (this.pos >= this.end) throw new Error('DER 长度缺失');
    var first = this.bytes[this.pos++];
    var length = 0;
    if (first < 0x80) {
      length = first;
    } else {
      var count = first & 0x7f;
      if (count === 0 || count > 4) throw new Error('不支持的 DER 长度格式');
      for (var i = 0; i < count; i++) {
        if (this.pos >= this.end) throw new Error('DER 长度截断');
        length = length * 256 + this.bytes[this.pos++];
      }
    }
    if (this.pos + length > this.end) throw new Error('DER 内容长度超出范围');
    var result = {
      tag: tag,
      start: this.pos,
      length: length,
      end: this.pos + length,
      raw: this.bytes.subarray(this.pos, this.pos + length)
    };
    this.pos += length;
    return result;
  };
  Reader.prototype.child = function (tlv) {
    return new Reader(this.bytes, tlv.start, tlv.end);
  };

  function bytesToHex(bytes) {
    var out = '';
    for (var i = 0; i < bytes.length; i++) out += ('0' + bytes[i].toString(16)).slice(-2);
    return out;
  }
  function bytesToHexColon(bytes) {
    var out = [];
    for (var i = 0; i < bytes.length; i++) out.push(('0' + bytes[i].toString(16)).slice(-2));
    return out.join(':').toUpperCase();
  }
  function ascii(bytes) {
    var out = '';
    for (var i = 0; i < bytes.length; i++) out += String.fromCharCode(bytes[i]);
    return out;
  }
  function decodeString(tlv) {
    if (tlv.tag === 0x1e) {
      var units = [];
      for (var i = 0; i + 1 < tlv.raw.length; i += 2) units.push((tlv.raw[i] << 8) | tlv.raw[i + 1]);
      return String.fromCharCode.apply(null, units);
    }
    if (tlv.tag === 0x1c) {
      var points = [];
      for (var j = 0; j + 3 < tlv.raw.length; j += 4) {
        points.push((tlv.raw[j] << 24) | (tlv.raw[j + 1] << 16) | (tlv.raw[j + 2] << 8) | tlv.raw[j + 3]);
      }
      try { return String.fromCodePoint.apply(null, points); } catch (e) { return ascii(tlv.raw); }
    }
    if (tlv.tag === 0x0c) return new TextDecoder('utf-8', { fatal: false }).decode(tlv.raw);
    if (tlv.tag === 0x1e) return ascii(tlv.raw);
    return ascii(tlv.raw);
  }

  function oidToString(bytes) {
    if (!bytes.length) return '';
    var values = [];
    var value = 0;
    for (var i = 0; i < bytes.length; i++) {
      value = (value * 128) + (bytes[i] & 0x7f);
      if ((bytes[i] & 0x80) === 0) { values.push(value); value = 0; }
    }
    if (!values.length) return '';
    var first = values[0];
    var out;
    if (first < 40) out = [0, first];
    else if (first < 80) out = [1, first - 40];
    else out = [2, first - 80];
    for (var j = 1; j < values.length; j++) out.push(values[j]);
    return out.join('.');
  }

  function parseTime(tlv) {
    var text = ascii(tlv.raw);
    var match;
    var year;
    if (tlv.tag === 0x17) {
      match = /^(\d{2})(\d{2})(\d{2})(\d{2})(\d{2})(\d{2})Z$/.exec(text);
      if (!match) throw new Error('无法解析 UTCTime：' + text);
      year = Number(match[1]);
      year += year >= 50 ? 1900 : 2000;
    } else if (tlv.tag === 0x18) {
      match = /^(\d{4})(\d{2})(\d{2})(\d{2})(\d{2})(\d{2})(?:\.(\d+))?Z$/.exec(text);
      if (!match) throw new Error('无法解析 GeneralizedTime：' + text);
      year = Number(match[1]);
    } else {
      throw new Error('未知的时间类型 0x' + tlv.tag.toString(16));
    }
    return new Date(Date.UTC(
      year, Number(match[2]) - 1, Number(match[3]),
      Number(match[4]), Number(match[5]), Number(match[6])
    ));
  }

  function parseName(tlv) {
    var reader = new Reader(tlv.raw);
    var list = [];
    while (reader.pos < reader.end) {
      var set = reader.read();
      var setReader = new Reader(set.raw);
      while (setReader.pos < setReader.end) {
        var seq = setReader.read();
        var seqReader = new Reader(seq.raw);
        var oid = seqReader.read();
        var value = seqReader.read();
        var oidText = oidToString(oid.raw);
        list.push({
          oid: oidText,
          name: OID_NAMES[oidText] || oidText,
          value: decodeString(value)
        });
      }
    }
    return list;
  }
  function nameText(list) {
    return list.map(function (item) { return item.name + '=' + item.value; }).join(', ');
  }
  function nameValue(list, name) {
    for (var i = 0; i < list.length; i++) if (list[i].name === name) return list[i].value;
    return '';
  }

  function parseGeneralNames(tlv) {
    var reader = new Reader(tlv.raw);
    var out = [];
    while (reader.pos < reader.end) {
      var item = reader.read();
      var tag = item.tag;
      if (tag === 0x82) out.push({ type: 'DNS', value: decodeString({ tag: 0x16, raw: item.raw }) });
      else if (tag === 0x81) out.push({ type: 'Email', value: decodeString({ tag: 0x16, raw: item.raw }) });
      else if (tag === 0x86) out.push({ type: 'URI', value: decodeString({ tag: 0x16, raw: item.raw }) });
      else if (tag === 0x87) {
        if (item.raw.length === 4) out.push({ type: 'IP', value: item.raw.join('.') });
        else {
          var parts = [];
          for (var i = 0; i < item.raw.length; i += 2) parts.push(((item.raw[i] << 8) | item.raw[i + 1]).toString(16));
          out.push({ type: 'IP', value: parts.join(':') });
        }
      } else if (tag === 0x88) {
        out.push({ type: 'RID', value: oidToString(item.raw) });
      } else if (tag === 0xa4) {
        var inner = new Reader(item.raw);
        var nameTlv = inner.read();
        out.push({ type: 'DirName', value: nameText(parseName(nameTlv)) });
      } else {
        out.push({ type: 'Other', value: bytesToHex(item.raw) });
      }
    }
    return out;
  }

  function parseBasicConstraints(tlv) {
    var reader = new Reader(tlv.raw);
    var ca = false;
    var pathLen = null;
    while (reader.pos < reader.end) {
      var item = reader.read();
      if (item.tag === 0x01) ca = item.raw.length && item.raw[0] !== 0;
      else if (item.tag === 0x02) {
        var value = 0;
        for (var i = 0; i < item.raw.length; i++) value = value * 256 + item.raw[i];
        pathLen = value;
      }
    }
    return { ca: ca, pathLen: pathLen };
  }

  function parseKeyUsage(tlv) {
    if (!tlv.raw.length) return [];
    var unused = tlv.raw[0];
    var bits = [];
    for (var i = 1; i < tlv.raw.length; i++) {
      for (var bit = 7; bit >= 0; bit--) bits.push((tlv.raw[i] >> bit) & 1);
    }
    if (unused > 0) bits = bits.slice(0, bits.length - unused);
    var out = [];
    bits.forEach(function (value, index) {
      if (value && KU_BITS[index]) out.push(KU_BITS[index]);
    });
    return out;
  }

  function parseEku(tlv) {
    var reader = new Reader(tlv.raw);
    var out = [];
    while (reader.pos < reader.end) {
      var item = reader.read();
      if (item.tag === 0x06) {
        var oid = oidToString(item.raw);
        out.push(EKU_NAMES[oid] || oid);
      }
    }
    return out;
  }

  function parseAia(tlv) {
    var reader = new Reader(tlv.raw);
    var out = [];
    while (reader.pos < reader.end) {
      var item = reader.read();
      if (item.tag === 0x30) {
        var inner = new Reader(item.raw);
        var method = inner.read();
        var location = inner.read();
        if (location && location.tag === 0x86) {
          out.push(decodeString({ tag: 0x16, raw: location.raw }));
        }
      }
    }
    return out;
  }

  function parseExtensions(tlv) {
    var reader = new Reader(tlv.raw);
    var out = [];
    while (reader.pos < reader.end) {
      var ext = reader.read();
      if (ext.tag !== 0x30) continue;
      var inner = new Reader(ext.raw);
      var oidTlv = inner.read();
      var oid = oidToString(oidTlv.raw);
      var critical = false;
      var valueTlv = inner.read();
      if (valueTlv.tag === 0x01) {
        critical = valueTlv.raw.length && valueTlv.raw[0] !== 0;
        valueTlv = inner.read();
      }
      var extValue = valueTlv.raw;
      var info = { oid: oid, critical: critical, name: EXT_NAMES[oid] || oid, value: extValue, text: '' };

      try {
        if (oid === '2.5.29.17' || oid === '2.5.29.18') {
          var seq = new Reader(extValue);
          var sanTlv = seq.read();
          info.names = parseGeneralNames(sanTlv);
          info.text = info.names.map(function (item) { return item.type + '=' + item.value; }).join(', ');
        } else if (oid === '2.5.29.19') {
          var bcSeq = new Reader(extValue);
          var bc = parseBasicConstraints(bcSeq.read());
          info.basic = bc;
          info.text = 'CA=' + (bc.ca ? 'TRUE' : 'FALSE') + (bc.pathLen !== null ? ', pathLen=' + bc.pathLen : '');
        } else if (oid === '2.5.29.15') {
          var kuSeq = new Reader(extValue);
          var kuBits = parseKeyUsage(kuSeq.read());
          info.keyUsage = kuBits;
          info.text = kuBits.join(', ');
        } else if (oid === '2.5.29.37') {
          var ekuSeq = new Reader(extValue);
          var eku = parseEku(ekuSeq.read());
          info.eku = eku;
          info.text = eku.join(', ');
        } else if (oid === '2.5.29.14') {
          var skiSeq = new Reader(extValue);
          var ski = skiSeq.read();
          info.text = bytesToHexColon(ski.raw);
        } else if (oid === '2.5.29.35') {
          info.text = '已包含';
        } else if (oid === '1.3.6.1.5.5.7.1.1') {
          var aiaSeq = new Reader(extValue);
          var urls = parseAia(aiaSeq.read());
          info.text = urls.join(', ');
        } else if (oid === '2.5.29.31') {
          info.text = '已包含 CRL 分发地址';
        } else {
          info.text = bytesToHex(extValue).slice(0, 80) + (extValue.length > 40 ? '…' : '');
        }
      } catch (e) {
        info.text = '扩展解析失败：' + (e && e.message ? e.message : String(e));
      }

      out.push(info);
    }
    return out;
  }

  function bitLength(bytes) {
    var index = 0;
    while (index < bytes.length && bytes[index] === 0) index++;
    if (index >= bytes.length) return 0;
    var bits = (bytes.length - index - 1) * 8;
    var value = bytes[index];
    while (value) { bits++; value >>= 1; }
    return bits;
  }

  function parseSpki(tlv) {
    var reader = new Reader(tlv.raw);
    var alg = reader.read();
    var key = reader.read();
    var algReader = new Reader(alg.raw);
    var algOidTlv = algReader.read();
    var algOid = oidToString(algOidTlv.raw);
    var params = null;
    if (algReader.pos < algReader.end) params = algReader.read();
    var keyBytes = key.raw.length ? key.raw.subarray(1) : key.raw;

    var result = {
      algorithm: ALG_NAMES[algOid] || algOid,
      oid: algOid,
      bits: 0,
      curve: ''
    };

    if (algOid === '1.2.840.113549.1.1.1') {
      try {
        var rsaReader = new Reader(keyBytes);
        var rsaSeq = rsaReader.read();
        var rsaInner = new Reader(rsaSeq.raw);
        var modulus = rsaInner.read();
        result.bits = bitLength(modulus.raw);
      } catch (e) { /* 保留 0 */ }
    } else if (algOid === '1.2.840.10045.2.1' && params && params.tag === 0x06) {
      var curveOid = oidToString(params.raw);
      result.curve = CURVE_NAMES[curveOid] || curveOid;
      result.bits = /256/.test(result.curve) ? 256 : /384/.test(result.curve) ? 384 : /521/.test(result.curve) ? 521 : 0;
    } else if (algOid === '1.3.101.112') {
      result.bits = 256;
    } else if (algOid === '1.3.101.113') {
      result.bits = 456;
    } else if (algOid === '1.2.840.10040.4.1') {
      result.bits = 0;
    }

    return result;
  }

  function parseAlgorithm(tlv) {
    var reader = new Reader(tlv.raw);
    var oid = oidToString(reader.read().raw);
    return { oid: oid, name: ALG_NAMES[oid] || oid };
  }

  function lenientBase64(text) {
    var clean = String(text).replace(/\s+/g, '').replace(/-/g, '+').replace(/_/g, '/');
    while (clean.length % 4) clean += '=';
    if (!clean) throw new Error('没有证书内容');
    var binary = atob(clean);
    var bytes = new Uint8Array(binary.length);
    for (var i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
    return bytes;
  }

  function extractDer(text) {
    var raw = String(text || '').trim();
    if (!raw) throw new Error('请粘贴 PEM 或 Base64 证书');
    var re = /-----BEGIN ([^-]+)-----([\s\S]*?)-----END \1-----/g;
    var match;
    var blocks = [];
    while ((match = re.exec(raw)) !== null) {
      if (/CERTIFICATE/i.test(match[1])) blocks.push(match[2]);
    }
    if (blocks.length) return { bytes: lenientBase64(blocks[0]), count: blocks.length };
    return { bytes: lenientBase64(raw), count: 1 };
  }

  function parseCertificate(bytes) {
    var reader = new Reader(bytes);
    var certificate = reader.read();
    if (certificate.tag !== 0x30) throw new Error('不是有效的 X.509 证书（缺少 SEQUENCE）');
    var certReader = new Reader(certificate.raw);
    var tbs = certReader.read();
    var outerAlg = certReader.read();
    var signature = certReader.read();

    var tbsReader = new Reader(tbs.raw);
    var version = 1;
    var item = tbsReader.read();
    if (item.tag === 0xa0) {
      var versionReader = new Reader(item.raw);
      var versionTlv = versionReader.read();
      var value = 0;
      for (var i = 0; i < versionTlv.raw.length; i++) value = value * 256 + versionTlv.raw[i];
      version = value + 1;
      item = tbsReader.read();
    }

    var serialTlv = item;
    var serialHex = bytesToHexColon(serialTlv.raw);
    var serialDecimal = '0';
    try {
      var dec = BigInt('0x' + (bytesToHex(serialTlv.raw) || '0'));
      serialDecimal = dec.toString();
    } catch (e) { /* 保留 0 */ }

    var sigAlgTlv = tbsReader.read();
    var sigAlg = parseAlgorithm(sigAlgTlv);
    var issuerTlv = tbsReader.read();
    var issuer = parseName(issuerTlv);
    var validityTlv = tbsReader.read();
    var validityReader = new Reader(validityTlv.raw);
    var notBefore = parseTime(validityReader.read());
    var notAfter = parseTime(validityReader.read());
    var subjectTlv = tbsReader.read();
    var subject = parseName(subjectTlv);
    var spkiTlv = tbsReader.read();
    var spki = parseSpki(spkiTlv);

    var extensions = [];
    while (tbsReader.pos < tbsReader.end) {
      var optional = tbsReader.read();
      if (optional.tag === 0xa3) {
        var extReader = new Reader(optional.raw);
        var extSeq = extReader.read();
        extensions = parseExtensions(extSeq);
      }
    }

    var outer = parseAlgorithm(outerAlg);
    var sigBytes = signature.raw.length ? signature.raw.subarray(1) : signature.raw;

    return {
      version: version,
      serialHex: serialHex,
      serialDecimal: serialDecimal,
      tbsAlgorithm: sigAlg,
      algorithm: outer,
      issuer: issuer,
      subject: subject,
      notBefore: notBefore,
      notAfter: notAfter,
      spki: spki,
      extensions: extensions,
      signatureLength: sigBytes.length,
      signaturePrefix: bytesToHex(sigBytes).slice(0, 64),
      der: bytes
    };
  }

  function digestHex(name, bytes) {
    if (!window.crypto || !crypto.subtle) return Promise.resolve('');
    return crypto.subtle.digest(name, bytes).then(function (buffer) {
      return bytesToHexColon(new Uint8Array(buffer));
    }, function () { return ''; });
  }

  function formatDate(date) {
    return date.toISOString().replace('T', ' ').replace(/\.\d+Z$/, ' UTC');
  }

  function humanDays(date) {
    var days = Math.ceil((date.getTime() - Date.now()) / 86400000);
    if (days > 0) return '剩余 ' + days + ' 天';
    if (days === 0) return '今天到期';
    return '已过期 ' + Math.abs(days) + ' 天';
  }

  var SAMPLE = [
    '-----BEGIN CERTIFICATE-----',
    'MIIDcTCCAlmgAwIBAgIQRCrzvp3kxYFHJBeIh+VL1jANBgkqhkiG9w0BAQsFADA3',
    'MQswCQYDVQQGEwJDTjESMBAGA1UECgwJRGF0YVV0aWxzMRQwEgYDVQQDDAtleGFt',
    'cGxlLmNvbTAeFw0yNjEyMDYwNDEzMTRaFw0yODEyMDYwNDIzMTRaMDcxCzAJBgNV',
    'BAYTAkNOMRIwEAYDVQQKDAlEYXRhVXRpbHMxFDASBgNVBAMMC2V4YW1wbGUuY29t',
    'MIIBIjANBgkqhkiG9w0BAQEFAAOCAQ8AMIIBCgKCAQEAorA0EMC6mJEmwC7ke3Y+',
    '4c3WpM9Y1CztYznPF3pK9y+kJTQEh9nQp/7nfRAC692kN+9RaPo7Eu5UBMuBpGGQ',
    '7926vOMENk5ZlrcQ6JnPMRVgxQbyCblc7R3LoZlYroxpi4iGzJJggDpaxWP6fk3W',
    'j5UT5Lg8GVxI8L79cAhnXOg9Tu3FTeSdJpOrRQjzVEKUsTZCBBvxP+HvMiEJInb7',
    'ZUewx44NwfQaQhyBHnHt3o6DgPG8ythqpFT5l6VHb7V6L3wvVqEb8tRUeWt5qmyn',
    'clwkjFjduJHUOrYeFUfKONxb1qBIRcyZjuMenhFNUrJewm+Y7YQ2jtsIMMmcjeK3',
    '8QIDAQABo3kwdzAOBgNVHQ8BAf8EBAMCBaAwHQYDVR0lBBYwFAYIKwYBBQUHAwIG',
    'CCsGAQUFBwMBMCcGA1UdEQQgMB6CC2V4YW1wbGUuY29tgg93d3cuZXhhbXBsZS5j',
    'b20wHQYDVR0OBBYEFAvuC04QUI9+XDm8G3vbHz3UOfMmMA0GCSqGSIb3DQEBCwUA',
    'A4IBAQCTplEqyjjqr50HE7vKaWIOtvCNRKcorClTQAFsyJbvEsK3xUB2e6oYZJa/',
    '0uK1gC49TxdwaoLmDu3v1zVUdtuPjTtjZ42V9QuORkAOjTzpaAt2fGlY7qj8SDxn',
    'xkoXWL3GkDaltUo6GXKeZdum2qdW9ozVOg9bOm7hIBe0xnSR0np3+ysH3EkMMyC/',
    'EscB72iwhnjhbi92ITIpHkJTqUa0oTLs9BEjKjN8gJjSepwtLCJG+vr5LTtucT+4',
    'MOPZrBNUAa1YiIe2XlnN4gWVzlAlGtM15eJlH4ABNk7b7PDgqHybT42TO7+GYy5w',
    '5d40sULsiSsKTCtx98JeZ35a24Ut',
    '-----END CERTIFICATE-----'
  ].join('\n');

  function build() {
    var root = ui.el('section', 't-page');
    root.appendChild(ui.head({
      icon: 'i-shield',
      title: '证书解析',
      desc: '解析 X.509 证书的主体、SAN、有效期、公钥、扩展与指纹。',
      search: true
    }));

    var toolbar = ui.el('div', 't-toolbar');
    var options = ui.el('div', 't-options');
    options.appendChild(ui.el('span', 't-hint', '支持 PEM（-----BEGIN CERTIFICATE-----）或纯 Base64 / DER 转 Base64'));
    toolbar.appendChild(options);

    var actions = ui.el('div', 't-actions');
    actions.appendChild(ui.miniButton('查找', { icon: 'i-search', onClick: function () { TB.find(); } }));
    actions.appendChild(ui.miniButton('示例', { icon: 'i-file', onClick: function () { input.value = SAMPLE; run(); } }));
    actions.appendChild(ui.miniButton('清空', { icon: 'i-trash', danger: true, onClick: function () {
      input.value = ''; err.textContent = ''; rows.textContent = ''; stats.textContent = '';
    } }));
    actions.appendChild(ui.copyButton(function () { return resultText(); }, '复制结果'));
    var runBtn = ui.el('button', 'btn btn-primary btn-sm');
    runBtn.type = 'button';
    runBtn.appendChild(ui.icon('i-sparkles'));
    runBtn.appendChild(document.createTextNode('解析'));
    actions.appendChild(runBtn);
    toolbar.appendChild(actions);
    root.appendChild(toolbar);

    var cols = ui.el('div', 't-cols');
    var left = ui.el('section', 't-col');
    left.appendChild(ui.colHead('证书', { actions: [ui.copyButton(function () { return input.value; }, '复制')] }));
    var leftBody = ui.el('div', 't-col-body');
    var input = ui.textarea('粘贴 PEM 证书…', { label: '证书输入' });
    input.classList.add('is-mono-big');
    leftBody.appendChild(input);
    var err = ui.el('p', 't-error');
    leftBody.appendChild(err);
    leftBody.appendChild(ui.note('证书只在本地解析，不会上传或联网校验证书链。', 'info', 'i-lock'));
    left.appendChild(leftBody);

    var right = ui.el('section', 't-col');
    right.appendChild(ui.colHead('解析结果'));
    var rightBody = ui.el('div', 't-col-body');
    var stats = ui.el('div', 't-stats');
    rightBody.appendChild(stats);
    var rows = ui.el('div', 't-rows');
    rightBody.appendChild(rows);
    right.appendChild(rightBody);

    cols.appendChild(left); cols.appendChild(right);
    root.appendChild(cols);

    var requestId = 0;

    function addRow(key, value) {
      var row = ui.el('div', 't-row');
      row.appendChild(ui.el('div', 't-row-key', key));
      row.appendChild(ui.el('div', 't-row-val', String(value)));
      rows.appendChild(row);
    }
    function addStat(label, value) {
      var span = ui.el('span', 't-stat');
      span.appendChild(document.createTextNode(label + ' '));
      span.appendChild(ui.el('b', '', String(value)));
      stats.appendChild(span);
    }
    function resultText() {
      var lines = [];
      rows.querySelectorAll('.t-row').forEach(function (row) {
        var k = row.querySelector('.t-row-key');
        var v = row.querySelector('.t-row-val');
        if (k && v) lines.push(k.textContent + ': ' + v.textContent);
      });
      return lines.join('\n');
    }

    function run() {
      requestId++;
      err.textContent = '';
      rows.textContent = '';
      stats.textContent = '';

      var raw = input.value.trim();
      if (!raw) return;

      var cert;
      var info;
      try {
        info = extractDer(raw);
        cert = parseCertificate(info.bytes);
      } catch (e) {
        err.textContent = e && e.message ? e.message : String(e);
        return;
      }

      var now = Date.now();
      var expired = cert.notAfter.getTime() < now;
      var notYet = cert.notBefore.getTime() > now;
      var days = Math.ceil((cert.notAfter.getTime() - now) / 86400000);
      var sanExt = cert.extensions.filter(function (ext) { return ext.oid === '2.5.29.17'; })[0];
      var basicExt = cert.extensions.filter(function (ext) { return ext.oid === '2.5.29.19'; })[0];
      var kuExt = cert.extensions.filter(function (ext) { return ext.oid === '2.5.29.15'; })[0];
      var ekuExt = cert.extensions.filter(function (ext) { return ext.oid === '2.5.29.37'; })[0];
      var skiExt = cert.extensions.filter(function (ext) { return ext.oid === '2.5.29.14'; })[0];

      addStat('证书大小', ui.formatBytes(cert.der.length));
      addStat('扩展', cert.extensions.length);
      addStat('SAN', sanExt && sanExt.names ? sanExt.names.length : 0);
      addStat('状态', expired ? '已过期' : notYet ? '未生效' : '有效');

      addRow('版本', 'v' + cert.version);
      addRow('序列号', cert.serialHex || '（空）');
      addRow('序列号（十进制）', cert.serialDecimal);
      addRow('签名算法', cert.algorithm.name + (cert.algorithm.oid !== cert.tbsAlgorithm.oid ? '（TBS 算法：' + cert.tbsAlgorithm.name + '）' : ''));
      addRow('签发者', nameText(cert.issuer));
      addRow('主题', nameText(cert.subject));
      addRow('常用名 CN', nameValue(cert.subject, 'CN') || '（无）');
      addRow('组织 O', nameValue(cert.subject, 'O') || '（无）');
      addRow('生效时间', formatDate(cert.notBefore));
      addRow('到期时间', formatDate(cert.notAfter));
      addRow('有效期状态', expired ? '已过期 ' + Math.abs(days) + ' 天' : notYet ? '尚未生效' : '剩余 ' + days + ' 天');
      addRow('公钥算法', cert.spki.algorithm + (cert.spki.bits ? ' / ' + cert.spki.bits + ' bit' : '') + (cert.spki.curve ? '（' + cert.spki.curve + '）' : ''));
      addRow('证书链数量', info.count + ' 段' + (info.count > 1 ? '（仅解析第一段）' : ''));

      if (sanExt && sanExt.names && sanExt.names.length) {
        addRow('SAN 数量', sanExt.names.length);
        sanExt.names.forEach(function (name) { addRow('SAN · ' + name.type, name.value); });
      } else {
        addRow('SAN', '（无）');
      }

      if (basicExt && basicExt.basic) {
        addRow('基本约束', 'CA=' + (basicExt.basic.ca ? 'TRUE' : 'FALSE') + (basicExt.basic.pathLen !== null ? '，pathLen=' + basicExt.basic.pathLen : ''));
      }
      if (kuExt) addRow('密钥用法', (kuExt.keyUsage || []).join(', ') || '（空）');
      if (ekuExt) addRow('扩展密钥用法', (ekuExt.eku || []).join(', ') || '（空）');
      if (skiExt) addRow('主体密钥标识', skiExt.text);

      cert.extensions.forEach(function (ext, index) {
        addRow('扩展 ' + (index + 1) + ' · ' + ext.name + (ext.critical ? '（critical）' : ''), ext.text || '（空）');
      });

      addRow('签名值长度', cert.signatureLength + ' 字节');
      addRow('签名值前缀', cert.signaturePrefix + (cert.signatureLength * 2 > 64 ? '…' : ''));
      addRow('SHA-1 指纹', '计算中…');
      addRow('SHA-256 指纹', '计算中…');

      var myId = requestId;
      Promise.all([digestHex('SHA-1', cert.der), digestHex('SHA-256', cert.der)]).then(function (digests) {
        if (myId !== requestId) return;
        var all = rows.querySelectorAll('.t-row');
        for (var i = all.length - 1; i >= 0; i--) {
          var key = all[i].querySelector('.t-row-key');
          var val = all[i].querySelector('.t-row-val');
          if (!key || !val) continue;
          if (key.textContent === 'SHA-1 指纹') val.textContent = digests[0] || '当前环境不支持 WebCrypto';
          if (key.textContent === 'SHA-256 指纹') val.textContent = digests[1] || '当前环境不支持 WebCrypto';
        }
      });
    }

    runBtn.addEventListener('click', run);
    input.addEventListener('input', ui.debounce(run, 300));

    input.value = SAMPLE;
    run();

    return {
      root: root,
      run: run,
      focus: function () { input.focus(); },
      find: function () { input.focus(); input.select(); return true; }
    };
  }

  var instance = null;
  TB.register({
    id: 'cert',
    group: '加解密',
    title: '证书解析',
    desc: 'X.509 证书主体、SAN、有效期、公钥、扩展与指纹',
    icon: 'i-shield',
    keywords: ['cert', 'certificate', 'x509', 'pem', 'san', 'tls', 'ssl', '证书', '指纹'],
    shortcuts: [
      { keys: ['Ctrl', 'Enter'], label: '解析' },
      { keys: ['Ctrl', 'F'], label: '聚焦输入' }
    ],
    run: function () { if (instance) instance.run(); },
    find: function () { if (instance) return instance.find(); return false; },
    mount: function (host) { instance = build(); host.appendChild(instance.root); }
  });
})();

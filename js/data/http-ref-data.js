/* http-ref-data.js 的参考数据：独立成文件，随工具脚本按需加载。
 * 由工具清单的 extra 字段在 http-ref.js 之前载入，挂到 window.HttpRefData。 */
(function () {
  'use strict';

  var CATS = [
    '全部', '1xx', '2xx', '3xx', '4xx', '5xx', '请求方法',
    '常见请求头', '常见响应头', 'MIME 类型', '常用片段'
  ];

  var COMMANDS = [
    {
      cmd: '100 Continue',
      title: '继续发送',
      cat: '1xx',
      desc: '服务器已收到请求头，客户端可以继续发送请求体。常配合 Expect: 100-continue 用于大文件上传前的预检。',
      usage: '',
      example: '',
      tags: ['100', 'Continue', '信息', '上传']
    },
    {
      cmd: '101 Switching Protocols',
      title: '切换协议',
      cat: '1xx',
      desc: '服务器同意升级协议，响应中通过 Upgrade 指明新协议。WebSocket 握手成功时返回此状态。',
      usage: '',
      example: '',
      tags: ['101', 'Switching Protocols', 'WebSocket', '升级']
    },
    {
      cmd: '102 Processing',
      title: '处理中',
      cat: '1xx',
      desc: 'WebDAV 扩展状态，表示请求已收到但尚未完成，用于避免客户端长时间等待超时。',
      usage: '',
      example: '',
      tags: ['102', 'Processing', 'WebDAV', '处理中']
    },
    {
      cmd: '200 OK',
      title: '请求成功',
      cat: '2xx',
      desc: '最常见的成功状态，响应体内容取决于请求方法和资源类型。GET 返回资源，POST 返回处理结果。',
      usage: '',
      example: '',
      tags: ['200', 'OK', '成功', '响应']
    },
    {
      cmd: '201 Created',
      title: '资源已创建',
      cat: '2xx',
      desc: '请求成功并创建了新资源，通常用于 POST 或 PUT。响应头 Location 应指向新资源的地址。',
      usage: '',
      example: '',
      tags: ['201', 'Created', '创建', 'Location']
    },
    {
      cmd: '202 Accepted',
      title: '已接受',
      cat: '2xx',
      desc: '请求已进入异步处理队列，但不代表处理完成。响应通常返回任务 ID，客户端需轮询结果。',
      usage: '',
      example: '',
      tags: ['202', 'Accepted', '异步', '任务']
    },
    {
      cmd: '203 Non-Authoritative Information',
      title: '非权威信息',
      cat: '2xx',
      desc: '返回的元信息来自代理或缓存，可能与源服务器不同。实际业务中较少主动使用。',
      usage: '',
      example: '',
      tags: ['203', 'Non-Authoritative', '代理', '缓存']
    },
    {
      cmd: '204 No Content',
      title: '无内容',
      cat: '2xx',
      desc: '请求成功但没有响应体，常用于 DELETE 或不需要返回数据的 PUT。响应不应包含 Content-Length 以外的实体。',
      usage: '',
      example: '',
      tags: ['204', 'No Content', '空响应', '删除']
    },
    {
      cmd: '206 Partial Content',
      title: '部分内容',
      cat: '2xx',
      desc: '只返回资源的一部分，用于 Range 断点续传或分片下载。响应头包含 Content-Range 描述范围。',
      usage: '',
      example: '',
      tags: ['206', 'Partial Content', 'Range', '断点续传']
    },
    {
      cmd: '301 Moved Permanently',
      title: '永久重定向',
      cat: '3xx',
      desc: '资源已永久迁移到新 URL，浏览器和搜索引擎会缓存该跳转。新地址由 Location 响应头给出。',
      usage: '',
      example: '',
      tags: ['301', '永久重定向', 'Location', 'SEO']
    },
    {
      cmd: '302 Found',
      title: '临时重定向',
      cat: '3xx',
      desc: '资源临时位于另一个 URL。历史上部分客户端会把 POST 改成 GET，需要保持方法时优先用 307。',
      usage: '',
      example: '',
      tags: ['302', 'Found', '临时重定向', 'Location']
    },
    {
      cmd: '303 See Other',
      title: '查看其他地址',
      cat: '3xx',
      desc: '要求客户端用 GET 访问 Location 指定的地址，常用于 POST 后重定向到结果页（PRG 模式）。',
      usage: '',
      example: '',
      tags: ['303', 'See Other', 'PRG', '重定向']
    },
    {
      cmd: '304 Not Modified',
      title: '资源未修改',
      cat: '3xx',
      desc: '协商缓存命中，资源未变化，响应无实体。客户端应继续使用本地缓存，常配合 ETag 或 Last-Modified。',
      usage: '',
      example: '',
      tags: ['304', 'Not Modified', '缓存', 'ETag']
    },
    {
      cmd: '307 Temporary Redirect',
      title: '临时重定向保持方法',
      cat: '3xx',
      desc: '临时重定向，但要求客户端保持原请求方法和请求体。适合 POST 等非幂等请求的临时跳转。',
      usage: '',
      example: '',
      tags: ['307', 'Temporary Redirect', '方法', '重定向']
    },
    {
      cmd: '308 Permanent Redirect',
      title: '永久重定向保持方法',
      cat: '3xx',
      desc: '永久重定向且要求保持原请求方法和请求体，可被缓存。与 301 的区别在于不改变请求方法。',
      usage: '',
      example: '',
      tags: ['308', 'Permanent Redirect', '方法', '缓存']
    },
    {
      cmd: '400 Bad Request',
      title: '请求格式错误',
      cat: '4xx',
      desc: '服务器无法理解请求，常见于参数缺失、JSON 格式错误或请求头不合法。客户端应修正请求后重试。',
      usage: '',
      example: '',
      tags: ['400', 'Bad Request', '参数', '客户端错误']
    },
    {
      cmd: '401 Unauthorized',
      title: '未认证',
      cat: '4xx',
      desc: '请求缺少有效身份凭证，响应通常带 WWW-Authenticate 说明认证方式。注意它表示未认证，不是无权限。',
      usage: '',
      example: '',
      tags: ['401', 'Unauthorized', '认证', 'WWW-Authenticate']
    },
    {
      cmd: '402 Payment Required',
      title: '需要付费',
      cat: '4xx',
      desc: '保留状态码，部分付费 API 或网关用它表示额度不足或需要订阅。具体含义由服务约定。',
      usage: '',
      example: '',
      tags: ['402', 'Payment Required', '付费', '额度']
    },
    {
      cmd: '403 Forbidden',
      title: '禁止访问',
      cat: '4xx',
      desc: '服务器理解请求但拒绝执行，通常因为已认证用户没有权限。与 401 不同，重新登录一般无效。',
      usage: '',
      example: '',
      tags: ['403', 'Forbidden', '权限', '拒绝']
    },
    {
      cmd: '404 Not Found',
      title: '资源不存在',
      cat: '4xx',
      desc: '服务器找不到请求的资源。也可能是出于安全考虑，对无权限资源故意返回 404 隐藏其存在。',
      usage: '',
      example: '',
      tags: ['404', 'Not Found', '不存在', '路由']
    },
    {
      cmd: '405 Method Not Allowed',
      title: '方法不允许',
      cat: '4xx',
      desc: '资源存在但不支持该 HTTP 方法，响应应通过 Allow 头列出可用方法。例如对只读接口发 POST。',
      usage: '',
      example: '',
      tags: ['405', 'Method Not Allowed', 'Allow', '方法']
    },
    {
      cmd: '406 Not Acceptable',
      title: '无法满足 Accept',
      cat: '4xx',
      desc: '服务器无法生成客户端 Accept 头可接受的响应格式，常见于内容协商失败。',
      usage: '',
      example: '',
      tags: ['406', 'Not Acceptable', 'Accept', '内容协商']
    },
    {
      cmd: '408 Request Timeout',
      title: '请求超时',
      cat: '4xx',
      desc: '服务器等待客户端发送请求超时，连接可能被关闭。客户端可在网络恢复后重试。',
      usage: '',
      example: '',
      tags: ['408', 'Request Timeout', '超时', '连接']
    },
    {
      cmd: '409 Conflict',
      title: '请求冲突',
      cat: '4xx',
      desc: '请求与资源当前状态冲突，常见于并发更新、重复创建或版本号不匹配。响应可给出冲突详情。',
      usage: '',
      example: '',
      tags: ['409', 'Conflict', '并发', '版本']
    },
    {
      cmd: '410 Gone',
      title: '资源已永久删除',
      cat: '4xx',
      desc: '资源曾经存在但已被永久删除且不会再恢复。与 404 不同，410 明确表示删除状态，可被缓存。',
      usage: '',
      example: '',
      tags: ['410', 'Gone', '删除', '永久']
    },
    {
      cmd: '411 Length Required',
      title: '需要 Content-Length',
      cat: '4xx',
      desc: '服务器要求请求包含 Content-Length 头，通常出现在不允许分块传输的场景。',
      usage: '',
      example: '',
      tags: ['411', 'Length Required', 'Content-Length', '请求头']
    },
    {
      cmd: '412 Precondition Failed',
      title: '前置条件失败',
      cat: '4xx',
      desc: '请求头中的 If-Match、If-Unmodified-Since 等前置条件不满足，常用于乐观锁和并发控制。',
      usage: '',
      example: '',
      tags: ['412', 'Precondition Failed', 'If-Match', '乐观锁']
    },
    {
      cmd: '413 Payload Too Large',
      title: '请求体过大',
      cat: '4xx',
      desc: '请求体超过服务器允许的大小，常见于上传大文件或提交超长 JSON。可调整服务端限制或分片上传。',
      usage: '',
      example: '',
      tags: ['413', 'Payload Too Large', '上传', '大小限制']
    },
    {
      cmd: '415 Unsupported Media Type',
      title: '媒体类型不支持',
      cat: '4xx',
      desc: '请求体的 Content-Type 不被接口支持，例如接口只收 application/json 却传了 text/plain。',
      usage: '',
      example: '',
      tags: ['415', 'Unsupported Media Type', 'Content-Type', '格式']
    },
    {
      cmd: '416 Range Not Satisfiable',
      title: '范围无法满足',
      cat: '4xx',
      desc: '请求的 Range 超出资源大小或格式不合法。响应通常带 Content-Range: bytes */总长度。',
      usage: '',
      example: '',
      tags: ['416', 'Range', '断点续传', 'Content-Range']
    },
    {
      cmd: '418 I\'m a teapot',
      title: '我是茶壶',
      cat: '4xx',
      desc: '源自 HTTP 愚人节 RFC 的彩蛋状态码，表示服务器是茶壶无法煮咖啡。现代服务偶尔用它做趣味响应。',
      usage: '',
      example: '',
      tags: ['418', 'teapot', '彩蛋', 'RFC2324']
    },
    {
      cmd: '422 Unprocessable Entity',
      title: '语义校验失败',
      cat: '4xx',
      desc: '请求格式正确但语义有误，例如字段类型对但业务校验不通过。WebDAV 引入，现广泛用于 REST API 校验错误。',
      usage: '',
      example: '',
      tags: ['422', 'Unprocessable Entity', '校验', '业务']
    },
    {
      cmd: '423 Locked',
      title: '资源已锁定',
      cat: '4xx',
      desc: 'WebDAV 状态码，表示目标资源被锁定，当前无法修改。分布式锁场景也可借用。',
      usage: '',
      example: '',
      tags: ['423', 'Locked', 'WebDAV', '锁']
    },
    {
      cmd: '429 Too Many Requests',
      title: '请求过多',
      cat: '4xx',
      desc: '触发限流，客户端应降低频率并按 Retry-After 头等待后重试。常用于 API 网关和登录保护。',
      usage: '',
      example: '',
      tags: ['429', 'Too Many Requests', '限流', 'Retry-After']
    },
    {
      cmd: '431 Request Header Fields Too Large',
      title: '请求头过大',
      cat: '4xx',
      desc: '请求头总大小或单个字段超过服务器限制，常见于超长 Cookie 或 JWT。可精简请求头或调整服务端配置。',
      usage: '',
      example: '',
      tags: ['431', '请求头', 'Cookie', '大小限制']
    },
    {
      cmd: '451 Unavailable For Legal Reasons',
      title: '因法律原因不可用',
      cat: '4xx',
      desc: '资源因法律或监管要求无法提供，例如区域合规下架。响应可附带说明链接。',
      usage: '',
      example: '',
      tags: ['451', '法律', '合规', '地区']
    },
    {
      cmd: '500 Internal Server Error',
      title: '服务器内部错误',
      cat: '5xx',
      desc: '服务器处理请求时发生未预期异常，具体原因不应暴露给客户端。排查时查看服务端日志和堆栈。',
      usage: '',
      example: '',
      tags: ['500', 'Internal Server Error', '异常', '服务端']
    },
    {
      cmd: '501 Not Implemented',
      title: '未实现',
      cat: '5xx',
      desc: '服务器不支持请求所需的功能或方法，通常表示该能力尚未开发或网关未配置。',
      usage: '',
      example: '',
      tags: ['501', 'Not Implemented', '方法', '功能']
    },
    {
      cmd: '502 Bad Gateway',
      title: '网关错误',
      cat: '5xx',
      desc: '网关或代理从上游服务器收到无效响应，常见于后端崩溃、端口错误或上游超时。',
      usage: '',
      example: '',
      tags: ['502', 'Bad Gateway', '网关', '上游']
    },
    {
      cmd: '503 Service Unavailable',
      title: '服务不可用',
      cat: '5xx',
      desc: '服务器暂时无法处理请求，可能因过载或维护。响应可带 Retry-After 提示恢复时间。',
      usage: '',
      example: '',
      tags: ['503', 'Service Unavailable', '维护', '过载']
    },
    {
      cmd: '504 Gateway Timeout',
      title: '网关超时',
      cat: '5xx',
      desc: '网关等待上游响应超时，上游可能仍在处理。常见于慢查询、长任务或网络不通。',
      usage: '',
      example: '',
      tags: ['504', 'Gateway Timeout', '超时', '上游']
    },
    {
      cmd: '505 HTTP Version Not Supported',
      title: 'HTTP 版本不支持',
      cat: '5xx',
      desc: '服务器不支持请求使用的 HTTP 版本，例如只支持 HTTP/1.1 却收到不兼容的版本。',
      usage: '',
      example: '',
      tags: ['505', 'HTTP 版本', '协议', '不支持']
    },
    {
      cmd: '507 Insufficient Storage',
      title: '存储空间不足',
      cat: '5xx',
      desc: 'WebDAV 扩展状态，表示服务器无法完成请求因为存储空间不足。也可用于上传配额耗尽。',
      usage: '',
      example: '',
      tags: ['507', 'Insufficient Storage', 'WebDAV', '磁盘']
    },
    {
      cmd: '511 Network Authentication Required',
      title: '需要网络认证',
      cat: '5xx',
      desc: '客户端需要先通过网关认证才能上网，常见于酒店、机场等强制门户（Captive Portal）。',
      usage: '',
      example: '',
      tags: ['511', '网络认证', '门户', '网关']
    },
    {
      cmd: 'GET',
      title: '获取资源',
      cat: '请求方法',
      desc: '请求指定资源，应只读、安全且幂等。查询参数放在 URL 中，不应产生副作用。',
      usage: 'GET /path?key=value HTTP/1.1',
      example: 'GET /api/users?page=1 HTTP/1.1\nHost: example.com\nAccept: application/json',
      tags: ['GET', '查询', '幂等', '安全']
    },
    {
      cmd: 'POST',
      title: '提交数据',
      cat: '请求方法',
      desc: '向服务器提交数据，常用于创建资源或触发操作。非幂等，重复提交可能产生多条记录。',
      usage: 'POST /path HTTP/1.1',
      example: 'POST /api/users HTTP/1.1\nHost: example.com\nContent-Type: application/json\n\n{"name":"Ada"}',
      tags: ['POST', '创建', '提交', '非幂等']
    },
    {
      cmd: 'PUT',
      title: '全量替换',
      cat: '请求方法',
      desc: '用请求体整体替换目标资源，幂等。未提供的字段通常会被清空，部分更新应使用 PATCH。',
      usage: 'PUT /path HTTP/1.1',
      example: 'PUT /api/users/42 HTTP/1.1\nHost: example.com\nContent-Type: application/json\n\n{"name":"Ada","role":"admin"}',
      tags: ['PUT', '替换', '幂等', '更新']
    },
    {
      cmd: 'PATCH',
      title: '部分更新',
      cat: '请求方法',
      desc: '只修改资源的部分字段，请求体通常使用 JSON Merge Patch 或 JSON Patch。幂等性取决于实现。',
      usage: 'PATCH /path HTTP/1.1',
      example: 'PATCH /api/users/42 HTTP/1.1\nHost: example.com\nContent-Type: application/merge-patch+json\n\n{"role":"admin"}',
      tags: ['PATCH', '部分更新', 'merge patch', '修改']
    },
    {
      cmd: 'DELETE',
      title: '删除资源',
      cat: '请求方法',
      desc: '删除指定资源，幂等。成功可返回 204 或 200，重复删除通常仍返回成功或 404。',
      usage: 'DELETE /path HTTP/1.1',
      example: 'DELETE /api/users/42 HTTP/1.1\nHost: example.com\nAuthorization: Bearer <token>',
      tags: ['DELETE', '删除', '幂等', '资源']
    },
    {
      cmd: 'HEAD',
      title: '获取响应头',
      cat: '请求方法',
      desc: '与 GET 相同但服务器不返回响应体，用于探测资源是否存在、大小和缓存状态，可节省带宽。',
      usage: 'HEAD /path HTTP/1.1',
      example: 'HEAD /index.html HTTP/1.1\nHost: example.com',
      tags: ['HEAD', '响应头', '探测', '缓存']
    },
    {
      cmd: 'OPTIONS',
      title: '查询支持的方法',
      cat: '请求方法',
      desc: '询问目标资源支持的方法，响应通过 Allow 头返回。浏览器跨域时会先发 OPTIONS 做 CORS 预检。',
      usage: 'OPTIONS /path HTTP/1.1',
      example: 'OPTIONS /api/users HTTP/1.1\nHost: example.com\nOrigin: https://app.example.com\nAccess-Control-Request-Method: POST',
      tags: ['OPTIONS', 'CORS', '预检', 'Allow']
    },
    {
      cmd: 'TRACE',
      title: '回显请求',
      cat: '请求方法',
      desc: '服务器原样回显收到的请求，用于诊断代理改写问题。存在跨站追踪风险，生产环境通常禁用。',
      usage: 'TRACE /path HTTP/1.1',
      example: 'TRACE / HTTP/1.1\nHost: example.com',
      tags: ['TRACE', '回显', '诊断', '安全']
    },
    {
      cmd: 'CONNECT',
      title: '建立隧道',
      cat: '请求方法',
      desc: '要求代理建立到目标主机的 TCP 隧道，HTTPS 代理场景常用。成功后连接转为双向字节流。',
      usage: 'CONNECT host:port HTTP/1.1',
      example: 'CONNECT example.com:443 HTTP/1.1\nHost: example.com:443',
      tags: ['CONNECT', '隧道', '代理', 'HTTPS']
    },
    {
      cmd: 'Accept',
      title: '可接受的响应类型',
      cat: '常见请求头',
      desc: '声明客户端能处理的媒体类型，支持 q 权重排序。服务器据此做内容协商，无法满足时可能返回 406。',
      usage: 'Accept: <media-type>[, <media-type>;q=<weight>]',
      example: 'Accept: application/json\nAccept: text/html,application/xhtml+xml,application/xml;q=0.9\nAccept: image/avif,image/webp,*/*;q=0.8',
      tags: ['Accept', '内容协商', '媒体类型', 'q']
    },
    {
      cmd: 'Accept-Encoding',
      title: '可接受的压缩编码',
      cat: '常见请求头',
      desc: '声明客户端支持的压缩算法，服务器可能返回 gzip、br 或 zstd 压缩内容，并在响应头标注 Content-Encoding。',
      usage: 'Accept-Encoding: gzip, deflate, br',
      example: 'Accept-Encoding: gzip, deflate, br\nAccept-Encoding: identity',
      tags: ['Accept-Encoding', 'gzip', 'br', '压缩']
    },
    {
      cmd: 'Authorization',
      title: '身份凭证',
      cat: '常见请求头',
      desc: '携带认证信息，常见形式为 Bearer token 或 Basic base64。凭证应只通过 HTTPS 传输。',
      usage: 'Authorization: <scheme> <credentials>',
      example: 'Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...\nAuthorization: Basic dXNlcjpwYXNz',
      tags: ['Authorization', 'Bearer', 'Basic', '认证']
    },
    {
      cmd: 'Content-Type',
      title: '请求体媒体类型',
      cat: '常见请求头',
      desc: '描述请求体的格式，POST、PUT、PATCH 通常必须设置。服务器不支持的格式会返回 415。',
      usage: 'Content-Type: <media-type>[; charset=<charset>]',
      example: 'Content-Type: application/json\nContent-Type: application/json; charset=utf-8\nContent-Type: application/x-www-form-urlencoded\nContent-Type: multipart/form-data; boundary=----abc123',
      tags: ['Content-Type', '请求体', 'JSON', '表单']
    },
    {
      cmd: 'Cookie',
      title: '客户端 Cookie',
      cat: '常见请求头',
      desc: '浏览器自动携带当前域下的 Cookie，多个键值用分号分隔。会话 Cookie 常用于维持登录态。',
      usage: 'Cookie: <name>=<value>; <name2>=<value2>',
      example: 'Cookie: session=abc123; theme=dark\nCookie: token=eyJhbGciOi...; lang=zh-CN',
      tags: ['Cookie', '会话', '登录', '浏览器']
    },
    {
      cmd: 'User-Agent',
      title: '客户端标识',
      cat: '常见请求头',
      desc: '标识发起请求的浏览器、操作系统或客户端版本。服务端可用于兼容性判断，但不应作为安全依据。',
      usage: 'User-Agent: <product>/<version> ...',
      example: 'User-Agent: Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/126.0 Safari/537.36\nUser-Agent: curl/8.7.1',
      tags: ['User-Agent', '浏览器', '客户端', '版本']
    },
    {
      cmd: 'Referer',
      title: '来源页面',
      cat: '常见请求头',
      desc: '表示当前请求从哪个页面发起，常用于统计和防盗链。可通过 Referrer-Policy 控制发送粒度。',
      usage: 'Referer: <url>',
      example: 'Referer: https://example.com/products/42\nReferer: https://example.com/',
      tags: ['Referer', '来源', '防盗链', '统计']
    },
    {
      cmd: 'Origin',
      title: '请求来源域',
      cat: '常见请求头',
      desc: '标识发起跨域请求的源（协议+域名+端口），CORS 校验的核心依据。同源 GET 可能不带此头。',
      usage: 'Origin: <scheme>://<host>[:<port>]',
      example: 'Origin: https://app.example.com\nOrigin: http://localhost:5173',
      tags: ['Origin', 'CORS', '跨域', '来源']
    },
    {
      cmd: 'Cache-Control',
      title: '请求缓存指令',
      cat: '常见请求头',
      desc: '控制请求链路上的缓存行为，如 no-cache 强制校验、no-store 不存储、max-age 限制缓存时间。',
      usage: 'Cache-Control: <directive>[, <directive>]',
      example: 'Cache-Control: no-cache\nCache-Control: no-store\nCache-Control: max-age=0',
      tags: ['Cache-Control', '缓存', 'no-cache', '请求头']
    },
    {
      cmd: 'If-None-Match',
      title: '条件请求 ETag',
      cat: '常见请求头',
      desc: '携带上次响应的 ETag，资源未变化时服务器返回 304，可节省带宽。用于协商缓存。',
      usage: 'If-None-Match: "<etag>"',
      example: 'If-None-Match: "33a64df551425fcc55e4d42a148795d9f25f89d4"\nIf-None-Match: W/"0815"',
      tags: ['If-None-Match', 'ETag', '304', '协商缓存']
    },
    {
      cmd: 'Range',
      title: '请求字节范围',
      cat: '常见请求头',
      desc: '请求资源的部分字节，用于断点续传、分片下载和视频拖动。服务器支持时返回 206。',
      usage: 'Range: bytes=<start>-<end>',
      example: 'Range: bytes=0-1023\nRange: bytes=1024-\nRange: bytes=-500',
      tags: ['Range', '206', '断点续传', '分片']
    },
    {
      cmd: 'Host',
      title: '目标主机',
      cat: '常见请求头',
      desc: '指定请求的目标域名和端口，HTTP/1.1 中必需。虚拟主机和反向代理依赖它路由流量。',
      usage: 'Host: <host>[:<port>]',
      example: 'Host: example.com\nHost: api.example.com:8443',
      tags: ['Host', '域名', '虚拟主机', '路由']
    },
    {
      cmd: 'Content-Type（响应）',
      title: '响应体媒体类型',
      cat: '常见响应头',
      desc: '告知客户端响应体的格式和字符集，浏览器据此选择解析方式。缺少或错误会导致渲染异常。',
      usage: 'Content-Type: <media-type>[; charset=<charset>]',
      example: 'Content-Type: application/json; charset=utf-8\nContent-Type: text/html; charset=utf-8\nContent-Type: image/svg+xml',
      tags: ['Content-Type', '响应体', 'charset', '媒体类型']
    },
    {
      cmd: 'Content-Length',
      title: '响应体长度',
      cat: '常见响应头',
      desc: '响应体的字节数，不含响应头。分块传输时不会出现，改用 Transfer-Encoding: chunked。',
      usage: 'Content-Length: <bytes>',
      example: 'Content-Length: 348\nContent-Length: 0',
      tags: ['Content-Length', '字节', '长度', '响应头']
    },
    {
      cmd: 'Cache-Control（响应）',
      title: '响应缓存策略',
      cat: '常见响应头',
      desc: '定义资源可被缓存的时间与范围，如 public、private、max-age、s-maxage、immutable。静态资源常用长缓存加哈希文件名。',
      usage: 'Cache-Control: <directive>[, <directive>]',
      example: 'Cache-Control: public, max-age=31536000, immutable\nCache-Control: no-store\nCache-Control: private, max-age=0, must-revalidate',
      tags: ['Cache-Control', '缓存', 'max-age', 'CDN']
    },
    {
      cmd: 'ETag',
      title: '资源版本标识',
      cat: '常见响应头',
      desc: '资源的唯一版本标识，客户端下次用 If-None-Match 带回。强 ETag 精确匹配字节，弱 ETag 以 W/ 开头。',
      usage: 'ETag: "<etag>"',
      example: 'ETag: "33a64df551425fcc55e4d42a148795d9f25f89d4"\nETag: W/"0815"',
      tags: ['ETag', '缓存', '版本', '304']
    },
    {
      cmd: 'Last-Modified',
      title: '最后修改时间',
      cat: '常见响应头',
      desc: '资源最后修改的 GMT 时间，客户端可用 If-Modified-Since 做条件请求。精度只到秒。',
      usage: 'Last-Modified: <http-date>',
      example: 'Last-Modified: Wed, 21 Oct 2026 07:28:00 GMT',
      tags: ['Last-Modified', '修改时间', '缓存', '条件请求']
    },
    {
      cmd: 'Location',
      title: '重定向地址',
      cat: '常见响应头',
      desc: '配合 3xx 响应指出跳转目标，201 响应中也用于指向新建资源。可为绝对或相对 URL。',
      usage: 'Location: <url>',
      example: 'Location: https://example.com/new-path\nLocation: /api/users/42',
      tags: ['Location', '重定向', '3xx', '201']
    },
    {
      cmd: 'Set-Cookie',
      title: '设置 Cookie',
      cat: '常见响应头',
      desc: '要求浏览器保存 Cookie，可附加 HttpOnly、Secure、SameSite、Max-Age、Path 等属性。一个响应可多次出现。',
      usage: 'Set-Cookie: <name>=<value>; <attribute>',
      example: 'Set-Cookie: session=abc123; Path=/; HttpOnly; Secure; SameSite=Lax\nSet-Cookie: theme=dark; Max-Age=31536000; Path=/',
      tags: ['Set-Cookie', 'Cookie', 'HttpOnly', 'SameSite']
    },
    {
      cmd: 'Access-Control-Allow-Origin',
      title: '允许的跨域来源',
      cat: '常见响应头',
      desc: 'CORS 响应头，指定哪些源可以读取响应。可返回具体源或 *，携带凭证时不能用 *。',
      usage: 'Access-Control-Allow-Origin: <origin>|*',
      example: 'Access-Control-Allow-Origin: https://app.example.com\nAccess-Control-Allow-Origin: *',
      tags: ['CORS', '跨域', 'Origin', '响应头']
    },
    {
      cmd: 'Content-Encoding',
      title: '响应体编码',
      cat: '常见响应头',
      desc: '说明响应体使用的压缩或编码方式，如 gzip、br、zstd。客户端需按此解码后再解析内容。',
      usage: 'Content-Encoding: <encoding>',
      example: 'Content-Encoding: gzip\nContent-Encoding: br\nContent-Encoding: zstd',
      tags: ['Content-Encoding', 'gzip', 'br', '压缩']
    },
    {
      cmd: 'WWW-Authenticate',
      title: '认证方式提示',
      cat: '常见响应头',
      desc: '401 响应中说明客户端应如何认证，如 Basic realm 或 Bearer 的 error 信息。',
      usage: 'WWW-Authenticate: <scheme> realm="<realm>"',
      example: 'WWW-Authenticate: Basic realm="admin"\nWWW-Authenticate: Bearer realm="api", error="invalid_token"',
      tags: ['WWW-Authenticate', '401', 'Basic', 'Bearer']
    },
    {
      cmd: 'Vary',
      title: '缓存区分维度',
      cat: '常见响应头',
      desc: '告诉缓存按哪些请求头区分响应版本，如 Accept-Encoding、Origin。设置不当可能导致缓存串内容。',
      usage: 'Vary: <header>[, <header>]',
      example: 'Vary: Accept-Encoding\nVary: Origin\nVary: Accept-Encoding, User-Agent',
      tags: ['Vary', '缓存', 'CDN', '内容协商']
    },
    {
      cmd: 'Strict-Transport-Security',
      title: '强制 HTTPS',
      cat: '常见响应头',
      desc: 'HSTS 响应头，要求浏览器在指定时间内只通过 HTTPS 访问该站点，可包含子域并申请预加载。',
      usage: 'Strict-Transport-Security: max-age=<seconds>; includeSubDomains',
      example: 'Strict-Transport-Security: max-age=31536000; includeSubDomains\nStrict-Transport-Security: max-age=63072000; includeSubDomains; preload',
      tags: ['HSTS', 'HTTPS', '安全', '响应头']
    },
    {
      cmd: 'Retry-After',
      title: '建议重试时间',
      cat: '常见响应头',
      desc: '配合 429 或 503 告诉客户端多久后重试，值可以是秒数或 HTTP 日期。',
      usage: 'Retry-After: <seconds>|<http-date>',
      example: 'Retry-After: 120\nRetry-After: Wed, 21 Oct 2026 07:28:00 GMT',
      tags: ['Retry-After', '429', '503', '限流']
    },
    {
      cmd: 'Content-Disposition',
      title: '内容展示方式',
      cat: '常见响应头',
      desc: '控制响应体是内联展示还是作为附件下载，可指定下载文件名。文件名建议同时提供 filename* 编码。',
      usage: 'Content-Disposition: inline|attachment; filename="<name>"',
      example: 'Content-Disposition: attachment; filename="report.pdf"\nContent-Disposition: inline\nContent-Disposition: attachment; filename="report.pdf"; filename*=UTF-8\'\'%E6%8A%A5%E5%91%8A.pdf',
      tags: ['Content-Disposition', '下载', '附件', '文件名']
    },
    {
      cmd: 'application/json',
      title: 'JSON 数据',
      cat: 'MIME 类型',
      desc: '最常用的 API 数据格式，文本编码通常为 UTF-8。请求和响应都可使用。',
      usage: '',
      example: 'Content-Type: application/json; charset=utf-8',
      tags: ['json', 'api', '数据', 'MIME']
    },
    {
      cmd: 'application/problem+json',
      title: '标准错误 JSON',
      cat: 'MIME 类型',
      desc: 'RFC 7807 定义的错误响应格式，包含 type、title、status、detail、instance 等字段，便于统一错误处理。',
      usage: '',
      example: 'Content-Type: application/problem+json',
      tags: ['problem', 'json', '错误', 'RFC7807']
    },
    {
      cmd: 'application/xml',
      title: 'XML 数据',
      cat: 'MIME 类型',
      desc: '结构化文本格式，常见于 SOAP、RSS、配置文件和部分企业接口。注意防范 XXE。',
      usage: '',
      example: 'Content-Type: application/xml; charset=utf-8',
      tags: ['xml', 'soap', 'rss', 'MIME']
    },
    {
      cmd: 'text/html',
      title: 'HTML 页面',
      cat: 'MIME 类型',
      desc: '网页文档类型，浏览器按 HTML 解析并渲染。字符集应显式声明为 UTF-8。',
      usage: '',
      example: 'Content-Type: text/html; charset=utf-8',
      tags: ['html', '网页', '浏览器', 'MIME']
    },
    {
      cmd: 'text/plain',
      title: '纯文本',
      cat: 'MIME 类型',
      desc: '无格式纯文本，浏览器直接显示。常用于日志、README、简单接口返回。',
      usage: '',
      example: 'Content-Type: text/plain; charset=utf-8',
      tags: ['text', '纯文本', '日志', 'MIME']
    },
    {
      cmd: 'text/css',
      title: 'CSS 样式表',
      cat: 'MIME 类型',
      desc: '层叠样式表，浏览器在严格 MIME 检查下会拒绝加载类型错误的 CSS。',
      usage: '',
      example: 'Content-Type: text/css; charset=utf-8',
      tags: ['css', '样式', '前端', 'MIME']
    },
    {
      cmd: 'application/javascript',
      title: 'JavaScript 脚本',
      cat: 'MIME 类型',
      desc: 'JavaScript 的标准 MIME，现代浏览器也接受 text/javascript。模块脚本需正确类型才能加载。',
      usage: '',
      example: 'Content-Type: application/javascript; charset=utf-8',
      tags: ['javascript', 'js', '脚本', 'MIME']
    },
    {
      cmd: 'text/csv',
      title: 'CSV 表格',
      cat: 'MIME 类型',
      desc: '逗号分隔的表格文本，常用于数据导出。下载时配合 Content-Disposition 指定文件名。',
      usage: '',
      example: 'Content-Type: text/csv; charset=utf-8',
      tags: ['csv', '表格', '导出', 'MIME']
    },
    {
      cmd: 'text/event-stream',
      title: 'SSE 事件流',
      cat: 'MIME 类型',
      desc: 'Server-Sent Events 使用的流式格式，服务器持续推送 data: 行，适合通知和实时进度。',
      usage: '',
      example: 'Content-Type: text/event-stream\nCache-Control: no-cache',
      tags: ['sse', 'event-stream', '实时', '推送']
    },
    {
      cmd: 'image/png',
      title: 'PNG 图片',
      cat: 'MIME 类型',
      desc: '无损位图格式，支持透明通道，适合图标、截图和需要精确像素的素材。',
      usage: '',
      example: 'Content-Type: image/png',
      tags: ['png', '图片', '无损', 'MIME']
    },
    {
      cmd: 'image/jpeg',
      title: 'JPEG 图片',
      cat: 'MIME 类型',
      desc: '有损压缩位图格式，适合照片。不支持透明，扩展名可为 .jpg 或 .jpeg。',
      usage: '',
      example: 'Content-Type: image/jpeg',
      tags: ['jpeg', 'jpg', '图片', '照片']
    },
    {
      cmd: 'image/svg+xml',
      title: 'SVG 矢量图',
      cat: 'MIME 类型',
      desc: '基于 XML 的矢量图形，可缩放且支持交互。作为图片使用时脚本通常不执行，但仍需防范 XSS。',
      usage: '',
      example: 'Content-Type: image/svg+xml',
      tags: ['svg', '矢量', '图标', 'XML']
    },
    {
      cmd: 'image/webp',
      title: 'WebP 图片',
      cat: 'MIME 类型',
      desc: '现代图片格式，在同等质量下体积通常小于 JPEG 和 PNG，支持透明和动画。',
      usage: '',
      example: 'Content-Type: image/webp',
      tags: ['webp', '图片', '压缩', 'MIME']
    },
    {
      cmd: 'application/pdf',
      title: 'PDF 文档',
      cat: 'MIME 类型',
      desc: '便携式文档格式，浏览器可内置预览或下载。生成 PDF 的接口常返回此类型。',
      usage: '',
      example: 'Content-Type: application/pdf',
      tags: ['pdf', '文档', '下载', 'MIME']
    },
    {
      cmd: 'application/zip',
      title: 'ZIP 压缩包',
      cat: 'MIME 类型',
      desc: 'ZIP 归档格式，用于打包多个文件。下载时建议设置 Content-Disposition: attachment。',
      usage: '',
      example: 'Content-Type: application/zip',
      tags: ['zip', '压缩包', '归档', 'MIME']
    },
    {
      cmd: 'multipart/form-data',
      title: '多部分表单',
      cat: 'MIME 类型',
      desc: '表单文件上传的标准格式，通过 boundary 分隔字段。必须与 boundary 参数一起使用。',
      usage: '',
      example: 'Content-Type: multipart/form-data; boundary=----WebKitFormBoundary7MA4YWxkTrZu0gW',
      tags: ['multipart', '表单', '上传', 'boundary']
    },
    {
      cmd: 'application/x-www-form-urlencoded',
      title: 'URL 编码表单',
      cat: 'MIME 类型',
      desc: '普通 HTML 表单默认提交格式，键值对经 URL 编码后用 & 连接。不适合文件上传。',
      usage: '',
      example: 'Content-Type: application/x-www-form-urlencoded\n\nname=Ada&role=admin',
      tags: ['form', 'urlencoded', '表单', 'MIME']
    },
    {
      cmd: 'font/woff2',
      title: 'WOFF2 字体',
      cat: 'MIME 类型',
      desc: '现代 Web 字体格式，压缩率高，主流浏览器均支持。字体文件通常需要配置 CORS 才能跨域加载。',
      usage: '',
      example: 'Content-Type: font/woff2',
      tags: ['font', 'woff2', '字体', 'CORS']
    },
    {
      cmd: 'application/octet-stream',
      title: '二进制流',
      cat: 'MIME 类型',
      desc: '通用二进制类型，浏览器通常直接下载。无法确定具体类型时的兜底选择。',
      usage: '',
      example: 'Content-Type: application/octet-stream',
      tags: ['binary', '二进制', '下载', 'MIME']
    },
    {
      cmd: 'application/wasm',
      title: 'WebAssembly 模块',
      cat: 'MIME 类型',
      desc: 'WebAssembly 二进制模块的标准 MIME，浏览器通过 WebAssembly.instantiateStreaming 加载时需要正确类型。',
      usage: '',
      example: 'Content-Type: application/wasm',
      tags: ['wasm', 'WebAssembly', '模块', 'MIME']
    },
    {
      cmd: 'curl -o /dev/null -w',
      title: 'curl 查看状态码',
      cat: '常用片段',
      desc: '只输出 HTTP 状态码，适合脚本判断接口是否可用。-s 静默进度，-o /dev/null 丢弃响应体。',
      usage: 'curl -s -o /dev/null -w "%{http_code}" <url>',
      example: 'curl -s -o /dev/null -w "%{http_code}" https://example.com\ncurl -s -o /dev/null -w "%{http_code} %{time_total}s\\n" https://example.com/api/health',
      tags: ['curl', '状态码', '健康检查', '脚本']
    },
    {
      cmd: 'curl -I',
      title: '只看响应头',
      cat: '常用片段',
      desc: '发送 HEAD 请求并输出响应头，用于检查缓存、CORS、重定向和服务器信息。',
      usage: 'curl -I <url>',
      example: 'curl -I https://example.com\ncurl -sI https://example.com | grep -i "cache-control\\|etag"',
      tags: ['curl', 'HEAD', '响应头', '缓存']
    },
    {
      cmd: 'curl -L -I',
      title: '跟踪重定向链',
      cat: '常用片段',
      desc: '跟随 3xx 跳转并打印每一跳的响应头，排查重定向循环或最终落点。',
      usage: 'curl -L -I <url>',
      example: 'curl -L -I http://example.com\ncurl -sL -o /dev/null -w "%{url_effective} %{http_code}\\n" http://example.com',
      tags: ['curl', '重定向', '3xx', 'Location']
    },
    {
      cmd: 'If-None-Match 协商缓存',
      title: '验证协商缓存',
      cat: '常用片段',
      desc: '先取 ETag，再带 If-None-Match 请求，返回 304 表示缓存仍有效，可节省带宽。',
      usage: 'curl -H \'If-None-Match: "<etag>"\' -i <url>',
      example: 'ETAG=$(curl -sI https://example.com/app.js | grep -i "^etag:" | cut -d" " -f2 | tr -d "\\r")\ncurl -s -o /dev/null -w "%{http_code}\\n" -H "If-None-Match: $ETAG" https://example.com/app.js',
      tags: ['ETag', '304', '缓存', 'curl']
    },
    {
      cmd: 'OPTIONS 预检',
      title: '模拟 CORS 预检',
      cat: '常用片段',
      desc: '手动发送 OPTIONS 预检请求，检查 Access-Control-Allow-Origin、Methods、Headers 是否满足跨域要求。',
      usage: 'curl -X OPTIONS -H "Origin: <origin>" -H "Access-Control-Request-Method: POST" -i <url>',
      example: 'curl -X OPTIONS https://api.example.com/users -H "Origin: https://app.example.com" -H "Access-Control-Request-Method: POST" -H "Access-Control-Request-Headers: content-type" -i',
      tags: ['CORS', 'OPTIONS', '预检', '跨域']
    },
    {
      cmd: 'Range 断点续传',
      title: 'Range 分段下载',
      cat: '常用片段',
      desc: '用 Range 请求部分字节，服务器返回 206 和 Content-Range。可用于续传或只取文件头部。',
      usage: 'curl -H "Range: bytes=<start>-<end>" -i <url>',
      example: 'curl -H "Range: bytes=0-1023" -o part.bin https://example.com/big.zip\ncurl -C - -O https://example.com/big.zip',
      tags: ['Range', '206', '断点续传', '下载']
    },
    {
      cmd: 'curl -v',
      title: '查看完整报文',
      cat: '常用片段',
      desc: '输出请求行、请求头、响应头和连接过程，排查协议、TLS、代理和认证问题。',
      usage: 'curl -v <url>',
      example: 'curl -v https://example.com\ncurl -v -X POST https://api.example.com/users -H "Content-Type: application/json" -d "{\"name\":\"Ada\"}"',
      tags: ['curl', '调试', '请求头', 'TLS']
    },
    {
      cmd: 'jq 解析响应',
      title: '解析 JSON 响应',
      cat: '常用片段',
      desc: '把 curl 返回的 JSON 交给 jq 提取字段，-r 输出原始字符串，适合 shell 脚本继续处理。',
      usage: 'curl -s <url> | jq -r <filter>',
      example: 'curl -s https://api.example.com/users | jq -r ".[].name"\ncurl -s https://api.example.com/users/1 | jq "{id, name}"\ncurl -s https://api.example.com/users | jq "length"',
      tags: ['curl', 'jq', 'json', '解析']
    },
    {
      cmd: '103 Early Hints',
      title: '早期提示',
      cat: '1xx',
      desc: '服务器在最终响应前先告知客户端可能需要的资源，常配合 Link 头预加载 CSS/JS，浏览器可提前开始连接和下载。',
      usage: '',
      example: '',
      tags: ['103', 'Early Hints', 'Link', '预加载']
    },
    {
      cmd: '205 Reset Content',
      title: '重置内容',
      cat: '2xx',
      desc: '要求客户端重置当前文档视图，常用于表单提交后清空输入。响应不应包含实体，客户端无需跳转。',
      usage: '',
      example: '',
      tags: ['205', 'Reset Content', '表单', '清空']
    },
    {
      cmd: '207 Multi-Status',
      title: '多状态',
      cat: '2xx',
      desc: 'WebDAV 扩展状态，响应体用 XML 为每个子操作给出独立状态码，适合批量删除或批量属性修改的部分成功场景。',
      usage: '',
      example: '',
      tags: ['207', 'Multi-Status', 'WebDAV', '批量']
    },
    {
      cmd: '208 Already Reported',
      title: '已报告',
      cat: '2xx',
      desc: 'WebDAV 扩展状态，表示同一资源的多个绑定已在 207 响应中报告过，避免在递归遍历时重复列出。',
      usage: '',
      example: '',
      tags: ['208', 'Already Reported', 'WebDAV', '绑定']
    },
    {
      cmd: '226 IM Used',
      title: '增量更新',
      cat: '2xx',
      desc: '服务器返回基于增量编码的结果，表示响应是对资源应用了若干个实例操作（delta）后的表示，用于带宽敏感的同步场景。',
      usage: '',
      example: '',
      tags: ['226', 'IM Used', '增量', 'delta']
    },
    {
      cmd: '300 Multiple Choices',
      title: '多种选择',
      cat: '3xx',
      desc: '目标资源有多个可选表示（如不同格式或语言），响应可列出候选并由客户端选择。现代 API 较少使用。',
      usage: '',
      example: '',
      tags: ['300', 'Multiple Choices', '内容协商', '重定向']
    },
    {
      cmd: '305 Use Proxy',
      title: '使用代理',
      cat: '3xx',
      desc: '要求客户端通过 Location 指定的代理访问资源。因存在安全隐患已被多数规范废弃，不应在新系统中使用。',
      usage: '',
      example: '',
      tags: ['305', 'Use Proxy', '代理', '已废弃']
    },
    {
      cmd: '407 Proxy Authentication Required',
      title: '需要代理认证',
      cat: '4xx',
      desc: '客户端必须先向代理完成认证，响应带 Proxy-Authenticate 说明认证方式。与 401 的区别是认证对象是代理而非源服务器。',
      usage: '',
      example: '',
      tags: ['407', '代理', 'Proxy-Authenticate', '认证']
    },
    {
      cmd: '414 URI Too Long',
      title: 'URI 过长',
      cat: '4xx',
      desc: '请求的 URI 超过服务器允许长度，常见于把大量参数或嵌套数据塞进 GET 查询串。应改用 POST 或精简参数。',
      usage: '',
      example: '',
      tags: ['414', 'URI', 'URL', '长度']
    },
    {
      cmd: '417 Expectation Failed',
      title: '期望未满足',
      cat: '4xx',
      desc: '服务器无法满足 Expect 请求头中的期望，例如不支持 Expect: 100-continue。客户端可去掉该头后重试。',
      usage: '',
      example: '',
      tags: ['417', 'Expect', '100-continue', '请求头']
    },
    {
      cmd: '421 Misdirected Request',
      title: '请求被错误路由',
      cat: '4xx',
      desc: '请求被发到了无法为该主机名提供服务的连接上，常见于 HTTP/2 连接复用与多域名场景。客户端应换新连接重试。',
      usage: '',
      example: '',
      tags: ['421', 'Misdirected', 'HTTP/2', '连接复用']
    },
    {
      cmd: '424 Failed Dependency',
      title: '依赖失败',
      cat: '4xx',
      desc: 'WebDAV 扩展状态，表示因为同一事务中另一个操作失败，本操作无法执行。批量请求中用于标记连带失败的子项。',
      usage: '',
      example: '',
      tags: ['424', 'Failed Dependency', 'WebDAV', '事务']
    },
    {
      cmd: '426 Upgrade Required',
      title: '需要升级协议',
      cat: '4xx',
      desc: '服务器拒绝使用当前协议版本处理请求，响应通过 Upgrade 与 Connection: upgrade 指明应切换到的协议（如 TLS 或 HTTP/2）。',
      usage: '',
      example: '',
      tags: ['426', 'Upgrade', '协议升级', 'TLS']
    },
    {
      cmd: '428 Precondition Required',
      title: '缺少前置条件',
      cat: '4xx',
      desc: '服务器要求请求必须携带条件头（如 If-Match）以防止并发覆盖，常见于启用乐观锁的更新接口。',
      usage: '',
      example: '',
      tags: ['428', 'Precondition', 'If-Match', '乐观锁']
    },
    {
      cmd: '506 Variant Also Negotiates',
      title: '协商循环',
      cat: '5xx',
      desc: '服务器在内容协商时发现自身配置导致循环，通常是变体资源同时又声明可协商，属于服务端配置错误。',
      usage: '',
      example: '',
      tags: ['506', '协商', '变体', '配置错误']
    },
    {
      cmd: '508 Loop Detected',
      title: '检测到循环',
      cat: '5xx',
      desc: 'WebDAV 扩展状态，表示处理请求时检测到无限循环，例如目录绑定互相引用。服务器主动中止并返回此码。',
      usage: '',
      example: '',
      tags: ['508', 'Loop Detected', 'WebDAV', '循环']
    },
    {
      cmd: '510 Not Extended',
      title: '未扩展',
      cat: '5xx',
      desc: '请求缺少服务器要求使用的协议扩展信息，客户端需在请求中补上相应扩展声明后重试。实际应用非常少见。',
      usage: '',
      example: '',
      tags: ['510', 'Not Extended', '扩展', '协议']
    },
    {
      cmd: 'Accept-Charset',
      title: '可接受的字符集',
      cat: '常见请求头',
      desc: '声明客户端能处理的字符编码，支持 q 权重。现代浏览器几乎只支持 UTF-8，实践中很少显式发送。',
      usage: 'Accept-Charset: <charset>[, <charset>;q=<weight>]',
      example: 'Accept-Charset: utf-8\nAccept-Charset: utf-8, iso-8859-1;q=0.5',
      tags: ['Accept-Charset', '字符集', 'utf-8', '协商']
    },
    {
      cmd: 'Accept-Language',
      title: '可接受的语言',
      cat: '常见请求头',
      desc: '声明客户端偏好的自然语言，服务端据此返回对应语言内容。值遵循 BCP 47，可带 q 权重。',
      usage: 'Accept-Language: <lang>[, <lang>;q=<weight>]',
      example: 'Accept-Language: zh-CN,zh;q=0.9,en;q=0.8\nAccept-Language: en-US,en;q=0.9',
      tags: ['Accept-Language', '语言', 'i18n', '协商']
    },
    {
      cmd: 'Forwarded',
      title: '代理转发信息',
      cat: '常见请求头',
      desc: 'RFC 7239 定义的标准转发头，记录原始客户端与各级代理的 for、by、proto、host。比 X-Forwarded-* 更规范。',
      usage: 'Forwarded: for=<client>;proto=<proto>;host=<host>',
      example: 'Forwarded: for=203.0.113.7;proto=https;host=example.com\nForwarded: for="[2001:db8::1]";proto=https, for=198.51.100.2',
      tags: ['Forwarded', '代理', 'proto', '标准']
    },
    {
      cmd: 'X-Forwarded-For',
      title: '客户端 IP 链',
      cat: '常见请求头',
      desc: '代理追加的客户端 IP 列表，最左侧通常是原始客户端，但可被伪造。应用只能信任自己代理写入的那一段。',
      usage: 'X-Forwarded-For: <client>, <proxy1>, <proxy2>',
      example: 'X-Forwarded-For: 203.0.113.7, 10.0.0.5\nX-Forwarded-For: 203.0.113.7',
      tags: ['X-Forwarded-For', 'IP', '代理', '伪造']
    },
    {
      cmd: 'X-Real-IP',
      title: '真实客户端 IP',
      cat: '常见请求头',
      desc: 'Nginx 等代理常用的单值头，表示原始客户端 IP，作用类似 X-Forwarded-For 但只保留一个地址。同样不可无条件信任。',
      usage: 'X-Real-IP: <ip>',
      example: 'X-Real-IP: 203.0.113.7\n\n# Nginx 设置\n# proxy_set_header X-Real-IP $remote_addr;',
      tags: ['X-Real-IP', 'IP', 'nginx', '代理']
    },
    {
      cmd: 'Connection',
      title: '连接控制',
      cat: '常见请求头',
      desc: '控制当前连接是否保持及逐跳头处理，keep-alive 复用连接，close 请求关闭；也可列出不应被代理转发的头。',
      usage: 'Connection: keep-alive|close[, <hop-by-hop-header>]',
      example: 'Connection: keep-alive\nConnection: close\nConnection: Upgrade\nUpgrade: websocket',
      tags: ['Connection', 'keep-alive', '逐跳', '连接']
    },
    {
      cmd: 'Trailer',
      title: '尾部字段声明',
      cat: '常见请求头',
      desc: '配合分块传输声明响应或请求末尾会出现的字段，如分块校验值。实际使用很少，部分代理会丢弃尾部头。',
      usage: 'Trailer: <header>[, <header>]',
      example: 'Trailer: Content-MD5\nTrailer: Digest, Content-MD5',
      tags: ['Trailer', '分块传输', '尾部', '校验']
    },
    {
      cmd: 'Via',
      title: '代理路径',
      cat: '常见请求头',
      desc: '记录请求或响应经过的代理及协议版本，用于排查链路和环回。可附加注释标识代理节点。',
      usage: 'Via: <protocol> <host>[, <protocol> <host>]',
      example: 'Via: 1.1 proxy1.example.com\nVia: 1.1 edge-a, 1.1 edge-b\nVia: 1.1 cache.example.com (squid/5.7)',
      tags: ['Via', '代理', '链路', '排查']
    },
    {
      cmd: 'Content-Language',
      title: '响应内容语言',
      cat: '常见响应头',
      desc: '说明响应体的自然语言，用于无障碍、缓存区分与多语言内容分发。与 Accept-Language 对应但语义不同。',
      usage: 'Content-Language: <lang>[, <lang>]',
      example: 'Content-Language: zh-CN\nContent-Language: en-US, fr',
      tags: ['Content-Language', '语言', 'i18n', '响应头']
    },
    {
      cmd: 'Access-Control-Allow-Methods',
      title: '允许的跨域方法',
      cat: '常见响应头',
      desc: 'CORS 预检响应头，列出实际请求可使用的 HTTP 方法。只在预检命中时返回，缺失会导致浏览器拒绝跨域写操作。',
      usage: 'Access-Control-Allow-Methods: <method>[, <method>]',
      example: 'Access-Control-Allow-Methods: GET, POST, PUT, PATCH, DELETE\nAccess-Control-Allow-Methods: GET, POST, OPTIONS',
      tags: ['CORS', '跨域', '方法', '预检']
    },
    {
      cmd: 'Access-Control-Allow-Headers',
      title: '允许的跨域请求头',
      cat: '常见响应头',
      desc: 'CORS 预检响应头，列出实际请求可携带的自定义头，如 Content-Type、Authorization。不在列表中的头会让预检失败。',
      usage: 'Access-Control-Allow-Headers: <header>[, <header>]',
      example: 'Access-Control-Allow-Headers: Content-Type, Authorization\nAccess-Control-Allow-Headers: Content-Type, X-Requested-With, Authorization',
      tags: ['CORS', '跨域', '请求头', '预检']
    },
    {
      cmd: 'Access-Control-Allow-Credentials',
      title: '允许携带凭证',
      cat: '常见响应头',
      desc: 'CORS 响应头，true 表示允许跨域请求携带 Cookie 和认证信息。此时 Allow-Origin 必须回显具体源，不能用 *。',
      usage: 'Access-Control-Allow-Credentials: true',
      example: 'Access-Control-Allow-Origin: https://app.example.com\nAccess-Control-Allow-Credentials: true\nVary: Origin',
      tags: ['CORS', '凭证', 'Cookie', '跨域']
    },
    {
      cmd: 'X-Content-Type-Options',
      title: '禁止 MIME 嗅探',
      cat: '常见响应头',
      desc: '设为 nosniff 后浏览器不再猜测资源类型，可阻止把上传的文本当脚本执行。建议所有响应统一开启。',
      usage: 'X-Content-Type-Options: nosniff',
      example: 'X-Content-Type-Options: nosniff',
      tags: ['安全', 'MIME 嗅探', 'nosniff', '响应头']
    },
    {
      cmd: 'X-Frame-Options',
      title: '禁止页面被嵌套',
      cat: '常见响应头',
      desc: '控制页面能否被 iframe 嵌套，DENY 完全禁止，SAMEORIGIN 仅同源。已被 CSP frame-ancestors 取代但仍建议保留兼容旧浏览器。',
      usage: 'X-Frame-Options: DENY|SAMEORIGIN',
      example: 'X-Frame-Options: DENY\nX-Frame-Options: SAMEORIGIN',
      tags: ['X-Frame-Options', '点击劫持', 'iframe', '安全']
    },
    {
      cmd: 'Content-Security-Policy',
      title: '内容安全策略',
      cat: '常见响应头',
      desc: 'CSP 通过白名单限制脚本、样式、图片、连接等资源来源，是缓解 XSS 的核心防线。先用 Report-Only 观察再强制。',
      usage: 'Content-Security-Policy: <directive> <source>; ...',
      example: 'Content-Security-Policy: default-src \'self\'; script-src \'self\' https://cdn.example.com; img-src \'self\' data:; object-src \'none\'; base-uri \'self\'\nContent-Security-Policy-Report-Only: default-src \'self\'; report-uri /csp-report',
      tags: ['CSP', 'XSS', '安全', '白名单']
    },
    {
      cmd: 'Permissions-Policy',
      title: '浏览器特性权限',
      cat: '常见响应头',
      desc: '声明页面及内嵌框可使用哪些浏览器特性（摄像头、麦克风、地理位置等），用 () 禁用、self 允许同源。',
      usage: 'Permissions-Policy: <feature>=(<allowlist>), ...',
      example: 'Permissions-Policy: camera=(), microphone=(), geolocation=(self)\nPermissions-Policy: camera=(self "https://meet.example.com"), microphone=()',
      tags: ['Permissions-Policy', '特性', '隐私', '安全']
    },
    {
      cmd: 'Accept-Ranges',
      title: '支持的分段单位',
      cat: '常见响应头',
      desc: '告知客户端服务器是否支持 Range 请求，bytes 表示支持按字节分段。支持时可返回 206 实现断点续传与视频拖动。',
      usage: 'Accept-Ranges: bytes|none',
      example: 'Accept-Ranges: bytes\nAccept-Ranges: none',
      tags: ['Accept-Ranges', 'Range', '206', '断点续传']
    },
    {
      cmd: 'application/ld+json',
      title: 'JSON-LD 结构化数据',
      cat: 'MIME 类型',
      desc: '用 JSON 表达 Schema.org 等结构化数据，常用于 SEO 的富媒体摘要与知识图谱。可直接内嵌在 script 标签中。',
      usage: '',
      example: 'Content-Type: application/ld+json\n\n{"@context":"https://schema.org","@type":"Article","headline":"标题"}',
      tags: ['json-ld', '结构化数据', 'seo', 'MIME']
    },
    {
      cmd: 'application/yaml',
      title: 'YAML 数据',
      cat: 'MIME 类型',
      desc: 'YAML 的现代注册类型（旧写法 application/x-yaml），常见于 Kubernetes 清单、CI 配置和接口返回。',
      usage: '',
      example: 'Content-Type: application/yaml\nContent-Type: application/yaml; charset=utf-8',
      tags: ['yaml', '配置', 'k8s', 'MIME']
    },
    {
      cmd: 'application/gzip',
      title: 'GZIP 压缩文件',
      cat: 'MIME 类型',
      desc: 'gzip 压缩单文件的标准类型，扩展名 .gz。下载时配合 Content-Disposition: attachment 避免浏览器直接展示乱码。',
      usage: '',
      example: 'Content-Type: application/gzip\nContent-Disposition: attachment; filename="logs.tar.gz"',
      tags: ['gzip', '压缩', '下载', 'MIME']
    },
    {
      cmd: 'application/x-tar',
      title: 'TAR 归档文件',
      cat: 'MIME 类型',
      desc: 'tar 归档格式，仅打包不压缩，常与 gzip 组合为 .tar.gz。属于未标准化的 x- 前缀类型。',
      usage: '',
      example: 'Content-Type: application/x-tar\nContent-Disposition: attachment; filename="backup.tar"',
      tags: ['tar', '归档', '打包', 'MIME']
    },
    {
      cmd: 'text/markdown',
      title: 'Markdown 文档',
      cat: 'MIME 类型',
      desc: 'Markdown 文本的标准类型，常见于文档站点、README 渲染与 AI 接口返回。渲染时需做 HTML 转义防 XSS。',
      usage: '',
      example: 'Content-Type: text/markdown; charset=utf-8\nContent-Type: text/markdown; variant=GFM',
      tags: ['markdown', '文档', 'README', 'MIME']
    },
    {
      cmd: 'image/gif',
      title: 'GIF 图片',
      cat: 'MIME 类型',
      desc: '支持动画与单色透明的位图格式，色彩最多 256 色，适合简单动图，不适合照片。',
      usage: '',
      example: 'Content-Type: image/gif',
      tags: ['gif', '动图', '图片', 'MIME']
    },
    {
      cmd: 'audio/mpeg',
      title: 'MP3 音频',
      cat: 'MIME 类型',
      desc: 'MPEG 音频流，最常见的是 MP3。支持 Range 时可实现拖动播放，流媒体常用 audio/mpegurl 作为播放列表。',
      usage: '',
      example: 'Content-Type: audio/mpeg\nAccept-Ranges: bytes',
      tags: ['mp3', '音频', '媒体', 'MIME']
    },
    {
      cmd: 'video/mp4',
      title: 'MP4 视频',
      cat: 'MIME 类型',
      desc: 'MP4 容器的视频类型，浏览器 video 标签可直接播放。服务端支持 Range 才能拖动进度条。',
      usage: '',
      example: 'Content-Type: video/mp4\nAccept-Ranges: bytes',
      tags: ['mp4', '视频', '媒体', 'MIME']
    },
    {
      cmd: 'font/ttf',
      title: 'TrueType 字体',
      cat: 'MIME 类型',
      desc: 'TrueType 字体格式，压缩率不如 woff2。跨域加载字体需配置 CORS，否则 @font-face 会失败。',
      usage: '',
      example: 'Content-Type: font/ttf\nAccess-Control-Allow-Origin: https://app.example.com',
      tags: ['font', 'ttf', '字体', 'CORS']
    }
  ];

  window.HttpRefData = { CATS: CATS, COMMANDS: COMMANDS };
})();

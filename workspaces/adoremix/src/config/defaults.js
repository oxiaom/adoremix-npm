'use strict';

module.exports = {
  Settings: {
    ISLOCALHOST: false,
    wbport: 6082,
    isopenrizhi: false,
    exename: '',
    Meida_port: 6002,
    Meida_ip: '127.0.0.1',
    askey: '',
    ASKEY: '',
    AryLen: 5,
    Check_: 1000,
    RDDATAPORT: 6036,
    wxcxpreurl: 'https://example.com/',
    Check_len: 3,
    DPort: 3333,
    DataPort: 6002,
    EnableRedis: false,
    // 设备静默多久判定离线（秒）：局域网 12~15，公网 20~30
    // 仅 DevOfflineMode=app 时有效
    DevOfflineTimeout: 25,
    // 离线判定方式：
    //   tcp —— 只看 TCP 状态，socket 断开才算离线（**默认**）。
    //          弱网/大延迟链路下不会把正常在线的设备误踢。
    //          代价：设备断电（没发 FIN）要等 TCP 超时才发现。
    //   app —— 应用层静默超时。TCP 半开（断电没发 FIN）时也能发现，
    //          但弱网链路会误踢。
    //   off —— 不做主动判定，只在 socket 真断开时下线。
    DevOfflineMode: 'tcp',
    // 是否主动发心跳帧：on（默认）/ off
    // 关掉后如果 DevOfflineMode 还是 app，设备会被静默超时踢掉
    DevHeartbeatSend: 'on',
    // 心跳内容：okok / jxxx / alt（交替，兼容新旧固件）
    DevHeartbeatMode: 'alt',
    // 报警回调（/user/startwarning）播放模式：PLAYAS（默认，高优先级流）/ A1 / A9（新固件高优先级）
    WarningMode: 'PLAYAS',
    LocalIP: '127.0.0.1',
    ManagePort: 6007,
    Netcross_Port0: 6000,
    Netcross_Port1: 6001,
    OPort0: 6000,
    OPort1: 6001,
    DataPortBack2: 6030,
    DataPortBack3: 6031,
    bitrate: 48,
    Pastcmd: 6008,
    BjPort: 6004,
    PackSize: 2048,
    RedisIP: '127.0.0.1',
    RedisPort: 6379,
    RedisAUTH: '',
    PS1: 6003,
    PS2: 6006,
    Fip: '127.0.0.1',
    Fport: 6333,
    TSWait: 3000,
    // 协议通信密钥默认一律留空（键保留，防止程序因缺 key 退出），由安装向导或 config.ini 现场填写，
    // 不在公开包里携带任何内部协议密钥。
    key: '',
    task_ip: '127.0.0.1',
    sqltask_port: 3307,
    task_username: 'root',
    task_passwd: '',
    basename: 'adore',
    username: 'root',
    task_id: 101,
    nocdn: true,
    dbk: 3,
    taskstart: 0,
    taskend: 86400,
    preurl: 'http://127.0.0.1:12080/',
    ttsxfAPPID: '',
    ttsxfAPISecret: '',
    ttsxfAPIKey: '',
    cutepath: 'etc/docroot',
    cuteport: 12083,
    webui: 'low'
  },
  listener: {
    port: 12080,
    readTimeout: 60000,
    maxRequestSize: 16000000,
    maxMultiPartSize: 100000000,
    minThreads: 100,
    maxThreads: 3000,
    cleanupInterval: 60000
  },
  templates: {
    path: './etc/templates',
    suffix: '.fucker',
    encoding: 'UTF-8',
    cacheSize: 1000000,
    cacheTime: 60000
  },
  docroot: {
    path: './etc/docroot',
    encoding: 'UTF-8',
    maxAge: 60000,
    cacheTime: 60000,
    cacheSize: 1000000,
    maxCachedFileSize: 65536
  },
  sessions: {
    expirationTime: 3600000,
    cookieName: 'sessionid',
    cookiePath: '/',
    cookieComment: 'Identifies the user'
  },
  logging: {
    fileName: './reqhttp.log',
    minLevel: 'WARNING',
    bufferSize: 100,
    maxSize: 1000000,
    maxBackups: 2,
    timestampFormat: 'dd.MM.yyyy hh:mm:ss.zzz',
    msgFormat: '{timestamp} {typeNr} {type} {thread} {msg}'
  },
  TTS: {
    provider: 'xf',
    xf_appid: '',
    xf_apiSecret: '',
    xf_apiKey: '',
    xf_voice_override: '',
    minimax_token: '',
    edge_voice_override: '',
    audio8_base_url: 'http://127.0.0.1:8024',
    audio8_voice_override: '',
    audio8_model_dir: ''
  },
  MP3Server: {
    port: 6665,
    // 留空 = 工作目录下 etc/docroot（与 nginx 选装共用同一份媒体目录）
    docroot: '',
    // 极老设备固件兼容：首包回 "well\n"（不带文件大小），默认 false
    legacy_handshake: false
  }
};

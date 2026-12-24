'use strict';

const fs = require('fs');
const fse = require('fs-extra');
const path = require('path');
const { execSync } = require('child_process');

const paths = require('./paths');
const logger = require('./logger');

const EMPTY_DIRS = ['var', 'logs', 'dmp', 'tty', 'temp'];

const NODE_HELPER_DEPS = {
  'axios': '^1.5.0',
  'crypto-js': '^4.1.1',
  'log4node': '^0.1.6',
  'mysql': '^2.18.1',
  'request': '^2.88.2',
  'sqlite': '^4.2.0',
  'ws': '^8.13.0',
  'ini': '^4.1.3'
};

function isWorkdirInitialized(workdir) {
  return fs.existsSync(path.join(workdir, '.adoremix-installed'));
}

function ensureWorkdir(workdir) {
  if (!fs.existsSync(workdir)) {
    fse.ensureDirSync(workdir);
    logger.ok(`创建工作目录 ${workdir}`);
  } else {
    logger.info(`工作目录已存在 ${workdir}`);
  }
}

function copyNative(native, workdir, force) {
  if (!native.exists()) {
    throw new Error(
      `原生二进制 ${native.binName} 未找到。\n` +
      `路径：${native.bin}\n` +
      `请先运行拆分脚本：node scripts/split-zip.js --only ${paths.PLATFORM_KEY.replace('_', '-')}`
    );
  }
  const marker = path.join(workdir, '.adoremix-installed');
  if (fs.existsSync(marker) && !force) {
    logger.warn(`工作目录已初始化（存在 ${marker}）。使用 --force 覆盖。`);
    return false;
  }
  logger.info(`复制 native 资源 ${native.root} -> ${workdir}`);
  fse.copySync(native.root, workdir, {
    filter: (s) => {
      const base = path.basename(s);
      if (base === 'README.md' && path.dirname(s) === native.root) return false;
      // **绝不覆盖客户自己的数据库**。
      //
      // native 目录里带了一份 .Adore.db（示例库）。不带 filter 的话，
      // `adoremix install --force` 升级时会把客户现场正在用的库覆盖掉 ——
      // 设备、计费、录音记录全丢。这是不可逆的数据损失。
      //
      // 只在目标目录**没有**库时才复制示例库过去。
      if (base === '.Adore.db') {
        const dst = path.join(workdir, '.Adore.db');
        if (fs.existsSync(dst)) {
          logger.warn('检测到工作目录已有 .Adore.db —— 保留客户现有数据库，不覆盖。');
          return false;
        }
      }
      // **一律不复制 native 里的 config.ini**。
      //
      // native 目录里带了一份过时的 config.ini（端口 13333/16002、缺 Fip、
      // 缺 askey/ASKEY/key、DevOfflineTimeout=15）—— 那是早期的测试配置，
      // 和 defaults.js 里的正式默认值（DPort=3333、Meida_port=6002、
      // DevOfflineTimeout=25、带 Fip 和密钥项）不一致。
      //
      // 必须完全排除，而不是"workdir 有才跳过"：
      //   ensureConfig() 只在 config.ini **不存在**时才生成正确的那份。
      //   把 native 这份复制过去，它就以为客户已有配置、什么都不做 ——
      //   结果**全新安装也拿到错配置**：端口 13333 而不是 3333，
      //   缺 Fip 导致设备连不上。
      //
      // 正确做法：一律不复制，配置完全交给 ensureConfig()：
      //   - 全新安装 → 没有 config.ini → 向导生成正确配置
      //   - 升级     → 已有 config.ini → ensureConfig 看到存在，原样保留
      //
      // 这个坑在 192.168.1.104 和 192.168.1.251 两台实机上踩到过
      // （两台装完都是 13333/16002，设备连不上）。
      if (base === 'config.ini' && path.dirname(s) === native.root) {
        return false;
      }
      return true;
    }
  });
  fs.writeFileSync(marker, JSON.stringify({
    version: require('../package.json').version,
    platform: native.platform,
    arch: native.arch,
    binName: native.binName,
    installedAt: new Date().toISOString()
  }, null, 2), 'utf8');
  logger.ok('资源复制完成');
  return true;
}

function chmodBinaries(workdir, native) {
  if (process.platform === 'win32') return;
  for (const rel of [native.binName, 'lame', 'xiaoboshu.py']) {
    const p = path.join(workdir, rel);
    if (fs.existsSync(p)) {
      fs.chmodSync(p, 0o755);
      logger.log(`  chmod 0755 ${rel}`);
    }
  }
}

function ensureEmptyDirs(workdir) {
  for (const d of EMPTY_DIRS) {
    const p = path.join(workdir, d);
    fse.ensureDirSync(p);
  }
  logger.ok('创建空目录：var/ logs/ dmp/ tty/ temp/');
}

function writeHelperPackageJson(workdir) {
  const pkgPath = path.join(workdir, 'package.json');
  const existing = fs.existsSync(pkgPath) ? JSON.parse(fs.readFileSync(pkgPath, 'utf8')) : {};
  existing.name = existing.name || 'adoremix-workdir';
  existing.version = existing.version || '1.0.0';
  existing.private = true;
  existing.dependencies = Object.assign({}, NODE_HELPER_DEPS, existing.dependencies || {});
  fs.writeFileSync(pkgPath, JSON.stringify(existing, null, 2), 'utf8');
  logger.ok('写入 package.json（tts.js/find.js/findsc.js 协作依赖）');
  return pkgPath;
}

function installHelperDeps(workdir, skipNpmInstall) {
  if (skipNpmInstall) {
    logger.warn('--skip-npm-install 跳过协作依赖安装');
    return;
  }
  logger.info('在工作目录安装 Node 协作依赖（axios/ws/crypto-js/mysql 等）...');
  try {
    execSync('npm install --production --no-audit --no-fund', {
      cwd: workdir,
      stdio: 'inherit'
    });
    logger.ok('协作依赖安装完成');
  } catch (e) {
    logger.error('npm install 失败，请手动到工作目录执行 npm install');
    throw e;
  }
}

// 部署多 provider TTS dispatcher（xf/minimax/edge/audio8）
// 覆盖原 Dockerfile 拷的旧 tts.js（讯飞专用版），换成统一 dispatcher
function deployTtsDispatcher(workdir) {
  const ttsSrcDir = path.join(__dirname, '..', 'tts');
  if (!fs.existsSync(ttsSrcDir)) {
    logger.warn('主包无 tts/ 目录（旧版？），跳过 TTS dispatcher 部署');
    return;
  }
  const ttsDstDir = path.join(workdir, 'adoremix-tts');
  // 复制整个 tts/ 目录（dispatcher + providers + voice-mapping）
  fse.copySync(ttsSrcDir, ttsDstDir, {
    filter: (src) => {
      const base = path.basename(src);
      // 不复制 tts-wrapper.js（它要复制到顶层当 tts.js）
      return base !== 'tts-wrapper.js';
    }
  });
  // 顶层 tts.js 用 wrapper 覆盖原版（Qt 调用入口）
  const wrapperSrc = path.join(ttsSrcDir, 'tts-wrapper.js');
  const ttsJs = path.join(workdir, 'tts.js');
  fse.copyFileSync(wrapperSrc, ttsJs);
  logger.ok('部署 TTS dispatcher（xf/minimax/edge/audio8 四选一）');
  logger.log('    配置：adoremix tts config');
  logger.log('    测试：adoremix tts test "你好"');
}

// 部署 WebUI 到 etc/docroot/（按 Settings.webui 配置选 ultra/low/high）
function deployWebuiIfPresent(workdir) {
  try {
    const webui = require('./config/webui');
    const cfg = require('./config');
    const variant = cfg.getConfigValue(workdir, 'Settings.webui') || 'low';
    if (webui.deployWebui(workdir, variant)) {
      logger.ok(`部署 WebUI: ${variant} → etc/docroot/`);
      logger.log('    切换：adoremix config webui');
    }
  } catch (e) {
    // 静默失败（webui 目录不存在时不算错误）
    logger.warn(`WebUI 部署跳过：${e.message}`);
  }
}

async function runInstall(opts) {
  opts = opts || {};
  const workdir = opts.workdir || paths.defaultWorkdir();
  // 前置拦截：安装目录不能含中文等非 ASCII 字符（AdoreMix 在含中文路径下运行会出问题）
  if (/[^\x00-\x7F]/.test(workdir)) {
    logger.error(`❌ 工作目录含非 ASCII 字符（中文等）：${workdir}`);
    logger.log(`    AdoreMix 在含中文的路径下运行会出问题，请用纯英文路径重装，如：`);
    logger.log(`    adoremix install --workdir C:/adoremix`);
    return 1;
  }
  let native;
  try {
    native = opts.native || paths.loadNative();
  } catch (e) {
    logger.error(e.message);
    return 1;
  }
  if (native.notice) {
    logger.warn(native.notice);
  }
  logger.log(`平台       ${native.platform}-${native.arch}`);
  logger.log(`工作目录   ${workdir}`);
  logger.log(`主二进制   ${native.binName}`);
  logger.log('');

  ensureWorkdir(workdir);
  let copied;
  try {
    copied = copyNative(native, workdir, opts.force);
  } catch (e) {
    logger.error(e.message);
    return 1;
  }
  if (!copied && !opts.force) return 1;

  chmodBinaries(workdir, native);
  ensureEmptyDirs(workdir);
  writeHelperPackageJson(workdir);
  try {
    installHelperDeps(workdir, opts.skipNpmInstall);
  } catch (e) {
    return 1;
  }
  deployTtsDispatcher(workdir);
  deployWebuiIfPresent(workdir);

  const config = require('./config');
  // install 的 --force 只刷新二进制/资源，**不覆盖已存在的 config.ini**（避免客户升级时配置丢失）。
  // 需要重建配置请用：adoremix config init --force
  const cfgOk = await config.ensureConfig(workdir, {
    interactive: opts.interactive !== false,
    force: false,
    portSeries: opts.portSeries
  });
  if (!cfgOk) {
    logger.warn('配置未生成。请稍后运行 adoremix config init');
  } else {
    // 已存在的 config.ini：--port-series 只在配置不存在时生效（不覆盖客户已有配置），
    // 但客户可能是想换端口系列，所以这里显式提示一下。
    const existing = config.readConfig(workdir);
    if (opts.portSeries !== undefined && opts.portSeries !== null && opts.portSeries !== '' && existing) {
      const cur = config.portseries.seriesFromConfig(existing);
      const want = parseInt(opts.portSeries, 10);
      if (cur !== want) {
        logger.warn(`配置已存在，未改动端口（当前 ${cur}xx 系列）。`);
        logger.warn(`  要换成 ${want}xx 系列：adoremix config set-port-series ${want}`);
      }
    }
    // 打印实际端口，便于排查
    const cfg = config.readConfig(workdir);
    if (cfg) {
      const ps = config.portseries.checkSeries(cfg);
      logger.log(`  端口系列：${ps.series}xx（主控制 ${cfg.Settings.DPort}，HTTP ${cfg.listener.port}）`);
      if (!ps.ok) {
        logger.warn('端口不成套（下列端口不属于同一系列）：');
        ps.problems.forEach(p => logger.warn('  - ' + p));
      }
    }
  }

  logger.log('');
  logger.ok('安装完成。');
  logger.log('  启动（前台）        adoremix start');
  logger.log('  开机自启            adoremix service install');
  logger.log('  查看状态            adoremix status');
  logger.log('  查看日志            adoremix logs --follow');
  return 0;
}

module.exports = {
  runInstall,
  EMPTY_DIRS,
  NODE_HELPER_DEPS,
  isWorkdirInitialized
};

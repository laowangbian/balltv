(() => {
  'use strict';

  /* ------------------------------------------------------------------------
     0. Central Release & China Acceleration Config (Edit here on new release)
     ------------------------------------------------------------------------ */
  const RELEASE = {
    version: 'v1.7.7',
    iterationsSince0159: 119,
    repo: 'laowangbian/balltv',
    apkFile: 'BallTV-1.7.7.apk',
    fastProxy: 'https://gh-proxy.org/',
    backupProxy: 'https://gh-proxy.com/'
  };

  const rawApkUrl = `https://github.com/${RELEASE.repo}/releases/download/${RELEASE.version}/${RELEASE.apkFile}`;
  const releasePageUrl = `https://github.com/${RELEASE.repo}/releases/latest`;

  document.querySelectorAll('[data-version]').forEach((el) => { el.textContent = RELEASE.version; });
  document.querySelectorAll('[data-iterations]').forEach((el) => { el.textContent = String(RELEASE.iterationsSince0159); });

  const directFastBtn = document.getElementById('directFastBtn');
  const directMirrorBtn = document.getElementById('directMirrorBtn');
  const githubReleaseBtn = document.getElementById('githubReleaseBtn');
  if (directFastBtn) {
    directFastBtn.href = RELEASE.fastProxy + rawApkUrl;
    directFastBtn.textContent = `国内加速下载 ${RELEASE.version} APK ↓`;
  }
  if (directMirrorBtn) {
    directMirrorBtn.href = RELEASE.backupProxy + rawApkUrl;
  }
  if (githubReleaseBtn) {
    githubReleaseBtn.href = releasePageUrl;
  }

  /* ------------------------------------------------------------------------
     1. Scroll Progress, Navbar & Chapter Rail Scroll-Spy
     ------------------------------------------------------------------------ */
  const scrollBar = document.getElementById('scrollBar');
  const topbar = document.getElementById('topbar');
  const railLinks = Array.from(document.querySelectorAll('.chapter-rail a'));
  const pages = Array.from(document.querySelectorAll('main > section.page'));

  function updateScroll() {
    const doc = document.documentElement;
    const maxScroll = Math.max(1, doc.scrollHeight - window.innerHeight);
    const pct = Math.min(100, Math.max(0, (window.scrollY / maxScroll) * 100));
    if (scrollBar) scrollBar.style.width = pct.toFixed(2) + '%';
    if (topbar) topbar.classList.toggle('is-scrolled', window.scrollY > 18);

    const marker = window.scrollY + window.innerHeight * 0.36;
    let activeId = pages[0]?.id || 'p01';
    for (const sec of pages) {
      if (sec.offsetTop <= marker) activeId = sec.id;
    }
    railLinks.forEach((link) => {
      link.classList.toggle('is-active', link.dataset.chapter === activeId);
    });
  }

  window.addEventListener('scroll', updateScroll, { passive: true });
  window.addEventListener('resize', updateScroll, { passive: true });
  updateScroll();

  /* Reveal on Scroll */
  const reveals = Array.from(document.querySelectorAll('.reveal'));
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            io.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.06, rootMargin: '0px 0px -24px 0px' }
    );
    reveals.forEach((el) => io.observe(el));
  } else {
    reveals.forEach((el) => el.classList.add('is-visible'));
  }

  /* Mobile Drawer */
  const menuToggle = document.getElementById('menuToggle');
  const mobileDrawer = document.getElementById('mobileDrawer');
  if (menuToggle && mobileDrawer) {
    menuToggle.addEventListener('click', () => {
      const open = mobileDrawer.hidden;
      mobileDrawer.hidden = !open;
      menuToggle.setAttribute('aria-expanded', String(open));
    });
    mobileDrawer.querySelectorAll('a').forEach((a) => {
      a.addEventListener('click', () => {
        mobileDrawer.hidden = true;
        menuToggle.setAttribute('aria-expanded', 'false');
      });
    });
    document.querySelector('.topbar a.btn')?.addEventListener('click', () => {
      mobileDrawer.hidden = true;
      menuToggle.setAttribute('aria-expanded', 'false');
    });
  }

  /* ------------------------------------------------------------------------
     1.5. Dark / Light Mode Toggle + Sync All App Screenshots Automatically
     ------------------------------------------------------------------------ */
  const themeModeBtn = document.getElementById('themeModeBtn');
  const themeModeLabel = document.getElementById('themeModeLabel');
  const metaThemeColor = document.querySelector('meta[name="theme-color"]');

  function isLightMode() {
    return document.documentElement.dataset.theme === 'light';
  }

  function shotPath(shotKey) {
    return (isLightMode() ? 'assets/light/' : 'assets/') + shotKey + '.webp';
  }

  function syncThemedShots() {
    document.querySelectorAll('img[data-shot-img]').forEach((img) => {
      const key = img.dataset.shotImg;
      if (!key) return;
      const next = shotPath(key);
      if (img.dataset.src) img.dataset.src = next;
      else img.src = next;
    });
  }

  function applySiteTheme(mode, persist) {
    const light = mode === 'light';
    if (light) document.documentElement.dataset.theme = 'light';
    else delete document.documentElement.dataset.theme;
    if (metaThemeColor) metaThemeColor.setAttribute('content', light ? '#f7f8fa' : '#0b0b0c');
    if (themeModeBtn) themeModeBtn.setAttribute('aria-pressed', String(light));
    if (themeModeLabel) themeModeLabel.textContent = light ? '暗色' : '浅色';
    syncThemedShots();
    if (persist) {
      try { localStorage.setItem('balltv_site_theme', light ? 'light' : 'dark'); } catch (_) {}
    }
  }

  let savedTheme = 'dark';
  try { savedTheme = localStorage.getItem('balltv_site_theme') || 'dark'; } catch (_) {}
  if (savedTheme === 'light') applySiteTheme('light', false);

  themeModeBtn?.addEventListener('click', () => {
    applySiteTheme(isLightMode() ? 'dark' : 'light', true);
  });

  /* ------------------------------------------------------------------------
     2. Unified Screenshot & Remote Key Switchers (P01, P03, P04, P05, P06)
     ------------------------------------------------------------------------ */
  document.querySelectorAll('[data-shot], [data-key]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const controls = btn.parentElement;
      controls.querySelectorAll('button').forEach((b) => {
        b.setAttribute('aria-pressed', String(b === btn));
      });
      if (btn.dataset.key) {
        const desc = controls.parentElement.querySelector('.remote-desc');
        if (desc) desc.textContent = btn.dataset.key;
        return;
      }
      const stage = controls.parentElement;
      const img = stage.querySelector('.shot-trigger img');
      if (img) {
        const shotKey = btn.dataset.shot;
        img.dataset.shotImg = shotKey;
        img.style.opacity = '0.25';
        setTimeout(() => {
          img.src = shotPath(shotKey);
          img.alt = btn.textContent + ' · 应用截图';
          img.style.opacity = '1';
        }, 110);
      }
      const caption = stage.querySelector('#heroShotLabel, .shot-caption');
      if (caption && btn.dataset.label) caption.textContent = btn.dataset.label;
      const note = stage.querySelector('.shot-note');
      if (note && btn.dataset.note) note.textContent = btn.dataset.note;
    });
  });

  /* ------------------------------------------------------------------------
     3. P02 · Magpie-style 28-Source Crisp Logo Wall (Matches v1.7.2 SourceCatalog)
     ------------------------------------------------------------------------ */
  const SOURCES = [
    // 体育直播、赛程与回放站源（24 家）
    { name: '咖啡', icon: 'assets/sources/kafei.png', group: 'sports', caps: ['live', 'schedule', 'replay', 'danmaku'] },
    { name: '西西 (原豆包)', icon: 'assets/sources/xixi.png', group: 'sports', caps: ['live', 'schedule', 'replay', 'danmaku'] },
    { name: 'JRKAN', icon: 'assets/sources/jrkan.svg', group: 'sports', caps: ['live', 'schedule'] },
    { name: '74体育 / 球吧', icon: 'assets/sources/74.png', group: 'sports', caps: ['live', 'schedule', 'replay', 'danmaku'] },
    { name: '88看球', icon: 'assets/sources/88kq.svg', group: 'sports', caps: ['live', 'schedule', 'replay'] },
    { name: '大米', icon: 'assets/sources/dami.svg', group: 'sports', caps: ['live', 'schedule', 'replay'] },
    { name: '海星体育', icon: 'assets/sources/haixing.svg', group: 'sports', caps: ['live', 'schedule', 'replay'] },
    { name: '斗球直播', icon: 'assets/sources/dqiu.png', group: 'sports', caps: ['live', 'schedule', 'replay'] },
    { name: '321直播', icon: 'assets/sources/321.png', group: 'sports', caps: ['live', 'schedule'] },
    { name: 'RaketTV', icon: 'assets/sources/raket.png', group: 'sports', caps: ['live', 'schedule', 'replay'] },
    { name: '雨燕 / 87', icon: 'assets/sources/yuyan.svg', group: 'sports', caps: ['live', 'schedule'] },
    { name: '178直播', icon: 'assets/sources/178.svg', group: 'sports', caps: ['live', 'schedule'] },
    { name: '看球通', icon: 'assets/sources/kqt.png', group: 'sports', caps: ['live', 'schedule', 'replay', 'danmaku'] },
    { name: 'So米', icon: 'assets/sources/somi.png', group: 'sports', caps: ['live', 'schedule', 'replay', 'danmaku'] },
    { name: '说球帝', icon: 'assets/sources/sqd.svg', group: 'sports', caps: ['live', 'schedule', 'danmaku'] },
    { name: '嗨球', icon: 'assets/sources/hiqiu.svg', group: 'sports', caps: ['live', 'schedule', 'replay', 'danmaku'] },
    { name: '龙门', icon: 'assets/sources/longmen.svg', group: 'sports', caps: ['live', 'replay'] },
    { name: '鲸鱼', icon: 'assets/sources/jingyu.svg', group: 'sports', caps: ['live'] },
    { name: '玩球等站', icon: 'assets/sources/wanqiu.png', group: 'sports', caps: ['live', 'schedule'] },
    { name: '天天看球', icon: 'assets/sources/tiantian.svg', group: 'sports', caps: ['live'] },
    { name: '看球吧', icon: 'assets/sources/kq8.svg', group: 'sports', caps: ['live', 'schedule', 'replay'] },
    { name: '企鹅体育', icon: 'assets/sources/qie.png', group: 'sports', caps: ['live', 'schedule', 'replay'] },
    { name: '直播吧', icon: 'assets/sources/zhibo8.svg', group: 'sports', caps: ['live', 'schedule', 'replay'] },
    { name: '雨燕录像', icon: 'assets/sources/yuyan-vod.png', group: 'sports', caps: ['replay'] },
    // 综合视频与赛事平台（4 家）
    { name: 'B站', icon: 'assets/sources/bilibili.png', group: 'platform', caps: ['live', 'schedule', 'replay', 'danmaku'] },
    { name: '虎牙', icon: 'assets/sources/huya.png', group: 'platform', caps: ['live', 'schedule', 'replay', 'danmaku'] },
    { name: '斗鱼', icon: 'assets/sources/douyu.png', group: 'platform', caps: ['live', 'schedule', 'replay', 'danmaku'] },
    { name: '快手', icon: 'assets/sources/kuaishou.png', group: 'platform', caps: ['live', 'replay', 'danmaku'] }
  ];

  const DOT_CLASS = {
    live: 'dot-live-c',
    schedule: 'dot-sched-c',
    replay: 'dot-replay-c',
    danmaku: 'dot-danmu-c'
  };
  const DOT_TITLE = { live: '直播', schedule: '赛程', replay: '回放', danmaku: '弹幕' };

  document.querySelectorAll('[data-count]').forEach((el) => { el.textContent = String(SOURCES.length); });

  const sourceMatrix = document.getElementById('sourceMatrix');
  if (sourceMatrix) {
    document.getElementById('cntAll').textContent = SOURCES.length;
    document.getElementById('cntLive').textContent = SOURCES.filter((s) => s.caps.includes('live')).length;
    document.getElementById('cntSchedule').textContent = SOURCES.filter((s) => s.caps.includes('schedule')).length;
    document.getElementById('cntReplay').textContent = SOURCES.filter((s) => s.caps.includes('replay')).length;
    document.getElementById('cntDanmaku').textContent = SOURCES.filter((s) => s.caps.includes('danmaku')).length;

    const renderGroup = (title, list) => `
      <div class="wall-group">
        <p class="wall-group-label">${title}</p>
        <div class="logo-flow">
          ${list
            .map((s) => {
              const dots = s.caps
                .map((c) => `<i class="dot-c ${DOT_CLASS[c]}" title="${DOT_TITLE[c]}"></i>`)
                .join('');
              return `
                <div class="logo-item" data-caps="${s.caps.join(',')}" title="${s.name} · ${s.caps.map((c) => DOT_TITLE[c]).join(' / ')}">
                  <img class="logo-icon" data-src="${s.icon}" src="data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7" alt="${s.name}" width="24" height="24" decoding="async">
                  <span class="logo-name">${s.name}</span>
                  <span class="cap-dots" aria-hidden="true">${dots}</span>
                </div>`;
            })
            .join('')}
        </div>
      </div>`;

    sourceMatrix.innerHTML =
      renderGroup('体育直播、赛程与录像站源', SOURCES.filter((s) => s.group === 'sports')) +
      renderGroup('综合视频与赛事平台', SOURCES.filter((s) => s.group === 'platform'));

    /* Strict container-scoped lazy hydration: keeps initial Hero to 2 images so tab spinner stops immediately */
    const hydrateSectionImgs = (root) => {
      root.querySelectorAll('img[data-src]').forEach((img) => {
        img.src = img.dataset.src;
        img.removeAttribute('data-src');
      });
    };
    const lazyTargets = [
      sourceMatrix,
      ...Array.from(document.querySelectorAll('#p03, #p04, #p05, #p06, #p07, #p10, #p11, #p12'))
    ].filter(Boolean);
    if ('IntersectionObserver' in window) {
      const imgIo = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              hydrateSectionImgs(entry.target);
              imgIo.unobserve(entry.target);
            }
          });
        },
        { rootMargin: '60px 0px' }
      );
      lazyTargets.forEach((el) => imgIo.observe(el));
    } else {
      hydrateSectionImgs(document);
    }

    const items = Array.from(sourceMatrix.querySelectorAll('.logo-item'));
    const filterBtns = Array.from(document.querySelectorAll('[data-source-filter]'));

    filterBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        const key = btn.dataset.sourceFilter;
        filterBtns.forEach((b) => {
          const active = b === btn;
          b.classList.toggle('is-active', active);
          b.setAttribute('aria-pressed', String(active));
        });
        items.forEach((it) => {
          const match = key === 'all' || it.dataset.caps.split(',').includes(key);
          it.classList.toggle('is-dimmed', !match);
          it.classList.toggle('is-hit', key !== 'all' && match);
        });
      });
    });
  }

  /* ------------------------------------------------------------------------
     4. P07 · 8-Sport Animated Mascots Pause/Play + Combo Filter
     ------------------------------------------------------------------------ */
  const sportsGrid = document.getElementById('sportsGrid');
  if (sportsGrid) {
    let spritesLoaded = false;
    const hydrateSprites = () => {
      if (spritesLoaded) return;
      spritesLoaded = true;
      sportsGrid.querySelectorAll('.sport-sprite[data-sprite]').forEach((el) => {
        el.style.setProperty('--sprite', `url('${el.dataset.sprite}')`);
      });
    };
    if ('IntersectionObserver' in window) {
      const motion = new IntersectionObserver((entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) hydrateSprites();
          entry.target.classList.toggle('paused', !entry.isIntersecting);
        }
      }, { rootMargin: '400px 0px' });
      motion.observe(sportsGrid);
    } else {
      hydrateSprites();
      sportsGrid.classList.remove('paused');
    }
  }

  const simSportChips = Array.from(document.querySelectorAll('[data-sim-sport]'));
  const simSourceChips = Array.from(document.querySelectorAll('[data-sim-src]'));
  const sportCards = Array.from(document.querySelectorAll('#sportsGrid .sport-card'));
  const comboResult = document.getElementById('comboResult');
  let activeSport = '足球';
  let activeSimSrc = '全部站源';

  function updateComboText() {
    if (!comboResult) return;
    const srcInfo = SOURCES.find((s) => s.name === activeSimSrc);
    const scopeText = srcInfo
      ? srcInfo.caps.filter((c) => c !== 'danmaku').map((c) => DOT_TITLE[c]).join(' / ')
      : '直播 / 回放 / 赛程';
    const tail = activeSimSrc === '全部站源'
      ? `在${scopeText}中都可继续叠加任意站源精准筛选`
      : `在${scopeText}中都可按「${activeSport} × ${activeSimSrc}」组合浏览`;
    comboResult.textContent = `${activeSport} × ${activeSimSrc} · ${tail}`;
  }

  function setActiveSport(sport) {
    activeSport = sport;
    simSportChips.forEach((b) => {
      const hit = b.dataset.simSport === sport;
      b.classList.toggle('is-active', hit);
      b.setAttribute('aria-pressed', String(hit));
    });
    sportCards.forEach((c) => {
      c.classList.toggle('is-selected', c.dataset.sport === sport);
    });
    updateComboText();
  }

  simSportChips.forEach((btn) => {
    btn.addEventListener('click', () => setActiveSport(btn.dataset.simSport));
  });
  sportCards.forEach((card) => {
    card.addEventListener('click', () => setActiveSport(card.dataset.sport));
  });
  simSourceChips.forEach((btn) => {
    btn.addEventListener('click', () => {
      activeSimSrc = btn.dataset.simSrc;
      simSourceChips.forEach((b) => {
        const hit = b === btn;
        b.classList.toggle('is-active', hit);
        b.setAttribute('aria-pressed', String(hit));
      });
      updateComboText();
    });
  });
  updateComboText();

  /* ------------------------------------------------------------------------
     5. P10 · Theme Screenshots & Language Preview
     ------------------------------------------------------------------------ */
  const themeRealImg = document.getElementById('themeRealImg');
  const themeRealCaption = document.getElementById('themeRealCaption');
  const swatches = Array.from(document.querySelectorAll('#themeSwatches .swatch'));
  const langBtns = Array.from(document.querySelectorAll('#langPills .lang-btn'));
  const langPreviewText = document.getElementById('langPreviewText');

  const THEME_CAPTIONS = {
    mint: '平男青 · 应用实机画面 · 点击放大',
    night: '夜赛蓝 · 应用实机画面 · 点击放大',
    sand: '看台杏 · 应用实机画面 · 点击放大',
    rose: '雾樱粉 · 应用实机画面 · 点击放大',
    dark: '默认深色 · 应用实机画面 · 点击放大',
    light: '默认浅色 · 应用实机画面 · 点击放大'
  };

  const LANG_SAMPLES = {
    'zh-CN': '简体中文：正在直播 · 赛事赛程 · 录像回放 · 我的收藏 · 最近观看',
    'zh-TW': '繁體中文：正在直播 · 賽事賽程 · 錄像回放 · 我的收藏 · 最近觀看',
    en: 'English：Live Now · Schedule · Replays · Favorites · Recent'
  };

  swatches.forEach((btn) => {
    btn.addEventListener('click', () => {
      const key = btn.dataset.theme;
      swatches.forEach((b) => {
        const active = b === btn;
        b.classList.toggle('is-active', active);
        b.setAttribute('aria-checked', String(active));
      });
      if (themeRealImg && btn.dataset.img) {
        themeRealImg.style.opacity = '0.25';
        setTimeout(() => {
          themeRealImg.src = btn.dataset.img;
          themeRealImg.alt = THEME_CAPTIONS[key] || '';
          if (themeRealCaption) themeRealCaption.textContent = THEME_CAPTIONS[key] || '';
          themeRealImg.style.opacity = '1';
        }, 120);
      }
    });
  });

  langBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      langBtns.forEach((b) => b.classList.remove('is-active'));
      btn.classList.add('is-active');
      if (langPreviewText) langPreviewText.textContent = LANG_SAMPLES[btn.dataset.lang] || '';
    });
  });

  /* ------------------------------------------------------------------------
     6. P11 · Five Cloud Drives Switcher & Clipboard Helper
     ------------------------------------------------------------------------ */
  const CLOUD_DRIVES = {
    quark: {
      name: '夸克网盘',
      url: 'https://pan.quark.cn/s/4353e196c729',
      qr: 'assets/quark-download.png',
      code: '',
      hint: '夸克网盘无需提取码。支持 U 盘拷贝、局域网快传或电视助手推送 APK 安装。'
    },
    baidu: {
      name: '百度网盘',
      url: 'https://pan.baidu.com/s/1-J6Fkc-QKdExsPJ7FQ69XA?pwd=tisz',
      qr: 'assets/baidu-download.png',
      code: 'tisz',
      hint: '百度网盘提取码 tisz（点击提取码按钮可复制），链接已自带参数，打开或扫码即可直达。'
    },
    uc: {
      name: 'UC 网盘',
      url: 'https://drive.uc.cn/s/af25b99aea484',
      qr: 'assets/uc-download.png',
      code: '',
      hint: 'UC 网盘无需提取码。下载后可通过 U 盘、快传或电视助手推送至电视安装。'
    },
    xunlei: {
      name: '迅雷云盘',
      url: 'https://pan.xunlei.com/s/VP6958usjV7m3qX12HtySfYMA1?pwd=zk5n',
      qr: 'assets/xunlei-download.png',
      code: 'zk5n',
      hint: '迅雷云盘提取码 zk5n（点击提取码按钮可复制），打开或手机扫码即可获取安装包。'
    },
    mobile: {
      name: '移动云盘',
      url: 'https://yun.139.com/shareweb/#/w/i/2yA8MPPuBxid5',
      qr: 'assets/mobile-download.png',
      code: '',
      hint: '移动云盘不限速且无需提取码，手机扫码保存后即可推送至电视安装。'
    }
  };

  async function copyText(text) {
    try {
      await navigator.clipboard.writeText(text);
    } catch (_) {
      const ta = document.createElement('textarea');
      ta.value = text;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      ta.remove();
    }
  }

  const driveTabs = Array.from(document.querySelectorAll('#driveTabs .drive-pill'));
  const driveQrBtn = document.getElementById('driveQrBtn');
  const driveQrImg = document.getElementById('driveQrImg');
  const driveOpenLink = document.getElementById('driveOpenLink');
  const driveCodeBtn = document.getElementById('driveCodeBtn');
  const driveHint = document.getElementById('driveHint');
  let activeDriveCode = '';

  function selectDrive(key) {
    const d = CLOUD_DRIVES[key];
    if (!d) return;
    activeDriveCode = d.code;
    driveTabs.forEach((b) => {
      const active = b.dataset.drive === key;
      b.classList.toggle('is-active', active);
      b.setAttribute('aria-pressed', String(active));
    });
    if (driveQrImg) {
      driveQrImg.src = d.qr;
      driveQrImg.alt = d.name + '下载二维码';
    }
    if (driveQrBtn) {
      driveQrBtn.dataset.zoomSrc = d.qr;
      driveQrBtn.dataset.zoomTitle = d.name + '下载入口';
      driveQrBtn.dataset.zoomDesc = d.code
        ? `扫码进入${d.name}获取「老编看球」安装包（提取码：${d.code}）`
        : `扫码进入${d.name}获取「老编看球」安装包`;
    }
    if (driveOpenLink) {
      driveOpenLink.href = d.url;
      driveOpenLink.textContent = `打开${d.name} ↗`;
    }
    if (driveCodeBtn) {
      driveCodeBtn.hidden = !d.code;
      const codeEl = driveCodeBtn.querySelector('code');
      if (codeEl) codeEl.textContent = d.code;
    }
    if (driveHint) driveHint.textContent = d.hint;
  }

  driveTabs.forEach((btn) => btn.addEventListener('click', () => selectDrive(btn.dataset.drive)));
  driveCodeBtn?.addEventListener('click', async () => {
    if (!activeDriveCode) return;
    await copyText(activeDriveCode);
    const prev = driveCodeBtn.innerHTML;
    driveCodeBtn.textContent = `已复制 ${activeDriveCode} ✓`;
    setTimeout(() => { driveCodeBtn.innerHTML = prev; }, 1800);
  });

  const copyWxBtn = document.getElementById('copyWxBtn');
  copyWxBtn?.addEventListener('click', async () => {
    await copyText('wangbianlaole');
    copyWxBtn.textContent = '已复制 ✓';
    setTimeout(() => { copyWxBtn.textContent = '复制微信号'; }, 2000);
  });

  /* ------------------------------------------------------------------------
     7. Lightbox Modal for Screenshots & QR Codes
     ------------------------------------------------------------------------ */
  const lightbox = document.getElementById('lightbox');
  const lbImg = document.getElementById('lbImg');
  const lbTitle = document.getElementById('lbTitle');
  const lbDesc = document.getElementById('lbDesc');
  let opener = null;

  function closeLightbox() {
    if (!lightbox) return;
    lightbox.hidden = true;
    document.body.classList.remove('zoomed');
    opener?.focus({ preventScroll: true });
  }

  document.querySelectorAll('[data-zoom-src], .zoom').forEach((trigger) => {
    trigger.addEventListener('click', () => {
      if (!lightbox || !lbImg) return;
      opener = trigger;
      const isShot = trigger.classList.contains('zoom');
      const img = trigger.querySelector('img');
      lightbox.classList.toggle('wide', isShot);
      lbImg.src = trigger.dataset.zoomSrc || img?.src || '';
      lbImg.alt = lbTitle.textContent = trigger.dataset.zoomTitle || img?.alt || '';
      lbDesc.textContent = trigger.dataset.zoomDesc || '';
      lightbox.hidden = false;
      if (isShot && matchMedia('(max-width: 640px)').matches) {
        lbDesc.textContent = '左右滑动查看细节';
      }
      document.body.classList.add('zoomed');
      document.getElementById('lbClose')?.focus({ preventScroll: true });
    });
  });

  document.getElementById('lbClose')?.addEventListener('click', closeLightbox);
  document.getElementById('lbBackdrop')?.addEventListener('click', closeLightbox);
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && lightbox && !lightbox.hidden) closeLightbox();
  });
})();

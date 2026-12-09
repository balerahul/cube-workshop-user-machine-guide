// Shared script for every page of the CUBE site. Every element it looks for is optional,
// so a page only needs the parts it uses. The old one-page guide keeps its own copy (workshop-guide.js).
(() => {
  'use strict';
  const IMAGE = 'cube:2026-b6d6cf6a';
  const choices = {
    windows: {label:'Windows with an Intel or AMD processor', shell:'Windows PowerShell', arch:'amd64', enter:'Enter', launcher:'.\\run.ps1', list:'Get-ChildItem', progress:'Get-Content .\\runs\\NAME-OF-YOUR-RUN\\run.log -Wait'},
    'mac-arm': {label:'Mac with Apple Silicon', shell:'Mac Terminal', arch:'arm64', enter:'Return', launcher:'sh run.sh', list:'ls', progress:'tail -f runs/NAME-OF-YOUR-RUN/run.log'},
    'mac-intel': {label:'Mac with an Intel processor', shell:'Mac Terminal', arch:'amd64', enter:'Return', launcher:'sh run.sh', list:'ls', progress:'tail -f runs/NAME-OF-YOUR-RUN/run.log'},
    linux: {label:'Linux', shell:'Linux Terminal', arch:'amd64', enter:'Enter', launcher:'sh run.sh', list:'ls', progress:'tail -f runs/NAME-OF-YOUR-RUN/run.log'}
  };
  const $ = id => document.getElementById(id);
  const all = (selector, fn) => document.querySelectorAll(selector).forEach(fn);
  const load = key => {try {return localStorage.getItem(key);} catch {return null;}};
  const save = (key, value) => {try {localStorage.setItem(key, value);} catch {}};

  const fromLink = new URLSearchParams(location.search).get('os');
  const stored = choices[fromLink] ? fromLink : load('cube-guide-platform');
  const linuxArch = $('linux-architecture');
  const linuxDistro = $('linux-distribution');
  // Start from the saved Linux choices; the selects (on every page) then hold the current values.
  const savedArch = ['amd64','arm64'].includes(load('cube-guide-linux-arch')) ? load('cube-guide-linux-arch') : 'amd64';
  const savedDistro = ['ubuntu','debian','other'].includes(load('cube-guide-linux-distro')) ? load('cube-guide-linux-distro') : 'ubuntu';
  if (linuxArch) linuxArch.value = savedArch;
  if (linuxDistro) linuxDistro.value = savedDistro;
  const arch = () => linuxArch ? linuxArch.value : savedArch;
  const distro = () => linuxDistro ? linuxDistro.value : savedDistro;
  let current = 'mac-arm';

  function showDistro() {
    all('[data-linux-distro]', el => {el.hidden = !el.dataset.linuxDistro.split(' ').includes(distro());});
  }

  function select(key) {
    if (!choices[key]) return;
    current = key;
    choices.linux.arch = arch();
    choices.linux.label = arch() === 'arm64' ? 'Linux with an ARM64 processor' : 'Linux with an Intel or AMD processor';
    const chosen = choices[key];
    all('[data-platform]', el => {el.hidden = !el.dataset.platform.split(' ').includes(key);});
    all('[data-arch]', el => {el.hidden = el.dataset.arch !== chosen.arch;});
    all('[data-choose-platform]', el => el.setAttribute('aria-pressed', String(el.dataset.choosePlatform === key)));
    all('[data-computer-label]', el => {el.textContent = chosen.label;});
    all('[data-shell-label]', el => {el.textContent = chosen.shell;});
    all('[data-enter-key]', el => {el.textContent = chosen.enter;});
    const mount = key === 'windows' ? '"${PWD}:/work"' : '"$PWD:/work"';
    const user = key === 'linux' ? '--user "$(id -u):$(id -g)" ' : '';
    const shell = `docker run --rm -it --init --shm-size=2g ${user}-v ${mount} --entrypoint bash ${IMAGE}`;
    all('[data-command]', el => {
      const name = el.dataset.command;
      el.textContent = name === 'list' ? chosen.list : name === 'progress' ? chosen.progress : name === 'shell' ? shell
        : `${chosen.launcher} ${name}${['icns','cns'].includes(name) ? ' 2' : ''}`;
    });
    all('[data-launcher]', el => {el.textContent = chosen.launcher;});
    all('a[data-keep-os]', el => {el.search = `?os=${key}`;});
  }

  function choose(key) {
    save('cube-guide-platform', key);
    all('[data-no-choice]', el => {el.hidden = true;});
    select(key);
  }

  all('[data-choose-platform]', button => button.addEventListener('click', () => choose(button.dataset.choosePlatform)));
  if (linuxArch) linuxArch.addEventListener('change', () => {save('cube-guide-linux-arch', linuxArch.value); select(current);});
  if (linuxDistro) linuxDistro.addEventListener('change', () => {save('cube-guide-linux-distro', linuxDistro.value); showDistro();});
  showDistro();

  // With no saved choice: guess from the browser, show every "pick your computer" note and open the picker.
  const guess = /Windows/i.test(navigator.userAgent) ? 'windows'
    : /Linux/i.test(navigator.userAgent) && !/Android|CrOS/i.test(navigator.userAgent) ? 'linux' : 'mac-arm';
  if (choices[stored]) {
    if (fromLink) save('cube-guide-platform', fromLink);
    all('[data-no-choice]', el => {el.hidden = true;});
    select(stored);
  } else {
    all('[data-no-choice]', el => {el.hidden = false;});
    all('details.os-switch', el => {el.open = true;});
    select(guess);
  }

  const status = $('copy-status');
  all('.copy-command', button => button.addEventListener('click', async () => {
    const box = button.closest('.command');
    const code = box.querySelector('code');
    try {
      await navigator.clipboard.writeText(code.textContent);
      button.textContent = 'Copied';
      if (status) status.textContent = 'Command copied. Paste it into your command window and press Enter or Return.';
    } catch {
      const range = document.createRange(); range.selectNodeContents(code);
      const selection = window.getSelection(); selection.removeAllRanges(); selection.addRange(range);
      const shortcut = /Mac/i.test(navigator.platform || navigator.userAgent) ? 'Command + C' : 'Ctrl + C';
      if (status) status.textContent = `The command is selected. Press ${shortcut} to copy it.`;
      button.textContent = 'Selected';
    }
    setTimeout(() => {button.textContent = 'Copy';}, 1800);
  }));

  const print = $('print-guide');
  if (print) print.addEventListener('click', () => window.print());
  const preview = $('preview-notice');
  if (preview) preview.hidden = !['localhost','127.0.0.1',''].includes(location.hostname);
})();

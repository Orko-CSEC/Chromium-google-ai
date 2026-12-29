// ==UserScript==
// @name         Persistent MEMORY.md Bridge (GitHub Sync)
// @namespace    https://local.orko
// @version      2.1
// @description  Read and update Orko-CSEC/Chromium-google-ai/MEMORY.md across platforms via GitHub API
// @match        https://google.com*
// @match        https://google.com*
// @match        https://google.com*
// @grant        GM_xmlhttpRequest
// @grant        GM_getValue
// @grant        GM_setValue
// @connect      api.github.com
// ==/UserScript==

(function () {
  'use strict';

  const OWNER = 'Orko-CSEC';
  const REPO = 'Chromium-google-ai';
  const FILE_PATH = 'MEMORY.md';
  const API_URL = 'https://api.github.com/repos/' + OWNER + '/' + REPO + '/contents/' + FILE_PATH;

  function getToken() {
    let token = GM_getValue('gh_pat', '');
    if (token === '') {
      token = prompt('Enter GitHub Fine-Grained PAT (Contents: Read & Write) for ' + OWNER + '/' + REPO + ':') || '';
      token = token.trim();
      if (token !== '') GM_setValue('gh_pat', token);
    }
    return token;
  }

  function ghRequest(method, bodyObj = null) {
    return new Promise((resolve, reject) => {
      const token = getToken();
      if (token === '') return reject(new Error('Missing GitHub token'));
      GM_xmlhttpRequest({
        method,
        url: API_URL,
        headers: {
          'Authorization': 'Bearer ' + token,
          'Accept': 'application/vnd.github+json',
          'X-GitHub-Api-Version': '2022-11-28',
          'Content-Type': 'application/json'
        },
        data: bodyObj ? JSON.stringify(bodyObj) : null,
        onload: (res) => {
          if (res.status >= 200 && res.status < 300) {
            resolve(JSON.parse(res.responseText));
          } else {
            if (res.status === 401 || res.status === 403) GM_setValue('gh_pat', '');
            reject(new Error('GitHub API ' + res.status + ': ' + res.responseText));
          }
        },
        onerror: (err) => reject(err)
      });
    });
  }

  function decodeBase64Utf8(b64) {
    const bin = atob(b64.replace(/\s/g, ''));
    const bytes = Uint8Array.from(bin, (c) => c.charCodeAt(0));
    return new TextDecoder().decode(bytes);
  }

  function encodeBase64Utf8(str) {
    const bytes = new TextEncoder().encode(str);
    let bin = '';
    bytes.forEach((b) => { bin += String.fromCharCode(b); });
    return btoa(bin);
  }

  function mountBar() {
    if (document.getElementById('orko-mem-bar') !== null) return;

    const bar = document.createElement('div');
    bar.id = 'orko-mem-bar';
    Object.assign(bar.style, {
      position: 'fixed', bottom: '18px', right: '18px', zIndex: '2147483647',
      background: '#1e1e2e', color: '#cdd6f4', border: '1px solid #89b4fa',
      borderRadius: '8px', padding: '6px 8px', fontSize: '12px',
      fontFamily: 'monospace', display: 'flex', gap: '6px',
      boxShadow: '0 4px 12px rgba(0,0,0,0.5)'
    });

    const injectBtn = document.createElement('button');
    injectBtn.textContent = 'Inject MEMORY.md';
    Object.assign(injectBtn.style, {
      background: '#89b4fa', color: '#11111b', fontWeight: 'bold',
      border: 'none', borderRadius: '4px', padding: '5px 8px', cursor: 'pointer'
    });

    const saveBtn = document.createElement('button');
    saveBtn.textContent = 'Save to MEMORY.md';
    Object.assign(saveBtn.style, {
      background: '#a6e3a1', color: '#11111b', fontWeight: 'bold',
      border: 'none', borderRadius: '4px', padding: '5px 8px', cursor: 'pointer'
    });

    injectBtn.onclick = async () => {
      injectBtn.textContent = 'Loading...';
      try {
        const data = await ghRequest('GET');
        const text = decodeBase64Utf8(data.content);
        const input = document.querySelector('textarea, [contenteditable="true"]');
        if (input) {
          input.focus();
          document.execCommand('insertText', false, text.trim() + '\n\nTask: ');
        } else {
          await navigator.clipboard.writeText(text);
        }
        injectBtn.textContent = 'Injected!';
        setTimeout(() => { injectBtn.textContent = 'Inject MEMORY.md'; }, 1500);
      } catch (e) {
        alert(e.message);
        injectBtn.textContent = 'Inject MEMORY.md';
      }
    };

    saveBtn.onclick = async () => {
      try {
        const selected = window.getSelection().toString().trim();
        const textToSave = selected || (await navigator.clipboard.readText()).trim();
        if (textToSave === '') {
          alert('Highlight text on the page or copy text to clipboard first.');
          return;
        }
        saveBtn.textContent = 'Syncing...';
        const data = await ghRequest('GET');
        const existing = decodeBase64Utf8(data.content);
        const sep = existing.length > 0 && existing.endsWith('\n') === false ? '\n' : '';
        const updated = existing + sep + '- ' + textToSave + '\n';

        await ghRequest('PUT', {
          message: 'Update MEMORY.md via Violentmonkey bridge',
          content: encodeBase64Utf8(updated),
          sha: data.sha
        });

        saveBtn.textContent = 'Synced!';
        setTimeout(() => { saveBtn.textContent = 'Save to MEMORY.md'; }, 1500);
      } catch (e) {
        alert(e.message);
        saveBtn.textContent = 'Save to MEMORY.md';
      }
    };

    bar.append(injectBtn, saveBtn);
    document.body.appendChild(bar);
  }

  mountBar();
  setInterval(mountBar, 1500);
})();

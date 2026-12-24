/*
Freeware – All Rights Reserved

Copyright (c) 2026 ikkp. All rights reserved.

Scope

These terms cover Make a Copy in Bases, its documentation and the original artwork
distributed with this release.

Free installation and use

You may download, install and use the unmodified software free of charge,
including at home and at work. You may make the copies needed to install,
run and back up the software for your own use. Keep the copyright notice
and these terms with those copies.

Sharing and other permissions

You may share links to the official project and its releases. The author's
prior permission is required to modify, redistribute, sublicense or sell
the software or any part of it, whether on its own or bundled with another
product. This includes sending the ZIP file to others, even at no charge.

The author reserves all rights not expressly granted here. These terms do
not limit rights you have under applicable law or the terms of a platform
on which the author makes the project available.

The software is provided as is, without warranties of any kind, to the
extent permitted by applicable law.

Official releases and permission requests

https://github.com/ikkp/obsidian-duplicate-link-file/releases
https://github.com/ikkp
*/

const { Plugin, PluginSettingTab, Notice, TFile } = require('obsidian');

const TIMESTAMP = /-\d{14}$/;
const MAX_ATTEMPTS = 10000;

function timestamp(milliseconds) {
  const date = new Date(milliseconds);
  const fields = [date.getMonth() + 1, date.getDate(), date.getHours(),
    date.getMinutes(), date.getSeconds()];
  return String(date.getFullYear()) + fields.map(n => String(n).padStart(2, '0')).join('');
}

function candidate(file, start, index) {
  const stem = file.basename;
  const name = TIMESTAMP.test(stem)
    ? stem.slice(0, -14) + timestamp(start + index * 1000)
    : stem + ' ' + (index + 1);
  const folder = file.path.slice(0, -file.name.length);
  return folder + name + (file.extension ? '.' + file.extension : '');
}

function showFeedback(container) {
  const links = container.createEl('p');
  const repo = 'https://github.com/ikkp/obsidian-duplicate-link-file';
  for (const [label, path] of [
    ['Star on GitHub', ''],
    ['Report a bug', '/issues/new?template=bug.yml'],
    ['Share feedback', '/issues/new?title=%5BFeedback%5D%20']
  ]) {
    if (path) links.createSpan({text: ' · '});
    links.createEl('a', {text: label, href: repo + path,
      cls: 'external-link', attr: {target: '_blank', rel: 'noopener noreferrer'}});
  }
  container.createEl('small', {text: 'GitHub reports and feedback are public. Leave out personal information and note content.'});
}

class CopySettings extends PluginSettingTab {
  display() {
    this.containerEl.empty();
    showFeedback(this.containerEl);
  }
}

module.exports = class DuplicateFromLinkPlugin extends Plugin {
  onload() {
    this.addSettingTab(new CopySettings(this.app, this));
    const seen = new WeakSet();
    let pending = Promise.resolve();
    this.registerEvent(this.app.workspace.on('file-menu', (menu, file, source) => {
      // Bases may emit different file-menu sources across Obsidian versions.
      if (!(file instanceof TFile) || seen.has(menu)) return;
      // Leave the native File Explorer copy command alone; never copy a Base definition.
      if (source === 'file-explorer' || file.extension.toLowerCase() === 'base') return;
      seen.add(menu);
      const path = file.path;
      menu.addItem(item => item
        .setSection('action')
        .setTitle('Make a copy')
        .setIcon('files')
        .onClick(() => {
          // Serialize quick clicks so two copies cannot claim the same name.
          pending = pending.then(() => this.copyFile(file, path)).catch(() => {
            new Notice('Could not create the copy. Check the folder and available space.');
          });
          return pending;
        }));
    }));
  }

  async copyFile(file, path) {
    const { vault } = this.app;
    const start = Date.now();
    for (let index = 0; index < MAX_ATTEMPTS; index++) {
      const target = candidate(file, start, index);
      if (target === path) continue;
      if (vault.getAbstractFileByPath(target) || await vault.adapter.exists(target)) continue;
      if (file.path !== path || vault.getAbstractFileByPath(path) !== file) {
        new Notice('The file was moved or removed. Reopen its menu.');
        return;
      }
      // Use the vault's file copy so attachments need no text conversion.
      const copy = await vault.copy(file, target);
      if (!(copy instanceof TFile)) throw new Error('Missing copy');
      new Notice('Created ' + copy.name);
      return;
    }
    new Notice('No free filename found. Rename the file and try again.');
  }
};

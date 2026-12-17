# Make a Copy in Bases

Right-click a filename in an Obsidian Bases table and choose **Make a copy**. The copy appears beside the original in the same folder. You can stay in the table and keep working.

[Add to Obsidian](https://community.obsidian.md/plugins/duplicate-link-file) · [Latest release](https://github.com/ikkp/obsidian-duplicate-link-file/releases/latest) · [Installation](#installation) · [Verify a download](SECURITY.md)

[Star on GitHub](https://github.com/ikkp/obsidian-duplicate-link-file) · [Report a bug](https://github.com/ikkp/obsidian-duplicate-link-file/issues/new?template=bug.yml) · [Share feedback](https://github.com/ikkp/obsidian-duplicate-link-file/issues/new?title=%5BFeedback%5D%20)

![A project dashboard with Make a copy highlighted in the context menu of an embedded Bases table.](./docs/bases-menu.png)

## Try it

1. Open a Base, either in its own tab or embedded in a note.
2. Right-click a filename in the table. You can also right-click an internal link to an existing file in a note.
3. Choose **Make a copy**. A notice shows the new filename.

For example, copying `Projects/Brief.md` creates `Projects/Brief 1.md`. If the Base filters by filename or properties, the copy may be visible only in the File Explorer.

## How names work

| Original | New file | Rule |
| --- | --- | --- |
| `Brief.md` | `Brief 1.md` | Append a number. |
| `Brief.md` with `Brief 1.md` present | `Brief 2.md` | Use the first available number. |
| `Diagram.v2.pdf` | `Diagram.v2 1.pdf` | Keep the extension. |
| `Log-20261215090407.md` | `Log-20261216081530.md` | Replace a trailing hyphen and 14 digits with the current local timestamp. |

The timestamp example assumes a copy made at 08:15:30 on December 16, 2026. If the timestamp is taken, the plugin tries the next second. Any suffix matching `-YYYYMMDDHHmmss` by digit count follows this rule, even if those digits represent another identifier.

## What gets copied

- The selected file is copied once, including its contents and any YAML properties. Unique IDs stored inside the note also carry over.
- Links and embeds still point to the same files. Attachments are copied separately only when you choose one as the target.
- The original stays in place. The command leaves the current view open.
- The plugin uses the file resolved by Obsidian, including when a link points to a heading or block. It ignores folders, missing links and multi-file selections.
- File Explorer keeps its built-in command and naming rules. This plugin adds its own action only to single-file menus from Bases and internal links.

## Installation

**Community plugins** · Open **Settings → Community plugins → Browse**, search for **Make a Copy in Bases**, install it and enable it.

**Manual installation** · Download `main.js` and `manifest.json` from the [same release](https://github.com/ikkp/obsidian-duplicate-link-file/releases/latest). Place both in `.obsidian/plugins/duplicate-link-file/` in your vault. If you use a custom configuration folder, substitute it for `.obsidian`. Restart Obsidian and enable **Make a Copy in Bases**.

**Upgrading from Duplicate File from Link** · The plugin ID is unchanged. Disable the old version, back up its folder outside the vault, replace both files in the same folder and re-enable the plugin. No configuration is needed.

Requires Obsidian 1.9.10 or later. Designed for desktop and mobile using the Obsidian vault API. Tested with Obsidian 1.15.1 on Windows. Mobile behavior has not been tested. Menu availability depends on the view, platform and Obsidian version.

## Privacy and troubleshooting

No account, network access, analytics or separate service is required. The plugin works inside your vault. Any sync service you already use may sync new copies.

If the command is missing, right-click the filename itself and check that only one file is selected. If copying fails, check folder permissions, available space and path length. Reopen the menu if the source moved. Use a fictional filename when [reporting an issue](https://github.com/ikkp/obsidian-duplicate-link-file/issues/new/choose).

[Release history](CHANGELOG.md) · [Tests and contributions](CONTRIBUTING.md) · [Security](SECURITY.md)

## License

Copyright © 2026 [ikkp](https://github.com/ikkp). **Freeware – All Rights Reserved.** Install and use the unmodified software free of charge at home or at work. Modification, redistribution and sale require the author's prior permission. Share the [official release link](https://github.com/ikkp/obsidian-duplicate-link-file/releases/latest). [Full terms](LICENSE).

This independent community project is unaffiliated with Obsidian.

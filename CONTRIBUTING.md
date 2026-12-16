# Tests and contributions

[Report an issue or suggest an improvement](https://github.com/ikkp/obsidian-duplicate-link-file/issues/new/choose). Provide a small example with fictional filenames and include the platform, Obsidian version and plugin version. Keep private notes and vault paths out of reports. Follow [SECURITY.md](SECURITY.md) for suspected vulnerabilities.

The [license](LICENSE) permits free use. Please obtain the author's permission before modifying or redistributing this project.

## Run the checks

The readable JavaScript in `main.js` runs directly. Node.js 22 and Python 3.12 are used for testing and packaging.

```sh
node tests/obsidian.cjs
python scripts/package.py
python scripts/release.py
```

The tests use a simulated vault. For a desktop check, use a temporary vault with two notes of the same name in separate folders. Open a Bases table, copy one filename and check that its contents and folder match. Repeat from an embedded Base and a note link. Confirm that File Explorer still shows one built-in copy action.

## Release process

Update `manifest.json`, `versions.json` and the changelog together. Push the reviewed commit to main and wait for the checks. Push a fresh tag matching the version exactly. The release workflow repeats the tests, packages the files and verifies GitHub build provenance before publication. Verify both public downloads and the directory listing.

# Security and release verification

For a suspected vulnerability, use [private vulnerability reporting](https://github.com/ikkp/obsidian-duplicate-link-file/security/advisories/new). Include steps using fictional data and the affected versions. Please omit private files, account information and vault paths.

## Verify the downloads

Compare the SHA-256 digests of the two downloads with the release notes. For build provenance, use the [GitHub CLI](https://cli.github.com/) with the downloaded version's tag.

```sh
gh attestation verify main.js --repo ikkp/obsidian-duplicate-link-file --signer-workflow ikkp/obsidian-duplicate-link-file/.github/workflows/release.yml --source-ref refs/tags/1.1.0
gh attestation verify manifest.json --repo ikkp/obsidian-duplicate-link-file --signer-workflow ikkp/obsidian-duplicate-link-file/.github/workflows/release.yml --source-ref refs/tags/1.1.0
```

A successful verification links the downloaded files to the repository, workflow and version. It does not certify code safety or a manual review by Obsidian.

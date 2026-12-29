# Changelog

All notable changes to this project are documented in this file. The format is based on
[Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and this project follows
[Semantic Versioning](https://semver.org/). See [CONTRIBUTING.md](CONTRIBUTING.md#changelog-entries).

## [Unreleased]

### Fixed

- Server: claims work again after testnet activated NU8 at height 4,726,000. The bundled
  zcash-devtool predated NU8, so every send was rejected with "transaction uses an incorrect
  consensus branch id". Self-hosted faucets need to pull the new server image.
- Server: `/api/status` reports `healthy: false` after two failed sends in a row, so the
  uptime monitor notices a faucet that syncs but cannot pay. The new `lastSendError` field
  says why.
- Server: a wallet restored from its seed on a small CPU can finish catching up. Syncs were
  stopped after 5 minutes, which could be shorter than one batch of blocks, so the same batch
  was retried forever. The limit is now 1 hour (`SYNC_TIMEOUT_SECONDS`), and claims no longer
  wait behind a backlog of queued syncs.

## [1.3.1] - 2026-11-04

- Latest tagged release. Changes up to and including this release are recorded in the
  git history and release tags; entries are kept in this file from here on.

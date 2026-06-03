# tcc-viewer

See every privacy permission macOS has ever tracked — in one searchable UI.

macOS quietly stores every app permission (camera, microphone, disk access, folder access, automation, and more) in a pair of SQLite databases called TCC. System Settings shows you a fraction. `tcc-viewer` shows you everything.

## Install

```sh
brew install ideabrian/tap/tcc-viewer
```

Or build from source:

```sh
git clone https://github.com/ideabrian/tcc-viewer.git
cd tcc-viewer
bun run build
./dist/tcc-viewer
```

## Usage

```sh
tcc-viewer                # opens the viewer in your browser
tcc-viewer --port 9999    # use a specific port
tcc-viewer --no-open      # start server without opening browser
tcc-viewer --json         # dump all entries as JSON to stdout
```

## What it shows

- Every entry from both the **user** and **system** TCC databases
- Which apps have which permissions, and whether they were allowed or denied
- **Duplicate detection**: apps that install each update as a new binary (like Claude Code) create duplicate permission entries — tcc-viewer finds and highlights them
- **Stale entry detection**: old versions you're no longer running that still have permissions
- Timeline of when permissions were granted
- Filter by service type, status, database, search by name

## Privacy

Your data never leaves your machine. tcc-viewer reads the local TCC databases and serves a web UI on localhost. No network requests, no telemetry, no data collection.

## How it works

macOS stores privacy permissions in two SQLite databases:

- **User**: `~/Library/Application Support/com.apple.TCC/TCC.db`
- **System**: `/Library/Application Support/com.apple.TCC/TCC.db` (may require elevated permissions)

tcc-viewer reads both databases, merges the entries, and serves a local web UI with search, filtering, and analytics.

## License

MIT

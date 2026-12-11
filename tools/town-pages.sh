#!/bin/sh
# Builds every Master Builder page from its start map (run after editor.js or engine changes).
cd "$(dirname "$0")/../lib/engines" || exit 1
python3 tools/makeeditor.py editor/master.html --master --start editor/rottnest-start.json
python3 tools/makeeditor.py editor/player.html --player --start editor/rottnest-start.json
python3 tools/makeeditor.py editor/index.html
python3 tools/makeeditor.py editor/prologue.html --prologue editor/rottnest-before-storm.json editor/rottnest-start.json
# Town maps deleted (Paul, 12 Dec 2026): only Rottnest stays. Add a town id here when a new map module gets a builder page.
for t in ; do
  [ -f editor/$t-start.json ] && python3 tools/makeeditor.py editor/$t-master.html --master --town $t --start editor/$t-start.json
done

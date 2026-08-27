#!/usr/bin/env bash

set -u

app_dir="/workspaces/java-coach-ide"
log_file="/tmp/code-coach.log"

if curl --silent --fail --max-time 2 http://127.0.0.1:4173/ > /dev/null; then
  exit 0
fi

cd "$app_dir" || exit 1
setsid -f node server.js < /dev/null > "$log_file" 2>&1

#!/bin/sh
# Puts the last commit online at https://wafa-lgtm.github.io/wordtrail/
# It adds one commit to the public repository, without this repository's history or personal email.
# It never forces: if the public copy holds work that is not here, it stops.
set -e
cd "$(dirname "$0")/.."
site=https://github.com/wafa-lgtm/wordtrail.git
export GIT_AUTHOR_NAME=wafa-lgtm GIT_COMMITTER_NAME=wafa-lgtm
export GIT_AUTHOR_EMAIL=250571644+wafa-lgtm@users.noreply.github.com GIT_COMMITTER_EMAIL=250571644+wafa-lgtm@users.noreply.github.com
git fetch -q "$site" main
online=$(git rev-parse FETCH_HEAD) tree=$(git rev-parse 'FETCH_HEAD^{tree}')
if [ "$tree" = "$(git rev-parse 'HEAD^{tree}')" ]; then echo "Already online."; exit; fi
if ! git log --format=%T | grep -q "$tree"; then
  echo "Stopped: the public copy has changes that are not in this repository. Bring them in first." >&2
  exit 1
fi
git push "$site" "$(git commit-tree 'HEAD^{tree}' -p "$online" -m "$(git log -1 --format=%s)"):refs/heads/main"

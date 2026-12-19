#!/bin/sh
# Puts the last commit online at https://wafa-lgtm.github.io/wordtrail/
# It sends one commit with no history and no personal email, because that repository is public.
set -e
cd "$(dirname "$0")/.."
export GIT_AUTHOR_NAME=wafa-lgtm GIT_COMMITTER_NAME=wafa-lgtm
export GIT_AUTHOR_EMAIL=250571644+wafa-lgtm@users.noreply.github.com GIT_COMMITTER_EMAIL=250571644+wafa-lgtm@users.noreply.github.com
git push --force https://github.com/wafa-lgtm/wordtrail.git "$(git commit-tree 'HEAD^{tree}' -m 'Publish Wordtrail'):refs/heads/main"

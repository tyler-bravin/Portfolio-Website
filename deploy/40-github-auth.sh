#!/bin/sh
# Runs from the nginx image's /docker-entrypoint.d/ before nginx starts.
# Writes the Authorization header the /gh/ proxy sends to GitHub, from the
# GITHUB_TOKEN runtime environment variable. The token stays on the server:
# it's only ever in this root-only file, never in the site's JavaScript.
set -eu

out=/etc/nginx/github-auth.conf
umask 077

if [ -z "${GITHUB_TOKEN:-}" ]; then
    : > "$out"
    echo "github-auth: no GITHUB_TOKEN set - GitHub API requests are unauthenticated (60/hour, cached)"
    exit 0
fi

# GitHub tokens are only letters, digits and underscores. Refuse anything else
# rather than writing it into nginx config.
case "$GITHUB_TOKEN" in
    *[!A-Za-z0-9_]*)
        : > "$out"
        echo "github-auth: GITHUB_TOKEN has unexpected characters - ignoring it" >&2
        exit 0
        ;;
esac

printf 'proxy_set_header Authorization "Bearer %s";\n' "$GITHUB_TOKEN" > "$out"
echo "github-auth: using GITHUB_TOKEN for GitHub API requests"

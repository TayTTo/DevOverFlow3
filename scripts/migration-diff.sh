#!/usr/bin/env bash
# Show how one part of the app changed from Next.js (branch `main`) to TanStack Start
# (your working copy). Usually run through the Makefile:  make migrate navbar
#
#   scripts/migration-diff.sh            list the steps
#   scripts/migration-diff.sh navbar     diff one step
#   scripts/migration-diff.sh all        diff every step
#   BASE=<ref> ...                       compare against another branch/commit (default: main)
#   STAT=1 ...                           only list which files changed, no diff
set -euo pipefail

BASE="${BASE:-main}"
cd "$(git rev-parse --show-toplevel)"

# ---------------------------------------------------------------------------
# Steps. Each line is "Next.js file on $BASE | TanStack file in the working copy".
# Use "-" when a file only exists on one side (new or deleted).
# ---------------------------------------------------------------------------
STEPS=(config root layout pages navbar cards home search dynamic forms api server-functions models)

describe() {
  case "$1" in
    config)           echo "package.json scripts, tsconfig, Vite config (replaces next.config)" ;;
    root)             echo "app/layout.tsx → __root.tsx: <html>, head(), CSS, providers" ;;
    layout)           echo "(root)/(auth) layout.tsx → pathless _main.tsx/_auth.tsx with <Outlet />" ;;
    pages)            echo "page.tsx files → createFileRoute routes" ;;
    navbar)           echo "navbar + sidebars: next/link → <Link to>, usePathname → useLocation" ;;
    cards)            echo "QuestionCard, TagCard, Metric: next/link → <Link to>" ;;
    home)             echo "home page: searchParams → validateSearch + loader" ;;
    search)           echo "LocalSearch, HomeFilter: hand-built query strings → navigate({ search })" ;;
    dynamic)          echo "new \$id routes: /question/\$id, /tags/\$id, /profile/\$id" ;;
    forms)            echo "AuthForm, SocialAuthForm, QuestionForm (next/dynamic → lazy + ClientOnly)" ;;
    api)              echo "app/api/**/route.ts → server routes (server.handlers), NextResponse → Response" ;;
    server-functions) echo "\"use server\" actions → createServerFn" ;;
    models)           echo "mongoose named imports → default import (Vite SSR + CommonJS)" ;;
  esac
}

pairs() {
  case "$1" in
    config) cat <<'EOF'
package.json | package.json
tsconfig.json | tsconfig.json
next.config.ts | vite.config.ts
- | pnpm-workspace.yaml
.gitignore | .gitignore
EOF
    ;;
    root) cat <<'EOF'
app/layout.tsx | src/routes/__root.tsx
app/globals.css | src/globals.css
- | src/router.tsx
EOF
    ;;
    layout) cat <<'EOF'
app/(root)/layout.tsx | src/routes/_main.tsx
app/(auth)/layout.tsx | src/routes/_auth.tsx
EOF
    ;;
    pages) cat <<'EOF'
app/(root)/ask-question/page.tsx | src/routes/_main/ask-question.tsx
app/(root)/collections/page.tsx | src/routes/_main/collections.tsx
app/(root)/community/page.tsx | src/routes/_main/community.tsx
app/(root)/jobs/page.tsx | src/routes/_main/jobs.tsx
app/(root)/profile/page.tsx | src/routes/_main/profile/index.tsx
app/(root)/tags/page.tsx | src/routes/_main/tags/index.tsx
app/(auth)/sign-in/page.tsx | src/routes/_auth/sign-in.tsx
app/(auth)/sign-up/page.tsx | src/routes/_auth/sign-up.tsx
EOF
    ;;
    navbar) cat <<'EOF'
components/navigation/navbar/index.tsx | components/navigation/navbar/index.tsx
components/navigation/navbar/MobileNavigation.tsx | components/navigation/navbar/MobileNavigation.tsx
components/navigation/navbar/NavLinks.tsx | components/navigation/navbar/NavLinks.tsx
components/navigation/LeftSideBar.tsx | components/navigation/LeftSideBar.tsx
components/navigation/RightSideBar.tsx | components/navigation/RightSideBar.tsx
EOF
    ;;
    cards) cat <<'EOF'
components/cards/QuestionCard.tsx | components/cards/QuestionCard.tsx
components/cards/TagCard.tsx | components/cards/TagCard.tsx
components/Metric.tsx | components/Metric.tsx
EOF
    ;;
    home) cat <<'EOF'
app/(root)/page.tsx | src/routes/_main/index.tsx
- | lib/mock-questions.ts
EOF
    ;;
    search) cat <<'EOF'
components/search/LocalSearch.tsx | components/search/LocalSearch.tsx
components/filter/HomeFilter.tsx | components/filter/HomeFilter.tsx
lib/url.ts | -
EOF
    ;;
    dynamic) cat <<'EOF'
- | src/routes/_main/question/$id.tsx
- | src/routes/_main/tags/$id.tsx
- | src/routes/_main/profile/$id.tsx
EOF
    ;;
    forms) cat <<'EOF'
components/forms/AuthForm.tsx | components/forms/AuthForm.tsx
components/forms/SocialAuthForm.tsx | components/forms/SocialAuthForm.tsx
components/forms/QuestionForm.tsx | components/forms/QuestionForm.tsx
components/editor/index.tsx | components/editor/index.tsx
EOF
    ;;
    api) cat <<'EOF'
app/api/users/route.ts | src/routes/api/users/index.ts
app/api/users/[id]/route.ts | src/routes/api/users/$id.ts
app/api/users/email/route.ts | src/routes/api/users/email.ts
app/api/route.ts | src/routes/api/accounts/index.ts
app/api/accounts/[id]/route.ts | src/routes/api/accounts/$id.ts
app/api/accounts/provider/route.ts | src/routes/api/accounts/provider.ts
app/api/auth/signin-with-oauth/route.ts | src/routes/api/auth/signin-with-oauth.ts
app/api/auth/[...nextauth]/route.ts | -
app/api/tickets/route.ts | src/routes/api/tickets/index.ts
app/api/tickets/[id]/route.ts | src/routes/api/tickets/$id.ts
app/api/tickets/search/route.ts | src/routes/api/tickets/search.ts
app/database.ts | lib/tickets.ts
lib/handlers/error.ts | lib/handlers/error.ts
types/global.d.ts | types/global.d.ts
EOF
    ;;
    server-functions) cat <<'EOF'
lib/action/auth.action.ts | lib/action/auth.action.ts
lib/handlers/action.ts | lib/handlers/action.ts
EOF
    ;;
    models)
      for f in database/*.model.ts; do echo "$f | $f"; done
      echo "lib/mongoose.ts | lib/mongoose.ts"
    ;;
    *) return 1 ;;
  esac
}

# ---------------------------------------------------------------------------

list_steps() {
  echo "Usage: make migrate <step>     (compares $BASE with your working copy)"
  echo
  for s in "${STEPS[@]}"; do printf "  %-17s %s\n" "$s" "$(describe "$s")"; done
  echo
  echo "  all               every step, one after another"
  echo
  echo "Options: STAT=1 (file list only), BASE=<branch or commit> (default: main)"
}

TMP="$(mktemp -d)"
trap 'rm -rf "$TMP"' EXIT
COLOR=never; [ -t 1 ] && COLOR=always

diff_pair() {
  local old="$1" new="$2" left right
  # Left side: the Next.js file, written out of git into a temp folder.
  if [ "$old" = "-" ]; then
    left=/dev/null
  else
    left="$TMP/next/$old"
    mkdir -p "$(dirname "$left")"
    git show "$BASE:$old" > "$left" 2>/dev/null || left=/dev/null
  fi
  # Right side: the TanStack file in your working copy.
  if [ "$new" = "-" ] || [ ! -e "$new" ]; then right=/dev/null; else right="$new"; fi

  if [ "$left" = /dev/null ] && [ "$right" = /dev/null ]; then
    echo "  (missing on both sides: $old → $new)"; return
  fi

  if [ "${STAT:-}" = 1 ]; then
    git diff --no-index --numstat "$left" "$right" 2>/dev/null \
      | awk -v o="$old" -v n="$new" '{ printf "  +%-4s -%-4s %s → %s\n", $1, $2, o, n }' || true
    return
  fi

  # Strip the temp-folder prefix so headers read  a/app/(root)/layout.tsx  b/src/routes/_main.tsx
  git diff --no-index --color="$COLOR" "$left" "$right" 2>/dev/null \
    | sed -e "s#${TMP#/}/next/##g" || true
}

show_step() {
  local step="$1"
  local bold="" reset=""
  [ "$COLOR" = always ] && bold=$'\e[1;36m' && reset=$'\e[0m'
  echo "${bold}=== $step: $(describe "$step") ===${reset}"
  while IFS='|' read -r old new; do
    old="$(echo "$old" | xargs)"; new="$(echo "$new" | xargs)"
    [ -n "$old" ] && diff_pair "$old" "$new"
  done < <(pairs "$step")
  echo
}

STEP="${1:-}"
case "$STEP" in
  ""|list|help) list_steps ;;
  all) for s in "${STEPS[@]}"; do show_step "$s"; done ;;
  *)
    if pairs "$STEP" > /dev/null; then
      show_step "$STEP"
    else
      echo "Unknown step: $STEP"; echo; list_steps; exit 1
    fi
    ;;
esac

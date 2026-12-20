# See what changed from Next.js to TanStack Start, one part at a time.
#
#   make migrate             list the steps
#   make migrate navbar      diff the navbar step (Next.js on `main` vs your working copy)
#   make migrate all         every step
#   make migrate api STAT=1  only list which files changed
#   make migrate home | less -R   page through a long diff, keeping colors
#
# The steps themselves are defined in scripts/migration-diff.sh.

.PHONY: migrate dev build typecheck

# `make migrate navbar` asks make for two targets: "migrate" and "navbar".
# Take the second word as the step name, and turn it into a do-nothing target
# so make doesn't complain that it doesn't know how to build "navbar".
ifeq (migrate,$(firstword $(MAKECMDGOALS)))
  STEP := $(word 2,$(MAKECMDGOALS))
  ifneq ($(STEP),)
    $(eval $(STEP):;@:)
  endif
endif

migrate:
	@BASE="$(BASE)" STAT="$(STAT)" bash scripts/migration-diff.sh $(STEP)

dev:
	pnpm dev

build:
	pnpm build

typecheck:
	pnpm exec tsc --noEmit

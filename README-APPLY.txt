Linqore redesign - 3 files changed (paths are relative to the repo root)

  assets/site.css          new clean design system (replaces ~42 KB of layered patches)
  assets/site.js           mobile-menu breakpoint synced with the CSS (860px)
  scripts/build-site.js    new hero circuit, "What you receive" section, FAQ layout classes,
                           artwork colours via classes, PCB icon fix

Option A - GitHub website: open each file in your repo, click the pencil (Edit),
paste the new contents, commit to a new branch, open a pull request.

Option B - command line, from the repo root:
  git checkout -b redesign/linqore-v2
  git am /path/to/linqore-redesign.patch
  node scripts/build-site.js        # builds and validates into public/
  git push -u origin redesign/linqore-v2

Your Pages workflow deploys only from claude/sweet-wozniak-xg1vgp, so nothing goes live until you merge.

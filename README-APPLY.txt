Linqore professional redesign: 2 files, paths relative to the repo root

  assets/site.css        complete new design system (replaces the 90 KB stylesheet)
  scripts/build-site.js  small markup changes (nav, homepage order, research jump menu, copy)

GitHub website: open each file, click the pencil, paste the new contents, commit to a new
branch and open a pull request.  Or from the repo root:
  git checkout -b redesign/professional
  git am /path/to/linqore-professional.patch
  node scripts/build-site.js

Pages deploys only from claude/sweet-wozniak-xg1vgp, so nothing goes live until you merge.

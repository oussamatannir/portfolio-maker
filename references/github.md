# Documenting and GitHub

## Documents
From `$SKILL/templates/`, filled with facts from this site and nothing generic:
- `README.md` in the repository: what the site is, a picture, how it is built, how to run, change and publish it, licence of the parts. Written for a stranger. No private plans, prices, account names or folders of the computer.
- `_private/SITE-GUIDE.md` for the owner: address, accounts used (no passwords), how to change a text, publish, undo, email, renewals, what is still open.
- `_private/CONTENT-PLAN.md`: decisions, wording rules and rejected ideas, brought up to date.

Try each command in the README once in a fresh copy of the repository. If it does not work there, it does not belong in the README.

`_private/` exists only on this computer. Tell the person, and suggest including it in their backups.

## First upload
1. The site folder needs **its own** repository. Check `git rev-parse --show-toplevel`: if it answers with a parent folder (some home folders are repositories), run `git init -b main` inside the site and never `git add` from above.
2. Commit with the person's GitHub noreply address, set for this repository only with `git config user.email`. It has the form `<id>+<login>@users.noreply.github.com`; the id and login come from `gh api user`.
3. `git status` before the first commit: no originals, notes, `.env` or tool folders. Look at the list, not only at the count.
4. `node $SKILL/scripts/gate.mjs "<site>" "<private words file>"` checks files, the whole history, picture details and commit emails. Something found in the history is not solved by a new commit: before the first upload, start the history again.
5. After a yes to the upload, create it private, read the visibility back, then push:
   ```bash
   gh repo create <name> --private --source . --remote origin --description "<one sentence>"
   gh repo view <login>/<name> --json visibility,url
   git push -u origin main
   ```

## Private or public
The site works the same with a private repository, so private is the default. For a developer a public one can be worth showing. Explain what it means: everyone can read every file and the whole history, and copies cannot be called back. The owner makes the switch themselves on the repository's Settings page, under Danger Zone, "Change visibility". Do not switch it for them unless they ask for that repository and their own rules allow it.

When it is public:
- Turn on secret scanning, push protection, Dependabot alerts and private vulnerability reporting, and read the settings back.
- Open it signed out: pictures load, links work, licence is shown, nothing private.
- Licence: MIT is a common choice for the code. Say in the README that photo, texts and name are not part of it.

## If something private got out
First cancel the key or password at its service. Then make the repository private, tell the person exactly what was visible and since when, and rebuild the history. Deleting the file in a new commit is not enough.

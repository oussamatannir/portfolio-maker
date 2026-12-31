# Your website: <domain>

Private guide. Live since <date>.

## Where things are
| What | Where |
|---|---|
| Files | <folder> |
| Repository | <link> (<private / public>) |
| Hosting | <service, project name> |
| Domain | <seller>, renews <date> for about <price>, auto-renew <on / off> |
| Email | <address> forwards to <which inbox>; replies through <service> |

## Change a text
1. Open `content.js`, change the words between the quotes, save.
2. `node build.mjs`, then look at it with `npx wrangler dev`.
3. `npx wrangler deploy`. Or ask Claude: "change ... on my portfolio".

Changed picture or video: give the file a new name.

## Undo
Last version back: `npx wrangler rollback`. Take the site offline: <exact clicks>. Email keeps working.

## Renewals
| What | When |
|---|---|
| Domain | <date> |
| security.txt | build and deploy once before <date> |

## Still open
-

## Checked on <date>
<what was tested and the result>

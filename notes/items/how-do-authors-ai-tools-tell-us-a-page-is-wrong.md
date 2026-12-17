---
title: How do authors' AI tools tell us a page is wrong?
about: [project-memory, docs, profile-extension]
date: 2026-12-17
type: question
status: new
---

An AI tool helping someone write a profile reads our docs and this memory, and it may be the first to find that one of them is wrong. Steps that rest on the sim's own menus are likely to go stale first. Getting behaviors out of Developer Mode, for example, depends on the order of its menus, which the sim can change in any update. Today nothing asks the tool to tell anyone, and nothing would carry its report to us.

Whatever the answer, the MCP server's instructions would ask the tool to tell the author what differs, and to offer a report. It should ask, because the author's own setup may be what's different.

How the report reaches us is the open part:

| Way | What happens | What it costs |
| --- | --- | --- |
| The author posts it | The tool writes the report, and the author pastes it on our Discord, as "Send a bug report" asks for a log today | Nothing to build, but some reports never get posted |
| A `report` tool, to Discord | Once the author agrees, the MCP server posts it to a forum channel through our profile bot, signed with the Discord account they linked to send profiles | A forum channel, an endpoint in the bot, and the tool. About a day |
| A `report` tool, to GitHub | The bot opens an issue in this memory's repository, or in Dual Input's, and the user hands it to an agent to fix | As above, with GitHub in place of Discord. A pull request isn't an option, since the bot can't write the fix |

Every way leaves someone a fix to make. The user will think it over.

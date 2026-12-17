# Changelog

All notable changes to Canopy are listed here. Versions follow [Semantic Versioning](https://semver.org/).

## [Unreleased]

## [0.37.0] - 2026-12-17

- The GitHub window has a new Inbox section: your GitHub notifications, with the unread count in the sidebar. A pull request opens in the window, anything else on github.com. Mark a thread read (`Shift+I`) or done (`E`), unsubscribe from it (`Shift+M`), show read threads too (`U`), or mark everything read. It refreshes every minute while it is open.
- Inbox, Review requests and My pull requests show the active gh account only, where review requests used to be joined across every signed-in account. Review notifications and the count on the GitHub button follow the active account too. Switch accounts from the chip in the GitHub window's title bar.

## [0.36.0] - 2026-12-09

- Canopy tells you when a deployment is held for your approval, such as a release waiting on the production environment. It checks every 5 minutes, counts them on the GitHub button, and reminds you while any are left. The GitHub window has a new Approvals section to approve or reject each one, with an optional comment. Turn the notification off in Settings > Notifications.

## [0.35.1] - 2026-11-26

- Pasting several lines into an EC2 SSM shell now types them a line at a time, so none are dropped or garbled.

## [0.35.0] - 2026-11-24

- The GitHub window's account chip is a menu when several gh accounts are signed in: pick one to run `gh auth switch`, and the current screen reads again as that account.
- The port-in-use line in a server's log now says the server may move to a free port or share it.

## [0.34.2] - 2026-11-24

- A Laravel app whose views never call `@vite` (an API with the stock package.json) no longer runs `npm run dev` under Serve, only its queue, scheduler and Reverb.
- A server whose port is taken (Quasar's 9000 with Minio on it, say) counts as running once its output names the port it moved to, so Lookout no longer opens whatever answers on the taken one.
- Quasar apps are recognised (`quasar dev`, port 9000), and a dev port set in `quasar.config`, `vite.config` or `nuxt.config` is used. Before, such an app had no port, so Lookout skipped it.

## [0.34.1] - 2026-11-24

- Lookout and Serve work on one repo of a project: the focused session's, else a frontend before a Laravel site. Other repos stay off, but a Laravel backend beside it keeps its queue, scheduler and Reverb. Stop reaches the same set.
- A repo picker in Lookout's header (projects with several repos) chooses the repo. Lookout follows the focused session when it changes.
- A saved address that Canopy chose for another repo is replaced by the shown repo's site or dev server. An address you typed is kept.

## [0.34.0] - 2026-11-24

- A Serve button for every project (Lookout's header, the command palette, Ctrl+Shift+Y) starts what the project runs: a Laravel app's queue worker or Horizon, Reverb, scheduler and frontend dev server, or any other app's dev server. A second press stops them. Servers you added yourself start too.
- Laravel apps served by Herd, Lerd or Flock no longer start `artisan serve`: Lookout opens the site (`folder.test`, or the name it is linked under) and runs Serve beside it. A folder the manager does not serve still gets `artisan serve`. Lerd's own workers are left to Lerd.
- Reverb uses the port in `.env` (REVERB_SERVER_PORT), and a server whose port is already taken says so instead of showing as running.
- The Dev Servers bar only shows while a server is running or has stopped on its own, and no longer has the Add popover (Manage opens the project's settings instead).
- Removed the "Start dev servers with the sessions" project setting: use Serve.

## [0.33.1] - 2026-11-24

- The GitHub window shows which gh account is active in its header.

## [0.33.0] - 2026-11-24

- More than one GitHub account in the gh CLI: Canopy now reads and changes each repo as the account that can reach it, instead of only the active one. Review requests and your pull requests come from every signed-in account, and a project can name its account (Edit project > GitHub account).
- After `gh auth switch`, the GitHub window no longer opens on the other account's repos, and "your" pull requests follow the switch without a restart.
- A warning when your Claude plan's 5-hour or weekly limit reaches 80% and again at 95%, as a notification and in the app. Turn it off in Settings > Notifications.
- Scheduled prompts can run once, on a day you pick, and can go to a session already open in the repo instead of starting a new one.
- Review comments you have not sent to Claude yet are kept when Canopy restarts.
- A session shows as waiting the moment Claude asks you a question or presents a plan, with the question as its label, instead of a minute later.
- Permission prompts for PowerShell commands name the command, instead of the tool that ran before it.
- Session cost is priced by the exact model again: sessions on newer models were counted at Sonnet rates while running. A cost for a model Canopy has no price for yet is marked with "~".
- Opening a file in your editor from the Files window works on Windows again.
- Model names with a date in them read "Opus 4", not "Opus 4.20".

## [0.32.0] - 2026-11-23

- A working session shows a spinning ring in place of its status dot, in the sidebar, the session tabs and the pane header.
- Review comments for Claude: in Files, hover a line of a diff or file and press + to leave a comment. "Send comments to Claude" puts them all at the prompt of the session in that folder, for you to send.
- Find in the terminal (Ctrl Alt F): searches a session's scrollback, with every match marked, Enter and Shift Enter to step through them, and a match-case switch.
- Emoji and other wide characters take two cells in the terminal, so Claude Code's lines no longer drift out of line after one.
- Scheduled prompts (Settings > Scheduled prompts): start a Claude session with a prompt at a set time on chosen weekdays, in a fresh worktree if you like. They run while Canopy is open, including in the tray.
- Open PR on a worktree session (Session details, or the command palette): pushes its branch, opens a pull request into the branch it came from with the gh CLI, and shows it in the GitHub window.
- Worker sessions: Claude can start other sessions in the project as workers, each in its own worktree and pane, send them follow-ups and read what they report. A worker shows a robot icon in the sidebar. Turn it off in Settings > General.
- Pasting a prompt into a session that has not been shown yet (a tab not opened since it started) no longer fails after the text is typed, which could stop Prompt all part-way.

## [0.31.2] - 2026-11-23

- Pushing from the Files window starts git directly instead of through a shell, so nothing in the push command is ever read as a command line.

## [0.31.1] - 2026-11-18

- Pushing from the Files window now asks for your SSH key's passphrase (or a password) in the commit panel, instead of failing with "Permission denied". Enter sends it, Esc cancels the push.

## [0.31.0] - 2026-11-17

- Lookout now also recognises Django, Rails and Hugo projects, and installs what a server needs first (npm, pnpm, yarn or bun install, composer install, bundle install) when a fresh clone has no dependencies yet.
- The AWS window puts the keyboard into the EC2 or ECS shell session in view when it opens or comes forward, instead of leaving it on the window.

## [0.30.0] - 2026-11-13

- Lookout: a button in the project header (Ctrl+Shift+U) shows your running app beside the chat, two thirds wide with a draggable edge. Opening it starts the project's dev server and loads it. Canopy works out the server from the project's files (Laravel, Nuxt, Next.js, Vite, Astro, React, Angular and more) when none is set up, or type an address such as magpie.test.
- The project list can be folded away (button at the left of the title bar, or Ctrl+\) to give the chat and Lookout more room.
- Select element hands Claude the part of the page you click: its selector, text, styles, Vue or React component and a picture. Draw annotations freezes the page so you can box (numbered), draw and write on it, then sends the marked-up screenshot to the chat. Console errors and Vue warnings show a Diagnose button.
- Lookout follows its server: when a dev server moves to another port because its own was taken (Vite does this), Lookout reads the new port from its output and loads that.
- Each project keeps its Lookout page (scroll, logins, forms) while you work in another project.
- Pick several elements with Shift-click, then type a note beside them: Enter sends it to Claude as a prompt, "Add to prompt" only pastes it. Draw annotations has the same note box, plus arrows, blur for private details, and a copy button.
- Phone, tablet and laptop sizes (and rotate) in Lookout, and a button to reload the page when Claude finishes a turn, on by default for pages without hot reload.
- A failed request (a server error page, a call that errors) gets the same Diagnose bar as console errors; for a server error page Claude also gets what it shows. Select element names Livewire components and Inertia pages.
- Lookout can go widest with the project list folded away (button in its header, or Ctrl+Shift+K).

## [0.29.0] - 2026-11-06

- GitHub, AWS and SSH now open as windows of their own, so you can drag them next to your Claude sessions or onto another monitor, and have more than one open at once. The same keys still toggle them, each remembers its size and position, and a button in its header (or the "Windows" command) puts it back over the main window. SSH connections still come back after a restart.

## [0.28.1] - 2026-11-06

- The default key to summon Canopy is now Ctrl+Space (was Alt+Space). Change it in Settings if you prefer another.

## [0.28.0] - 2026-11-06

- SSH window: import hosts from a file, either a CSV export (such as Termius) or an ssh config. Passwords are never read from files.

## [0.27.0] - 2026-11-06

- SSH connections: a new SSH window (Ctrl+Shift+S, or the button next to AWS) with saved profiles, colored groups, search and recent sessions. Open sessions are tabs you switch like Claude tabs, Ctrl+W ends one and Ctrl+Shift+W ends them all, and a finished session closes itself. Passwords are kept in the system keychain.
- Import SSH profiles from Tabby (groups, keys and passwords), PuTTY and ~/.ssh/config.
- Projects get their color automatically from their name, so the Color picker is gone, and the sidebar lists your recently opened projects.

## [0.26.1] - 2026-11-03

- Files window: Copy button and Ctrl+A now take just the file's text, and the editor warns if the file changed on disk, picks up the file's own indentation, and asks with a bar instead of a pop-up before discarding or overwriting.
- Ended Claude and shell panes show a Resume / Restart button (or press Enter), and closing a session that is still working asks you to confirm.

## [0.26.0] - 2026-11-03

- Files can now be edited in the Files window: click Edit on a file, change it and press Ctrl+S to save. Canopy asks before discarding unsaved changes, and before overwriting a file that changed on disk meanwhile.

## [0.25.0] - 2026-11-03

- An ended Claude session can now be resumed in place: press Enter in the pane to bring the conversation back.

## [0.24.1] - 2026-10-19

- On Linux, Canopy now shows up in the app launcher (Super + Space on Omarchy) with its logo.

## [0.24.0] - 2026-10-15

- Canopy can now be built and run on Linux, aimed at Omarchy, and releases include an AppImage. It has not yet been tried there. Terminals, shells, dev servers, editors, fonts and the file manager use the Linux equivalents, and the About window shows the system. Windows is unchanged.

## [0.23.2] - 2026-10-14

- Run workflow follows whatever the workflow asks for. Switching branch reads that branch's workflow file again, as GitHub's own form does, and keeps what you typed where the same input is still asked for. An optional choice, number or environment you leave empty is no longer sent, which GitHub used to refuse. If a repo's environments can't be read, you can type the environment name instead.

## [0.23.1] - 2026-10-14

- Run workflow in the GitHub window works again. It used to spin forever without starting anything, and now it starts the workflow, or tells you why it could not.

## [0.23.0] - 2026-10-14

- The Files window has a tick box, "Show files .gitignore leaves out", so files such as .env show up there as they do in a terminal. It remembers your choice, and the window now also lists the files of a folder that is not a git repository.
- Opening Terminals from the second session no longer jumps back to the first session. The session you were in stays active.
- Canopy checks your projects for changes every 15 seconds instead of every 5, and straight away when you come back to its window, so it does less work while it sits idle.

## [0.22.2] - 2026-10-12

- In the 3D World, the AWS terminal is now see-through like the rest of the window.

## [0.22.1] - 2026-10-12

- Fixes a check that could wrongly refuse to preview or diff a file that no longer exists when the project sits behind a shortcut or short folder name. The 0.22.0 installer was never published because of it, so this release carries everything from 0.22.0.

## [0.22.0] - 2026-10-12

- In the 3D World, stepping through sessions with Ctrl Tab and Ctrl Shift Tab now carries an open session terminal along to whoever you land on, instead of leaving it on the old one.
- Canopy is locked down further: only its own window can give it commands, links from outside open only as web pages, the page is held to a strict content policy, and the small server that hears from Claude Code only accepts events with a secret key.
- Folder, branch, pull request and repository names are checked before Canopy passes them to git, GitHub or your editor, so an odd name can no longer be read as a command. Previews and diffs stay inside the project folder, and S3 uploads and image saves only touch files you picked or Canopy saved itself.

## [0.21.0] - 2026-10-12

- Approving, requesting changes on, commenting on and merging a pull request in the GitHub window now show what they are doing, with a spinner and a line such as "Approving…" or "Squash and merge #12 into master…".
- Merging a pull request asks for confirmation in the bar at the bottom of the pull request, where a click can no longer be lost behind a dialog. Enter confirms and Esc cancels.
- Delete branch is ticked by default when you merge, squash or rebase a pull request.

## [0.20.0] - 2026-10-09

- GitHub HQ's Pull requests room has a lounge by the door: a sofa with a side table of magazines, a coffee bar and a water cooler. While they wait, authors wander off to sit and read, get a coffee or a drink of water, and talk about it, then come back to the queue. Those with fresh pull requests wander most; those kept waiting for days hardly leave the counter. When nothing is waiting for your review, Mona has a cup of tea at her table behind the counter.
- AWS has its own window, aws-tui inside Canopy. Open or close it with Ctrl Shift A or the AWS button in the title bar, over the terminals or the 3D World, where it is see-through. It reads your profiles from ~/.aws, as the AWS CLI and aws-tui do, and covers all ten of aws-tui's services:
  - Beanstalk: environments with their health and version, an environment's details and events, and deploying a version to it.
  - EC2: instances (running ones unless you pick another state), their details and console output, a shell on one through SSM, port forwarding, and stopping, starting or rebooting one.
  - RDS: databases and their details, and a port forward through a bastion: copy the command, or start it in Canopy.
  - ElastiCache: caches with their pending service updates, flagged by how close their apply-by date is, and applying an update.
  - Logs: log groups, a stream's latest thousand events with find and JSON pretty-printing, a search over the last hour, day or week, and live tail, in the window or with aws logs tail in a terminal.
  - CloudFront: distributions, their invalidations (followed while one is in progress), and creating one.
  - S3: buckets, browsing them folder by folder, downloading, uploading (asking before overwriting) and deleting files.
  - Parameter Store: parameters, a value (secure ones masked until revealed, and masked again after 30 seconds), its history, editing it and making new ones.
  - SecurityHub: insights, their results and the findings behind them, filtered by severity.
  - CodeDeploy: applications, deployment groups and deployments.
- The AWS window works from the keyboard like the GitHub window, with aws-tui's keys inside each service. In the sidebar, Up and Down pick a service and Enter or Right goes into it. In a service, J and K move, / filters, S sorts, Enter or Right opens, and Esc, Left or Backspace go back, then out to the sidebar. Ctrl R or F5 refreshes. Tab moves between services, Ctrl K finds anything across them, Ctrl Shift P (or Ctrl P) and Ctrl G switch profile and region, B bookmarks a row and Shift B lists bookmarks, O jumps to related resources in other services, and Y copies. Shift / shows every key for where you are. All of them can be changed in Settings > Keyboard shortcuts.
- Shells, port forwards and log tails run in terminals inside the AWS window. They keep running while you use the rest of it, are listed in its sidebar, and are counted on the AWS button. Ctrl ] leaves one running and goes back. When an SSO sign-in runs out, the window says so and signs you in again.
- AWS stays locked until you enter a code from your authenticator app. Canopy shares aws-tui's lock, so unlocking either unlocks both. Changes ask first, and the risky ones need a name typed out: stopping, starting or rebooting an instance, deploying to production, saving a production parameter, applying a cache update, and flushing the whole CloudFront cache. Every change is written to aws-tui's audit log. Turn the code off, set how long an unlock lasts, or turn on dry run (changes go only to the audit log) in Settings > AWS.
- The GitHub window refreshes with Ctrl R or F5, as the AWS window does, instead of Ctrl F.
- The AWS window shares aws-tui's last profile and region and its bookmarks.
- The 3D World has an AWS data centre on the other side of the office from GitHub HQ, for the profile and region the AWS window is on. The EC2 Instances room has a rack for each instance, its lights blinking green while it runs, pulsing amber while it starts or stops, and dark when it's stopped. The Beanstalk wing has a tower for each environment, its beacon glowing the environment's health, with a beam of light while a deploy is going. A board lists the environments, and Sam the technician walks the floor saying how things are. Hover over anything for its details, or click it to open it in the AWS window. A pad on its plaza for each of your profiles switches the building, and the AWS window, to that profile.

## [0.19.1] - 2026-10-09

- Subagents show up in the 3D World again. Claude Code now runs them in the background by default, and Canopy took each one as finished as soon as it started, so they vanished at once. They now stand behind their session's chair, with a name and a Subagent tag, until they finish.

## [0.19.0] - 2026-10-09

- Hide the repos you never work on from GitHub HQ and the GitHub window. In Repos, hover a repo and click the eye, or select it and press Shift H, and do the same again to show it back. A hidden repo's pull requests, workflow runs and alerts are no longer read from GitHub, which saves API calls, and your next most active repo takes its place in GitHub HQ. Review requests from hidden repos still come through. Hidden repos stay in the Repos list, dimmed and marked, and the Hidden box lists only them. The Shift H key can be changed in Settings > Keyboard shortcuts.

## [0.18.0] - 2026-10-09

- GitHub has its own window, built on the GitHub CLI, so nothing else needs installing. Open or close it with Ctrl Shift G over the terminals or the 3D World, where it is see-through, or close it with a click outside. It replaces the GitHub view that ran gh-tui, along with the "GitHub terminal app" setting.
  - Review requests: the pull requests waiting for your review, longest-waiting first.
  - My pull requests: the ones you opened.
  - Repos: every repo you can reach, the 30 most recently pushed first, with a search across all of them by name, owner or description. Open one to see its open pull requests, this week's workflow runs and its Dependabot alerts, or copy its clone command.
  - A pull request's page: its description, reviewers and comments, a highlighted diff file by file, and its checks. Approve, request changes or comment, and merge by merge commit, squash or rebase, optionally deleting the branch.
  - Workflows: runs from the last week, running ones first. Open one to see its jobs, steps and log, then re-run it, re-run the failed jobs, or cancel it. Scheduled runs are hidden unless you ask for them.
  - Security: open Dependabot alerts by repo and severity, each with the version that fixes it.
  - Run a workflow from a repo: pick one of its workflows that can be run by hand, then the branch and its inputs.
- The GitHub window works from the keyboard, like gh-tui. In the sidebar, Up and Down pick a section and Enter or Right goes into it. In a section, Up and Down (or J and K) move, Enter or Right opens, and Esc or Left goes back, then out to the sidebar. Esc never closes the window: Ctrl Shift G or a click outside does. / searches repos and O opens in the browser. On a pull request, Tab switches between overview, files and checks, A approves, X requests changes, C comments, S, M and R squash, merge or rebase (after asking), and D toggles deleting the branch. W runs a workflow, and on a run Shift R re-runs it, Shift F re-runs the failed jobs and Shift X cancels it. The footer shows the keys for where you are, and all of them can be changed in Settings > Keyboard shortcuts.
- Clicking a review request notification opens that pull request in the GitHub window.
- GitHub is read sparingly. The GitHub window and GitHub HQ share one read, which pauses while Canopy is minimised or in the tray, and runs in progress are followed by reading only their repos. The last read is saved, so both fill in at once on launch. If fewer than 500 GitHub API calls are left in the hour, Canopy reads much less until it resets and says so in the GitHub window and on GitHub HQ's sign.
- The 3D World has a GitHub HQ next to the office, with two rooms and a staff of octocats. Pull requests is a mailroom with a parcel for each open PR, coloured by its review. The ones waiting for your review sit on the counter, with their authors queueing in front and getting more impatient the longer they wait, while Mona the clerk carries parcels about and calls out who is waiting. Workflows is a factory with a production line per repo and a lamp on its machine for each workflow: its belt moves, its chimney smokes and its beacon turns while any of them runs, it turns red when one failed, and its sign shows the repo and the workflows that need a look. Scheduled runs only show while they run or after they fail. A board on the back wall lists what is running and for how long, and Octo and Inky, the foremen, go from machine to machine saying what each one is doing.
- GitHub HQ shows your Canopy projects' repos and your most active repos on GitHub. Hover over anything for its details, or click it to open it in the GitHub window: a pull request to review, a repo from its factory line, or a run from its lamp.

## [0.17.0] - 2026-10-09

- A GitHub view runs gh-tui inside Canopy: open it with the GitHub button in the title bar or Ctrl Shift G. It keeps running while closed, so it opens instantly where you left it. Its own Ctrl shortcuts, such as Ctrl K, reach it. Change the app it runs in Settings > General.
- Canopy tells you when someone requests your review on a pull request. It checks GitHub every 5 minutes, shows how many reviews are waiting on the GitHub button, and reminds you every hour while any are left. Clicking a notification opens the GitHub view. Change or turn these off in Settings > Notifications.
- On a PC without gh-tui, the GitHub view shows how to install it (and the GitHub CLI, if that's missing too) in place of an error. It also finds gh-tui installed as github-tui. If the GitHub CLI is missing or signed out, Canopy says so once and marks the GitHub button.

## [0.16.0] - 2026-10-08

- The 3D World's common room has a new lineup every day: two of ping pong, foosball, pool, air hockey and a board game in the middle, and the arcade machine or darts at the front.

## [0.15.0] - 2026-10-08

- The terminal in the 3D World's session window is see-through again. In 0.14.0 only the frame around it was.
- The cards over the 3D World (a character's card, the right-click menu and a project's screen card) are see-through and blurred, like the session window.
- The weather card in the 3D World shows Celsius and km/h.
- The workspace simulation is now called the 3D World: in the title bar, the command palette, the shortcut list, the view itself and Settings.

## [0.14.0] - 2026-10-08

- The window is always solid: the Window opacity and Background effect settings are gone. Cards over the workspace simulation no longer turn see-through.
- The session window in the workspace simulation is always a little see-through, 90% by default. Set anywhere from 30% to 90% in Settings > Appearance.

## [0.13.1] - 2026-10-08

- The terminal in the workspace simulation's session window is see-through too. It stayed black in 0.13.0.

## [0.13.0] - 2026-10-08

- In the workspace simulation, Ctrl Enter opens the session of the character in view and closes it again. Change it in Settings > Keyboard shortcuts.
- The session window in the workspace simulation is see-through, so you can watch everyone moving behind the terminal. Set how solid it is in Settings > Appearance; 100% makes it solid again.
- The sidebar highlights the session of the character in view in the workspace simulation, and the project of the room.

## [0.12.1] - 2026-10-08

- In the workspace simulation, double-click a session in the sidebar to open it right there, without chasing its character.

- In the workspace simulation, Ctrl Tab and Ctrl Shift Tab fly between everyone's characters, and Alt ] and Alt [ between those in the same room, instead of leaving the view.

## [0.12.0] - 2026-10-08

- Right-click a character waiting on you to see what Claude is asking and answer it right there.
- In the workspace simulation, clicking a project in the sidebar flies to its room instead of leaving the view.
- Tab and Shift Tab fly between the sessions waiting on you, oldest first. Ctrl Shift J does the same while the workspace is open.
- A room's card has a Close all button: everyone in the room waves goodbye, then their sessions close.
- The workspace follows the time of day, from bright daylight to a dark night lit by the rooms' lamps, and the weather outside: rain, snow, fog and thunderstorms.
- Characters act out what Claude is doing: reading a book while it reads files, leaning in to run commands, fingers crossed while tests run, chin in hand on the web. They cheer when tests pass and fume when something fails.
- Set the city for the weather in Settings > General. It still defaults to the city in your time zone.
- The workspace draws fewer frames while Canopy is in the background or a session window covers it, to save battery.

## [0.11.0] - 2026-10-08

- Click a room in the workspace simulation to add a session to that project without leaving the view. With more than one repo, pick which one.
- Right-clicking a character now opens its menu. It closed straight away before.
- Clicking outside a session window in the workspace simulation closes it. Esc still goes to Claude.
- The room card has the same see-through look as the weather card, with its buttons on one line.

## [0.10.0] - 2026-10-08

- In the workspace simulation, clicking a session in the sidebar flies to its character and follows them around.
- Right-click a character to talk to them, open their session in the terminals, or close it: they wave goodbye and disappear.
- A stage in front of the common room has a rock band playing, with stage lights and a dance floor where idle sessions come to rock out.
- Idle characters no longer stay put: every so often they get up and go do something else.
- A card shows the local time and the weather outside.

## [0.9.0] - 2026-10-08

- Ctrl W closes the terminal you are in: the focused session or shell, or the shell in view in the shell panel.
- Ctrl Shift W closes every session and shell in the current project, after asking first.
- Both shortcuts can be changed in Settings > Keyboard shortcuts.

## [0.8.0] - 2026-10-08

- A 3D workspace simulation shows all your projects at once. Open it with the Workspace button in the title bar or Ctrl Shift Home.
- Each project is a room in its colour, with its name over the door. Its lights are on while it has a session open and off when it has none.
- Each Claude session is a developer or a designer with their own name, and each subagent a smaller helper beside them. New ones are summoned in a circle of light.
- People work at their desks while Claude works, wave when Claude needs you, and say what Claude is writing or doing in a speech bubble.
- Idle sessions wander off to the common room for football on the big TV, games, ping pong, foosball, the arcade or a coffee, and walk back when Claude gets busy again.
- Hover a room's big screen for that project's overview: spend today, this week and all time, the last 14 days, and who is in the room.
- Click someone to open their session in a window over the workspace and work with Claude without leaving it.

## [0.7.0] - 2026-10-07

- 11 coding fonts come with Canopy for the terminal: JetBrains Mono, Cascadia Code, Fira Code, Geist Mono, IBM Plex Mono, Source Code Pro, Roboto Mono, Ubuntu Mono, Inconsolata, Victor Mono and Red Hat Mono. Pick them in Settings > Terminal without installing anything.
- Status line icons show with every terminal font, not just Nerd Fonts.
- The default terminal font is now JetBrains Mono. A font you already picked is kept.
- Settings > Terminal has many more ways to tune the look: font sizes from 10 to 16, line height, letter spacing, font weight for normal and bold text, text brightness, boost contrast, bright colours for bold text and a blinking cursor switch. A Reset link puts them back to the defaults.

## [0.6.0] - 2026-10-06

- Ctrl Tab and Ctrl Shift Tab step through every open session in sidebar order, moving on to the next project's sessions and skipping projects with none.
- Sidebar: projects without sessions stay collapsed, and each project with open sessions shows how many it has.

## [0.5.0] - 2026-10-06

- The sidebar no longer collapses into an icon rail. The Ctrl Shift B shortcut and the "Collapse or expand sidebar" command are gone.
- Projects no longer have initials. The Initials field is removed from the project form.

## [0.4.0] - 2026-10-06

- 16 project colors to choose from, up from 8.
- Sidebar: project rows are tinted with the project's color and show the name in that color, in place of the initials badge. The collapsed sidebar still shows initials.
- The shell panel stays open or hidden per project, and is restored after restarting the app.

## [0.3.0] - 2026-10-06

- Shell panel shortcuts, while a shell in the panel has focus: Ctrl T opens a new tab with your default shell, Ctrl Shift T lets you pick which shell, and Ctrl Alt Right / Left move between shell tabs. Change them in Settings > Keys.
- File explorer: drag the divider to resize the file tree, drag the edges or corners to resize the window, and maximize it with the button in the header or by double-clicking the header.
- File explorer: wrap long lines in the file and diff view with the wrap button or Alt Z.
- The explorer remembers its size, tree width and wrapping between openings.
- Sidebar: project rows show when the project was last active instead of today's cost.
- Sidebar: hover a project name that is cut off to see it in full.

## [0.2.1] - 2026-10-06

- Ctrl Tab and Ctrl Shift Tab switch to the next and previous project, in sidebar order. Alt ] and Alt [ still switch between sessions in a project.
- The About window shows just the version number.

## [0.2.0] - 2026-10-06

- Star projects to keep them in a Starred section at the top of the sidebar. Use the star on a project row, or right-click and pick Star.
- Drag projects to reorder them in the sidebar or the collapsed icon rail. Dragging a project between Starred and Projects stars or unstars it.
- Alt 1-9 and the command palette follow the sidebar order, starred projects first.
- Terminals draw with WebGL, which roughly halves the window's CPU use while Claude streams output.
- New installs keep 5,000 lines of scrollback per terminal instead of 10,000, to save memory. Change it in Settings > Terminal.

## [0.1.4] - 2026-10-05

- A global shortcut (Alt Space by default) shows or hides Canopy from any app. Change it or turn it off in Settings > Keys.

## [0.1.3] - 2026-10-05

- Daily summary: recaps and timesheet hours from the last 7 days are kept when Canopy restarts.

## [0.1.2] - 2026-10-05

- The update window now shows the Canopy logo.

## [0.1.1] - 2026-10-05

- Daily summary: an Hours field under the recap for your timesheet, with the measured active time and Claude's estimate of how long the work would take.

## [0.1.0] - 2026-10-05

First release.

- Run many Claude Code sessions side by side, grouped by project, in tabs, splits or a grid.
- See at a glance which sessions are working, waiting on you or done, with an inbox and desktop notifications.
- Answer Claude's permission prompts (Yes, Always, No) from the inbox, the sidebar or the notification itself.
- Track tokens, cost, model and context per session, plus plan usage limits in the status bar.
- Project overview with cost and activity history.
- Daily summary per project: sessions, prompts, files changed and commits, with an optional written recap.
- Plain shells next to Claude sessions, docked at the bottom or on the right.
- Dev servers per repo, with logs in the dock panel.
- File and git explorer with diffs, staging, commits (with a Claude-drafted message), push and pull request links.
- Worktrees: start a session in a new worktree and merge it back when done.
- Open sessions and shells come back after a restart.
- Command palette, rebindable shortcuts, light and dark themes, font and terminal settings.
- Automatic updates from GitHub releases.

[0.37.0]: https://github.com/huy-tran/canopy/releases/tag/v0.37.0
[0.36.0]: https://github.com/huy-tran/canopy/releases/tag/v0.36.0
[0.35.1]: https://github.com/huy-tran/canopy/releases/tag/v0.35.1
[0.35.0]: https://github.com/huy-tran/canopy/releases/tag/v0.35.0
[0.34.2]: https://github.com/huy-tran/canopy/releases/tag/v0.34.2
[0.34.1]: https://github.com/huy-tran/canopy/releases/tag/v0.34.1
[0.34.0]: https://github.com/huy-tran/canopy/releases/tag/v0.34.0
[0.33.1]: https://github.com/huy-tran/canopy/releases/tag/v0.33.1
[0.33.0]: https://github.com/huy-tran/canopy/releases/tag/v0.33.0
[0.32.0]: https://github.com/huy-tran/canopy/releases/tag/v0.32.0
[0.31.2]: https://github.com/huy-tran/canopy/releases/tag/v0.31.2
[0.31.1]: https://github.com/huy-tran/canopy/releases/tag/v0.31.1
[0.31.0]: https://github.com/huy-tran/canopy/releases/tag/v0.31.0
[0.30.0]: https://github.com/huy-tran/canopy/releases/tag/v0.30.0
[0.29.0]: https://github.com/huy-tran/canopy/releases/tag/v0.29.0
[0.28.1]: https://github.com/huy-tran/canopy/releases/tag/v0.28.1
[0.28.0]: https://github.com/huy-tran/canopy/releases/tag/v0.28.0
[0.27.0]: https://github.com/huy-tran/canopy/releases/tag/v0.27.0
[0.26.1]: https://github.com/huy-tran/canopy/releases/tag/v0.26.1
[0.26.0]: https://github.com/huy-tran/canopy/releases/tag/v0.26.0
[0.25.0]: https://github.com/huy-tran/canopy/releases/tag/v0.25.0
[0.24.1]: https://github.com/huy-tran/canopy/releases/tag/v0.24.1
[0.24.0]: https://github.com/huy-tran/canopy/releases/tag/v0.24.0
[0.23.2]: https://github.com/huy-tran/canopy/releases/tag/v0.23.2
[0.23.1]: https://github.com/huy-tran/canopy/releases/tag/v0.23.1
[0.23.0]: https://github.com/huy-tran/canopy/releases/tag/v0.23.0
[0.22.2]: https://github.com/huy-tran/canopy/releases/tag/v0.22.2
[0.22.1]: https://github.com/huy-tran/canopy/releases/tag/v0.22.1
[0.22.0]: https://github.com/huy-tran/canopy/releases/tag/v0.22.0
[0.21.0]: https://github.com/huy-tran/canopy/releases/tag/v0.21.0
[0.20.0]: https://github.com/huy-tran/canopy/releases/tag/v0.20.0
[0.19.1]: https://github.com/huy-tran/canopy/releases/tag/v0.19.1
[0.19.0]: https://github.com/huy-tran/canopy/releases/tag/v0.19.0
[0.18.0]: https://github.com/huy-tran/canopy/releases/tag/v0.18.0
[0.17.0]: https://github.com/huy-tran/canopy/releases/tag/v0.17.0
[0.16.0]: https://github.com/huy-tran/canopy/releases/tag/v0.16.0
[0.15.0]: https://github.com/huy-tran/canopy/releases/tag/v0.15.0
[0.14.0]: https://github.com/huy-tran/canopy/releases/tag/v0.14.0
[0.13.1]: https://github.com/huy-tran/canopy/releases/tag/v0.13.1
[0.13.0]: https://github.com/huy-tran/canopy/releases/tag/v0.13.0
[0.12.1]: https://github.com/huy-tran/canopy/releases/tag/v0.12.1
[0.12.0]: https://github.com/huy-tran/canopy/releases/tag/v0.12.0
[0.11.0]: https://github.com/huy-tran/canopy/releases/tag/v0.11.0
[0.10.0]: https://github.com/huy-tran/canopy/releases/tag/v0.10.0
[0.9.0]: https://github.com/huy-tran/canopy/releases/tag/v0.9.0
[0.8.0]: https://github.com/huy-tran/canopy/releases/tag/v0.8.0
[0.7.0]: https://github.com/huy-tran/canopy/releases/tag/v0.7.0
[0.6.0]: https://github.com/huy-tran/canopy/releases/tag/v0.6.0
[0.5.0]: https://github.com/huy-tran/canopy/releases/tag/v0.5.0
[0.4.0]: https://github.com/huy-tran/canopy/releases/tag/v0.4.0
[0.3.0]: https://github.com/huy-tran/canopy/releases/tag/v0.3.0
[0.2.1]: https://github.com/huy-tran/canopy/releases/tag/v0.2.1
[0.2.0]: https://github.com/huy-tran/canopy/releases/tag/v0.2.0
[0.1.4]: https://github.com/huy-tran/canopy/releases/tag/v0.1.4
[0.1.3]: https://github.com/huy-tran/canopy/releases/tag/v0.1.3
[0.1.2]: https://github.com/huy-tran/canopy/releases/tag/v0.1.2
[0.1.1]: https://github.com/huy-tran/canopy/releases/tag/v0.1.1
[0.1.0]: https://github.com/huy-tran/canopy/releases/tag/v0.1.0

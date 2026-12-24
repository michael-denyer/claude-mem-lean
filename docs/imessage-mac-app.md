# Claude-Mem Messages for Mac

claude-mem-lean is not on npm. Commands that start with `node dist/npx-cli/index.js` run from a built checkout; the [README](../README.md#other-agents) shows how to make one.

Take notes on the iMessage chats you pick, read from Messages on this Mac. Each chat has its own Claude-Mem project. Observing starts with new messages.

## Install and open the app

1. Install Claude-Mem and start its worker in Terminal.

   ```sh
   node dist/npx-cli/index.js install
   claude-mem start
   ```

2. [Build the app](#packaged-observer), move **Claude-Mem Messages.app** to Applications, and open it. The universal app supports macOS 14 and later on Apple silicon and Intel Macs. This fork does not publish a built app.
3. The build is ad-hoc signed. If macOS blocks first open, use **System Settings → Privacy & Security → Open Anyway**. [Apple's first-open instructions](https://support.apple.com/en-us/102445)

## Messages on this Mac

1. Click **Open Full Disk Access**. Turn on **Claude-Mem Messages** under **System Settings → Privacy & Security → Full Disk Access**. If needed, use the **+** button to select it in Applications.
2. Reopen the app if macOS asks. Once the worker and Messages are available, your chat list opens.

### Pick chats

Your chats appear on the left, **newest first**. The line under the filters
says so. The time on the right is the latest message: a clock time for today,
then Yesterday, a weekday, and then the date. Use the filter for **Group chats**
or **Observing**, or search by name or person.

- **Names.** The list uses your Contacts. The first time it opens, macOS asks
  for Contacts access. Allow it and a one-to-one chat shows the person's name.
  A group shows its Messages name, or the people's names when the group has
  none. If you decline, or a number is not in Contacts, the row stays
  "Phone ending 1234" and the list keeps working. A note in the sidebar opens
  Contacts settings if you want names later. Declining does not ask again on
  the next launch. The same names are used in notes and saved on this Mac in
  `~/.claude-mem/imessage-observer/contacts.json`. **Use Names from Contacts**
  on the overview reads Contacts again. If the names changed and listening is
  already on, it starts the listener again so notes use the new names. An
  unchanged address book does not interrupt listening.
- **Tick a chat** to observe it. Untick it to stop. The listener picks up the
  change on its own, without a restart.
- **Hide a chat** with a right-click (**Hide Chat**) or a swipe. **Hidden (n)**
  lists the hidden ones, and **Show in List** puts one back. Hidden chats stay
  hidden after you quit. Hiding does not stop observing: a ticked chat keeps
  being read, and it stays in the listening count. Untick it to stop, including
  from the hidden list. The command-line chat list is unchanged; hiding is
  remembered by the app only.
- **Observe for:** select a chat and write what matters in it, like "plans,
  dates and who's bringing what" or "money: who paid, who owes". Claude-Mem
  gives that the most attention when it writes notes on that chat. Chats
  without their own use the **Observe for, in every chat** text on the
  overview.

Click **Listen** in the toolbar (it starts by itself once you tick a chat).
Closing the window keeps it listening from the menu bar; **Quit** there stops
it. **Open at login** is on the overview.

## Packaged observer

The app verifies its signed bundle and invokes the observer shipped for the Mac's processor. Its runtime is inside the app. The separately installed Claude-Mem worker receives observations over its configured API. Start the worker from Terminal or your usual agent.

To build from the repository, use Xcode 15 or later and Bun 1.4.4.

```sh
npm install --ignore-scripts
cd integrations/imessage-mac
scripts/build-app.sh
open build
```

For maintainers publishing a version tag, the release workflow attaches the Mac ZIP
and verifies its public download before publishing to npm. If the tag has no GitHub
Release, the workflow creates one using the tagged changelog's **Unreleased** section.
You can keep or edit those notes on GitHub. Retries preserve the existing release
title, notes, and attached ZIP.

## How messages become memory

How the observer turns messages into notes:

- Messages are collected while people are talking and sent to Claude-Mem when
  the chat goes quiet for 10 minutes, reaches 50 messages, or is an hour old.
- Four hours of silence ends a conversation, which is then summarized.
- Each chat gets its own Claude-Mem project, named from the chat:
  `imessage-tahoe-trip-3fa94c1d`. The chat's page in the app shows it.
- Your own messages are labelled "Me".
- Edits and unsends change the window that is still open. Tapbacks appear as
  reactions. Photos and files appear as `[photo]` or `[file: menu.pdf]`;
  their contents are not read.
- One-to-one chats can be observed too: tick them like any other.

If Claude-Mem is down, a window is skipped and logged, not saved for later
(Claude-Mem's [live observer contract](architecture/observer-lifecycle.md)).

## Without the app

Everything the app does is a `claude-mem` command, so it also works from
Terminal (which then needs Full Disk Access itself):

```bash
node dist/npx-cli/index.js imessage mac check                  # can it read Messages? is Claude-Mem up?
node dist/npx-cli/index.js imessage mac chats --groups         # list group chats and their ids
node dist/npx-cli/index.js imessage mac pick '<chat id>' --on --focus 'plans and money'
node dist/npx-cli/index.js imessage mac pick --default-focus 'decisions and promises'
node dist/npx-cli/index.js imessage mac observe                # listen until Ctrl-C
node dist/npx-cli/index.js imessage mac observe --dry-run      # print what would be sent
```

Your picks are saved in `~/.claude-mem/imessage-observer/mac.json`, readable
only by you.

## What's where

- `integrations/imessage-mac/`: the SwiftUI app. `MessagesObserverKit` holds the
  parts that are tested without a window (reading the command's output, finding
  `claude-mem`, the Full Disk Access check).
- `src/integrations/imessage-observer/chatdb-source.ts`: reads and watches
  `chat.db` (and its `-wal` file), read-only, starting at the newest message.
- `src/integrations/imessage-observer/attributed-body.ts`: reads message text
  that newer macOS versions store only in `attributedBody`.
- `src/npx-cli/commands/imessage-mac.ts`: the `node dist/npx-cli/index.js imessage mac` commands.

import XCTest
@testable import ClaudeMemMessages
@testable import MessagesObserverKit

final class AppModelTests: XCTestCase {
    @MainActor
    func testFailedUnpickKeepsTheConfirmedChoiceAndBlocksListeningUntilSaved() async throws {
        let suite = "ClaudeMemMessagesTests-" + UUID().uuidString
        let defaults = try XCTUnwrap(UserDefaults(suiteName: suite))
        defer { defaults.removePersistentDomain(forName: suite) }
        let model = AppModel(defaults: defaults)
        let chat = ChatItem(guid: "group-fixture", name: "Fixture", named: true, isGroup: true, service: "iMessage",
                            members: [], messageCount: 1, lastMessageAt: nil, observed: true, focus: "", project: nil)
        model.chats = [chat]
        model.access = .granted
        model.workerReachable = true
        model.launch = CommandLaunch(executable: "/usr/bin/false")
        XCTAssertTrue(model.canListen)
        model.setObserved(chat.guid, false)
        await waitForSave(model)
        XCTAssertTrue(model.chats[0].observed)
        XCTAssertFalse(model.canListen)
        XCTAssertTrue(AppModel(defaults: defaults).pendingOptOuts.contains(chat.guid))
        XCTAssertFalse(model.log.contains { $0.text.contains("Stopped observing") })

        model.launch = CommandLaunch(executable: "/usr/bin/printf", prefix: ["%s\\n", #"{"type":"picked"}"#])
        model.retryOptOuts()
        await waitForSave(model)
        XCTAssertFalse(model.chats[0].observed)
        XCTAssertTrue(model.pendingOptOuts.isEmpty)
        XCTAssertTrue(AppModel(defaults: defaults).pendingOptOuts.isEmpty)
    }

    @MainActor
    func testAStoredPhotonSourceFallsBackToThisMac() throws {
        let suite = "ClaudeMemMessagesTests-" + UUID().uuidString
        let defaults = try XCTUnwrap(UserDefaults(suiteName: suite))
        defer { defaults.removePersistentDomain(forName: suite) }
        defaults.set("photon", forKey: "messageSource")
        XCTAssertEqual(AppModel(defaults: defaults).source, .mac)
    }

    @MainActor
    func testContactNamesAreSavedAgainWhenForcedAfterTheFileIsGone() async throws {
        let suite = "ClaudeMemMessagesTests-" + UUID().uuidString
        let defaults = try XCTUnwrap(UserDefaults(suiteName: suite))
        defer { defaults.removePersistentDomain(forName: suite) }
        let directory = FileManager.default.temporaryDirectory.appendingPathComponent(UUID().uuidString)
        try FileManager.default.createDirectory(at: directory, withIntermediateDirectories: false)
        defer { try? FileManager.default.removeItem(at: directory) }
        let model = AppModel(defaults: defaults)
        // Stands in for `imessage mac contacts`: count the calls and keep the book as the file.
        let program = #"""
        printf '%s\n' "$4" >> "$1/calls"
        cat > "$1/contacts.json"
        echo '{"type":"contacts","count":1}'
        """#
        model.launch = CommandLaunch(executable: "/bin/sh", prefix: ["-c", program, "fixture", directory.path])
        model.readAddressBook = { ["+15550000001": "Ana"] }
        let file = directory.appendingPathComponent("contacts.json")
        func calls() -> Int {
            let text = (try? String(contentsOf: directory.appendingPathComponent("calls"), encoding: .utf8)) ?? ""
            return text.split(separator: "\n").filter { $0 == "contacts" }.count
        }

        let first = await model.writeContactNames(force: false, noteIfListening: false)
        XCTAssertTrue(first)
        XCTAssertEqual(calls(), 1)

        // Coming back to the window with the same book starts no process.
        let unchanged = await model.writeContactNames(force: false, noteIfListening: false)
        XCTAssertFalse(unchanged)
        XCTAssertEqual(calls(), 1)

        // The data folder was reset. The digest still matches, but the list
        // opening and the button both save again and restore the file.
        try FileManager.default.removeItem(at: file)
        let restored = await model.writeContactNames(force: true, noteIfListening: false)
        XCTAssertFalse(restored, "The book itself did not change")
        XCTAssertEqual(calls(), 2)
        let saved = try JSONSerialization.jsonObject(with: Data(contentsOf: file)) as? [String: String]
        XCTAssertEqual(saved, ["+15550000001": "Ana"])

        // A changed book is saved without force, and reported as changed.
        model.readAddressBook = { ["+15550000001": "Ana Ruiz"] }
        let edited = await model.writeContactNames(force: false, noteIfListening: false)
        XCTAssertTrue(edited)
        XCTAssertEqual(calls(), 3)
    }

    @MainActor
    func testChatListIsNewestFirstWithUndatedChatsLast() throws {
        let suite = "ClaudeMemMessagesTests-" + UUID().uuidString
        let defaults = try XCTUnwrap(UserDefaults(suiteName: suite))
        defer { defaults.removePersistentDomain(forName: suite) }
        let model = AppModel(defaults: defaults)
        model.chats = [
            chat("older", "Older", at: "2026-11-30T17:00:00Z"),
            chat("undated", "Undated"),
            chat("tied", "Tied", at: "2026-11-30T18:00:00Z", members: ["Ana Ruiz"]),
            chat("newer", "Newer group", group: true, at: "2026-11-30T18:00:00Z"),
        ]
        XCTAssertEqual(model.visibleChats.map(\.guid), ["tied", "newer", "older", "undated"])
        model.search = "ana"
        XCTAssertEqual(model.visibleChats.map(\.guid), ["tied"])
        model.search = ""
        model.filter = .groups
        XCTAssertEqual(model.visibleChats.map(\.guid), ["newer"])
    }

    @MainActor
    func testHidingAChatLeavesItObservedAndRemembersIt() throws {
        let suite = "ClaudeMemMessagesTests-" + UUID().uuidString
        let defaults = try XCTUnwrap(UserDefaults(suiteName: suite))
        defer { defaults.removePersistentDomain(forName: suite) }
        let model = AppModel(defaults: defaults)
        model.chats = [
            chat("work", "Work", observed: true, at: "2026-11-30T18:00:00Z"),
            chat("family", "Family", at: "2026-11-30T17:00:00Z"),
        ]
        model.setHidden("work", true)
        XCTAssertTrue(model.chats[0].observed)
        XCTAssertTrue(model.savingPicks.isEmpty)
        XCTAssertEqual(model.observedCount, 1)
        XCTAssertFalse(model.log.contains { $0.text.contains("Stopped observing") })
        XCTAssertTrue(model.log.contains { $0.text.contains("Still observing") })
        XCTAssertEqual(model.visibleChats.map(\.guid), ["family"])
        model.filter = .observing
        XCTAssertTrue(model.visibleChats.isEmpty)
        model.filter = .all
        model.search = "work"
        XCTAssertTrue(model.visibleChats.isEmpty)
        XCTAssertEqual(model.hiddenMatches, 1)
        model.search = ""
        model.showingHidden = true
        XCTAssertEqual(model.visibleChats.map(\.guid), ["work"])
        XCTAssertTrue(model.visibleChats[0].observed)

        let restored = AppModel(defaults: defaults)
        restored.chats = model.chats
        XCTAssertTrue(restored.isHidden("work"))
        XCTAssertEqual(restored.visibleChats.map(\.guid), ["family"])
        XCTAssertTrue(restored.chats[0].observed)

        restored.showingHidden = true
        restored.setHidden("work", false)
        XCTAssertFalse(restored.showingHidden)
        XCTAssertFalse(restored.isHidden("work"))
        XCTAssertFalse(AppModel(defaults: defaults).isHidden("work"))
        XCTAssertEqual(restored.visibleChats.map(\.guid), ["work", "family"])
    }

    @MainActor
    private func chat(_ guid: String, _ name: String, group: Bool = false, observed: Bool = false, at: String? = nil, members: [String] = []) -> ChatItem {
        ChatItem(guid: guid, name: name, named: group, isGroup: group, service: "iMessage",
                 members: members, messageCount: at == nil ? 0 : 1, lastMessageAt: at,
                 observed: observed, focus: "", project: nil)
    }

    @MainActor
    private func waitForSave(_ model: AppModel) async {
        // 10 s (500 x 20 ms): the save spawns a child process, and on a loaded macOS CI runner it
        // outlasted the old 2 s wait (main 730990b6, run 45894467282 attempt 1). A save that never
        // finishes still fails the assert below.
        for _ in 0..<500 where !model.savingPicks.isEmpty {
            try? await Task.sleep(for: .milliseconds(20))
        }
        XCTAssertTrue(model.savingPicks.isEmpty)
    }
}

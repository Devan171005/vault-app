import Foundation

/// Shared data model that matches the JSON schema written by
/// the web app's `exportWidgetData()` function in `src/lib/widgetExport.ts`.
struct WidgetExportData: Codable {
    let totalBalance: Double
    let change24hUsd: Double
    let change24hPct: Double
    let topHoldingId: String?
    let topHoldingValue: Double
    let topHoldingSymbol: String?
    let lastUpdated: TimeInterval
}

/// App Group identifier – must match the one set in Xcode Capabilities
/// for both the main app target and the Widget Extension target.
private let appGroupIdentifier = "group.com.vault.app"

// MARK: - UserDefaults shared bridge

/// Returns the shared `UserDefaults` instance backed by the App Group.
/// Both the main app and the widget extension read from this same store.
func sharedUserDefaults() -> UserDefaults? {
    return UserDefaults(suiteName: appGroupIdentifier)
}

/// Writes the portfolio snapshot into the shared App Group container.
/// Called by the Capacitor plugin bridge when the web app exports fresh data.
func writeWidgetData(_ data: WidgetExportData) {
    guard let defaults = sharedUserDefaults() else { return }
    do {
        let encoded = try JSONEncoder().encode(data)
        defaults.set(encoded, forKey: "vault_widget_data")
        defaults.set(Date().timeIntervalSince1970, forKey: "vault_widget_last_updated")
    } catch {
        print("[Vault WidgetBridge] Failed to encode widget data: \(error)")
    }
}

/// Reads the portfolio snapshot from the shared App Group container.
/// Used by the WidgetKit TimelineProvider.
func readWidgetData() -> WidgetExportData? {
    guard let defaults = sharedUserDefaults() else { return nil }
    guard let raw = defaults.data(forKey: "vault_widget_data") else { return nil }
    do {
        return try JSONDecoder().decode(WidgetExportData.self, from: raw)
    } catch {
        print("[Vault WidgetBridge] Failed to decode widget data: \(error)")
        return nil
    }
}

/// Clears widget data from the shared container (e.g. on sign-out).
func clearWidgetData() {
    guard let defaults = sharedUserDefaults() else { return }
    defaults.removeObject(forKey: "vault_widget_data")
    defaults.removeObject(forKey: "vault_widget_last_updated")
}
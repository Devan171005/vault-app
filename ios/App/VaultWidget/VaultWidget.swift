import WidgetKit
import SwiftUI

// MARK: - Timeline Entry

/// A single snapshot of portfolio data displayed by the widget.
struct VaultEntry: TimelineEntry {
    let date: Date
    let totalBalance: Double
    let change24hUsd: Double
    let change24hPct: Double
    let topHoldingSymbol: String?
    let topHoldingValue: Double?
    let lastUpdated: Date?

    /// Placeholder used when no data is available yet.
    static let placeholder = VaultEntry(
        date: Date(),
        totalBalance: 0,
        change24hUsd: 0,
        change24hPct: 0,
        topHoldingSymbol: nil,
        topHoldingValue: nil,
        lastUpdated: nil
    )
}

// MARK: - Timeline Provider

struct Provider: TimelineProvider {

    func placeholder(in context: Context) -> VaultEntry {
        VaultEntry.placeholder
    }

    func getSnapshot(in context: Context, completion: @escaping (VaultEntry) -> Void) {
        let entry = loadEntry() ?? VaultEntry.placeholder
        completion(entry)
    }

    func getTimeline(in context: Context, completion: @escaping (Timeline<VaultEntry>) -> Void) {
        let entry = loadEntry() ?? VaultEntry.placeholder
        // Refresh every 15 minutes, or sooner if the app writes new data.
        let nextUpdate = Date().addingTimeInterval(15 * 60)
        let timeline = Timeline(entries: [entry], policy: .after(nextUpdate))
        completion(timeline)
    }

    /// Attempts to read widget data from the shared App Group UserDefaults.
    private func loadEntry() -> VaultEntry? {
        guard let data = readWidgetData() else { return nil }
        return VaultEntry(
            date: Date(),
            totalBalance: data.totalBalance,
            change24hUsd: data.change24hUsd,
            change24hPct: data.change24hPct,
            topHoldingSymbol: data.topHoldingSymbol,
            topHoldingValue: data.topHoldingValue > 0 ? data.topHoldingValue : nil,
            lastUpdated: Date(timeIntervalSince1970: data.lastUpdated)
        )
    }
}

// MARK: - Widget Views

/// Shared dark-themed styling matching the Vault app design.
private struct VaultWidgetStyle {
    static let background = Color.black
    static let cardBackground = Color(red: 0.04, green: 0.04, blue: 0.06)
    static let accentGreen = Color(red: 0.13, green: 0.77, blue: 0.35)
    static let accentRed = Color(red: 0.94, green: 0.23, blue: 0.23)
    static let mutedText = Color.white.opacity(0.5)
    static let brightText = Color.white
}

struct VaultWidgetEntryView: View {
    var entry: VaultEntry
    @Environment(\.widgetFamily) var family

    var body: some View {
        switch family {
        case .systemSmall:
            SmallWidgetView(entry: entry)
        case .systemMedium:
            MediumWidgetView(entry: entry)
        default:
            SmallWidgetView(entry: entry)
        }
    }
}

// MARK: - Small Widget

struct SmallWidgetView: View {
    let entry: VaultEntry

    private var changeColor: Color {
        entry.change24hPct > 0 ? VaultWidgetStyle.accentGreen :
        entry.change24hPct < 0 ? VaultWidgetStyle.accentRed :
        VaultWidgetStyle.mutedText
    }

    private var changeIcon: String {
        entry.change24hPct > 0 ? "arrow.up.right" :
        entry.change24hPct < 0 ? "arrow.down.right" :
        "minus"
    }

    var body: some View {
        ZStack {
            VaultWidgetStyle.background

            // Ambient glow
            Circle()
                .fill(VaultWidgetStyle.accentGreen.opacity(0.12))
                .frame(width: 140, height: 140)
                .blur(radius: 40)
                .offset(x: 40, y: -50)

            VStack(alignment: .leading, spacing: 4) {
                // Brand
                HStack(spacing: 4) {
                    Image(systemName: "checkmark.shield.fill")
                        .font(.system(size: 10))
                        .foregroundColor(VaultWidgetStyle.accentGreen)
                    Text("VAULT")
                        .font(.system(size: 9, weight: .semibold))
                        .tracking(2)
                        .foregroundColor(VaultWidgetStyle.mutedText)
                }

                Spacer()

                // Total Balance
                Text("Total Balance")
                    .font(.system(size: 10))
                    .foregroundColor(VaultWidgetStyle.mutedText)

                if entry.totalBalance > 0 {
                    Text(formatUSD(entry.totalBalance))
                        .font(.system(size: 22, weight: .bold, design: .monospaced))
                        .foregroundColor(VaultWidgetStyle.brightText)
                        .minimumScaleFactor(0.6)
                } else {
                    Text("$0.00")
                        .font(.system(size: 22, weight: .bold, design: .monospaced))
                        .foregroundColor(VaultWidgetStyle.mutedText)
                }

                // 24h Change
                HStack(spacing: 3) {
                    Image(systemName: changeIcon)
                        .font(.system(size: 10, weight: .medium))
                    Text(formatPercent(entry.change24hPct))
                        .font(.system(size: 11, weight: .medium, design: .monospaced))
                }
                .foregroundColor(changeColor)
            }
            .padding(16)
        }
    }
}

// MARK: - Medium Widget

struct MediumWidgetView: View {
    let entry: VaultEntry

    private var changeColor: Color {
        entry.change24hPct > 0 ? VaultWidgetStyle.accentGreen :
        entry.change24hPct < 0 ? VaultWidgetStyle.accentRed :
        VaultWidgetStyle.mutedText
    }

    private var changeIcon: String {
        entry.change24hPct > 0 ? "arrow.up.right" :
        entry.change24hPct < 0 ? "arrow.down.right" :
        "minus"
    }

    var body: some View {
        ZStack {
            VaultWidgetStyle.background

            // Ambient glow
            Circle()
                .fill(VaultWidgetStyle.accentGreen.opacity(0.10))
                .frame(width: 200, height: 200)
                .blur(radius: 50)
                .offset(x: 80, y: -60)

            HStack(alignment: .center, spacing: 12) {
                // Left: Balance column
                VStack(alignment: .leading, spacing: 4) {
                    HStack(spacing: 4) {
                        Image(systemName: "checkmark.shield.fill")
                            .font(.system(size: 10))
                            .foregroundColor(VaultWidgetStyle.accentGreen)
                        Text("VAULT")
                            .font(.system(size: 9, weight: .semibold))
                            .tracking(2)
                            .foregroundColor(VaultWidgetStyle.mutedText)
                    }

                    Spacer()

                    Text("Total Balance")
                        .font(.system(size: 10))
                        .foregroundColor(VaultWidgetStyle.mutedText)

                    if entry.totalBalance > 0 {
                        Text(formatUSD(entry.totalBalance))
                            .font(.system(size: 24, weight: .bold, design: .monospaced))
                            .foregroundColor(VaultWidgetStyle.brightText)
                            .minimumScaleFactor(0.6)
                    } else {
                        Text("$0.00")
                            .font(.system(size: 24, weight: .bold, design: .monospaced))
                            .foregroundColor(VaultWidgetStyle.mutedText)
                    }

                    HStack(spacing: 3) {
                        Image(systemName: changeIcon)
                            .font(.system(size: 10, weight: .medium))
                        Text(formatPercent(entry.change24hPct))
                            .font(.system(size: 12, weight: .medium, design: .monospaced))
                    }
                    .foregroundColor(changeColor)
                }

                Spacer()

                // Right: Top holding + last updated
                VStack(alignment: .trailing, spacing: 8) {
                    if let symbol = entry.topHoldingSymbol, let value = entry.topHoldingValue {
                        VStack(alignment: .trailing, spacing: 2) {
                            Text(symbol)
                                .font(.system(size: 10, weight: .semibold))
                                .tracking(1)
                                .foregroundColor(VaultWidgetStyle.mutedText)
                            Text(formatUSD(value))
                                .font(.system(size: 13, weight: .semibold, design: .monospaced))
                                .foregroundColor(VaultWidgetStyle.brightText)
                        }
                    }

                    Spacer()

                    if let lastUpdated = entry.lastUpdated {
                        Text("Updated \(timeAgo(lastUpdated))")
                            .font(.system(size: 9))
                            .foregroundColor(VaultWidgetStyle.mutedText)
                    }
                }
            }
            .padding(16)
        }
    }
}

// MARK: - Widget Configuration

struct VaultWidget: Widget {
    let kind: String = "com.vault.app.widget"

    var body: some WidgetConfiguration {
        StaticConfiguration(kind: kind, provider: Provider()) { entry in
            VaultWidgetEntryView(entry: entry)
                .containerBackground(.black, for: .widget)
        }
        .configurationDisplayName("Vault Portfolio")
        .description("Track your total balance and 24h change at a glance.")
        .supportedFamilies([.systemSmall, .systemMedium])
    }
}

// MARK: - Formatting Helpers

private func formatUSD(_ value: Double) -> String {
    let formatter = NumberFormatter()
    formatter.numberStyle = .currency
    formatter.currencyCode = "USD"
    formatter.maximumFractionDigits = 2
    formatter.minimumFractionDigits = 2
    if abs(value) >= 1_000_000 {
        formatter.numberStyle = .currency
        formatter.notation = .compact
    }
    return formatter.string(from: NSNumber(value: value)) ?? "$0.00"
}

private func formatPercent(_ value: Double) -> String {
    let sign = value > 0 ? "+" : ""
    return "\(sign)\(String(format: "%.2f", value))%"
}

private func timeAgo(_ date: Date) -> String {
    let diff = Date().timeIntervalSince(date)
    if diff < 0 { return "just now" }
    if diff < 60 { return "just now" }
    if diff < 3600 { return "\(Int(diff / 60))m ago" }
    if diff < 86400 { return "\(Int(diff / 3600))h ago" }
    return "\(Int(diff / 86400))d ago"
}
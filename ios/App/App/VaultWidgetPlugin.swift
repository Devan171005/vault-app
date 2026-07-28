import Foundation
import Capacitor

/// Capacitor plugin that bridges widget data from the web app to
/// the native iOS App Group UserDefaults container, which is then
/// read by the WidgetKit extension.
@objc(VaultWidgetPlugin)
public class VaultWidgetPlugin: CAPPlugin {

    @objc func exportWidgetData(_ call: CAPPluginCall) {
        guard
            let jsonString = call.getString("data"),
            let jsonData = jsonString.data(using: .utf8)
        else {
            call.reject("Missing or invalid 'data' parameter")
            return
        }
        do {
            let widgetData = try JSONDecoder().decode(WidgetExportData.self, from: jsonData)
            writeWidgetData(widgetData)
            call.resolve()
        } catch {
            call.reject("Failed to decode widget data: \(error.localizedDescription)")
        }
    }

    @objc func clearWidgetData(_ call: CAPPluginCall) {
        clearWidgetData()
        call.resolve()
    }
}
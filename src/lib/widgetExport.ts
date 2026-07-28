import type { PortfolioSummary } from './types';

const WIDGET_KEY = 'vault.widget.v1';

export interface WidgetExportData {
  totalBalance: number;
  change24hUsd: number;
  change24hPct: number;
  topHoldingId: string | null;
  topHoldingValue: number;
  topHoldingSymbol: string | null;
  lastUpdated: number;
}

/**
 * Attempts to call the native VaultWidgetPlugin via Capacitor.
 * Falls back silently if the plugin is not installed (web).
 */
async function tryNativeExport(data: WidgetExportData): Promise<void> {
  try {
    const { Capacitor } = await import('@capacitor/core');
    const plugins = (Capacitor as unknown as { Plugins: Record<string, unknown> }).Plugins;
    const plugin = plugins.VaultWidgetPlugin as
      | { exportWidgetData?: (opts: { data: string }) => Promise<void> }
      | undefined;
    if (plugin?.exportWidgetData) {
      await plugin.exportWidgetData({ data: JSON.stringify(data) });
    }
  } catch {
    // Plugin not available — running on web, that's fine.
  }
}

/**
 * Serialises the current portfolio snapshot into localStorage under a
 * dedicated key that can be read by native widget extensions
 * (iOS WidgetKit / Android App Widgets) or a PWA widget service worker.
 *
 * Also bridges the data to the native Capacitor plugin so the iOS
 * WidgetKit extension can read it from the App Group UserDefaults.
 *
 * The exported shape is intentionally flat and serialisable so that
 * platform-specific widget renderers can consume it with zero
 * application logic.
 */
export function exportWidgetData(
  summary: PortfolioSummary,
  topHoldingSymbol: string | null,
): void {
  try {
    const data: WidgetExportData = {
      totalBalance: summary.totalValue,
      change24hUsd: summary.change24hUsd,
      change24hPct: summary.change24hPct,
      topHoldingId: summary.topHoldingId,
      topHoldingValue: summary.topHoldingValue,
      topHoldingSymbol,
      lastUpdated: Date.now(),
    };
    localStorage.setItem(WIDGET_KEY, JSON.stringify(data));

    // Fire-and-forget native bridge call
    tryNativeExport(data);
  } catch {
    /* quota / privacy-mode — silently skip */
  }
}

/**
 * Reads the widget data that was last written by exportWidgetData.
 * Returns null if no data has ever been exported or the stored
 * payload is malformed.
 */
export function loadWidgetData(): WidgetExportData | null {
  try {
    const raw = localStorage.getItem(WIDGET_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as unknown;
    if (!parsed || typeof parsed !== 'object') return null;
    const obj = parsed as Record<string, unknown>;
    if (
      typeof obj.totalBalance !== 'number' ||
      typeof obj.change24hUsd !== 'number' ||
      typeof obj.change24hPct !== 'number' ||
      typeof obj.lastUpdated !== 'number'
    ) {
      return null;
    }
    return obj as unknown as WidgetExportData;
  } catch {
    return null;
  }
}

/**
 * Removes the widget data from localStorage (e.g. on sign-out / data reset).
 */
export function clearWidgetData(): void {
  try {
    localStorage.removeItem(WIDGET_KEY);
  } catch {
    /* ignore */
  }
}
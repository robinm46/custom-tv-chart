"use client";
import Papa from "papaparse"; // CSV parser

export interface OHLCData {
  time: number; // timestamp in seconds
  open: number;
  high: number;
  low: number;
  close: number;
  volume?: number;
}

export const createCustomDatafeed = (data: OHLCData[]) => {
  return {
    // TradingView asks for this first — respond quickly!
    onReady: (callback: (config: any) => void) => {
      console.log("✅ Datafeed onReady called");
      setTimeout(() => {
        callback({
          supported_resolutions: ["1", "5", "15", "30", "60", "240", "D"],
          supports_marks: false,
          supports_timescale_marks: false,
          supports_search: false,
          supports_group_request: false,
        });
      }, 0);
    },

    // Called when a user selects a symbol
    resolveSymbol: (
      symbolName: string,
      onSymbolResolvedCallback: (symbolInfo: any) => void,
      onResolveErrorCallback?: (reason: string) => void
    ) => {
      console.log("✅ resolveSymbol called:", symbolName);

      const symbolInfo = {
        name: symbolName,
        ticker: symbolName,
        description: symbolName,
        type: "crypto",
        session: "24x7",
        timezone: "Etc/UTC",
        minmov: 1,
        pricescale: 10000,
        has_intraday: true,
        has_no_volume: false,
        supported_resolutions: ["1", "5", "15", "30", "60", "240", "D"],
      };

      setTimeout(() => onSymbolResolvedCallback(symbolInfo), 0);
    },

    getBars: async (
      symbolInfo: any,
      resolution: string,
      // periodParams:any,
      from: number,
      to: number,
      onHistoryCallback: (bars: any[], meta: { noData: boolean }) => void,
      onErrorCallback?: (reason: string) => void
    ) => {
  try {

    const response = await fetch(`/data.csv`);
         const csvText = await response.text();
    // const rawData = await response.json();
       const results = Papa.parse(csvText, {
              header: true,
              skipEmptyLines: true,
            });

              const rawData: OHLCData[] = results.data.map((row: any) => {
                
                  const date = new Date(row.timestamp).getTime() / 1000; // seconds
                  return {
                    time: date,
                    open: parseFloat(row.open),
                    high: parseFloat(row.high),
                    low: parseFloat(row.low),
                    close: parseFloat(row.close),
                    volume: parseFloat(row.volume),
                  };
                });


    if (!rawData || rawData.length === 0) {
      console.warn("No data returned for:", symbolInfo.name);
      onHistoryCallback([], { noData: true });
      return;
    }

    const bars = data.map((bar:any) => ({

      time: bar.time*1000, // milliseconds
      open: parseFloat(bar.open),
      high: parseFloat(bar.high),
      low: parseFloat(bar.low),
      close: parseFloat(bar.close),
      volume: parseFloat(bar.volume || 0),
    }));

    // console.log("Sending bars to chart:", bars);
    onHistoryCallback(bars, { noData: false });
  } catch (error) {
    console.error("Error in getBars:", error);
    onErrorCallback(error);
  }
}
,
    subscribeBars: (
      symbolInfo: any,
      resolution: string,
      onRealtimeCallback: (bar: any) => void,
      subscriberUID: string,
      onResetCacheNeededCallback: () => void
    ) => {
      console.log("📡 subscribeBars:", subscriberUID);
      // You can push live data here if needed
    },

    unsubscribeBars: (subscriberUID: string) => {
      console.log("🧹 unsubscribeBars:", subscriberUID);
    },
  };
};

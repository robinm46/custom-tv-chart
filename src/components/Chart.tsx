"use client";

import Papa from "papaparse";
import React, { useEffect, useState } from "react";
import { IChartingLibraryWidget} from "./charting_library3/charting_library.min";
import { createCustomDatafeed } from "./datafeed";


let widget: any = null;
if (typeof window !== "undefined") {
  widget = require("../components/charting_library/charting_library.min").widget;
}

export interface OHLCData {
  time: number;
  open: number;
  high: number;
  low: number;
  close: number;
  volume?: number;
}

interface ChartProps {
  symbol?: string;
  interval?: string;
  containerId?: string;
  libraryPath?: string;
  fullscreen?: boolean;
  autosize?: boolean;
  theme?: "Dark" | "White";
  studiesOverrides?: object;
}



const parseCSVToOHLC = async (): Promise<OHLCData[]> => {
  try {
    const response = await fetch("/data.csv");
    const csvText = await response.text();
    const results = Papa.parse(csvText, { header: true, skipEmptyLines: true });

    return results.data.map((row: any) => ({
      time: new Date(row.timestamp).getTime() / 1000,
      open: parseFloat(row.open),
      high: parseFloat(row.high),
      low: parseFloat(row.low),
      close: parseFloat(row.close),
      volume: parseFloat(row.volume),
    }));
  } catch (err) {
    console.error("Error parsing CSV:", err);
    return [];
  }
};



const Chart: React.FC<ChartProps> = ({
  symbol = "Custom-Chart",
  interval = "1",
  containerId = "tv_chart_container",
  libraryPath = "/charting_library/",
  fullscreen = false,
  autosize = true,
  theme = "Dark",
  studiesOverrides = {},
}) => {


const [tvWidget, setTvWidget] = useState<IChartingLibraryWidget | null>(null);

const [toDate, setToDate] = useState("");
 const [data, setData] = useState<OHLCData[]>([]);


 useEffect(() => {

  const loadData = async () => {
    const parsedData = await parseCSVToOHLC();
    setData(parsedData);
  };

  loadData();
}, []);


  useEffect(() => {
 

    const initChart = async () => {

       const customDatafeed = createCustomDatafeed(data);

      const widgetOptions = {
        symbol,
        datafeed:customDatafeed,
        interval,
        container_id: containerId,
        library_path: libraryPath,
        locale: "en",
        fullscreen,
        autosize,
        theme,
        studies_overrides: studiesOverrides,
        disabled_features: ["use_localstorage_for_settings"],
        enabled_features: ["timeframes_toolbar"], // optional toolbar
        studies: ["STD;EMA"],
          overrides: {
    "mainSeriesProperties.showCountdown": true, // shows countdown timer
    "scalesProperties.showSeriesLastValue": true,
    "paneProperties.bottomMargin": 20, // space for timeline
    "timeScale.rightOffset": 10, // offset on right
    "timeScale.barSpacing": 20, // spacing between bars
    "timeScale.fixRightEdge": false, // allow scrolling
    "timeScale.visible": true, // ensure time axis visible
    "timeScale.secondsVisible": true, // show seconds for intraday charts
  },
      };

      const tv = new widget(widgetOptions);

      tv.onChartReady(() => {
        const chart = tv.chart();

      });

      setTvWidget(tv);
    };


    initChart();
    
    return () => {
      if (tvWidget) tvWidget.remove();
    };
  }, [data]);


 return (
  <div>
    {/* Chart Container */}
    <div id={containerId} className="TVChartContainer" />
  </div>
);


};

export default Chart;

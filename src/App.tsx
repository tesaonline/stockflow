// @ts-nocheck
import { useState, useMemo, useEffect, useRef, useCallback } from "react";
import * as ChartJS from "chart.js";
const { Chart, LineController, LineElement, PointElement, LinearScale, CategoryScale, Filler, Legend, Tooltip } = ChartJS;
Chart.register(LineController, LineElement, PointElement, LinearScale, CategoryScale, Filler, Legend, Tooltip);

const TODAY = new Date(); TODAY.setHours(0,0,0,0);
const MONTHS = ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];
const currentMonth = TODAY.getMonth();
const TABS = ["Dashboard","PO List","Shipping Board","Forecasting","Suggested Orders","Monthly Velocity","PO Payments","Reports"];
const SHIP_STATUSES = ["Pending","Booked","In Transit","Arrived"];
const STATUS_COLOR = { Pending:"#6b7280", Booked:"#3b82f6", "In Transit":"#f59e0b", Arrived:"#10b981" };
// Reserved WH brand colors — used exclusively for A2BE (East=Blue) / A2BW (West=Orange)
const WH_COLOR    = { east:"#1d6ef5", west:"#f97316" };
const WH_COLOR_BG = { east:"#0d1f4a", west:"#2d1500" };

// ─── Seed Data ────────────────────────────────────────────────────────────────
const EMPTY_PRODUCT = {
  name:"",sku:"",asin:"",fnsku:"",sellPrice:0,notes:"",
  unitsWH:{east:0,west:0},whRatio:{east:60,west:40},prodDays:33,shipDays:42,maxDOS:120,minDOS:90,moq:0,upc:3,
  pricePerUnit:0,qtyPerCarton:0,cartonNetWeight:0,cartonGrossWeight:0,
  unitLength:0,unitWidth:0,unitHeight:0,cartonLength:0,cartonWidth:0,cartonHeight:0,
  vel:[0,0,0,0,0,0,0,0,0,0,0,0],
  velEast:[0,0,0,0,0,0,0,0,0,0,0,0],
  velWest:[0,0,0,0,0,0,0,0,0,0,0,0],
};
const PRODUCTS_SEED = [{"moq":0,"sku":"V4-02-TRAVEL-TOWEL-MED-BLK","upc":2,"vel":[4.16,4.96,4.94,5.07,6.81,7.03,6.55,5.68,4.4,4.48,5.63,5.68],"asin":"","name":"Travel Towel - Black Medium","fnsku":"","notes":"","maxDOS":120,"minDOS":90,"dimUnit":"cm","unitsWH":{"east":320,"west":310},"velEast":[2.08,2.48,2.47,2.54,3.4,3.52,3.27,2.84,2.2,2.24,2.81,2.84],"velWest":[2.08,2.48,2.47,2.54,3.4,3.52,3.27,2.84,2.2,2.24,2.81,2.84],"whRatio":{"east":50,"west":50},"prodDays":31,"shipDays":35,"sellPrice":"9.99","unitWidth":0,"unitHeight":0,"unitLength":0,"cartonWidth":0,"cartonHeight":0,"cartonLength":0,"pricePerUnit":"1.58","qtyPerCarton":80,"cartonNetWeight":0,"cartonGrossWeight":0},{"moq":0,"sku":"V4-03-TRAVEL-TOWEL-MED-4PACK-A","upc":2,"vel":[2.94,3.61,4.03,3.53,4.77,4.93,4.58,3.97,3.07,3.13,3.97,3.97],"asin":"","name":"Travel Towel - 4 Pack Multicolor Medium","fnsku":"","notes":"China WH stock: 250","maxDOS":120,"minDOS":90,"dimUnit":"cm","unitsWH":{"east":160,"west":249},"velEast":[1.47,1.8,2.02,1.76,2.38,2.46,2.29,1.99,1.53,1.56,1.99,1.99],"velWest":[1.47,1.8,2.02,1.76,2.38,2.46,2.29,1.99,1.53,1.56,1.99,1.99],"whRatio":{"east":50,"west":50},"prodDays":90,"shipDays":10,"sellPrice":"24.95","unitWidth":0,"unitHeight":0,"unitLength":0,"cartonWidth":0,"cartonHeight":0,"cartonLength":0,"pricePerUnit":"3.95","qtyPerCarton":20,"cartonNetWeight":0,"cartonGrossWeight":0},{"moq":0,"sku":"V4-02-BEACHTOWEL-XL-SKYLIMIT","upc":2,"vel":[2.52,2.46,4.94,2.83,3.32,3.73,2.58,1.9,1.77,1.13,2.27,3.03],"asin":"","name":"Beach Towel - Sky's The Limit","fnsku":"","notes":"","maxDOS":120,"minDOS":90,"dimUnit":"cm","unitsWH":{"east":180,"west":166},"velEast":[1.26,1.23,2.47,1.42,1.66,1.86,1.29,0.95,0.89,0.56,1.14,1.51],"velWest":[1.26,1.23,2.47,1.42,1.66,1.86,1.29,0.95,0.89,0.56,1.14,1.51],"whRatio":{"east":50,"west":50},"prodDays":46,"shipDays":35,"sellPrice":"21.95","unitWidth":0,"unitHeight":0,"unitLength":0,"cartonWidth":0,"cartonHeight":0,"cartonLength":0,"pricePerUnit":"4.05","qtyPerCarton":36,"cartonNetWeight":0,"cartonGrossWeight":0},{"moq":0,"sku":"V4-02-TRAVEL-TOWEL-XL-BLK","upc":2,"vel":[2.26,2.21,2.42,2.73,3.68,3.8,3.52,3.06,2.37,2.42,3.07,3.06],"asin":"","name":"Travel Towel - Black Extra Large","fnsku":"","notes":"China WH stock: 320","maxDOS":120,"minDOS":90,"dimUnit":"cm","unitsWH":{"east":120,"west":153},"velEast":[1.13,1.1,1.21,1.36,1.84,1.9,1.76,1.53,1.19,1.21,1.53,1.53],"velWest":[1.13,1.1,1.21,1.36,1.84,1.9,1.76,1.53,1.19,1.21,1.53,1.53],"whRatio":{"east":50,"west":50},"prodDays":31,"shipDays":35,"sellPrice":"16.95","unitWidth":0,"unitHeight":0,"unitLength":0,"cartonWidth":0,"cartonHeight":0,"cartonLength":0,"pricePerUnit":"2.8","qtyPerCarton":40,"cartonNetWeight":0,"cartonGrossWeight":0},{"moq":0,"sku":"V4-02-BEACHTOWEL-XL-NAVYTURTLE","upc":2,"vel":[2.42,1.54,4.9,1.2,2.1,3.43,2.42,1.77,0.73,0.58,2.73,3.68],"asin":"","name":"Beach Towel - Navy Turtle","fnsku":"","notes":"China WH stock: 432","maxDOS":120,"minDOS":90,"dimUnit":"cm","unitsWH":{"east":72,"west":36},"velEast":[1.21,0.77,2.45,0.6,1.05,1.72,1.21,0.89,0.36,0.29,1.36,1.84],"velWest":[1.21,0.77,2.45,0.6,1.05,1.72,1.21,0.89,0.36,0.29,1.36,1.84],"whRatio":{"east":50,"west":50},"prodDays":46,"shipDays":35,"sellPrice":"21.95","unitWidth":0,"unitHeight":0,"unitLength":0,"cartonWidth":0,"cartonHeight":0,"cartonLength":0,"pricePerUnit":"4.05","qtyPerCarton":36,"cartonNetWeight":0,"cartonGrossWeight":0},{"moq":0,"sku":"V4-03-TRAVEL-TOWEL-LG-4PACK-A","upc":2,"vel":[2.06,1.71,2.45,2.5,3.42,3.5,3.26,2.84,2.2,2.23,2.83,2.84],"asin":"","name":"Travel Towel - 4 Pack Multicolor Large","fnsku":"","notes":"China WH stock: 230","maxDOS":120,"minDOS":90,"dimUnit":"cm","unitsWH":{"east":200,"west":112},"velEast":[1.03,0.85,1.23,1.25,1.71,1.75,1.63,1.42,1.1,1.11,1.42,1.42],"velWest":[1.03,0.85,1.23,1.25,1.71,1.75,1.63,1.42,1.1,1.11,1.42,1.42],"whRatio":{"east":50,"west":50},"prodDays":90,"shipDays":10,"sellPrice":"36.95","unitWidth":0,"unitHeight":0,"unitLength":0,"cartonWidth":0,"cartonHeight":0,"cartonLength":0,"pricePerUnit":"7.55","qtyPerCarton":10,"cartonNetWeight":0,"cartonGrossWeight":0},{"moq":0,"sku":"V4-02-TRAVEL-TOWEL-LG-BLK","upc":2,"vel":[1.87,1.82,1.74,2.27,3.06,3.13,2.97,2.55,1.97,2.03,2.53,2.55],"asin":"","name":"Travel Towel - Black Large","fnsku":"","notes":"China WH stock: 50","maxDOS":120,"minDOS":90,"dimUnit":"cm","unitsWH":{"east":250,"west":168},"velEast":[0.94,0.91,0.87,1.14,1.53,1.56,1.49,1.27,0.98,1.01,1.26,1.27],"velWest":[0.94,0.91,0.87,1.14,1.53,1.56,1.49,1.27,0.98,1.01,1.26,1.27],"whRatio":{"east":50,"west":50},"prodDays":31,"shipDays":35,"sellPrice":"14.95","unitWidth":0,"unitHeight":0,"unitLength":0,"cartonWidth":0,"cartonHeight":0,"cartonLength":0,"pricePerUnit":"2.5","qtyPerCarton":50,"cartonNetWeight":0,"cartonGrossWeight":0},{"moq":0,"sku":"V4-02-BEACHTOWEL-XL-PURPLEMANDALA","upc":2,"vel":[1.29,1.71,3.35,2.0,2.35,2.67,1.84,1.35,0.73,1.03,1.3,1.97],"asin":"","name":"Beach Towel - Purple Mandala","fnsku":"","notes":"China WH stock: 72","maxDOS":120,"minDOS":90,"dimUnit":"cm","unitsWH":{"east":72,"west":111},"velEast":[0.65,0.85,1.68,1.0,1.18,1.33,0.92,0.68,0.36,0.52,0.65,0.98],"velWest":[0.65,0.85,1.68,1.0,1.18,1.33,0.92,0.68,0.36,0.52,0.65,0.98],"whRatio":{"east":50,"west":50},"prodDays":46,"shipDays":35,"sellPrice":"21.95","unitWidth":0,"unitHeight":0,"unitLength":0,"cartonWidth":0,"cartonHeight":0,"cartonLength":0,"pricePerUnit":"4.05","qtyPerCarton":36,"cartonNetWeight":0,"cartonGrossWeight":0},{"moq":0,"sku":"V4-02-BEACHTOWEL-XL-WATERMELON","upc":2,"vel":[1.48,1.71,4.39,1.97,1.58,2.6,0.94,1.35,0.87,1.1,1.63,1.71],"asin":"","name":"Beach Towel - Watermelon","fnsku":"","notes":"China WH stock: 108","maxDOS":120,"minDOS":90,"dimUnit":"cm","unitsWH":{"east":36,"west":59},"velEast":[0.74,0.85,2.19,0.98,0.79,1.3,0.47,0.68,0.43,0.55,0.81,0.85],"velWest":[0.74,0.85,2.19,0.98,0.79,1.3,0.47,0.68,0.43,0.55,0.81,0.85],"whRatio":{"east":50,"west":50},"prodDays":46,"shipDays":35,"sellPrice":"21.95","unitWidth":0,"unitHeight":0,"unitLength":0,"cartonWidth":0,"cartonHeight":0,"cartonLength":0,"pricePerUnit":"4.05","qtyPerCarton":36,"cartonNetWeight":0,"cartonGrossWeight":0},{"moq":0,"sku":"V4-03-TRAVEL-TOWEL-XL-4PACK-A","upc":2,"vel":[1.58,1.32,2.13,1.93,2.58,2.7,2.52,2.13,1.67,1.71,2.17,2.16],"asin":"","name":"Travel Towel - 4 Pack Multicolor Extra Large","fnsku":"","notes":"China WH stock: 150","maxDOS":120,"minDOS":90,"dimUnit":"cm","unitsWH":{"east":50,"west":122},"velEast":[0.79,0.66,1.06,0.96,1.29,1.35,1.26,1.06,0.83,0.85,1.08,1.08],"velWest":[0.79,0.66,1.06,0.96,1.29,1.35,1.26,1.06,0.83,0.85,1.08,1.08],"whRatio":{"east":50,"west":50},"prodDays":90,"shipDays":10,"sellPrice":"39.95","unitWidth":0,"unitHeight":0,"unitLength":0,"cartonWidth":0,"cartonHeight":0,"cartonLength":0,"pricePerUnit":"8.6","qtyPerCarton":10,"cartonNetWeight":0,"cartonGrossWeight":0},{"moq":0,"sku":"V4-02-BEACHTOWEL-XL-BOHEMIANSUMMER","upc":2,"vel":[1.61,1.68,1.74,1.67,1.97,2.2,1.52,1.13,1.0,0.94,1.23,1.77],"asin":"","name":"Beach Towel - Bohemian Summer","fnsku":"","notes":"China WH stock: 360","maxDOS":120,"minDOS":90,"dimUnit":"cm","unitsWH":{"east":0,"west":138},"velEast":[0.81,0.84,0.87,0.83,0.98,1.1,0.76,0.56,0.5,0.47,0.61,0.89],"velWest":[0.81,0.84,0.87,0.83,0.98,1.1,0.76,0.56,0.5,0.47,0.61,0.89],"whRatio":{"east":50,"west":50},"prodDays":46,"shipDays":35,"sellPrice":"21.95","unitWidth":0,"unitHeight":0,"unitLength":0,"cartonWidth":0,"cartonHeight":0,"cartonLength":0,"pricePerUnit":"4.05","qtyPerCarton":36,"cartonNetWeight":0,"cartonGrossWeight":0},{"moq":0,"sku":"V4-02-TRAVEL-TOWEL-MED-GRN","upc":2,"vel":[1.29,1.61,1.58,1.57,2.1,2.2,2.03,1.77,1.37,1.42,1.73,1.77],"asin":"","name":"Travel Towel - Army Green Medium","fnsku":"","notes":"China WH stock: 240","maxDOS":120,"minDOS":90,"dimUnit":"cm","unitsWH":{"east":80,"west":163},"velEast":[0.65,0.81,0.79,0.79,1.05,1.1,1.01,0.89,0.69,0.71,0.86,0.89],"velWest":[0.65,0.81,0.79,0.79,1.05,1.1,1.01,0.89,0.69,0.71,0.86,0.89],"whRatio":{"east":50,"west":50},"prodDays":31,"shipDays":35,"sellPrice":"9.99","unitWidth":0,"unitHeight":0,"unitLength":0,"cartonWidth":0,"cartonHeight":0,"cartonLength":0,"pricePerUnit":"1.58","qtyPerCarton":80,"cartonNetWeight":0,"cartonGrossWeight":0},{"moq":0,"sku":"V4-1-BEACHTOWEL-XL-DARKBLUE","upc":2,"vel":[0.58,1.21,2.26,1.5,1.35,2.0,1.42,1.03,0.9,0.65,0.7,1.55],"asin":"","name":"Beach Towel - XL Dark Blue","fnsku":"","notes":"China WH stock: 144","maxDOS":120,"minDOS":90,"dimUnit":"cm","unitsWH":{"east":108,"west":50},"velEast":[0.29,0.6,1.13,0.75,0.68,1.0,0.71,0.52,0.45,0.33,0.35,0.78],"velWest":[0.29,0.6,1.13,0.75,0.68,1.0,0.71,0.52,0.45,0.33,0.35,0.78],"whRatio":{"east":50,"west":50},"prodDays":46,"shipDays":35,"sellPrice":"21.95","unitWidth":0,"unitHeight":0,"unitLength":0,"cartonWidth":0,"cartonHeight":0,"cartonLength":0,"pricePerUnit":"4.05","qtyPerCarton":36,"cartonNetWeight":0,"cartonGrossWeight":0},{"moq":0,"sku":"V4-02-BEACHTOWEL-XL-OCEANMANDALA","upc":2,"vel":[1.06,1.07,1.61,0.63,1.03,1.7,1.19,0.87,0.73,0.55,0.5,1.61],"asin":"","name":"Beach Towel - Ocean Mandala","fnsku":"","notes":"China WH stock: 288","maxDOS":120,"minDOS":90,"dimUnit":"cm","unitsWH":{"east":108,"west":19},"velEast":[0.53,0.54,0.81,0.32,0.52,0.85,0.59,0.43,0.36,0.28,0.25,0.81],"velWest":[0.53,0.54,0.81,0.32,0.52,0.85,0.59,0.43,0.36,0.28,0.25,0.81],"whRatio":{"east":50,"west":50},"prodDays":46,"shipDays":35,"sellPrice":"21.95","unitWidth":0,"unitHeight":0,"unitLength":0,"cartonWidth":0,"cartonHeight":0,"cartonLength":0,"pricePerUnit":"4.05","qtyPerCarton":36,"cartonNetWeight":0,"cartonGrossWeight":0},{"moq":0,"sku":"V4-02-BEACHTOWEL-XL-HIBISCUS","upc":2,"vel":[0.42,0.79,2.0,1.27,1.06,1.7,1.16,0.87,0.77,0.35,0.83,1.94],"asin":"","name":"Beach Towel - Hibiscus","fnsku":"","notes":"China WH stock: 360","maxDOS":120,"minDOS":90,"dimUnit":"cm","unitsWH":{"east":0,"west":40},"velEast":[0.21,0.4,1.0,0.64,0.53,0.85,0.58,0.43,0.39,0.17,0.41,0.97],"velWest":[0.21,0.4,1.0,0.64,0.53,0.85,0.58,0.43,0.39,0.17,0.41,0.97],"whRatio":{"east":50,"west":50},"prodDays":46,"shipDays":35,"sellPrice":"21.95","unitWidth":0,"unitHeight":0,"unitLength":0,"cartonWidth":0,"cartonHeight":0,"cartonLength":0,"pricePerUnit":"4.05","qtyPerCarton":36,"cartonNetWeight":0,"cartonGrossWeight":0},{"moq":0,"sku":"V4-02-BEACHTOWEL-XL-BLUELAGOON","upc":2,"vel":[1.23,1.29,2.55,1.2,1.42,1.6,1.13,0.81,0,0.13,0.97,2.13],"asin":"","name":"Beach Towel - Blue Lagoon","fnsku":"","notes":"China WH stock: 288","maxDOS":120,"minDOS":90,"dimUnit":"cm","unitsWH":{"east":0,"west":56},"velEast":[0.61,0.65,1.27,0.6,0.71,0.8,0.56,0.41,0.0,0.07,0.48,1.06],"velWest":[0.61,0.65,1.27,0.6,0.71,0.8,0.56,0.41,0.0,0.07,0.48,1.06],"whRatio":{"east":50,"west":50},"prodDays":46,"shipDays":35,"sellPrice":"21.95","unitWidth":0,"unitHeight":0,"unitLength":0,"cartonWidth":0,"cartonHeight":0,"cartonLength":0,"pricePerUnit":"4.05","qtyPerCarton":36,"cartonNetWeight":0,"cartonGrossWeight":0},{"moq":0,"sku":"V4-02-BEACHTOWEL-XL-BLUEMANDALA","upc":2,"vel":[0.65,0.86,1.42,1.17,1.39,1.57,1.06,0.81,0.53,0.61,0.83,0.97],"asin":"","name":"Beach Towel - Blue Mandala","fnsku":"","notes":"China WH stock: 360","maxDOS":120,"minDOS":90,"dimUnit":"cm","unitsWH":{"east":0,"west":39},"velEast":[0.33,0.43,0.71,0.58,0.69,0.79,0.53,0.41,0.27,0.3,0.41,0.48],"velWest":[0.33,0.43,0.71,0.58,0.69,0.79,0.53,0.41,0.27,0.3,0.41,0.48],"whRatio":{"east":50,"west":50},"prodDays":46,"shipDays":35,"sellPrice":"21.95","unitWidth":0,"unitHeight":0,"unitLength":0,"cartonWidth":0,"cartonHeight":0,"cartonLength":0,"pricePerUnit":"4.05","qtyPerCarton":36,"cartonNetWeight":0,"cartonGrossWeight":0},{"moq":0,"sku":"V4-02-TRAVEL-TOWEL-MED-LTGR","upc":2,"vel":[0.97,0.96,0.42,1.17,1.58,1.63,1.55,1.29,1.03,1.03,1.33,1.32],"asin":"","name":"Travel Towel - Light Gray Medium","fnsku":"","notes":"China WH stock: 80","maxDOS":120,"minDOS":90,"dimUnit":"cm","unitsWH":{"east":0,"west":156},"velEast":[0.48,0.48,0.21,0.58,0.79,0.81,0.78,0.65,0.52,0.52,0.67,0.66],"velWest":[0.48,0.48,0.21,0.58,0.79,0.81,0.78,0.65,0.52,0.52,0.67,0.66],"whRatio":{"east":50,"west":50},"prodDays":31,"shipDays":35,"sellPrice":"9.99","unitWidth":0,"unitHeight":0,"unitLength":0,"cartonWidth":0,"cartonHeight":0,"cartonLength":0,"pricePerUnit":"1.58","qtyPerCarton":80,"cartonNetWeight":0,"cartonGrossWeight":0},{"moq":0,"sku":"V4-02-BEACHTOWEL-XL-ORANGEMANDALA","upc":2,"vel":[1.1,1.21,1.58,0.93,0.94,1.5,1.06,0.77,0.6,0.58,0.83,0.9],"asin":"","name":"Beach Towel - Orange Mandala","fnsku":"","notes":"China WH stock: 252","maxDOS":120,"minDOS":90,"dimUnit":"cm","unitsWH":{"east":36,"west":28},"velEast":[0.55,0.6,0.79,0.47,0.47,0.75,0.53,0.39,0.3,0.29,0.41,0.45],"velWest":[0.55,0.6,0.79,0.47,0.47,0.75,0.53,0.39,0.3,0.29,0.41,0.45],"whRatio":{"east":50,"west":50},"prodDays":46,"shipDays":35,"sellPrice":"21.95","unitWidth":0,"unitHeight":0,"unitLength":0,"cartonWidth":0,"cartonHeight":0,"cartonLength":0,"pricePerUnit":"4.05","qtyPerCarton":36,"cartonNetWeight":0,"cartonGrossWeight":0},{"moq":0,"sku":"V4-02-TRAVEL-TOWEL-LG-GRN","upc":2,"vel":[0.94,1.07,1.71,1.1,1.52,1.57,1.45,1.26,1.0,0.97,1.27,1.26],"asin":"","name":"Travel Towel - Army Green Large","fnsku":"","notes":"China WH stock: 100","maxDOS":120,"minDOS":90,"dimUnit":"cm","unitsWH":{"east":100,"west":43},"velEast":[0.47,0.54,0.85,0.55,0.76,0.79,0.72,0.63,0.5,0.48,0.64,0.63],"velWest":[0.47,0.54,0.85,0.55,0.76,0.79,0.72,0.63,0.5,0.48,0.64,0.63],"whRatio":{"east":50,"west":50},"prodDays":31,"shipDays":35,"sellPrice":"14.95","unitWidth":0,"unitHeight":0,"unitLength":0,"cartonWidth":0,"cartonHeight":0,"cartonLength":0,"pricePerUnit":"2.5","qtyPerCarton":50,"cartonNetWeight":0,"cartonGrossWeight":0},{"moq":0,"sku":"V4-1-TT-LG-GRBL","upc":2,"vel":[0.9,0.57,1.16,1.07,1.48,1.53,1.42,1.23,0.97,0.97,1.23,1.23],"asin":"","name":"Travel Towel - Gray-Blue Large","fnsku":"","notes":"China WH stock: 240","maxDOS":120,"minDOS":90,"dimUnit":"cm","unitsWH":{"east":40,"west":54},"velEast":[0.45,0.28,0.58,0.54,0.74,0.77,0.71,0.61,0.48,0.48,0.61,0.61],"velWest":[0.45,0.28,0.58,0.54,0.74,0.77,0.71,0.61,0.48,0.48,0.61,0.61],"whRatio":{"east":50,"west":50},"prodDays":31,"shipDays":35,"sellPrice":"14.95","unitWidth":0,"unitHeight":0,"unitLength":0,"cartonWidth":0,"cartonHeight":0,"cartonLength":0,"pricePerUnit":"2.5","qtyPerCarton":40,"cartonNetWeight":0,"cartonGrossWeight":0},{"moq":0,"sku":"V4-02-BEACHTOWEL-XL-TURQFLAMINGO","upc":2,"vel":[0.45,0.86,1.35,0,0.87,1.43,1.03,0.74,0.5,0.45,0.6,1.03],"asin":"","name":"Beach Towel - Turquoise Flamingo","fnsku":"","notes":"China WH stock: 288","maxDOS":120,"minDOS":90,"dimUnit":"cm","unitsWH":{"east":108,"west":0},"velEast":[0.23,0.43,0.68,0.0,0.43,0.71,0.52,0.37,0.25,0.23,0.3,0.52],"velWest":[0.23,0.43,0.68,0.0,0.43,0.71,0.52,0.37,0.25,0.23,0.3,0.52],"whRatio":{"east":50,"west":50},"prodDays":46,"shipDays":35,"sellPrice":"21.95","unitWidth":0,"unitHeight":0,"unitLength":0,"cartonWidth":0,"cartonHeight":0,"cartonLength":0,"pricePerUnit":"4.05","qtyPerCarton":36,"cartonNetWeight":0,"cartonGrossWeight":0},{"moq":0,"sku":"V4-02-TRAVEL-TOWEL-XL-PUR","upc":2,"vel":[0.9,0.43,0.35,1.07,1.1,1.53,1.42,1.23,0.97,0.97,1.23,1.23],"asin":"","name":"Travel Towel - Purple Extra Large","fnsku":"","notes":"China WH stock: 200","maxDOS":120,"minDOS":90,"dimUnit":"cm","unitsWH":{"east":40,"west":35},"velEast":[0.45,0.21,0.17,0.54,0.55,0.77,0.71,0.61,0.48,0.48,0.61,0.61],"velWest":[0.45,0.21,0.17,0.54,0.55,0.77,0.71,0.61,0.48,0.48,0.61,0.61],"whRatio":{"east":50,"west":50},"prodDays":31,"shipDays":35,"sellPrice":"16.95","unitWidth":0,"unitHeight":0,"unitLength":0,"cartonWidth":0,"cartonHeight":0,"cartonLength":0,"pricePerUnit":"2.8","qtyPerCarton":40,"cartonNetWeight":0,"cartonGrossWeight":0},{"moq":0,"sku":"V4-1-TT-XL-BLPI","upc":2,"vel":[0.87,0.54,1.58,0.7,0.97,1.43,1.32,1.16,0.9,0.94,1.13,1.16],"asin":"","name":"Travel Towel - Blue-Pink XL","fnsku":"","notes":"China WH stock: 100","maxDOS":120,"minDOS":90,"dimUnit":"cm","unitsWH":{"east":100,"west":21},"velEast":[0.43,0.27,0.79,0.35,0.48,0.71,0.66,0.58,0.45,0.47,0.56,0.58],"velWest":[0.43,0.27,0.79,0.35,0.48,0.71,0.66,0.58,0.45,0.47,0.56,0.58],"whRatio":{"east":50,"west":50},"prodDays":31,"shipDays":35,"sellPrice":"16.95","unitWidth":0,"unitHeight":0,"unitLength":0,"cartonWidth":0,"cartonHeight":0,"cartonLength":0,"pricePerUnit":"2.8","qtyPerCarton":25,"cartonNetWeight":0,"cartonGrossWeight":0},{"moq":0,"sku":"V4-02-BEACHTOWEL-XL-RAINFORESTCOCKATOO","upc":2,"vel":[0.48,0.71,0.97,1.0,1.06,1.33,0.94,0.68,0.47,0.65,0.63,0.84],"asin":"","name":"Beach Towel - Rainforest Cockatoo","fnsku":"","notes":"China WH stock: 504","maxDOS":120,"minDOS":90,"dimUnit":"cm","unitsWH":{"east":36,"west":39},"velEast":[0.24,0.35,0.48,0.5,0.53,0.67,0.47,0.34,0.23,0.33,0.32,0.42],"velWest":[0.24,0.35,0.48,0.5,0.53,0.67,0.47,0.34,0.23,0.33,0.32,0.42],"whRatio":{"east":50,"west":50},"prodDays":46,"shipDays":35,"sellPrice":"21.95","unitWidth":0,"unitHeight":0,"unitLength":0,"cartonWidth":0,"cartonHeight":0,"cartonLength":0,"pricePerUnit":"4.05","qtyPerCarton":36,"cartonNetWeight":0,"cartonGrossWeight":0},{"moq":0,"sku":"V4-03-TRAVEL-TOWEL-XL-4PACK-B","upc":2,"vel":[0.84,0.75,1.1,0.97,1.35,1.4,1.29,1.13,0.87,0.87,1.1,1.13],"asin":"","name":"Travel Towel - 4 Pack Black Extra Large","fnsku":"","notes":"","maxDOS":120,"minDOS":90,"dimUnit":"cm","unitsWH":{"east":200,"west":62},"velEast":[0.42,0.38,0.55,0.48,0.68,0.7,0.65,0.56,0.43,0.43,0.55,0.56],"velWest":[0.42,0.38,0.55,0.48,0.68,0.7,0.65,0.56,0.43,0.43,0.55,0.56],"whRatio":{"east":50,"west":50},"prodDays":90,"shipDays":10,"sellPrice":"39.95","unitWidth":0,"unitHeight":0,"unitLength":0,"cartonWidth":0,"cartonHeight":0,"cartonLength":0,"pricePerUnit":"8.6","qtyPerCarton":10,"cartonNetWeight":0,"cartonGrossWeight":0},{"moq":0,"sku":"V4-1-BEACHTOWEL-XL-SKYBLUE","upc":2,"vel":[0.58,0.86,1.58,0.97,1.16,1.27,0.9,0.68,0.23,0.26,0.77,0.87],"asin":"","name":"Beach Towel - XL Sky Blue","fnsku":"","notes":"China WH stock: 72","maxDOS":120,"minDOS":90,"dimUnit":"cm","unitsWH":{"east":36,"west":43},"velEast":[0.29,0.43,0.79,0.48,0.58,0.64,0.45,0.34,0.12,0.13,0.39,0.43],"velWest":[0.29,0.43,0.79,0.48,0.58,0.64,0.45,0.34,0.12,0.13,0.39,0.43],"whRatio":{"east":50,"west":50},"prodDays":46,"shipDays":35,"sellPrice":"21.95","unitWidth":0,"unitHeight":0,"unitLength":0,"cartonWidth":0,"cartonHeight":0,"cartonLength":0,"pricePerUnit":"4.05","qtyPerCarton":36,"cartonNetWeight":0,"cartonGrossWeight":0},{"moq":0,"sku":"V4-02-TRAVEL-TOWEL-XL-DKGR","upc":2,"vel":[0.77,1.11,1.06,0.93,1.29,1.33,1.23,1.06,0.83,0.84,1.07,1.06],"asin":"","name":"Travel Towel - Charcoal Extra Large","fnsku":"","notes":"","maxDOS":120,"minDOS":90,"dimUnit":"cm","unitsWH":{"east":80,"west":14},"velEast":[0.39,0.56,0.53,0.47,0.65,0.67,0.61,0.53,0.41,0.42,0.54,0.53],"velWest":[0.39,0.56,0.53,0.47,0.65,0.67,0.61,0.53,0.41,0.42,0.54,0.53],"whRatio":{"east":50,"west":50},"prodDays":31,"shipDays":35,"sellPrice":"16.95","unitWidth":0,"unitHeight":0,"unitLength":0,"cartonWidth":0,"cartonHeight":0,"cartonLength":0,"pricePerUnit":"2.8","qtyPerCarton":40,"cartonNetWeight":0,"cartonGrossWeight":0},{"moq":0,"sku":"V4-1-TT-LG-BLPI","upc":2,"vel":[0.77,0.75,1.03,0.93,1.29,1.33,1.23,1.06,0.83,0.84,1.07,1.06],"asin":"","name":"Travel Towel - Blue-Pink Large","fnsku":"","notes":"","maxDOS":120,"minDOS":90,"dimUnit":"cm","unitsWH":{"east":0,"west":57},"velEast":[0.39,0.38,0.52,0.47,0.65,0.67,0.61,0.53,0.41,0.42,0.54,0.53],"velWest":[0.39,0.38,0.52,0.47,0.65,0.67,0.61,0.53,0.41,0.42,0.54,0.53],"whRatio":{"east":50,"west":50},"prodDays":31,"shipDays":35,"sellPrice":"14.95","unitWidth":0,"unitHeight":0,"unitLength":0,"cartonWidth":0,"cartonHeight":0,"cartonLength":0,"pricePerUnit":"2.5","qtyPerCarton":40,"cartonNetWeight":0,"cartonGrossWeight":0},{"moq":0,"sku":"V4-02-BEACHTOWEL-XL-STRIPEDTURTLE","upc":2,"vel":[0.77,0.57,0.9,0.93,1.1,1.23,0.84,0.65,0.3,0.39,0.5,0.61],"asin":"","name":"Beach Towel - Striped Turtle","fnsku":"","notes":"China WH stock: 216","maxDOS":120,"minDOS":90,"dimUnit":"cm","unitsWH":{"east":0,"west":95},"velEast":[0.39,0.28,0.45,0.47,0.55,0.61,0.42,0.33,0.15,0.2,0.25,0.3],"velWest":[0.39,0.28,0.45,0.47,0.55,0.61,0.42,0.33,0.15,0.2,0.25,0.3],"whRatio":{"east":50,"west":50},"prodDays":46,"shipDays":35,"sellPrice":"21.95","unitWidth":0,"unitHeight":0,"unitLength":0,"cartonWidth":0,"cartonHeight":0,"cartonLength":0,"pricePerUnit":"4.05","qtyPerCarton":36,"cartonNetWeight":0,"cartonGrossWeight":0},{"moq":0,"sku":"V4-1-TT-GR-GRBL","upc":2,"vel":[0.77,0.43,0.68,0.93,1.26,1.3,1.19,1.06,0.8,0.81,1.07,1.03],"asin":"","name":"Travel Towel - Gray-Blue XL","fnsku":"","notes":"China WH stock: 250","maxDOS":120,"minDOS":90,"dimUnit":"cm","unitsWH":{"east":0,"west":70},"velEast":[0.39,0.21,0.34,0.47,0.63,0.65,0.59,0.53,0.4,0.41,0.54,0.52],"velWest":[0.39,0.21,0.34,0.47,0.63,0.65,0.59,0.53,0.4,0.41,0.54,0.52],"whRatio":{"east":50,"west":50},"prodDays":31,"shipDays":35,"sellPrice":"16.95","unitWidth":0,"unitHeight":0,"unitLength":0,"cartonWidth":0,"cartonHeight":0,"cartonLength":0,"pricePerUnit":"2.8","qtyPerCarton":25,"cartonNetWeight":0,"cartonGrossWeight":0},{"moq":0,"sku":"V4-02-BEACHTOWEL-XL-NAVYFLAMINGO","upc":2,"vel":[0.52,1.07,0.94,0.87,1.03,1.17,0.71,0.58,0.3,0.42,0.73,1.16],"asin":"","name":"Beach Towel - Navy Flamingo","fnsku":"","notes":"","maxDOS":120,"minDOS":90,"dimUnit":"cm","unitsWH":{"east":0,"west":109},"velEast":[0.26,0.54,0.47,0.43,0.52,0.58,0.35,0.29,0.15,0.21,0.36,0.58],"velWest":[0.26,0.54,0.47,0.43,0.52,0.58,0.35,0.29,0.15,0.21,0.36,0.58],"whRatio":{"east":50,"west":50},"prodDays":46,"shipDays":35,"sellPrice":"21.95","unitWidth":0,"unitHeight":0,"unitLength":0,"cartonWidth":0,"cartonHeight":0,"cartonLength":0,"pricePerUnit":"4.05","qtyPerCarton":36,"cartonNetWeight":0,"cartonGrossWeight":0},{"moq":0,"sku":"V4-02-TRAVEL-TOWEL-XL-GRN","upc":2,"vel":[0.74,0.96,0.9,0.87,1.19,1.23,1.13,1.0,0.77,0.77,0.97,1.0],"asin":"","name":"Travel Towel - Army Green Extra Large","fnsku":"","notes":"China WH stock: 120","maxDOS":120,"minDOS":90,"dimUnit":"cm","unitsWH":{"east":80,"west":66},"velEast":[0.37,0.48,0.45,0.43,0.59,0.61,0.56,0.5,0.39,0.39,0.48,0.5],"velWest":[0.37,0.48,0.45,0.43,0.59,0.61,0.56,0.5,0.39,0.39,0.48,0.5],"whRatio":{"east":50,"west":50},"prodDays":31,"shipDays":35,"sellPrice":"16.95","unitWidth":0,"unitHeight":0,"unitLength":0,"cartonWidth":0,"cartonHeight":0,"cartonLength":0,"pricePerUnit":"2.8","qtyPerCarton":40,"cartonNetWeight":0,"cartonGrossWeight":0},{"moq":0,"sku":"V4-02-BEACHTOWEL-XL-NAVYCOCKATOO","upc":2,"vel":[0.65,0.89,1.26,0.87,1.0,1.13,0.81,0.58,0.2,0.42,0.87,0.48],"asin":"","name":"Beach Towel - Navy Cockatoo","fnsku":"","notes":"China WH stock: 396","maxDOS":120,"minDOS":90,"dimUnit":"cm","unitsWH":{"east":36,"west":52},"velEast":[0.33,0.45,0.63,0.43,0.5,0.56,0.41,0.29,0.1,0.21,0.43,0.24],"velWest":[0.33,0.45,0.63,0.43,0.5,0.56,0.41,0.29,0.1,0.21,0.43,0.24],"whRatio":{"east":50,"west":50},"prodDays":46,"shipDays":35,"sellPrice":"21.95","unitWidth":0,"unitHeight":0,"unitLength":0,"cartonWidth":0,"cartonHeight":0,"cartonLength":0,"pricePerUnit":"4.05","qtyPerCarton":36,"cartonNetWeight":0,"cartonGrossWeight":0},{"moq":0,"sku":"V4-1-TT-MED-BLPI","upc":2,"vel":[0.71,0.96,0.97,0.83,1.16,1.2,1.13,0.97,0.77,0.74,0.97,0.97],"asin":"","name":"Travel Towel - Blue-Pink Medium","fnsku":"","notes":"China WH stock: 140","maxDOS":120,"minDOS":90,"dimUnit":"cm","unitsWH":{"east":0,"west":119},"velEast":[0.35,0.48,0.48,0.41,0.58,0.6,0.56,0.48,0.39,0.37,0.48,0.48],"velWest":[0.35,0.48,0.48,0.41,0.58,0.6,0.56,0.48,0.39,0.37,0.48,0.48],"whRatio":{"east":50,"west":50},"prodDays":31,"shipDays":35,"sellPrice":"9.99","unitWidth":0,"unitHeight":0,"unitLength":0,"cartonWidth":0,"cartonHeight":0,"cartonLength":0,"pricePerUnit":"1.58","qtyPerCarton":70,"cartonNetWeight":0,"cartonGrossWeight":0},{"moq":0,"sku":"V4-1-TRAVEL-TOWEL-XL-NAVGR","upc":2,"vel":[0.71,0.43,0.94,0.83,1.13,1.2,1.1,0.94,0.73,0.74,0.93,0.97],"asin":"","name":"Travel Towel - Navy-Gray XL","fnsku":"","notes":"China WH stock: 275","maxDOS":120,"minDOS":90,"dimUnit":"cm","unitsWH":{"east":0,"west":34},"velEast":[0.35,0.21,0.47,0.41,0.56,0.6,0.55,0.47,0.36,0.37,0.47,0.48],"velWest":[0.35,0.21,0.47,0.41,0.56,0.6,0.55,0.47,0.36,0.37,0.47,0.48],"whRatio":{"east":50,"west":50},"prodDays":31,"shipDays":35,"sellPrice":"16.95","unitWidth":0,"unitHeight":0,"unitLength":0,"cartonWidth":0,"cartonHeight":0,"cartonLength":0,"pricePerUnit":"2.8","qtyPerCarton":25,"cartonNetWeight":0,"cartonGrossWeight":0},{"moq":0,"sku":"V4-02-BEACHTOWEL-XL-TURTLEBAY","upc":2,"vel":[0.48,0.54,1.26,0.8,0.84,1.07,0.77,0.55,0.3,0.48,0.4,0.61],"asin":"","name":"Beach Towel - Turtle Bay","fnsku":"","notes":"China WH stock: 144","maxDOS":120,"minDOS":90,"dimUnit":"cm","unitsWH":{"east":36,"west":30},"velEast":[0.24,0.27,0.63,0.4,0.42,0.54,0.39,0.28,0.15,0.24,0.2,0.3],"velWest":[0.24,0.27,0.63,0.4,0.42,0.54,0.39,0.28,0.15,0.24,0.2,0.3],"whRatio":{"east":50,"west":50},"prodDays":46,"shipDays":35,"sellPrice":"21.95","unitWidth":0,"unitHeight":0,"unitLength":0,"cartonWidth":0,"cartonHeight":0,"cartonLength":0,"pricePerUnit":"4.05","qtyPerCarton":36,"cartonNetWeight":0,"cartonGrossWeight":0},{"moq":0,"sku":"V4-02-BEACHTOWEL-XL-OCEANVIBE","upc":2,"vel":[0.39,1.36,0.48,0.03,0.26,1.07,0.74,0.55,0.4,0.23,0.47,0.74],"asin":"","name":"Beach Towel - Ocean Vibe","fnsku":"","notes":"","maxDOS":120,"minDOS":90,"dimUnit":"cm","unitsWH":{"east":0,"west":1},"velEast":[0.2,0.68,0.24,0.01,0.13,0.54,0.37,0.28,0.2,0.12,0.23,0.37],"velWest":[0.2,0.68,0.24,0.01,0.13,0.54,0.37,0.28,0.2,0.12,0.23,0.37],"whRatio":{"east":50,"west":50},"prodDays":46,"shipDays":35,"sellPrice":"21.95","unitWidth":0,"unitHeight":0,"unitLength":0,"cartonWidth":0,"cartonHeight":0,"cartonLength":0,"pricePerUnit":"4.05","qtyPerCarton":36,"cartonNetWeight":0,"cartonGrossWeight":0},{"moq":0,"sku":"V4-03-TRAVEL-TOWEL-MED-4PACK-B","upc":2,"vel":[0.61,0.57,0.65,0.73,1.03,1.07,1.0,0.87,0.67,0.65,0.87,0.87],"asin":"","name":"Travel Towel - 4 Pack Black Medium","fnsku":"","notes":"China WH stock: 80","maxDOS":120,"minDOS":90,"dimUnit":"cm","unitsWH":{"east":60,"west":70},"velEast":[0.3,0.28,0.33,0.36,0.52,0.54,0.5,0.43,0.34,0.33,0.43,0.43],"velWest":[0.3,0.28,0.33,0.36,0.52,0.54,0.5,0.43,0.34,0.33,0.43,0.43],"whRatio":{"east":50,"west":50},"prodDays":90,"shipDays":10,"sellPrice":"24.95","unitWidth":0,"unitHeight":0,"unitLength":0,"cartonWidth":0,"cartonHeight":0,"cartonLength":0,"pricePerUnit":"3.95","qtyPerCarton":20,"cartonNetWeight":0,"cartonGrossWeight":0},{"moq":0,"sku":"V4-02-TRAVEL-TOWEL-LG-BL","upc":2,"vel":[0.58,0.5,1.06,0.7,0.97,0.97,0.94,0.81,0.6,0.65,0.77,0.81],"asin":"","name":"Travel Towel - Blue Large","fnsku":"","notes":"China WH stock: 50","maxDOS":120,"minDOS":90,"dimUnit":"cm","unitsWH":{"east":0,"west":44},"velEast":[0.29,0.25,0.53,0.35,0.48,0.48,0.47,0.41,0.3,0.33,0.39,0.41],"velWest":[0.29,0.25,0.53,0.35,0.48,0.48,0.47,0.41,0.3,0.33,0.39,0.41],"whRatio":{"east":50,"west":50},"prodDays":31,"shipDays":35,"sellPrice":"14.95","unitWidth":0,"unitHeight":0,"unitLength":0,"cartonWidth":0,"cartonHeight":0,"cartonLength":0,"pricePerUnit":"2.5","qtyPerCarton":50,"cartonNetWeight":0,"cartonGrossWeight":0},{"moq":0,"sku":"V4-1-TT-LG-PIGR","upc":2,"vel":[0.58,0.61,0.52,0.67,0.94,0.93,0.9,0.74,0.6,0.61,0.73,0.77],"asin":"","name":"Travel Towel - Pink-Gray Large","fnsku":"","notes":"China WH stock: 160","maxDOS":120,"minDOS":90,"dimUnit":"cm","unitsWH":{"east":0,"west":16},"velEast":[0.29,0.3,0.26,0.34,0.47,0.47,0.45,0.37,0.3,0.3,0.36,0.39],"velWest":[0.29,0.3,0.26,0.34,0.47,0.47,0.45,0.37,0.3,0.3,0.36,0.39],"whRatio":{"east":50,"west":50},"prodDays":31,"shipDays":35,"sellPrice":"14.95","unitWidth":0,"unitHeight":0,"unitLength":0,"cartonWidth":0,"cartonHeight":0,"cartonLength":0,"pricePerUnit":"2.5","qtyPerCarton":40,"cartonNetWeight":0,"cartonGrossWeight":0},{"moq":0,"sku":"V4-1-TT-MED-GRBL","upc":2,"vel":[0.58,0.29,0.58,0.67,0.94,0.93,0.9,0.74,0.6,0.61,0.73,0.77],"asin":"","name":"Travel Towel - Gray-Blue Medium","fnsku":"","notes":"China WH stock: 350","maxDOS":120,"minDOS":90,"dimUnit":"cm","unitsWH":{"east":0,"west":74},"velEast":[0.29,0.14,0.29,0.34,0.47,0.47,0.45,0.37,0.3,0.3,0.36,0.39],"velWest":[0.29,0.14,0.29,0.34,0.47,0.47,0.45,0.37,0.3,0.3,0.36,0.39],"whRatio":{"east":50,"west":50},"prodDays":31,"shipDays":35,"sellPrice":"9.99","unitWidth":0,"unitHeight":0,"unitLength":0,"cartonWidth":0,"cartonHeight":0,"cartonLength":0,"pricePerUnit":"1.58","qtyPerCarton":70,"cartonNetWeight":0,"cartonGrossWeight":0},{"moq":0,"sku":"V4-02-TRAVEL-TOWEL-MED-NVY","upc":2,"vel":[0.52,0.5,0.45,0.63,0.71,0.9,0.84,0.71,0.57,0.55,0.7,0.74],"asin":"","name":"Travel Towel - Navy Blue Medium","fnsku":"","notes":"China WH stock: 80","maxDOS":120,"minDOS":90,"dimUnit":"cm","unitsWH":{"east":80,"west":23},"velEast":[0.26,0.25,0.23,0.32,0.35,0.45,0.42,0.35,0.28,0.28,0.35,0.37],"velWest":[0.26,0.25,0.23,0.32,0.35,0.45,0.42,0.35,0.28,0.28,0.35,0.37],"whRatio":{"east":50,"west":50},"prodDays":31,"shipDays":35,"sellPrice":"9.99","unitWidth":0,"unitHeight":0,"unitLength":0,"cartonWidth":0,"cartonHeight":0,"cartonLength":0,"pricePerUnit":"1.58","qtyPerCarton":80,"cartonNetWeight":0,"cartonGrossWeight":0},{"moq":0,"sku":"V4-02-TRAVEL-TOWEL-LG-DKGR","upc":2,"vel":[0.52,0.5,0.48,0.6,0.81,0.83,0.77,0.68,0.53,0.52,0.67,0.68],"asin":"","name":"Travel Towel - Charcoal Large","fnsku":"","notes":"China WH stock: 100","maxDOS":120,"minDOS":90,"dimUnit":"cm","unitsWH":{"east":0,"west":73},"velEast":[0.26,0.25,0.24,0.3,0.41,0.41,0.39,0.34,0.27,0.26,0.34,0.34],"velWest":[0.26,0.25,0.24,0.3,0.41,0.41,0.39,0.34,0.27,0.26,0.34,0.34],"whRatio":{"east":50,"west":50},"prodDays":31,"shipDays":35,"sellPrice":"14.95","unitWidth":0,"unitHeight":0,"unitLength":0,"cartonWidth":0,"cartonHeight":0,"cartonLength":0,"pricePerUnit":"2.5","qtyPerCarton":50,"cartonNetWeight":0,"cartonGrossWeight":0},{"moq":0,"sku":"V4-02-TRAVEL-TOWEL-MED-DKGR","upc":2,"vel":[0.48,0.54,0.84,0.57,0.77,0.83,0.74,0.68,0.5,0.52,0.67,0.65],"asin":"","name":"Travel Towel - Charcoal Medium","fnsku":"","notes":"China WH stock: 80","maxDOS":120,"minDOS":90,"dimUnit":"cm","unitsWH":{"east":80,"west":52},"velEast":[0.24,0.27,0.42,0.28,0.39,0.41,0.37,0.34,0.25,0.26,0.34,0.33],"velWest":[0.24,0.27,0.42,0.28,0.39,0.41,0.37,0.34,0.25,0.26,0.34,0.33],"whRatio":{"east":50,"west":50},"prodDays":31,"shipDays":35,"sellPrice":"9.99","unitWidth":0,"unitHeight":0,"unitLength":0,"cartonWidth":0,"cartonHeight":0,"cartonLength":0,"pricePerUnit":"1.58","qtyPerCarton":80,"cartonNetWeight":0,"cartonGrossWeight":0},{"moq":0,"sku":"V4-02-TRAVEL-TOWEL-XL-OR","upc":2,"vel":[0.48,0.43,1.39,0.53,0.77,0.77,0.71,0.65,0.47,0.48,0.63,0.61],"asin":"","name":"Travel Towel - Orange Extra Large","fnsku":"","notes":"China WH stock: 240","maxDOS":120,"minDOS":90,"dimUnit":"cm","unitsWH":{"east":80,"west":47},"velEast":[0.24,0.21,0.69,0.27,0.39,0.39,0.35,0.33,0.23,0.24,0.32,0.3],"velWest":[0.24,0.21,0.69,0.27,0.39,0.39,0.35,0.33,0.23,0.24,0.32,0.3],"whRatio":{"east":50,"west":50},"prodDays":31,"shipDays":35,"sellPrice":"16.95","unitWidth":0,"unitHeight":0,"unitLength":0,"cartonWidth":0,"cartonHeight":0,"cartonLength":0,"pricePerUnit":"2.8","qtyPerCarton":40,"cartonNetWeight":0,"cartonGrossWeight":0},{"moq":0,"sku":"V4-02-TRAVEL-TOWEL-LG-LTGR","upc":2,"vel":[0.45,0.43,0.35,0.53,0.74,0.77,0.71,0.61,0.47,0.52,0.6,0.61],"asin":"","name":"Travel Towel - Light Gray Large","fnsku":"","notes":"China WH stock: 200","maxDOS":120,"minDOS":90,"dimUnit":"cm","unitsWH":{"east":0,"west":58},"velEast":[0.23,0.21,0.17,0.27,0.37,0.39,0.35,0.3,0.23,0.26,0.3,0.3],"velWest":[0.23,0.21,0.17,0.27,0.37,0.39,0.35,0.3,0.23,0.26,0.3,0.3],"whRatio":{"east":50,"west":50},"prodDays":31,"shipDays":35,"sellPrice":"14.95","unitWidth":0,"unitHeight":0,"unitLength":0,"cartonWidth":0,"cartonHeight":0,"cartonLength":0,"pricePerUnit":"2.5","qtyPerCarton":50,"cartonNetWeight":0,"cartonGrossWeight":0},{"moq":0,"sku":"V4-03-TRAVEL-TOWEL-LG-4PACK-B","upc":2,"vel":[0.45,0.57,0.42,0.53,0.71,0.77,0.71,0.58,0.5,0.45,0.6,0.61],"asin":"","name":"Travel Towel - 4 Pack Black Large","fnsku":"","notes":"China WH stock: 120","maxDOS":120,"minDOS":90,"dimUnit":"cm","unitsWH":{"east":80,"west":40},"velEast":[0.23,0.28,0.21,0.27,0.35,0.39,0.35,0.29,0.25,0.23,0.3,0.3],"velWest":[0.23,0.28,0.21,0.27,0.35,0.39,0.35,0.29,0.25,0.23,0.3,0.3],"whRatio":{"east":50,"west":50},"prodDays":90,"shipDays":10,"sellPrice":"36.95","unitWidth":0,"unitHeight":0,"unitLength":0,"cartonWidth":0,"cartonHeight":0,"cartonLength":0,"pricePerUnit":"7.55","qtyPerCarton":10,"cartonNetWeight":0,"cartonGrossWeight":0},{"moq":0,"sku":"V4-02-BEACHTOWEL-XL-TURQTURTLE","upc":2,"vel":[0.42,0.21,0.9,0.5,0.61,0.7,0.48,0.35,0.17,0.1,0.37,0.58],"asin":"","name":"Beach Towel - Turquoise Turtle","fnsku":"","notes":"China WH stock: 432","maxDOS":120,"minDOS":90,"dimUnit":"cm","unitsWH":{"east":0,"west":35},"velEast":[0.21,0.1,0.45,0.25,0.3,0.35,0.24,0.17,0.09,0.05,0.18,0.29],"velWest":[0.21,0.1,0.45,0.25,0.3,0.35,0.24,0.17,0.09,0.05,0.18,0.29],"whRatio":{"east":50,"west":50},"prodDays":46,"shipDays":35,"sellPrice":"21.95","unitWidth":0,"unitHeight":0,"unitLength":0,"cartonWidth":0,"cartonHeight":0,"cartonLength":0,"pricePerUnit":"4.05","qtyPerCarton":36,"cartonNetWeight":0,"cartonGrossWeight":0},{"moq":0,"sku":"V4-02-BEACHTOWEL-XL-STRIPEDSTARFISH","upc":2,"vel":[0.48,0.39,0.68,0.5,0.61,0.7,0.48,0.35,0.13,0.29,0.3,0.52],"asin":"","name":"Beach Towel - Striped Starfish","fnsku":"","notes":"China WH stock: 108","maxDOS":120,"minDOS":90,"dimUnit":"cm","unitsWH":{"east":72,"west":65},"velEast":[0.24,0.2,0.34,0.25,0.3,0.35,0.24,0.17,0.07,0.14,0.15,0.26],"velWest":[0.24,0.2,0.34,0.25,0.3,0.35,0.24,0.17,0.07,0.14,0.15,0.26],"whRatio":{"east":50,"west":50},"prodDays":46,"shipDays":35,"sellPrice":"21.95","unitWidth":0,"unitHeight":0,"unitLength":0,"cartonWidth":0,"cartonHeight":0,"cartonLength":0,"pricePerUnit":"4.05","qtyPerCarton":36,"cartonNetWeight":0,"cartonGrossWeight":0},{"moq":0,"sku":"V4-02-TRAVEL-TOWEL-MED-BL","upc":2,"vel":[0.42,0.39,0.61,0.5,0.68,0.73,0.65,0.58,0.47,0.45,0.57,0.58],"asin":"","name":"Travel Towel - Blue Medium","fnsku":"","notes":"China WH stock: 160","maxDOS":120,"minDOS":90,"dimUnit":"cm","unitsWH":{"east":80,"west":27},"velEast":[0.21,0.2,0.3,0.25,0.34,0.36,0.33,0.29,0.23,0.23,0.28,0.29],"velWest":[0.21,0.2,0.3,0.25,0.34,0.36,0.33,0.29,0.23,0.23,0.28,0.29],"whRatio":{"east":50,"west":50},"prodDays":31,"shipDays":35,"sellPrice":"9.99","unitWidth":0,"unitHeight":0,"unitLength":0,"cartonWidth":0,"cartonHeight":0,"cartonLength":0,"pricePerUnit":"1.58","qtyPerCarton":80,"cartonNetWeight":0,"cartonGrossWeight":0},{"moq":0,"sku":"V4-02-TRAVEL-TOWEL-MED-OR","upc":2,"vel":[0.42,0.36,0.48,0.5,0.68,0.7,0.65,0.58,0.43,0.45,0.53,0.58],"asin":"","name":"Travel Towel - Orange Medium","fnsku":"","notes":"China WH stock: 240","maxDOS":120,"minDOS":90,"dimUnit":"cm","unitsWH":{"east":160,"west":89},"velEast":[0.21,0.18,0.24,0.25,0.34,0.35,0.33,0.29,0.21,0.23,0.27,0.29],"velWest":[0.21,0.18,0.24,0.25,0.34,0.35,0.33,0.29,0.21,0.23,0.27,0.29],"whRatio":{"east":50,"west":50},"prodDays":31,"shipDays":35,"sellPrice":"9.99","unitWidth":0,"unitHeight":0,"unitLength":0,"cartonWidth":0,"cartonHeight":0,"cartonLength":0,"pricePerUnit":"1.58","qtyPerCarton":80,"cartonNetWeight":0,"cartonGrossWeight":0},{"moq":0,"sku":"V4-02-TRAVEL-TOWEL-MED-PUR","upc":2,"vel":[0.42,0.39,0.77,0.47,0.68,0.67,0.65,0.55,0.43,0.42,0.57,0.55],"asin":"","name":"Travel Towel - Purple Medium","fnsku":"","notes":"","maxDOS":120,"minDOS":90,"dimUnit":"cm","unitsWH":{"east":80,"west":40},"velEast":[0.21,0.2,0.39,0.23,0.34,0.34,0.33,0.28,0.21,0.21,0.28,0.28],"velWest":[0.21,0.2,0.39,0.23,0.34,0.34,0.33,0.28,0.21,0.21,0.28,0.28],"whRatio":{"east":50,"west":50},"prodDays":31,"shipDays":35,"sellPrice":"9.99","unitWidth":0,"unitHeight":0,"unitLength":0,"cartonWidth":0,"cartonHeight":0,"cartonLength":0,"pricePerUnit":"1.58","qtyPerCarton":80,"cartonNetWeight":0,"cartonGrossWeight":0},{"moq":0,"sku":"V4-02-TRAVEL-TOWEL-LG-NVY","upc":2,"vel":[0.39,0.21,0.35,0.47,0.61,0.67,0.58,0.55,0.4,0.42,0.5,0.55],"asin":"","name":"Travel Towel - Navy Blue Large","fnsku":"","notes":"China WH stock: 250","maxDOS":120,"minDOS":90,"dimUnit":"cm","unitsWH":{"east":0,"west":43},"velEast":[0.2,0.1,0.17,0.23,0.3,0.34,0.29,0.28,0.2,0.21,0.25,0.28],"velWest":[0.2,0.1,0.17,0.23,0.3,0.34,0.29,0.28,0.2,0.21,0.25,0.28],"whRatio":{"east":50,"west":50},"prodDays":31,"shipDays":35,"sellPrice":"14.95","unitWidth":0,"unitHeight":0,"unitLength":0,"cartonWidth":0,"cartonHeight":0,"cartonLength":0,"pricePerUnit":"2.5","qtyPerCarton":50,"cartonNetWeight":0,"cartonGrossWeight":0},{"moq":0,"sku":"V4-02-TRAVEL-TOWEL-XL-LTGR","upc":2,"vel":[0.39,0.57,0.39,0.47,0.61,0.67,0.58,0.55,0.4,0.42,0.5,0.55],"asin":"","name":"Travel Towel - Light Gray Extra Large","fnsku":"","notes":"China WH stock: 160","maxDOS":120,"minDOS":90,"dimUnit":"cm","unitsWH":{"east":40,"west":46},"velEast":[0.2,0.28,0.2,0.23,0.3,0.34,0.29,0.28,0.2,0.21,0.25,0.28],"velWest":[0.2,0.28,0.2,0.23,0.3,0.34,0.29,0.28,0.2,0.21,0.25,0.28],"whRatio":{"east":50,"west":50},"prodDays":31,"shipDays":35,"sellPrice":"16.95","unitWidth":0,"unitHeight":0,"unitLength":0,"cartonWidth":0,"cartonHeight":0,"cartonLength":0,"pricePerUnit":"2.8","qtyPerCarton":40,"cartonNetWeight":0,"cartonGrossWeight":0},{"moq":0,"sku":"V4-02-TRAVEL-TOWEL-LG-BG","upc":2,"vel":[0.39,0.07,0.61,0.43,0.61,0.67,0.58,0.52,0.4,0.42,0.5,0.52],"asin":"","name":"Travel Towel - Beige Large","fnsku":"","notes":"China WH stock: 100","maxDOS":120,"minDOS":90,"dimUnit":"cm","unitsWH":{"east":50,"west":35},"velEast":[0.2,0.04,0.3,0.21,0.3,0.34,0.29,0.26,0.2,0.21,0.25,0.26],"velWest":[0.2,0.04,0.3,0.21,0.3,0.34,0.29,0.26,0.2,0.21,0.25,0.26],"whRatio":{"east":50,"west":50},"prodDays":31,"shipDays":35,"sellPrice":"14.95","unitWidth":0,"unitHeight":0,"unitLength":0,"cartonWidth":0,"cartonHeight":0,"cartonLength":0,"pricePerUnit":"2.5","qtyPerCarton":50,"cartonNetWeight":0,"cartonGrossWeight":0},{"moq":0,"sku":"V4-1-TT-LG-GRNBL","upc":2,"vel":[0.35,0.14,0.68,0.43,0.61,0.63,0.58,0.52,0.37,0.42,0.5,0.52],"asin":"","name":"Travel Towel - Green-Blue Large","fnsku":"","notes":"China WH stock: 200","maxDOS":120,"minDOS":90,"dimUnit":"cm","unitsWH":{"east":0,"west":51},"velEast":[0.17,0.07,0.34,0.21,0.3,0.32,0.29,0.26,0.18,0.21,0.25,0.26],"velWest":[0.17,0.07,0.34,0.21,0.3,0.32,0.29,0.26,0.18,0.21,0.25,0.26],"whRatio":{"east":50,"west":50},"prodDays":31,"shipDays":35,"sellPrice":"14.95","unitWidth":0,"unitHeight":0,"unitLength":0,"cartonWidth":0,"cartonHeight":0,"cartonLength":0,"pricePerUnit":"2.5","qtyPerCarton":40,"cartonNetWeight":0,"cartonGrossWeight":0},{"moq":0,"sku":"V4-02-TRAVEL-TOWEL-LG-PUR","upc":2,"vel":[0.35,0.39,0.58,0.43,0.61,0.63,0.58,0.52,0.37,0.42,0.5,0.52],"asin":"","name":"Travel Towel - Purple Large","fnsku":"","notes":"China WH stock: 100","maxDOS":120,"minDOS":90,"dimUnit":"cm","unitsWH":{"east":50,"west":25},"velEast":[0.17,0.2,0.29,0.21,0.3,0.32,0.29,0.26,0.18,0.21,0.25,0.26],"velWest":[0.17,0.2,0.29,0.21,0.3,0.32,0.29,0.26,0.18,0.21,0.25,0.26],"whRatio":{"east":50,"west":50},"prodDays":31,"shipDays":35,"sellPrice":"14.95","unitWidth":0,"unitHeight":0,"unitLength":0,"cartonWidth":0,"cartonHeight":0,"cartonLength":0,"pricePerUnit":"2.5","qtyPerCarton":50,"cartonNetWeight":0,"cartonGrossWeight":0},{"moq":0,"sku":"V4-1-TRAVEL-TOWEL-LG-GRPI","upc":2,"vel":[0.35,0.32,0.61,0.4,0.58,0.6,0.58,0.48,0.37,0.39,0.47,0.48],"asin":"","name":"Travel Towel - Gray-Pink Large","fnsku":"","notes":"","maxDOS":120,"minDOS":90,"dimUnit":"cm","unitsWH":{"east":80,"west":44},"velEast":[0.17,0.16,0.3,0.2,0.29,0.3,0.29,0.24,0.18,0.2,0.23,0.24],"velWest":[0.17,0.16,0.3,0.2,0.29,0.3,0.29,0.24,0.18,0.2,0.23,0.24],"whRatio":{"east":50,"west":50},"prodDays":31,"shipDays":35,"sellPrice":"14.95","unitWidth":0,"unitHeight":0,"unitLength":0,"cartonWidth":0,"cartonHeight":0,"cartonLength":0,"pricePerUnit":"2.5","qtyPerCarton":40,"cartonNetWeight":0,"cartonGrossWeight":0},{"moq":0,"sku":"V4-1-TT-MED-PIGR","upc":2,"vel":[0.35,0.36,0.55,0.4,0.58,0.6,0.58,0.48,0.37,0.39,0.47,0.48],"asin":"","name":"Travel Towel - Pink-Gray Medium","fnsku":"","notes":"China WH stock: 210","maxDOS":120,"minDOS":90,"dimUnit":"cm","unitsWH":{"east":0,"west":56},"velEast":[0.17,0.18,0.28,0.2,0.29,0.3,0.29,0.24,0.18,0.2,0.23,0.24],"velWest":[0.17,0.18,0.28,0.2,0.29,0.3,0.29,0.24,0.18,0.2,0.23,0.24],"whRatio":{"east":50,"west":50},"prodDays":31,"shipDays":35,"sellPrice":"9.99","unitWidth":0,"unitHeight":0,"unitLength":0,"cartonWidth":0,"cartonHeight":0,"cartonLength":0,"pricePerUnit":"1.58","qtyPerCarton":70,"cartonNetWeight":0,"cartonGrossWeight":0},{"moq":0,"sku":"V4-02-BEACHTOWEL-XL-TROPICALSCENT","upc":2,"vel":[0.29,0.29,0.32,0.4,0.48,0.57,0.39,0.29,0.1,0.13,0.33,0.35],"asin":"","name":"Beach Towel - Tropical Scent","fnsku":"","notes":"China WH stock: 504","maxDOS":120,"minDOS":90,"dimUnit":"cm","unitsWH":{"east":0,"west":23},"velEast":[0.14,0.14,0.16,0.2,0.24,0.28,0.2,0.14,0.05,0.07,0.17,0.17],"velWest":[0.14,0.14,0.16,0.2,0.24,0.28,0.2,0.14,0.05,0.07,0.17,0.17],"whRatio":{"east":50,"west":50},"prodDays":46,"shipDays":35,"sellPrice":"21.95","unitWidth":0,"unitHeight":0,"unitLength":0,"cartonWidth":0,"cartonHeight":0,"cartonLength":0,"pricePerUnit":"4.05","qtyPerCarton":36,"cartonNetWeight":0,"cartonGrossWeight":0},{"moq":0,"sku":"V4-1-TT-XL-GRNBL","upc":2,"vel":[0.32,0.25,0.32,0.4,0.52,0.57,0.55,0.45,0.33,0.35,0.47,0.45],"asin":"","name":"Travel Towel - Green-Blue XL","fnsku":"","notes":"China WH stock: 150","maxDOS":120,"minDOS":90,"dimUnit":"cm","unitsWH":{"east":25,"west":28},"velEast":[0.16,0.12,0.16,0.2,0.26,0.28,0.28,0.23,0.17,0.17,0.23,0.23],"velWest":[0.16,0.12,0.16,0.2,0.26,0.28,0.28,0.23,0.17,0.17,0.23,0.23],"whRatio":{"east":50,"west":50},"prodDays":31,"shipDays":35,"sellPrice":"16.95","unitWidth":0,"unitHeight":0,"unitLength":0,"cartonWidth":0,"cartonHeight":0,"cartonLength":0,"pricePerUnit":"2.8","qtyPerCarton":25,"cartonNetWeight":0,"cartonGrossWeight":0},{"moq":0,"sku":"V4-02-TRAVEL-TOWEL-XL-BL","upc":2,"vel":[0.32,0.43,0.32,0.4,0.52,0.57,0.55,0.45,0.33,0.35,0.47,0.45],"asin":"","name":"Travel Towel - Blue Extra Large","fnsku":"","notes":"China WH stock: 160","maxDOS":120,"minDOS":90,"dimUnit":"cm","unitsWH":{"east":0,"west":55},"velEast":[0.16,0.21,0.16,0.2,0.26,0.28,0.28,0.23,0.17,0.17,0.23,0.23],"velWest":[0.16,0.21,0.16,0.2,0.26,0.28,0.28,0.23,0.17,0.17,0.23,0.23],"whRatio":{"east":50,"west":50},"prodDays":31,"shipDays":35,"sellPrice":"16.95","unitWidth":0,"unitHeight":0,"unitLength":0,"cartonWidth":0,"cartonHeight":0,"cartonLength":0,"pricePerUnit":"2.8","qtyPerCarton":40,"cartonNetWeight":0,"cartonGrossWeight":0},{"moq":0,"sku":"V4-1-TRAVEL-TOWEL-MED-ORGR","upc":2,"vel":[0.32,0.32,0.26,0.37,0.55,0.53,0.52,0.45,0.33,0.35,0.43,0.45],"asin":"","name":"Travel Towel - Orange-Gray Medium","fnsku":"","notes":"China WH stock: 70","maxDOS":120,"minDOS":90,"dimUnit":"cm","unitsWH":{"east":70,"west":36},"velEast":[0.16,0.16,0.13,0.18,0.28,0.27,0.26,0.23,0.17,0.17,0.21,0.23],"velWest":[0.16,0.16,0.13,0.18,0.28,0.27,0.26,0.23,0.17,0.17,0.21,0.23],"whRatio":{"east":50,"west":50},"prodDays":31,"shipDays":35,"sellPrice":"9.99","unitWidth":0,"unitHeight":0,"unitLength":0,"cartonWidth":0,"cartonHeight":0,"cartonLength":0,"pricePerUnit":"1.58","qtyPerCarton":70,"cartonNetWeight":0,"cartonGrossWeight":0},{"moq":0,"sku":"V4-1-TT-GR-PURGR","upc":2,"vel":[0.29,0.25,0.48,0.37,0.52,0.5,0.52,0.42,0.3,0.35,0.43,0.42],"asin":"","name":"Travel Towel - Purple-Gray XL","fnsku":"","notes":"China WH stock: 150","maxDOS":120,"minDOS":90,"dimUnit":"cm","unitsWH":{"east":50,"west":24},"velEast":[0.14,0.12,0.24,0.18,0.26,0.25,0.26,0.21,0.15,0.17,0.21,0.21],"velWest":[0.14,0.12,0.24,0.18,0.26,0.25,0.26,0.21,0.15,0.17,0.21,0.21],"whRatio":{"east":50,"west":50},"prodDays":31,"shipDays":35,"sellPrice":"16.95","unitWidth":0,"unitHeight":0,"unitLength":0,"cartonWidth":0,"cartonHeight":0,"cartonLength":0,"pricePerUnit":"2.8","qtyPerCarton":25,"cartonNetWeight":0,"cartonGrossWeight":0},{"moq":0,"sku":"V4-1-TT-XL-PIGR","upc":2,"vel":[0.29,0.36,0.68,0.37,0.48,0.5,0.48,0.42,0.3,0.32,0.43,0.42],"asin":"","name":"Travel Towel - Pink-Gray XL","fnsku":"","notes":"China WH stock: 75","maxDOS":120,"minDOS":90,"dimUnit":"cm","unitsWH":{"east":75,"west":28},"velEast":[0.14,0.18,0.34,0.18,0.24,0.25,0.24,0.21,0.15,0.16,0.21,0.21],"velWest":[0.14,0.18,0.34,0.18,0.24,0.25,0.24,0.21,0.15,0.16,0.21,0.21],"whRatio":{"east":50,"west":50},"prodDays":31,"shipDays":35,"sellPrice":"16.95","unitWidth":0,"unitHeight":0,"unitLength":0,"cartonWidth":0,"cartonHeight":0,"cartonLength":0,"pricePerUnit":"2.8","qtyPerCarton":25,"cartonNetWeight":0,"cartonGrossWeight":0},{"moq":0,"sku":"V4-1-TT-LG-PURGR","upc":2,"vel":[0.29,0.21,0.35,0.33,0.48,0.5,0.48,0.39,0.3,0.32,0.4,0.42],"asin":"","name":"Travel Towel - Purple-Gray Large","fnsku":"","notes":"China WH stock: 200","maxDOS":120,"minDOS":90,"dimUnit":"cm","unitsWH":{"east":40,"west":32},"velEast":[0.14,0.1,0.17,0.17,0.24,0.25,0.24,0.2,0.15,0.16,0.2,0.21],"velWest":[0.14,0.1,0.17,0.17,0.24,0.25,0.24,0.2,0.15,0.16,0.2,0.21],"whRatio":{"east":50,"west":50},"prodDays":31,"shipDays":35,"sellPrice":"14.95","unitWidth":0,"unitHeight":0,"unitLength":0,"cartonWidth":0,"cartonHeight":0,"cartonLength":0,"pricePerUnit":"2.5","qtyPerCarton":40,"cartonNetWeight":0,"cartonGrossWeight":0},{"moq":0,"sku":"V4-02-TRAVEL-TOWEL-XL-NVY","upc":2,"vel":[0.29,0.36,0.23,0.33,0.48,0.5,0.48,0.39,0.3,0.32,0.4,0.42],"asin":"","name":"Travel Towel - Navy Blue Extra Large","fnsku":"","notes":"China WH stock: 80","maxDOS":120,"minDOS":90,"dimUnit":"cm","unitsWH":{"east":0,"west":28},"velEast":[0.14,0.18,0.12,0.17,0.24,0.25,0.24,0.2,0.15,0.16,0.2,0.21],"velWest":[0.14,0.18,0.12,0.17,0.24,0.25,0.24,0.2,0.15,0.16,0.2,0.21],"whRatio":{"east":50,"west":50},"prodDays":31,"shipDays":35,"sellPrice":"16.95","unitWidth":0,"unitHeight":0,"unitLength":0,"cartonWidth":0,"cartonHeight":0,"cartonLength":0,"pricePerUnit":"2.8","qtyPerCarton":40,"cartonNetWeight":0,"cartonGrossWeight":0},{"moq":0,"sku":"V4-1-TRAVEL-TOWEL-LG-NAVGR","upc":2,"vel":[0.29,0.18,0.26,0.33,0.48,0.47,0.45,0.39,0.3,0.32,0.4,0.39],"asin":"","name":"Travel Towel - Navy-Gray Large","fnsku":"","notes":"China WH stock: 120","maxDOS":120,"minDOS":90,"dimUnit":"cm","unitsWH":{"east":80,"west":52},"velEast":[0.14,0.09,0.13,0.17,0.24,0.23,0.23,0.2,0.15,0.16,0.2,0.2],"velWest":[0.14,0.09,0.13,0.17,0.24,0.23,0.23,0.2,0.15,0.16,0.2,0.2],"whRatio":{"east":50,"west":50},"prodDays":31,"shipDays":35,"sellPrice":"14.95","unitWidth":0,"unitHeight":0,"unitLength":0,"cartonWidth":0,"cartonHeight":0,"cartonLength":0,"pricePerUnit":"2.5","qtyPerCarton":40,"cartonNetWeight":0,"cartonGrossWeight":0},{"moq":0,"sku":"V4-02-TRAVEL-TOWEL-LG-LTGRN","upc":2,"vel":[0.29,0.5,0.55,0.33,0.48,0.47,0.45,0.39,0.3,0.32,0.4,0.39],"asin":"","name":"Travel Towel - Lime Large","fnsku":"","notes":"China WH stock: 200","maxDOS":120,"minDOS":90,"dimUnit":"cm","unitsWH":{"east":150,"west":41},"velEast":[0.14,0.25,0.28,0.17,0.24,0.23,0.23,0.2,0.15,0.16,0.2,0.2],"velWest":[0.14,0.25,0.28,0.17,0.24,0.23,0.23,0.2,0.15,0.16,0.2,0.2],"whRatio":{"east":50,"west":50},"prodDays":31,"shipDays":35,"sellPrice":"14.95","unitWidth":0,"unitHeight":0,"unitLength":0,"cartonWidth":0,"cartonHeight":0,"cartonLength":0,"pricePerUnit":"2.5","qtyPerCarton":50,"cartonNetWeight":0,"cartonGrossWeight":0},{"moq":0,"sku":"V4-02-BEACHTOWEL-XL-MANDALASEAHORSE","upc":2,"vel":[0,0,0,0.23,0,0,0,0,0,0,0,0],"asin":"","name":"Beach Towel - Mandala Seahorse","fnsku":"","notes":"","maxDOS":120,"minDOS":90,"dimUnit":"cm","unitsWH":{"east":0,"west":7},"velEast":[0.0,0.0,0.0,0.12,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0],"velWest":[0.0,0.0,0.0,0.12,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0],"whRatio":{"east":50,"west":50},"prodDays":46,"shipDays":35,"sellPrice":"21.95","unitWidth":0,"unitHeight":0,"unitLength":0,"cartonWidth":0,"cartonHeight":0,"cartonLength":0,"pricePerUnit":"4.05","qtyPerCarton":36,"cartonNetWeight":0,"cartonGrossWeight":0},{"moq":0,"sku":"V4-1-TRAVEL-TOWEL-MED-GRPI","upc":2,"vel":[0.26,0.46,0.29,0.3,0.45,0.43,0.45,0.35,0.27,0.29,0.37,0.35],"asin":"","name":"Travel Towel - Gray-Pink Medium","fnsku":"","notes":"China WH stock: 140","maxDOS":120,"minDOS":90,"dimUnit":"cm","unitsWH":{"east":70,"west":25},"velEast":[0.13,0.23,0.14,0.15,0.23,0.21,0.23,0.17,0.14,0.14,0.18,0.17],"velWest":[0.13,0.23,0.14,0.15,0.23,0.21,0.23,0.17,0.14,0.14,0.18,0.17],"whRatio":{"east":50,"west":50},"prodDays":31,"shipDays":35,"sellPrice":"9.99","unitWidth":0,"unitHeight":0,"unitLength":0,"cartonWidth":0,"cartonHeight":0,"cartonLength":0,"pricePerUnit":"1.58","qtyPerCarton":70,"cartonNetWeight":0,"cartonGrossWeight":0},{"moq":0,"sku":"V4-1-TT-MED-GRNBL","upc":2,"vel":[0.26,0.32,0.32,0.3,0.45,0.43,0.45,0.35,0.27,0.29,0.37,0.35],"asin":"","name":"Travel Towel - Green-Blue Medium","fnsku":"","notes":"China WH stock: 70","maxDOS":120,"minDOS":90,"dimUnit":"cm","unitsWH":{"east":70,"west":23},"velEast":[0.13,0.16,0.16,0.15,0.23,0.21,0.23,0.17,0.14,0.14,0.18,0.17],"velWest":[0.13,0.16,0.16,0.15,0.23,0.21,0.23,0.17,0.14,0.14,0.18,0.17],"whRatio":{"east":50,"west":50},"prodDays":31,"shipDays":35,"sellPrice":"9.99","unitWidth":0,"unitHeight":0,"unitLength":0,"cartonWidth":0,"cartonHeight":0,"cartonLength":0,"pricePerUnit":"1.58","qtyPerCarton":70,"cartonNetWeight":0,"cartonGrossWeight":0},{"moq":0,"sku":"V4-1-TRAVEL-TOWEL-MED-NAVGR","upc":2,"vel":[0.23,0.18,0.26,0.3,0.39,0.43,0.42,0.32,0.27,0.29,0.33,0.35],"asin":"","name":"Travel Towel - Navy-Gray Medium","fnsku":"","notes":"China WH stock: 140","maxDOS":120,"minDOS":90,"dimUnit":"cm","unitsWH":{"east":70,"west":54},"velEast":[0.12,0.09,0.13,0.15,0.2,0.21,0.21,0.16,0.14,0.14,0.17,0.17],"velWest":[0.12,0.09,0.13,0.15,0.2,0.21,0.21,0.16,0.14,0.14,0.17,0.17],"whRatio":{"east":50,"west":50},"prodDays":31,"shipDays":35,"sellPrice":"9.99","unitWidth":0,"unitHeight":0,"unitLength":0,"cartonWidth":0,"cartonHeight":0,"cartonLength":0,"pricePerUnit":"1.58","qtyPerCarton":70,"cartonNetWeight":0,"cartonGrossWeight":0},{"moq":0,"sku":"V4-02-BEACHTOWEL-XL-TURQCOCKATOO","upc":2,"vel":[0.26,0.11,0.29,0.3,0.35,0.4,0.26,0.23,0.2,0.06,0.3,0.29],"asin":"","name":"Beach Towel - Turquoise Cockatoo","fnsku":"","notes":"China WH stock: 216","maxDOS":120,"minDOS":90,"dimUnit":"cm","unitsWH":{"east":0,"west":40},"velEast":[0.13,0.06,0.14,0.15,0.17,0.2,0.13,0.12,0.1,0.03,0.15,0.14],"velWest":[0.13,0.06,0.14,0.15,0.17,0.2,0.13,0.12,0.1,0.03,0.15,0.14],"whRatio":{"east":50,"west":50},"prodDays":46,"shipDays":35,"sellPrice":"21.95","unitWidth":0,"unitHeight":0,"unitLength":0,"cartonWidth":0,"cartonHeight":0,"cartonLength":0,"pricePerUnit":"4.05","qtyPerCarton":36,"cartonNetWeight":0,"cartonGrossWeight":0},{"moq":0,"sku":"V4-02-BEACHTOWEL-XL-TROPICALHEAT","upc":2,"vel":[0.32,0.14,0.29,0.3,0.35,0.4,0.26,0.23,0.13,0.13,0.37,0.35],"asin":"","name":"Beach Towel - Tropical Heat","fnsku":"","notes":"China WH stock: 432","maxDOS":120,"minDOS":90,"dimUnit":"cm","unitsWH":{"east":0,"west":19},"velEast":[0.16,0.07,0.14,0.15,0.17,0.2,0.13,0.12,0.07,0.07,0.18,0.17],"velWest":[0.16,0.07,0.14,0.15,0.17,0.2,0.13,0.12,0.07,0.07,0.18,0.17],"whRatio":{"east":50,"west":50},"prodDays":46,"shipDays":35,"sellPrice":"21.95","unitWidth":0,"unitHeight":0,"unitLength":0,"cartonWidth":0,"cartonHeight":0,"cartonLength":0,"pricePerUnit":"4.05","qtyPerCarton":36,"cartonNetWeight":0,"cartonGrossWeight":0},{"moq":0,"sku":"V4-1-TRAVEL-TOWEL-LG-ORGR","upc":2,"vel":[0.26,0.18,0.26,0.27,0.42,0.4,0.39,0.32,0.27,0.26,0.33,0.32],"asin":"","name":"Travel Towel - Orange-Gray Large","fnsku":"","notes":"China WH stock: 200","maxDOS":120,"minDOS":90,"dimUnit":"cm","unitsWH":{"east":40,"west":24},"velEast":[0.13,0.09,0.13,0.14,0.21,0.2,0.2,0.16,0.14,0.13,0.17,0.16],"velWest":[0.13,0.09,0.13,0.14,0.21,0.2,0.2,0.16,0.14,0.13,0.17,0.16],"whRatio":{"east":50,"west":50},"prodDays":31,"shipDays":35,"sellPrice":"14.95","unitWidth":0,"unitHeight":0,"unitLength":0,"cartonWidth":0,"cartonHeight":0,"cartonLength":0,"pricePerUnit":"2.5","qtyPerCarton":40,"cartonNetWeight":0,"cartonGrossWeight":0},{"moq":0,"sku":"V4-1-TT-XL-REDWHT","upc":2,"vel":[0.23,0.14,0.26,0.27,0.39,0.37,0.35,0.32,0.23,0.26,0.3,0.32],"asin":"","name":"Travel Towel - Red-White XL","fnsku":"","notes":"China WH stock: 50","maxDOS":120,"minDOS":90,"dimUnit":"cm","unitsWH":{"east":0,"west":13},"velEast":[0.12,0.07,0.13,0.14,0.2,0.18,0.17,0.16,0.12,0.13,0.15,0.16],"velWest":[0.12,0.07,0.13,0.14,0.2,0.18,0.17,0.16,0.12,0.13,0.15,0.16],"whRatio":{"east":50,"west":50},"prodDays":31,"shipDays":35,"sellPrice":"17.95","unitWidth":0,"unitHeight":0,"unitLength":0,"cartonWidth":0,"cartonHeight":0,"cartonLength":0,"pricePerUnit":"2.8","qtyPerCarton":25,"cartonNetWeight":0,"cartonGrossWeight":0},{"moq":0,"sku":"V4-02-TRAVEL-TOWEL-MED-LTGRN","upc":2,"vel":[0.23,0.21,0.42,0.27,0.39,0.37,0.35,0.32,0.23,0.26,0.3,0.32],"asin":"","name":"Travel Towel - Lime Medium","fnsku":"","notes":"China WH stock: 160","maxDOS":120,"minDOS":90,"dimUnit":"cm","unitsWH":{"east":80,"west":30},"velEast":[0.12,0.1,0.21,0.14,0.2,0.18,0.17,0.16,0.12,0.13,0.15,0.16],"velWest":[0.12,0.1,0.21,0.14,0.2,0.18,0.17,0.16,0.12,0.13,0.15,0.16],"whRatio":{"east":50,"west":50},"prodDays":31,"shipDays":35,"sellPrice":"9.99","unitWidth":0,"unitHeight":0,"unitLength":0,"cartonWidth":0,"cartonHeight":0,"cartonLength":0,"pricePerUnit":"1.58","qtyPerCarton":80,"cartonNetWeight":0,"cartonGrossWeight":0},{"moq":0,"sku":"V4-1-TT-LG-REDWHT","upc":2,"vel":[0.23,0.04,0.26,0.27,0.39,0.37,0.35,0.32,0.23,0.26,0.3,0.32],"asin":"","name":"Travel Towel - Red-White Large","fnsku":"","notes":"China WH stock: 80","maxDOS":120,"minDOS":90,"dimUnit":"cm","unitsWH":{"east":40,"west":14},"velEast":[0.12,0.02,0.13,0.14,0.2,0.18,0.17,0.16,0.12,0.13,0.15,0.16],"velWest":[0.12,0.02,0.13,0.14,0.2,0.18,0.17,0.16,0.12,0.13,0.15,0.16],"whRatio":{"east":50,"west":50},"prodDays":31,"shipDays":35,"sellPrice":"14.95","unitWidth":0,"unitHeight":0,"unitLength":0,"cartonWidth":0,"cartonHeight":0,"cartonLength":0,"pricePerUnit":"2.5","qtyPerCarton":40,"cartonNetWeight":0,"cartonGrossWeight":0},{"moq":0,"sku":"V4-02-TRAVEL-TOWEL-MED-BG","upc":2,"vel":[0.23,0.29,0.26,0.27,0.39,0.37,0.35,0.32,0.23,0.26,0.3,0.32],"asin":"","name":"Travel Towel - Beige Medium","fnsku":"","notes":"","maxDOS":120,"minDOS":90,"dimUnit":"cm","unitsWH":{"east":0,"west":50},"velEast":[0.12,0.14,0.13,0.14,0.2,0.18,0.17,0.16,0.12,0.13,0.15,0.16],"velWest":[0.12,0.14,0.13,0.14,0.2,0.18,0.17,0.16,0.12,0.13,0.15,0.16],"whRatio":{"east":50,"west":50},"prodDays":31,"shipDays":35,"sellPrice":"9.99","unitWidth":0,"unitHeight":0,"unitLength":0,"cartonWidth":0,"cartonHeight":0,"cartonLength":0,"pricePerUnit":"1.58","qtyPerCarton":80,"cartonNetWeight":0,"cartonGrossWeight":0},{"moq":0,"sku":"V4-02-BEACHTOWEL-XL-STRIPEDSEAHORSE","upc":2,"vel":[0.13,0.25,0.23,0.23,0.29,0.33,0.23,0.16,0.07,0.1,0.1,0.23],"asin":"","name":"Beach Towel - Striped Seahorse","fnsku":"","notes":"China WH stock: 180","maxDOS":120,"minDOS":90,"dimUnit":"cm","unitsWH":{"east":0,"west":31},"velEast":[0.07,0.12,0.12,0.12,0.14,0.17,0.12,0.08,0.04,0.05,0.05,0.12],"velWest":[0.07,0.12,0.12,0.12,0.14,0.17,0.12,0.08,0.04,0.05,0.05,0.12],"whRatio":{"east":50,"west":50},"prodDays":46,"shipDays":35,"sellPrice":"21.95","unitWidth":0,"unitHeight":0,"unitLength":0,"cartonWidth":0,"cartonHeight":0,"cartonLength":0,"pricePerUnit":"4.05","qtyPerCarton":36,"cartonNetWeight":0,"cartonGrossWeight":0},{"moq":0,"sku":"V4-02-TRAVEL-TOWEL-LG-OR","upc":2,"vel":[0.19,0.29,0.19,0.23,0.32,0.33,0.32,0.26,0.23,0.19,0.27,0.29],"asin":"","name":"Travel Towel - Orange Large","fnsku":"","notes":"China WH stock: 200","maxDOS":120,"minDOS":90,"dimUnit":"cm","unitsWH":{"east":100,"west":57},"velEast":[0.1,0.14,0.1,0.12,0.16,0.17,0.16,0.13,0.12,0.1,0.14,0.14],"velWest":[0.1,0.14,0.1,0.12,0.16,0.17,0.16,0.13,0.12,0.1,0.14,0.14],"whRatio":{"east":50,"west":50},"prodDays":31,"shipDays":35,"sellPrice":"14.95","unitWidth":0,"unitHeight":0,"unitLength":0,"cartonWidth":0,"cartonHeight":0,"cartonLength":0,"pricePerUnit":"2.5","qtyPerCarton":50,"cartonNetWeight":0,"cartonGrossWeight":0},{"moq":0,"sku":"V4-1-TRAVEL-TOWEL-MED-PURGR","upc":2,"vel":[0.19,0.21,0.16,0.23,0.29,0.33,0.32,0.26,0.2,0.19,0.27,0.26],"asin":"","name":"Travel Towel - Purple-Gray Medium","fnsku":"","notes":"China WH stock: 70","maxDOS":120,"minDOS":90,"dimUnit":"cm","unitsWH":{"east":0,"west":61},"velEast":[0.1,0.1,0.08,0.12,0.14,0.17,0.16,0.13,0.1,0.1,0.14,0.13],"velWest":[0.1,0.1,0.08,0.12,0.14,0.17,0.16,0.13,0.1,0.1,0.14,0.13],"whRatio":{"east":50,"west":50},"prodDays":31,"shipDays":35,"sellPrice":"9.99","unitWidth":0,"unitHeight":0,"unitLength":0,"cartonWidth":0,"cartonHeight":0,"cartonLength":0,"pricePerUnit":"1.58","qtyPerCarton":70,"cartonNetWeight":0,"cartonGrossWeight":0},{"moq":0,"sku":"V4-02-TRAVEL-TOWEL-XL-LTGRN","upc":2,"vel":[0.19,0.21,0.29,0.23,0.29,0.33,0.32,0.26,0.2,0.19,0.27,0.26],"asin":"","name":"Travel Towel - Lime Extra Large","fnsku":"","notes":"China WH stock: 200","maxDOS":120,"minDOS":90,"dimUnit":"cm","unitsWH":{"east":120,"west":74},"velEast":[0.1,0.1,0.14,0.12,0.14,0.17,0.16,0.13,0.1,0.1,0.14,0.13],"velWest":[0.1,0.1,0.14,0.12,0.14,0.17,0.16,0.13,0.1,0.1,0.14,0.13],"whRatio":{"east":50,"west":50},"prodDays":31,"shipDays":35,"sellPrice":"16.95","unitWidth":0,"unitHeight":0,"unitLength":0,"cartonWidth":0,"cartonHeight":0,"cartonLength":0,"pricePerUnit":"2.8","qtyPerCarton":40,"cartonNetWeight":0,"cartonGrossWeight":0},{"moq":0,"sku":"V4-1-TRAVEL-TOWEL-XL-GRPI","upc":2,"vel":[0.16,0.11,0.19,0.17,0.26,0.27,0.23,0.23,0.17,0.16,0.2,0.23],"asin":"","name":"Travel Towel - Gray-Pink XL","fnsku":"","notes":"China WH stock: 125","maxDOS":120,"minDOS":90,"dimUnit":"cm","unitsWH":{"east":25,"west":22},"velEast":[0.08,0.06,0.1,0.09,0.13,0.14,0.12,0.12,0.09,0.08,0.1,0.12],"velWest":[0.08,0.06,0.1,0.09,0.13,0.14,0.12,0.12,0.09,0.08,0.1,0.12],"whRatio":{"east":50,"west":50},"prodDays":31,"shipDays":35,"sellPrice":"16.95","unitWidth":0,"unitHeight":0,"unitLength":0,"cartonWidth":0,"cartonHeight":0,"cartonLength":0,"pricePerUnit":"2.8","qtyPerCarton":25,"cartonNetWeight":0,"cartonGrossWeight":0},{"moq":0,"sku":"V4-02-BEACHTOWEL-XL-MIDNIGHTBLOM","upc":2,"vel":[0.03,0.11,0.13,0.17,0.23,0.27,0.16,0.13,0.13,0.1,0.23,0.23],"asin":"","name":"Beach Towel - Midnight Bloom","fnsku":"","notes":"China WH stock: 72","maxDOS":120,"minDOS":90,"dimUnit":"cm","unitsWH":{"east":0,"west":26},"velEast":[0.01,0.06,0.07,0.09,0.12,0.14,0.08,0.07,0.07,0.05,0.12,0.12],"velWest":[0.01,0.06,0.07,0.09,0.12,0.14,0.08,0.07,0.07,0.05,0.12,0.12],"whRatio":{"east":50,"west":50},"prodDays":46,"shipDays":35,"sellPrice":"21.95","unitWidth":0,"unitHeight":0,"unitLength":0,"cartonWidth":0,"cartonHeight":0,"cartonLength":0,"pricePerUnit":"4.05","qtyPerCarton":36,"cartonNetWeight":0,"cartonGrossWeight":0},{"moq":0,"sku":"V4-1-TRAVEL-TOWEL-XL-ORGR","upc":2,"vel":[0.13,0.11,0.16,0.17,0.23,0.23,0.23,0.19,0.13,0.16,0.2,0.19],"asin":"","name":"Travel Towel - Orange-Gray XL","fnsku":"","notes":"China WH stock: 200","maxDOS":120,"minDOS":90,"dimUnit":"cm","unitsWH":{"east":0,"west":31},"velEast":[0.07,0.06,0.08,0.09,0.12,0.12,0.12,0.1,0.07,0.08,0.1,0.1],"velWest":[0.07,0.06,0.08,0.09,0.12,0.12,0.12,0.1,0.07,0.08,0.1,0.1],"whRatio":{"east":50,"west":50},"prodDays":31,"shipDays":35,"sellPrice":"16.95","unitWidth":0,"unitHeight":0,"unitLength":0,"cartonWidth":0,"cartonHeight":0,"cartonLength":0,"pricePerUnit":"2.8","qtyPerCarton":25,"cartonNetWeight":0,"cartonGrossWeight":0},{"moq":0,"sku":"V4-1-TT-MED-REDWHT","upc":2,"vel":[0.13,0.11,0.13,0.17,0.23,0.23,0.23,0.19,0.13,0.16,0.2,0.19],"asin":"","name":"Travel Towel - Red-White Medium","fnsku":"","notes":"","maxDOS":120,"minDOS":90,"dimUnit":"cm","unitsWH":{"east":0,"west":70},"velEast":[0.07,0.06,0.07,0.09,0.12,0.12,0.12,0.1,0.07,0.08,0.1,0.1],"velWest":[0.07,0.06,0.07,0.09,0.12,0.12,0.12,0.1,0.07,0.08,0.1,0.1],"whRatio":{"east":50,"west":50},"prodDays":31,"shipDays":35,"sellPrice":"9.99","unitWidth":0,"unitHeight":0,"unitLength":0,"cartonWidth":0,"cartonHeight":0,"cartonLength":0,"pricePerUnit":"1.58","qtyPerCarton":70,"cartonNetWeight":0,"cartonGrossWeight":0},{"moq":0,"sku":"V4-02-TRAVEL-TOWEL-XL-BG","upc":2,"vel":[0.13,0.07,0.1,0.17,0.23,0.23,0.23,0.19,0.13,0.16,0.2,0.19],"asin":"","name":"Travel Towel - Beige Extra Large","fnsku":"","notes":"","maxDOS":120,"minDOS":90,"dimUnit":"cm","unitsWH":{"east":160,"west":14},"velEast":[0.07,0.04,0.05,0.09,0.12,0.12,0.12,0.1,0.07,0.08,0.1,0.1],"velWest":[0.07,0.04,0.05,0.09,0.12,0.12,0.12,0.1,0.07,0.08,0.1,0.1],"whRatio":{"east":50,"west":50},"prodDays":31,"shipDays":35,"sellPrice":"16.95","unitWidth":0,"unitHeight":0,"unitLength":0,"cartonWidth":0,"cartonHeight":0,"cartonLength":0,"pricePerUnit":"2.8","qtyPerCarton":40,"cartonNetWeight":0,"cartonGrossWeight":0},{"moq":0,"sku":"V1-01-ROOFTOP-CARGO-CARRIER-20CUFT-BLACK","upc":2,"vel":[8.19,8.18,8.19,6.8,8.19,8.2,8.19,8.19,8.17,8.19,8.2,8.19],"asin":"","name":"Rooftop Cargo Carrier Bag - 21 Cubic Feet","fnsku":"","notes":"China WH stock: 3000","maxDOS":120,"minDOS":90,"dimUnit":"cm","unitsWH":{"east":840,"west":497},"velEast":[4.09,4.09,4.09,3.4,4.09,4.1,4.09,4.09,4.08,4.09,4.1,4.09],"velWest":[4.09,4.09,4.09,3.4,4.09,4.1,4.09,4.09,4.08,4.09,4.1,4.09],"whRatio":{"east":50,"west":50},"prodDays":97,"shipDays":10,"sellPrice":"99.95","unitWidth":0,"unitHeight":0,"unitLength":0,"cartonWidth":0,"cartonHeight":0,"cartonLength":0,"pricePerUnit":"25.53","qtyPerCarton":3,"cartonNetWeight":0,"cartonGrossWeight":0},{"moq":0,"sku":"V4-02-XXL-SLEEPING-BAG-SILVER","upc":2,"vel":[17.71,15.29,22.16,10.6,17.55,22.3,24.94,6.13,13.27,12.03,17.37,23.26],"asin":"","name":"Sleeping Bag - XXL Black/Silver","fnsku":"","notes":"","maxDOS":120,"minDOS":90,"dimUnit":"cm","unitsWH":{"east":315,"west":649},"velEast":[8.86,7.64,11.08,5.3,8.78,11.15,12.47,3.06,6.63,6.01,8.69,11.63],"velWest":[8.86,7.64,11.08,5.3,8.78,11.15,12.47,3.06,6.63,6.01,8.69,11.63],"whRatio":{"east":50,"west":50},"prodDays":110,"shipDays":14,"sellPrice":"54.95","unitWidth":0,"unitHeight":0,"unitLength":0,"cartonWidth":0,"cartonHeight":0,"cartonLength":0,"pricePerUnit":"8.85","qtyPerCarton":5,"cartonNetWeight":0,"cartonGrossWeight":0},{"moq":0,"sku":"V4-02-XXL-SLEEPING-BAG-ORANGE","upc":2,"vel":[14.16,12.21,21.9,8.47,14.03,17.83,10.97,0,10.6,9.61,13.9,18.58],"asin":"","name":"Sleeping Bag - XXL Orange/Gray","fnsku":"","notes":"","maxDOS":120,"minDOS":90,"dimUnit":"cm","unitsWH":{"east":400,"west":359},"velEast":[7.08,6.11,10.95,4.24,7.01,8.91,5.49,0.0,5.3,4.8,6.95,9.29],"velWest":[7.08,6.11,10.95,4.24,7.01,8.91,5.49,0.0,5.3,4.8,6.95,9.29],"whRatio":{"east":50,"west":50},"prodDays":110,"shipDays":14,"sellPrice":"54.95","unitWidth":0,"unitHeight":0,"unitLength":0,"cartonWidth":0,"cartonHeight":0,"cartonLength":0,"pricePerUnit":"8.85","qtyPerCarton":5,"cartonNetWeight":0,"cartonGrossWeight":0},{"moq":0,"sku":"V4-02-XXL-SLEEPING-BAG-BLUE","upc":2,"vel":[12.39,10.71,14.84,7.43,12.26,15.63,17.45,9.03,9.3,8.42,12.17,16.29],"asin":"","name":"Sleeping Bag - XXL Blue/Black","fnsku":"","notes":"","maxDOS":120,"minDOS":90,"dimUnit":"cm","unitsWH":{"east":200,"west":437},"velEast":[6.2,5.36,7.42,3.71,6.13,7.82,8.72,4.51,4.65,4.21,6.08,8.14],"velWest":[6.2,5.36,7.42,3.71,6.13,7.82,8.72,4.51,4.65,4.21,6.08,8.14],"whRatio":{"east":50,"west":50},"prodDays":110,"shipDays":14,"sellPrice":"54.95","unitWidth":0,"unitHeight":0,"unitLength":0,"cartonWidth":0,"cartonHeight":0,"cartonLength":0,"pricePerUnit":"8.85","qtyPerCarton":5,"cartonNetWeight":0,"cartonGrossWeight":0},{"moq":0,"sku":"V4-02-XXL-SLEEPING-BAG-GREEN","upc":2,"vel":[7.94,6.86,11.48,4.77,7.87,10.03,11.19,7.87,7.17,5.39,7.83,10.45],"asin":"","name":"Sleeping Bag - XXL Green/Gray","fnsku":"","notes":"","maxDOS":120,"minDOS":90,"dimUnit":"cm","unitsWH":{"east":600,"west":274},"velEast":[3.97,3.43,5.74,2.38,3.94,5.01,5.59,3.94,3.58,2.69,3.92,5.22],"velWest":[3.97,3.43,5.74,2.38,3.94,5.01,5.59,3.94,3.58,2.69,3.92,5.22],"whRatio":{"east":50,"west":50},"prodDays":110,"shipDays":14,"sellPrice":"54.95","unitWidth":0,"unitHeight":0,"unitLength":0,"cartonWidth":0,"cartonHeight":0,"cartonLength":0,"pricePerUnit":"8.85","qtyPerCarton":5,"cartonNetWeight":0,"cartonGrossWeight":0},{"moq":0,"sku":"V4-02-XXL-SLEEPING-BAG-BLACK","upc":2,"vel":[6.52,5.64,3.19,3.9,6.45,8.2,9.16,6.45,5.87,4.42,6.37,8.55],"asin":"","name":"Sleeping Bag - XXL Black/Black","fnsku":"","notes":"","maxDOS":120,"minDOS":90,"dimUnit":"cm","unitsWH":{"east":855,"west":276},"velEast":[3.26,2.82,1.59,1.95,3.23,4.1,4.58,3.23,2.94,2.21,3.19,4.28],"velWest":[3.26,2.82,1.59,1.95,3.23,4.1,4.58,3.23,2.94,2.21,3.19,4.28],"whRatio":{"east":50,"west":50},"prodDays":110,"shipDays":14,"sellPrice":"54.95","unitWidth":0,"unitHeight":0,"unitLength":0,"cartonWidth":0,"cartonHeight":0,"cartonLength":0,"pricePerUnit":"8.95","qtyPerCarton":5,"cartonNetWeight":0,"cartonGrossWeight":0},{"moq":0,"sku":"V4-02-DBL-SLEEPING-BAG-BLK","upc":2,"vel":[5.94,5.11,6.58,3.53,5.87,7.5,3.35,0,4.47,4.03,5.8,7.81],"asin":"","name":"Sleeping Bag - Double Black/Silver","fnsku":"","notes":"China WH stock: 171","maxDOS":120,"minDOS":90,"dimUnit":"cm","unitsWH":{"east":183,"west":101},"velEast":[2.97,2.56,3.29,1.76,2.94,3.75,1.68,0.0,2.23,2.02,2.9,3.9],"velWest":[2.97,2.56,3.29,1.76,2.94,3.75,1.68,0.0,2.23,2.02,2.9,3.9],"whRatio":{"east":50,"west":50},"prodDays":110,"shipDays":14,"sellPrice":"64.95","unitWidth":0,"unitHeight":0,"unitLength":0,"cartonWidth":0,"cartonHeight":0,"cartonLength":0,"pricePerUnit":"14.9","qtyPerCarton":3,"cartonNetWeight":0,"cartonGrossWeight":0},{"moq":0,"sku":"V4-02-SLEEPING-BAG-BLUE","upc":2,"vel":[5.0,4.32,5.87,2.47,4.97,6.3,7.06,3.48,3.77,3.39,4.9,6.61],"asin":"","name":"Sleeping Bag - 3-Season Blue/Gray","fnsku":"","notes":"","maxDOS":120,"minDOS":90,"dimUnit":"cm","unitsWH":{"east":104,"west":48},"velEast":[2.5,2.16,2.94,1.24,2.48,3.15,3.53,1.74,1.89,1.7,2.45,3.31],"velWest":[2.5,2.16,2.94,1.24,2.48,3.15,3.53,1.74,1.89,1.7,2.45,3.31],"whRatio":{"east":50,"west":50},"prodDays":110,"shipDays":14,"sellPrice":"39.95","unitWidth":0,"unitHeight":0,"unitLength":0,"cartonWidth":0,"cartonHeight":0,"cartonLength":0,"pricePerUnit":"8.0","qtyPerCarton":8,"cartonNetWeight":0,"cartonGrossWeight":0},{"moq":0,"sku":"V4-02-SLEEPING-BAG-GRN","upc":2,"vel":[4.16,3.64,7.77,1.17,3.26,0.33,0,0,3.13,2.84,4.1,5.48],"asin":"","name":"Sleeping Bag - 3-Season Green/Gray","fnsku":"","notes":"China WH stock: 64","maxDOS":120,"minDOS":90,"dimUnit":"cm","unitsWH":{"east":80,"west":1},"velEast":[2.08,1.82,3.88,0.58,1.63,0.17,0.0,0.0,1.56,1.42,2.05,2.74],"velWest":[2.08,1.82,3.88,0.58,1.63,0.17,0.0,0.0,1.56,1.42,2.05,2.74],"whRatio":{"east":50,"west":50},"prodDays":110,"shipDays":14,"sellPrice":"39.95","unitWidth":0,"unitHeight":0,"unitLength":0,"cartonWidth":0,"cartonHeight":0,"cartonLength":0,"pricePerUnit":"8.0","qtyPerCarton":8,"cartonNetWeight":0,"cartonGrossWeight":0},{"moq":0,"sku":"V4-03-SLEEPING-BAG-ORANGE","upc":2,"vel":[2.32,2.0,2.29,1.4,2.29,2.93,3.29,2.32,2.1,1.58,2.3,3.06],"asin":"","name":"Sleeping Bag - Summer Orange/Black","fnsku":"","notes":"China WH stock: 200","maxDOS":120,"minDOS":90,"dimUnit":"cm","unitsWH":{"east":100,"west":98},"velEast":[1.16,1.0,1.15,0.7,1.15,1.47,1.65,1.16,1.05,0.79,1.15,1.53],"velWest":[1.16,1.0,1.15,0.7,1.15,1.47,1.65,1.16,1.05,0.79,1.15,1.53],"whRatio":{"east":50,"west":50},"prodDays":110,"shipDays":14,"sellPrice":"29.95","unitWidth":0,"unitHeight":0,"unitLength":0,"cartonWidth":0,"cartonHeight":0,"cartonLength":0,"pricePerUnit":"6.88","qtyPerCarton":10,"cartonNetWeight":0,"cartonGrossWeight":0},{"moq":0,"sku":"V4-03-SLEEPING-BAG-BLACK","upc":2,"vel":[2.0,1.75,2.55,1.1,1.97,2.5,2.84,1.97,1.8,1.35,1.97,2.61],"asin":"","name":"Sleeping Bag - Summer Silver/Black","fnsku":"","notes":"China WH stock: 160","maxDOS":120,"minDOS":90,"dimUnit":"cm","unitsWH":{"east":100,"west":17},"velEast":[1.0,0.88,1.27,0.55,0.98,1.25,1.42,0.98,0.9,0.68,0.98,1.3],"velWest":[1.0,0.88,1.27,0.55,0.98,1.25,1.42,0.98,0.9,0.68,0.98,1.3],"whRatio":{"east":50,"west":50},"prodDays":110,"shipDays":14,"sellPrice":"29.95","unitWidth":0,"unitHeight":0,"unitLength":0,"cartonWidth":0,"cartonHeight":0,"cartonLength":0,"pricePerUnit":"6.88","qtyPerCarton":10,"cartonNetWeight":0,"cartonGrossWeight":0},{"moq":0,"sku":"V4-02-SLEEPING-BAG-BLK","upc":2,"vel":[1.87,1.61,1.58,0.07,1.87,2.37,2.65,1.87,1.67,1.29,1.83,2.48],"asin":"","name":"Sleeping Bag - 3-Season Black/Silver","fnsku":"","notes":"","maxDOS":120,"minDOS":90,"dimUnit":"cm","unitsWH":{"east":104,"west":0},"velEast":[0.94,0.81,0.79,0.04,0.94,1.19,1.32,0.94,0.83,0.65,0.92,1.24],"velWest":[0.94,0.81,0.79,0.04,0.94,1.19,1.32,0.94,0.83,0.65,0.92,1.24],"whRatio":{"east":50,"west":50},"prodDays":110,"shipDays":14,"sellPrice":"39.95","unitWidth":0,"unitHeight":0,"unitLength":0,"cartonWidth":0,"cartonHeight":0,"cartonLength":0,"pricePerUnit":"8.0","qtyPerCarton":8,"cartonNetWeight":0,"cartonGrossWeight":0},{"moq":0,"sku":"V4-03-SLEEPING-BAG-BLUE","upc":2,"vel":[1.68,1.5,2.19,1.0,1.68,2.13,2.42,1.68,1.53,1.16,1.63,2.26],"asin":"","name":"Sleeping Bag - Summer Blue/Black","fnsku":"","notes":"China WH stock: 150","maxDOS":120,"minDOS":90,"dimUnit":"cm","unitsWH":{"east":100,"west":58},"velEast":[0.84,0.75,1.09,0.5,0.84,1.06,1.21,0.84,0.77,0.58,0.81,1.13],"velWest":[0.84,0.75,1.09,0.5,0.84,1.06,1.21,0.84,0.77,0.58,0.81,1.13],"whRatio":{"east":50,"west":50},"prodDays":110,"shipDays":14,"sellPrice":"29.95","unitWidth":0,"unitHeight":0,"unitLength":0,"cartonWidth":0,"cartonHeight":0,"cartonLength":0,"pricePerUnit":"6.88","qtyPerCarton":10,"cartonNetWeight":0,"cartonGrossWeight":0},{"moq":0,"sku":"V4-03-SLEEPING-BAG-GREEN","upc":2,"vel":[1.23,1.07,1.0,0.73,1.23,1.53,1.74,1.23,1.1,0.84,1.23,1.61],"asin":"","name":"Sleeping Bag - Summer Green/Black","fnsku":"","notes":"China WH stock: 220","maxDOS":120,"minDOS":90,"dimUnit":"cm","unitsWH":{"east":120,"west":71},"velEast":[0.61,0.54,0.5,0.36,0.61,0.77,0.87,0.61,0.55,0.42,0.61,0.81],"velWest":[0.61,0.54,0.5,0.36,0.61,0.77,0.87,0.61,0.55,0.42,0.61,0.81],"whRatio":{"east":50,"west":50},"prodDays":110,"shipDays":14,"sellPrice":"29.95","unitWidth":0,"unitHeight":0,"unitLength":0,"cartonWidth":0,"cartonHeight":0,"cartonLength":0,"pricePerUnit":"6.88","qtyPerCarton":10,"cartonNetWeight":0,"cartonGrossWeight":0},{"moq":0,"sku":"V4-01-SLEEPING-BAG-BLK","upc":2,"vel":[0.74,0.64,0.32,0.43,0.71,0.93,1.03,0.74,0.63,0.52,0.7,0.97],"asin":"","name":"Sleeping Bag - Summer Black/Silver","fnsku":"","notes":"China WH stock: 200","maxDOS":120,"minDOS":90,"dimUnit":"cm","unitsWH":{"east":90,"west":38},"velEast":[0.37,0.32,0.16,0.21,0.35,0.47,0.52,0.37,0.32,0.26,0.35,0.48],"velWest":[0.37,0.32,0.16,0.21,0.35,0.47,0.52,0.37,0.32,0.26,0.35,0.48],"whRatio":{"east":50,"west":50},"prodDays":110,"shipDays":14,"sellPrice":"29.95","unitWidth":0,"unitHeight":0,"unitLength":0,"cartonWidth":0,"cartonHeight":0,"cartonLength":0,"pricePerUnit":"7.0","qtyPerCarton":10,"cartonNetWeight":0,"cartonGrossWeight":0},{"moq":0,"sku":"V4-01-SLEEPING-BAG-BLUE","upc":2,"vel":[0.74,0.64,0.48,0.43,0.71,0.93,1.03,0.74,0.63,0.52,0.7,0.97],"asin":"","name":"Sleeping Bag - Summer Blue/Gray","fnsku":"","notes":"China WH stock: 270","maxDOS":120,"minDOS":90,"dimUnit":"cm","unitsWH":{"east":120,"west":53},"velEast":[0.37,0.32,0.24,0.21,0.35,0.47,0.52,0.37,0.32,0.26,0.35,0.48],"velWest":[0.37,0.32,0.24,0.21,0.35,0.47,0.52,0.37,0.32,0.26,0.35,0.48],"whRatio":{"east":50,"west":50},"prodDays":110,"shipDays":14,"sellPrice":"29.95","unitWidth":0,"unitHeight":0,"unitLength":0,"cartonWidth":0,"cartonHeight":0,"cartonLength":0,"pricePerUnit":"7.0","qtyPerCarton":10,"cartonNetWeight":0,"cartonGrossWeight":0},{"moq":0,"sku":"V4-01-TRAVELBLANKETPILLOW-PINK","upc":2,"vel":[1.29,1.29,1.32,1.07,1.29,1.3,1.32,1.29,1.3,1.29,1.3,1.32],"asin":"","name":"Travel Blanket and Pillow - Pink","fnsku":"","notes":"China WH stock: 800","maxDOS":120,"minDOS":90,"dimUnit":"cm","unitsWH":{"east":260,"west":186},"velEast":[0.65,0.65,0.66,0.54,0.65,0.65,0.66,0.65,0.65,0.65,0.65,0.66],"velWest":[0.65,0.65,0.66,0.54,0.65,0.65,0.66,0.65,0.65,0.65,0.65,0.66],"whRatio":{"east":50,"west":50},"prodDays":36,"shipDays":45,"sellPrice":"23.95","unitWidth":0,"unitHeight":0,"unitLength":0,"cartonWidth":0,"cartonHeight":0,"cartonLength":0,"pricePerUnit":"5.16","qtyPerCarton":10,"cartonNetWeight":0,"cartonGrossWeight":0},{"moq":0,"sku":"V4-01-TRAVELBLANKETPILLOW-GRAY","upc":2,"vel":[1.06,1.04,1.06,0.87,1.06,1.07,1.06,1.03,1.07,1.06,1.07,1.06],"asin":"","name":"Travel Blanket and Pillow - Gray","fnsku":"","notes":"China WH stock: 2000","maxDOS":120,"minDOS":90,"dimUnit":"cm","unitsWH":{"east":0,"west":145},"velEast":[0.53,0.52,0.53,0.43,0.53,0.54,0.53,0.52,0.54,0.53,0.54,0.53],"velWest":[0.53,0.52,0.53,0.43,0.53,0.54,0.53,0.52,0.54,0.53,0.54,0.53],"whRatio":{"east":50,"west":50},"prodDays":36,"shipDays":45,"sellPrice":"24.95","unitWidth":0,"unitHeight":0,"unitLength":0,"cartonWidth":0,"cartonHeight":0,"cartonLength":0,"pricePerUnit":"5.16","qtyPerCarton":10,"cartonNetWeight":0,"cartonGrossWeight":0},{"moq":0,"sku":"V4-01-TRAVELBLANKETPILLOW-NAVYTEAL","upc":2,"vel":[1.03,1.0,1.0,0.83,1.0,1.0,1.03,1.0,1.0,1.03,1.0,1.0],"asin":"","name":"Travel Blanket and Pillow - Navy/Teal","fnsku":"","notes":"China WH stock: 2400","maxDOS":120,"minDOS":90,"dimUnit":"cm","unitsWH":{"east":260,"west":80},"velEast":[0.52,0.5,0.5,0.41,0.5,0.5,0.52,0.5,0.5,0.52,0.5,0.5],"velWest":[0.52,0.5,0.5,0.41,0.5,0.5,0.52,0.5,0.5,0.52,0.5,0.5],"whRatio":{"east":50,"west":50},"prodDays":36,"shipDays":45,"sellPrice":"24.95","unitWidth":0,"unitHeight":0,"unitLength":0,"cartonWidth":0,"cartonHeight":0,"cartonLength":0,"pricePerUnit":"5.16","qtyPerCarton":10,"cartonNetWeight":0,"cartonGrossWeight":0},{"moq":0,"sku":"V4-01-TRAVELBLANKETPILLOW-GRAYPINK","upc":2,"vel":[0.23,0.21,0.23,0.03,0.06,0.23,0.23,0.26,0.2,0.26,0.2,0.26],"asin":"","name":"Travel Blanket and Pillow - Gray/Pink","fnsku":"","notes":"China WH stock: 2000","maxDOS":120,"minDOS":90,"dimUnit":"cm","unitsWH":{"east":0,"west":1},"velEast":[0.12,0.1,0.12,0.01,0.03,0.12,0.12,0.13,0.1,0.13,0.1,0.13],"velWest":[0.12,0.1,0.12,0.01,0.03,0.12,0.12,0.13,0.1,0.13,0.1,0.13],"whRatio":{"east":50,"west":50},"prodDays":36,"shipDays":45,"sellPrice":"29.95","unitWidth":0,"unitHeight":0,"unitLength":0,"cartonWidth":0,"cartonHeight":0,"cartonLength":0,"pricePerUnit":"5.16","qtyPerCarton":10,"cartonNetWeight":0,"cartonGrossWeight":0},{"moq":0,"sku":"UM-MR6P-WQWZ","upc":2,"vel":[55.81,69.75,114.06,91.63,87.61,92.73,70.13,83.71,85.37,76.68,61.57,86.16],"asin":"","name":"Money Belt - Black","fnsku":"","notes":"","maxDOS":120,"minDOS":90,"dimUnit":"cm","unitsWH":{"east":11340,"west":2795},"velEast":[27.91,34.88,57.03,45.81,43.8,46.37,35.06,41.85,42.69,38.34,30.79,43.08],"velWest":[27.91,34.88,57.03,45.81,43.8,46.37,35.06,41.85,42.69,38.34,30.79,43.08],"whRatio":{"east":50,"west":50},"prodDays":61,"shipDays":35,"sellPrice":"24.95","unitWidth":0,"unitHeight":0,"unitLength":0,"cartonWidth":0,"cartonHeight":0,"cartonLength":0,"pricePerUnit":"2.86","qtyPerCarton":90,"cartonNetWeight":0,"cartonGrossWeight":0},{"moq":0,"sku":"26-AFDM-I303","upc":2,"vel":[19.58,28.29,48.19,12.4,38.58,40.97,30.97,37.0,36.97,31.32,26.1,34.81],"asin":"","name":"Money Belt - Gray","fnsku":"","notes":"","maxDOS":120,"minDOS":90,"dimUnit":"cm","unitsWH":{"east":3960,"west":371},"velEast":[9.79,14.14,24.09,6.2,19.29,20.48,15.48,18.5,18.48,15.66,13.05,17.41],"velWest":[9.79,14.14,24.09,6.2,19.29,20.48,15.48,18.5,18.48,15.66,13.05,17.41],"whRatio":{"east":50,"west":50},"prodDays":61,"shipDays":35,"sellPrice":"24.95","unitWidth":0,"unitHeight":0,"unitLength":0,"cartonWidth":0,"cartonHeight":0,"cartonLength":0,"pricePerUnit":"2.86","qtyPerCarton":90,"cartonNetWeight":0,"cartonGrossWeight":0},{"moq":0,"sku":"2O-SPW8-7NFL","upc":2,"vel":[19.81,26.32,47.52,15.7,38.35,40.67,30.77,36.74,37.47,32.19,20.53,28.06],"asin":"","name":"Money Belt - Beige","fnsku":"","notes":"","maxDOS":120,"minDOS":90,"dimUnit":"cm","unitsWH":{"east":4950,"west":466},"velEast":[9.9,13.16,23.76,7.85,19.18,20.34,15.38,18.37,18.73,16.09,10.27,14.03],"velWest":[9.9,13.16,23.76,7.85,19.18,20.34,15.38,18.37,18.73,16.09,10.27,14.03],"whRatio":{"east":50,"west":50},"prodDays":61,"shipDays":35,"sellPrice":"24.95","unitWidth":0,"unitHeight":0,"unitLength":0,"cartonWidth":0,"cartonHeight":0,"cartonLength":0,"pricePerUnit":"2.86","qtyPerCarton":90,"cartonNetWeight":0,"cartonGrossWeight":0},{"moq":0,"sku":"V4-01-MONEY-BELT-PURE-BLACK","upc":2,"vel":[19.55,28.57,74.65,5.97,17.65,30.97,25.71,30.68,32.8,32.03,15.37,17.74],"asin":"","name":"Money Belt - Pure Black","fnsku":"","notes":"","maxDOS":120,"minDOS":90,"dimUnit":"cm","unitsWH":{"east":2340,"west":85},"velEast":[9.78,14.29,37.33,2.98,8.82,15.48,12.86,15.34,16.4,16.02,7.68,8.87],"velWest":[9.78,14.29,37.33,2.98,8.82,15.48,12.86,15.34,16.4,16.02,7.68,8.87],"whRatio":{"east":50,"west":50},"prodDays":61,"shipDays":35,"sellPrice":"24.95","unitWidth":0,"unitHeight":0,"unitLength":0,"cartonWidth":0,"cartonHeight":0,"cartonLength":0,"pricePerUnit":"2.86","qtyPerCarton":90,"cartonNetWeight":0,"cartonGrossWeight":0},{"moq":0,"sku":"V4-03-TOILETRYBAG-BLACK","upc":2,"vel":[11.74,9.07,12.58,14.23,17.81,17.93,21.39,16.97,11.73,12.32,21.83,32.29],"asin":"","name":"VENTURE 4TH Toiletry Bag - Black","fnsku":"","notes":"China WH stock: 300","maxDOS":120,"minDOS":90,"dimUnit":"cm","unitsWH":{"east":2520,"west":601},"velEast":[5.87,4.54,6.29,7.12,8.9,8.96,10.7,8.48,5.87,6.16,10.91,16.14],"velWest":[5.87,4.54,6.29,7.12,8.9,8.96,10.7,8.48,5.87,6.16,10.91,16.14],"whRatio":{"east":50,"west":50},"prodDays":61,"shipDays":35,"sellPrice":"27.95","unitWidth":0,"unitHeight":0,"unitLength":0,"cartonWidth":0,"cartonHeight":0,"cartonLength":0,"pricePerUnit":"5.726","qtyPerCarton":30,"cartonNetWeight":0,"cartonGrossWeight":0},{"moq":0,"sku":"TGTTBGree04","upc":2,"vel":[8.1,6.54,16.97,12.3,15.39,15.5,18.48,14.65,17.97,21.68,24.5,38.52],"asin":"","name":"Toiletry Bag - Green","fnsku":"","notes":"China WH stock: 840","maxDOS":120,"minDOS":90,"dimUnit":"cm","unitsWH":{"east":1170,"west":501},"velEast":[4.05,3.27,8.48,6.15,7.7,7.75,9.24,7.33,8.98,10.84,12.25,19.26],"velWest":[4.05,3.27,8.48,6.15,7.7,7.75,9.24,7.33,8.98,10.84,12.25,19.26],"whRatio":{"east":50,"west":50},"prodDays":61,"shipDays":35,"sellPrice":"27.95","unitWidth":0,"unitHeight":0,"unitLength":0,"cartonWidth":0,"cartonHeight":0,"cartonLength":0,"pricePerUnit":"5.726","qtyPerCarton":30,"cartonNetWeight":0,"cartonGrossWeight":0},{"moq":0,"sku":"TF-II1Y-DEEM","upc":2,"vel":[4.9,6.29,14.52,2.53,10.03,10.63,8.03,9.61,6.9,4.1,6.7,10.16],"asin":"","name":"Money Belt - Silver","fnsku":"","notes":"","maxDOS":120,"minDOS":90,"dimUnit":"cm","unitsWH":{"east":1170,"west":76},"velEast":[2.45,3.15,7.26,1.26,5.01,5.32,4.01,4.8,3.45,2.05,3.35,5.08],"velWest":[2.45,3.15,7.26,1.26,5.01,5.32,4.01,4.8,3.45,2.05,3.35,5.08],"whRatio":{"east":50,"west":50},"prodDays":61,"shipDays":35,"sellPrice":"24.95","unitWidth":0,"unitHeight":0,"unitLength":0,"cartonWidth":0,"cartonHeight":0,"cartonLength":0,"pricePerUnit":"2.86","qtyPerCarton":90,"cartonNetWeight":0,"cartonGrossWeight":0},{"moq":0,"sku":"V4-02-MONEY-BELT-BEIGE","upc":2,"vel":[8.94,10.07,16.32,5.1,10.74,10.4,7.87,9.42,9.67,3.1,6.83,11.23],"asin":"","name":"Simplified Money Belt - Beige","fnsku":"","notes":"","maxDOS":120,"minDOS":90,"dimUnit":"cm","unitsWH":{"east":1170,"west":2},"velEast":[4.47,5.04,8.16,2.55,5.37,5.2,3.94,4.71,4.83,1.55,3.42,5.62],"velWest":[4.47,5.04,8.16,2.55,5.37,5.2,3.94,4.71,4.83,1.55,3.42,5.62],"whRatio":{"east":50,"west":50},"prodDays":61,"shipDays":35,"sellPrice":"21.95","unitWidth":0,"unitHeight":0,"unitLength":0,"cartonWidth":0,"cartonHeight":0,"cartonLength":0,"pricePerUnit":"3.34","qtyPerCarton":90,"cartonNetWeight":0,"cartonGrossWeight":0},{"moq":0,"sku":"V4-02-MONEY-BELT-NAVY","upc":2,"vel":[3.39,4.5,13.45,5.5,8.81,8.9,5.81,5.97,10.3,11.45,6.93,4.87],"asin":"","name":"Simplified Money Belt - Navy","fnsku":"","notes":"China WH stock: 450","maxDOS":120,"minDOS":90,"dimUnit":"cm","unitsWH":{"east":270,"west":165},"velEast":[1.7,2.25,6.72,2.75,4.41,4.45,2.9,2.98,5.15,5.72,3.46,2.44],"velWest":[1.7,2.25,6.72,2.75,4.41,4.45,2.9,2.98,5.15,5.72,3.46,2.44],"whRatio":{"east":50,"west":50},"prodDays":61,"shipDays":35,"sellPrice":"24.95","unitWidth":0,"unitHeight":0,"unitLength":0,"cartonWidth":0,"cartonHeight":0,"cartonLength":0,"pricePerUnit":"3.34","qtyPerCarton":90,"cartonNetWeight":0,"cartonGrossWeight":0},{"moq":0,"sku":"V4-03-TOILETRYBAG-DARKGREEN","upc":2,"vel":[8.19,9.61,12.84,6.97,6.81,10.2,12.13,9.61,7.4,9.26,12.93,18.97],"asin":"","name":"VENTURE 4TH Toiletry Bag - Dark Green","fnsku":"","notes":"China WH stock: 300","maxDOS":120,"minDOS":90,"dimUnit":"cm","unitsWH":{"east":1050,"west":179},"velEast":[4.09,4.8,6.42,3.48,3.4,5.1,6.07,4.8,3.7,4.63,6.46,9.48],"velWest":[4.09,4.8,6.42,3.48,3.4,5.1,6.07,4.8,3.7,4.63,6.46,9.48],"whRatio":{"east":50,"west":50},"prodDays":61,"shipDays":35,"sellPrice":"27.95","unitWidth":0,"unitHeight":0,"unitLength":0,"cartonWidth":0,"cartonHeight":0,"cartonLength":0,"pricePerUnit":"5.726","qtyPerCarton":30,"cartonNetWeight":0,"cartonGrossWeight":0},{"moq":0,"sku":"V4-02-MONEY-BELT-SILVER","upc":2,"vel":[2.13,4.61,11.65,3.6,6.77,6.87,5.19,6.19,8.07,8.23,4.23,2.74],"asin":"","name":"Simplified Money Belt - Silver","fnsku":"","notes":"China WH stock: 810","maxDOS":120,"minDOS":90,"dimUnit":"cm","unitsWH":{"east":450,"west":108},"velEast":[1.06,2.31,5.83,1.8,3.38,3.44,2.6,3.1,4.04,4.12,2.12,1.37],"velWest":[1.06,2.31,5.83,1.8,3.38,3.44,2.6,3.1,4.04,4.12,2.12,1.37],"whRatio":{"east":50,"west":50},"prodDays":61,"shipDays":35,"sellPrice":"24.95","unitWidth":0,"unitHeight":0,"unitLength":0,"cartonWidth":0,"cartonHeight":0,"cartonLength":0,"pricePerUnit":"3.34","qtyPerCarton":90,"cartonNetWeight":0,"cartonGrossWeight":0},{"moq":0,"sku":"22-B1F0-YH2D","upc":2,"vel":[3.13,3.96,5.1,6.6,8.61,7.27,7.06,6.61,4.3,5.06,4.97,6.0],"asin":"","name":"Neck Pouch Original - Gray","fnsku":"","notes":"China WH stock: 8400","maxDOS":120,"minDOS":90,"dimUnit":"cm","unitsWH":{"east":1350,"west":545},"velEast":[1.56,1.98,2.55,3.3,4.3,3.63,3.53,3.31,2.15,2.53,2.48,3.0],"velWest":[1.56,1.98,2.55,3.3,4.3,3.63,3.53,3.31,2.15,2.53,2.48,3.0],"whRatio":{"east":50,"west":50},"prodDays":61,"shipDays":35,"sellPrice":"23.95","unitWidth":0,"unitHeight":0,"unitLength":0,"cartonWidth":0,"cartonHeight":0,"cartonLength":0,"pricePerUnit":"2.86","qtyPerCarton":150,"cartonNetWeight":0,"cartonGrossWeight":0},{"moq":0,"sku":"V4-01-MONEY-BELT-GREEN","upc":2,"vel":[5.26,4.93,6.48,3.0,6.52,6.6,5.0,5.94,6.13,6.06,5.93,5.77],"asin":"","name":"Money Belt - Green","fnsku":"","notes":"China WH stock: 720","maxDOS":120,"minDOS":90,"dimUnit":"cm","unitsWH":{"east":900,"west":90},"velEast":[2.63,2.46,3.24,1.5,3.26,3.3,2.5,2.97,3.06,3.03,2.96,2.88],"velWest":[2.63,2.46,3.24,1.5,3.26,3.3,2.5,2.97,3.06,3.03,2.96,2.88],"whRatio":{"east":50,"west":50},"prodDays":61,"shipDays":35,"sellPrice":"24.95","unitWidth":0,"unitHeight":0,"unitLength":0,"cartonWidth":0,"cartonHeight":0,"cartonLength":0,"pricePerUnit":"2.86","qtyPerCarton":90,"cartonNetWeight":0,"cartonGrossWeight":0},{"moq":0,"sku":"TGTTBGray05","upc":2,"vel":[5.26,6.07,5.13,5.87,7.35,7.4,8.81,7.0,6.57,6.94,9.33,14.52],"asin":"","name":"Toiletry Bag - Shadow Gray","fnsku":"","notes":"","maxDOS":120,"minDOS":90,"dimUnit":"cm","unitsWH":{"east":1140,"west":332},"velEast":[2.63,3.04,2.56,2.94,3.67,3.7,4.41,3.5,3.29,3.47,4.67,7.26],"velWest":[2.63,3.04,2.56,2.94,3.67,3.7,4.41,3.5,3.29,3.47,4.67,7.26],"whRatio":{"east":50,"west":50},"prodDays":61,"shipDays":35,"sellPrice":"27.95","unitWidth":0,"unitHeight":0,"unitLength":0,"cartonWidth":0,"cartonHeight":0,"cartonLength":0,"pricePerUnit":"5.726","qtyPerCarton":30,"cartonNetWeight":0,"cartonGrossWeight":0},{"moq":0,"sku":"V4-02-MONEY-BELT-GRAY","upc":2,"vel":[3.0,3.29,6.55,5.73,7.84,5.83,4.42,5.23,7.23,7.58,3.67,7.45],"asin":"","name":"Simplified Money Belt - Gray","fnsku":"","notes":"China WH stock: 270","maxDOS":120,"minDOS":90,"dimUnit":"cm","unitsWH":{"east":450,"west":237},"velEast":[1.5,1.65,3.27,2.87,3.92,2.92,2.21,2.62,3.62,3.79,1.83,3.73],"velWest":[1.5,1.65,3.27,2.87,3.92,2.92,2.21,2.62,3.62,3.79,1.83,3.73],"whRatio":{"east":50,"west":50},"prodDays":61,"shipDays":35,"sellPrice":"24.95","unitWidth":0,"unitHeight":0,"unitLength":0,"cartonWidth":0,"cartonHeight":0,"cartonLength":0,"pricePerUnit":"3.34","qtyPerCarton":90,"cartonNetWeight":0,"cartonGrossWeight":0},{"moq":0,"sku":"VT-ZDCT-G7ML","upc":2,"vel":[4.1,3.57,4.35,5.17,6.74,5.73,5.52,5.19,3.37,3.97,3.9,6.23],"asin":"","name":"Neck Pouch Original - Black","fnsku":"","notes":"China WH stock: 900","maxDOS":120,"minDOS":90,"dimUnit":"cm","unitsWH":{"east":450,"west":380},"velEast":[2.05,1.78,2.17,2.58,3.37,2.87,2.76,2.6,1.69,1.99,1.95,3.12],"velWest":[2.05,1.78,2.17,2.58,3.37,2.87,2.76,2.6,1.69,1.99,1.95,3.12],"whRatio":{"east":50,"west":50},"prodDays":61,"shipDays":35,"sellPrice":"23.95","unitWidth":0,"unitHeight":0,"unitLength":0,"cartonWidth":0,"cartonHeight":0,"cartonLength":0,"pricePerUnit":"2.86","qtyPerCarton":150,"cartonNetWeight":0,"cartonGrossWeight":0},{"moq":0,"sku":"V4-01-MONEY-BELT-NAVY-BLUE","upc":2,"vel":[3.23,3.96,4.55,0,4.65,4.9,3.74,4.42,2.67,4.06,3.3,5.13],"asin":"","name":"Money Belt - Navy Blue","fnsku":"","notes":"China WH stock: 30","maxDOS":120,"minDOS":90,"dimUnit":"cm","unitsWH":{"east":990,"west":0},"velEast":[1.61,1.98,2.27,0.0,2.33,2.45,1.87,2.21,1.33,2.03,1.65,2.56],"velWest":[1.61,1.98,2.27,0.0,2.33,2.45,1.87,2.21,1.33,2.03,1.65,2.56],"whRatio":{"east":50,"west":50},"prodDays":61,"shipDays":35,"sellPrice":"21.95","unitWidth":0,"unitHeight":0,"unitLength":0,"cartonWidth":0,"cartonHeight":0,"cartonLength":0,"pricePerUnit":"2.86","qtyPerCarton":90,"cartonNetWeight":0,"cartonGrossWeight":0},{"moq":0,"sku":"V4-03-TOILETRYBAG-GRAY","upc":2,"vel":[2.74,2.71,4.13,4.53,5.68,5.7,6.84,5.39,4.13,5.84,6.97,12.16],"asin":"","name":"VENTURE 4TH Toiletry Bag - Gray","fnsku":"","notes":"China WH stock: 1200","maxDOS":120,"minDOS":90,"dimUnit":"cm","unitsWH":{"east":240,"west":291},"velEast":[1.37,1.35,2.06,2.27,2.84,2.85,3.42,2.69,2.06,2.92,3.48,6.08],"velWest":[1.37,1.35,2.06,2.27,2.84,2.85,3.42,2.69,2.06,2.92,3.48,6.08],"whRatio":{"east":50,"west":50},"prodDays":61,"shipDays":35,"sellPrice":"27.95","unitWidth":0,"unitHeight":0,"unitLength":0,"cartonWidth":0,"cartonHeight":0,"cartonLength":0,"pricePerUnit":"5.726","qtyPerCarton":30,"cartonNetWeight":0,"cartonGrossWeight":0},{"moq":0,"sku":"V4-02-MONEY-BELT-BLACK","upc":2,"vel":[3.48,3.68,1.81,3.7,6.13,4.17,3.16,3.77,3.07,2.03,3.63,4.74],"asin":"","name":"Simplified Money Belt - Black","fnsku":"","notes":"","maxDOS":120,"minDOS":90,"dimUnit":"cm","unitsWH":{"east":1710,"west":2},"velEast":[1.74,1.84,0.91,1.85,3.06,2.08,1.58,1.89,1.53,1.01,1.81,2.37],"velWest":[1.74,1.84,0.91,1.85,3.06,2.08,1.58,1.89,1.53,1.01,1.81,2.37],"whRatio":{"east":50,"west":50},"prodDays":61,"shipDays":35,"sellPrice":"24.95","unitWidth":0,"unitHeight":0,"unitLength":0,"cartonWidth":0,"cartonHeight":0,"cartonLength":0,"pricePerUnit":"3.34","qtyPerCarton":90,"cartonNetWeight":0,"cartonGrossWeight":0},{"moq":0,"sku":"V4-03-TOILETRYBAG-NAVYBLUE","upc":2,"vel":[3.16,2.96,3.61,4.03,5.03,5.07,6.06,4.81,3.8,5.81,6.67,12.42],"asin":"","name":"VENTURE 4TH Toiletry Bag - Navy Blue","fnsku":"","notes":"China WH stock: 900","maxDOS":120,"minDOS":90,"dimUnit":"cm","unitsWH":{"east":990,"west":286},"velEast":[1.58,1.48,1.8,2.02,2.52,2.54,3.03,2.4,1.9,2.9,3.33,6.21],"velWest":[1.58,1.48,1.8,2.02,2.52,2.54,3.03,2.4,1.9,2.9,3.33,6.21],"whRatio":{"east":50,"west":50},"prodDays":61,"shipDays":35,"sellPrice":"27.95","unitWidth":0,"unitHeight":0,"unitLength":0,"cartonWidth":0,"cartonHeight":0,"cartonLength":0,"pricePerUnit":"5.726","qtyPerCarton":30,"cartonNetWeight":0,"cartonGrossWeight":0},{"moq":0,"sku":"TGTTBBlue02","upc":2,"vel":[2.9,2.86,3.58,3.57,4.48,4.5,5.39,4.26,4.57,3.81,4.8,6.48],"asin":"","name":"Toiletry Bag - Light Blue","fnsku":"","notes":"","maxDOS":120,"minDOS":90,"dimUnit":"cm","unitsWH":{"east":360,"west":287},"velEast":[1.45,1.43,1.79,1.78,2.24,2.25,2.69,2.13,2.29,1.91,2.4,3.24],"velWest":[1.45,1.43,1.79,1.78,2.24,2.25,2.69,2.13,2.29,1.91,2.4,3.24],"whRatio":{"east":50,"west":50},"prodDays":61,"shipDays":35,"sellPrice":"27.95","unitWidth":0,"unitHeight":0,"unitLength":0,"cartonWidth":0,"cartonHeight":0,"cartonLength":0,"pricePerUnit":"5.726","qtyPerCarton":30,"cartonNetWeight":0,"cartonGrossWeight":0},{"moq":0,"sku":"V4-01-NECK-POUCH-PURE-BLACK","upc":2,"vel":[4.0,3.43,4.94,3.5,2.52,3.87,3.77,3.52,2.3,2.68,2.67,4.65],"asin":"","name":"Neck Pouch Original - Pure Black","fnsku":"","notes":"","maxDOS":120,"minDOS":90,"dimUnit":"cm","unitsWH":{"east":450,"west":132},"velEast":[2.0,1.72,2.47,1.75,1.26,1.94,1.89,1.76,1.15,1.34,1.33,2.33],"velWest":[2.0,1.72,2.47,1.75,1.26,1.94,1.89,1.76,1.15,1.34,1.33,2.33],"whRatio":{"east":50,"west":50},"prodDays":61,"shipDays":35,"sellPrice":"23.95","unitWidth":0,"unitHeight":0,"unitLength":0,"cartonWidth":0,"cartonHeight":0,"cartonLength":0,"pricePerUnit":"2.86","qtyPerCarton":150,"cartonNetWeight":0,"cartonGrossWeight":0},{"moq":0,"sku":"V4-02-TOILETRYBAG-GREENLEAVES","upc":2,"vel":[2.94,2.61,3.35,3.47,4.29,4.4,5.19,4.13,2.57,3.71,4.0,7.13],"asin":"","name":"VENTURE 4TH Toiletry Bag - Green Leaves","fnsku":"","notes":"China WH stock: 210","maxDOS":120,"minDOS":90,"dimUnit":"cm","unitsWH":{"east":510,"west":218},"velEast":[1.47,1.3,1.68,1.74,2.15,2.2,2.6,2.06,1.28,1.85,2.0,3.56],"velWest":[1.47,1.3,1.68,1.74,2.15,2.2,2.6,2.06,1.28,1.85,2.0,3.56],"whRatio":{"east":50,"west":50},"prodDays":61,"shipDays":35,"sellPrice":"28.95","unitWidth":0,"unitHeight":0,"unitLength":0,"cartonWidth":0,"cartonHeight":0,"cartonLength":0,"pricePerUnit":"5.84","qtyPerCarton":30,"cartonNetWeight":0,"cartonGrossWeight":0},{"moq":0,"sku":"YM-MCR3-QEPV","upc":2,"vel":[2.16,2.57,4.13,3.23,4.23,3.6,3.45,3.26,2.1,2.48,2.43,3.35],"asin":"","name":"Neck Pouch Original - Beige","fnsku":"","notes":"China WH stock: 600","maxDOS":120,"minDOS":90,"dimUnit":"cm","unitsWH":{"east":150,"west":280},"velEast":[1.08,1.28,2.06,1.61,2.12,1.8,1.73,1.63,1.05,1.24,1.22,1.68],"velWest":[1.08,1.28,2.06,1.61,2.12,1.8,1.73,1.63,1.05,1.24,1.22,1.68],"whRatio":{"east":50,"west":50},"prodDays":61,"shipDays":35,"sellPrice":"23.95","unitWidth":0,"unitHeight":0,"unitLength":0,"cartonWidth":0,"cartonHeight":0,"cartonLength":0,"pricePerUnit":"2.86","qtyPerCarton":150,"cartonNetWeight":0,"cartonGrossWeight":0},{"moq":0,"sku":"V4-02-TOILETRYBAG-SURFING","upc":2,"vel":[3.32,2.93,2.55,3.17,3.94,4.0,4.74,3.77,3.5,3.35,4.43,6.65],"asin":"","name":"VENTURE 4TH Toiletry Bag - Surfing Vibes","fnsku":"","notes":"","maxDOS":120,"minDOS":90,"dimUnit":"cm","unitsWH":{"east":210,"west":107},"velEast":[1.66,1.47,1.27,1.58,1.97,2.0,2.37,1.89,1.75,1.68,2.21,3.33],"velWest":[1.66,1.47,1.27,1.58,1.97,2.0,2.37,1.89,1.75,1.68,2.21,3.33],"whRatio":{"east":50,"west":50},"prodDays":61,"shipDays":35,"sellPrice":"28.95","unitWidth":0,"unitHeight":0,"unitLength":0,"cartonWidth":0,"cartonHeight":0,"cartonLength":0,"pricePerUnit":"5.84","qtyPerCarton":30,"cartonNetWeight":0,"cartonGrossWeight":0},{"moq":0,"sku":"V4-01-MONEY-BELT-PURPLE","upc":2,"vel":[2.26,2.36,4.29,0.27,1.61,3.13,2.35,2.81,1.47,0.32,0.33,2.35],"asin":"","name":"Money Belt - Purple","fnsku":"","notes":"","maxDOS":120,"minDOS":90,"dimUnit":"cm","unitsWH":{"east":360,"west":8},"velEast":[1.13,1.18,2.15,0.14,0.81,1.56,1.18,1.41,0.73,0.16,0.17,1.18],"velWest":[1.13,1.18,2.15,0.14,0.81,1.56,1.18,1.41,0.73,0.16,0.17,1.18],"whRatio":{"east":50,"west":50},"prodDays":61,"shipDays":35,"sellPrice":"24.95","unitWidth":0,"unitHeight":0,"unitLength":0,"cartonWidth":0,"cartonHeight":0,"cartonLength":0,"pricePerUnit":"2.86","qtyPerCarton":90,"cartonNetWeight":0,"cartonGrossWeight":0},{"moq":0,"sku":"V4-03-NECK-POUCH-BLACK","upc":2,"vel":[2.74,3.18,3.55,3.03,3.94,3.33,3.26,3.03,1.97,2.32,2.3,3.81],"asin":"","name":"Simplified Neck Pouch - Black","fnsku":"","notes":"China WH stock: 150","maxDOS":120,"minDOS":90,"dimUnit":"cm","unitsWH":{"east":300,"west":155},"velEast":[1.37,1.59,1.77,1.51,1.97,1.67,1.63,1.51,0.98,1.16,1.15,1.91],"velWest":[1.37,1.59,1.77,1.51,1.97,1.67,1.63,1.51,0.98,1.16,1.15,1.91],"whRatio":{"east":50,"west":50},"prodDays":61,"shipDays":35,"sellPrice":"23.95","unitWidth":0,"unitHeight":0,"unitLength":0,"cartonWidth":0,"cartonHeight":0,"cartonLength":0,"pricePerUnit":"3.31","qtyPerCarton":150,"cartonNetWeight":0,"cartonGrossWeight":0},{"moq":0,"sku":"V4-01-MONEY-BELT-BLUE","upc":2,"vel":[1.26,2.18,3.06,3.0,4.42,3.03,2.32,2.74,2.47,2.23,2.27,3.0],"asin":"","name":"Money Belt - Blue","fnsku":"","notes":"China WH stock: 540","maxDOS":120,"minDOS":90,"dimUnit":"cm","unitsWH":{"east":180,"west":152},"velEast":[0.63,1.09,1.53,1.5,2.21,1.51,1.16,1.37,1.24,1.11,1.14,1.5],"velWest":[0.63,1.09,1.53,1.5,2.21,1.51,1.16,1.37,1.24,1.11,1.14,1.5],"whRatio":{"east":50,"west":50},"prodDays":61,"shipDays":35,"sellPrice":"24.95","unitWidth":0,"unitHeight":0,"unitLength":0,"cartonWidth":0,"cartonHeight":0,"cartonLength":0,"pricePerUnit":"2.86","qtyPerCarton":90,"cartonNetWeight":0,"cartonGrossWeight":0},{"moq":0,"sku":"V4-01-NECK-POUCH-NAVY-BLUE","upc":2,"vel":[2.03,2.11,2.81,2.77,3.61,3.07,2.94,2.81,1.8,2.13,2.1,3.03],"asin":"","name":"Neck Pouch Original - Navy Blue","fnsku":"","notes":"China WH stock: 1200","maxDOS":120,"minDOS":90,"dimUnit":"cm","unitsWH":{"east":150,"west":232},"velEast":[1.01,1.05,1.41,1.39,1.8,1.53,1.47,1.41,0.9,1.06,1.05,1.51],"velWest":[1.01,1.05,1.41,1.39,1.8,1.53,1.47,1.41,0.9,1.06,1.05,1.51],"whRatio":{"east":50,"west":50},"prodDays":61,"shipDays":35,"sellPrice":"23.95","unitWidth":0,"unitHeight":0,"unitLength":0,"cartonWidth":0,"cartonHeight":0,"cartonLength":0,"pricePerUnit":"2.86","qtyPerCarton":150,"cartonNetWeight":0,"cartonGrossWeight":0},{"moq":0,"sku":"V4-03-TOILETRYBAG-RED","upc":2,"vel":[2.61,2.0,3.58,2.77,3.48,3.5,4.16,3.29,1.37,3.13,4.67,7.35],"asin":"","name":"VENTURE 4TH Toiletry Bag - Red","fnsku":"","notes":"China WH stock: 150","maxDOS":120,"minDOS":90,"dimUnit":"cm","unitsWH":{"east":210,"west":195},"velEast":[1.3,1.0,1.79,1.39,1.74,1.75,2.08,1.65,0.69,1.56,2.33,3.67],"velWest":[1.3,1.0,1.79,1.39,1.74,1.75,2.08,1.65,0.69,1.56,2.33,3.67],"whRatio":{"east":50,"west":50},"prodDays":61,"shipDays":35,"sellPrice":"27.95","unitWidth":0,"unitHeight":0,"unitLength":0,"cartonWidth":0,"cartonHeight":0,"cartonLength":0,"pricePerUnit":"5.726","qtyPerCarton":30,"cartonNetWeight":0,"cartonGrossWeight":0},{"moq":0,"sku":"V4-03-NECK-POUCH-BEIGE","upc":2,"vel":[1.77,1.89,2.19,2.7,3.48,2.97,2.9,2.68,1.77,2.06,2.03,2.55],"asin":"","name":"Simplified Neck Pouch - Beige","fnsku":"","notes":"China WH stock: 750","maxDOS":120,"minDOS":90,"dimUnit":"cm","unitsWH":{"east":150,"west":196},"velEast":[0.89,0.94,1.09,1.35,1.74,1.49,1.45,1.34,0.89,1.03,1.01,1.27],"velWest":[0.89,0.94,1.09,1.35,1.74,1.49,1.45,1.34,0.89,1.03,1.01,1.27],"whRatio":{"east":50,"west":50},"prodDays":61,"shipDays":35,"sellPrice":"23.95","unitWidth":0,"unitHeight":0,"unitLength":0,"cartonWidth":0,"cartonHeight":0,"cartonLength":0,"pricePerUnit":"3.31","qtyPerCarton":150,"cartonNetWeight":0,"cartonGrossWeight":0},{"moq":0,"sku":"V4-03-TOILETRYBAG-PURPLE","upc":2,"vel":[1.81,2.04,2.29,2.53,3.19,3.23,3.84,3.03,2.2,3.55,3.43,6.23],"asin":"","name":"VENTURE 4TH Toiletry Bag - Purple","fnsku":"","notes":"","maxDOS":120,"minDOS":90,"dimUnit":"cm","unitsWH":{"east":270,"west":94},"velEast":[0.91,1.02,1.15,1.26,1.59,1.61,1.92,1.51,1.1,1.77,1.72,3.12],"velWest":[0.91,1.02,1.15,1.26,1.59,1.61,1.92,1.51,1.1,1.77,1.72,3.12],"whRatio":{"east":50,"west":50},"prodDays":61,"shipDays":35,"sellPrice":"27.95","unitWidth":0,"unitHeight":0,"unitLength":0,"cartonWidth":0,"cartonHeight":0,"cartonLength":0,"pricePerUnit":"5.726","qtyPerCarton":30,"cartonNetWeight":0,"cartonGrossWeight":0},{"moq":0,"sku":"V4-02-TOILETRYBAG-BLUEFLOWERS","upc":2,"vel":[1.42,1.39,2.13,2.43,3.06,3.07,3.68,2.9,2.57,2.71,3.47,5.35],"asin":"","name":"VENTURE 4TH Toiletry Bag - Blue Flowers","fnsku":"","notes":"China WH stock: 420","maxDOS":120,"minDOS":90,"dimUnit":"cm","unitsWH":{"east":210,"west":159},"velEast":[0.71,0.69,1.06,1.22,1.53,1.53,1.84,1.45,1.28,1.35,1.74,2.67],"velWest":[0.71,0.69,1.06,1.22,1.53,1.53,1.84,1.45,1.28,1.35,1.74,2.67],"whRatio":{"east":50,"west":50},"prodDays":61,"shipDays":35,"sellPrice":"28.95","unitWidth":0,"unitHeight":0,"unitLength":0,"cartonWidth":0,"cartonHeight":0,"cartonLength":0,"pricePerUnit":"5.84","qtyPerCarton":30,"cartonNetWeight":0,"cartonGrossWeight":0},{"moq":0,"sku":"V4-03-TOILETRYBAG-BEIGE","upc":2,"vel":[1.06,1.46,1.29,2.3,2.87,2.9,3.48,2.74,1.87,2.94,3.1,4.52],"asin":"","name":"VENTURE 4TH Toiletry Bag - Beige","fnsku":"","notes":"China WH stock: 450","maxDOS":120,"minDOS":90,"dimUnit":"cm","unitsWH":{"east":270,"west":102},"velEast":[0.53,0.73,0.65,1.15,1.44,1.45,1.74,1.37,0.94,1.47,1.55,2.26],"velWest":[0.53,0.73,0.65,1.15,1.44,1.45,1.74,1.37,0.94,1.47,1.55,2.26],"whRatio":{"east":50,"west":50},"prodDays":61,"shipDays":35,"sellPrice":"27.95","unitWidth":0,"unitHeight":0,"unitLength":0,"cartonWidth":0,"cartonHeight":0,"cartonLength":0,"pricePerUnit":"5.726","qtyPerCarton":30,"cartonNetWeight":0,"cartonGrossWeight":0},{"moq":0,"sku":"0T-JJOI-CKVF","upc":2,"vel":[1.74,2.04,2.23,2.3,2.97,2.53,2.45,2.29,1.5,1.77,1.73,3.06],"asin":"","name":"Neck Pouch Original - Silver","fnsku":"","notes":"China WH stock: 600","maxDOS":120,"minDOS":90,"dimUnit":"cm","unitsWH":{"east":150,"west":43},"velEast":[0.87,1.02,1.11,1.15,1.49,1.26,1.23,1.15,0.75,0.89,0.86,1.53],"velWest":[0.87,1.02,1.11,1.15,1.49,1.26,1.23,1.15,0.75,0.89,0.86,1.53],"whRatio":{"east":50,"west":50},"prodDays":61,"shipDays":35,"sellPrice":"23.95","unitWidth":0,"unitHeight":0,"unitLength":0,"cartonWidth":0,"cartonHeight":0,"cartonLength":0,"pricePerUnit":"2.86","qtyPerCarton":150,"cartonNetWeight":0,"cartonGrossWeight":0},{"moq":0,"sku":"2A-3GUR-10XS","upc":2,"vel":[1.06,1.68,2.0,2.27,3.39,2.33,1.74,2.1,1.83,1.65,1.17,1.03],"asin":"","name":"Money Belt - Brown","fnsku":"","notes":"China WH stock: 360","maxDOS":120,"minDOS":90,"dimUnit":"cm","unitsWH":{"east":180,"west":159},"velEast":[0.53,0.84,1.0,1.14,1.7,1.17,0.87,1.05,0.92,0.82,0.58,0.52],"velWest":[0.53,0.84,1.0,1.14,1.7,1.17,0.87,1.05,0.92,0.82,0.58,0.52],"whRatio":{"east":50,"west":50},"prodDays":61,"shipDays":35,"sellPrice":"24.95","unitWidth":0,"unitHeight":0,"unitLength":0,"cartonWidth":0,"cartonHeight":0,"cartonLength":0,"pricePerUnit":"2.86","qtyPerCarton":90,"cartonNetWeight":0,"cartonGrossWeight":0},{"moq":0,"sku":"V4-03-NECK-POUCH-SILVER","upc":2,"vel":[2.06,2.36,3.1,2.23,2.29,2.47,2.39,2.26,1.47,1.71,1.7,2.32],"asin":"","name":"Simplified Neck Pouch - Silver","fnsku":"","notes":"","maxDOS":120,"minDOS":90,"dimUnit":"cm","unitsWH":{"east":300,"west":79},"velEast":[1.03,1.18,1.55,1.11,1.15,1.24,1.2,1.13,0.73,0.85,0.85,1.16],"velWest":[1.03,1.18,1.55,1.11,1.15,1.24,1.2,1.13,0.73,0.85,0.85,1.16],"whRatio":{"east":50,"west":50},"prodDays":61,"shipDays":35,"sellPrice":"23.95","unitWidth":0,"unitHeight":0,"unitLength":0,"cartonWidth":0,"cartonHeight":0,"cartonLength":0,"pricePerUnit":"3.31","qtyPerCarton":150,"cartonNetWeight":0,"cartonGrossWeight":0},{"moq":0,"sku":"V4-02-MONEY-BELT-PURPLE","upc":2,"vel":[0.97,1.04,2.65,2.1,3.16,2.17,1.65,1.94,2.0,3.29,2.9,2.29],"asin":"","name":"Simplified Money Belt - Purple","fnsku":"","notes":"China WH stock: 630","maxDOS":120,"minDOS":90,"dimUnit":"cm","unitsWH":{"east":90,"west":74},"velEast":[0.48,0.52,1.32,1.05,1.58,1.08,0.82,0.97,1.0,1.65,1.45,1.15],"velWest":[0.48,0.52,1.32,1.05,1.58,1.08,0.82,0.97,1.0,1.65,1.45,1.15],"whRatio":{"east":50,"west":50},"prodDays":61,"shipDays":35,"sellPrice":"24.95","unitWidth":0,"unitHeight":0,"unitLength":0,"cartonWidth":0,"cartonHeight":0,"cartonLength":0,"pricePerUnit":"3.34","qtyPerCarton":90,"cartonNetWeight":0,"cartonGrossWeight":0},{"moq":0,"sku":"34-UKXU-IUOP","upc":2,"vel":[1.35,1.5,2.42,2.1,3.16,2.13,1.61,1.94,0.93,0.9,2.0,1.39],"asin":"","name":"Money Belt + Sleeves - Black","fnsku":"","notes":"","maxDOS":120,"minDOS":90,"dimUnit":"cm","unitsWH":{"east":180,"west":148},"velEast":[0.68,0.75,1.21,1.05,1.58,1.06,0.81,0.97,0.47,0.45,1.0,0.69],"velWest":[0.68,0.75,1.21,1.05,1.58,1.06,0.81,0.97,0.47,0.45,1.0,0.69],"whRatio":{"east":50,"west":50},"prodDays":61,"shipDays":35,"sellPrice":"19.95","unitWidth":0,"unitHeight":0,"unitLength":0,"cartonWidth":0,"cartonHeight":0,"cartonLength":0,"pricePerUnit":"2.86","qtyPerCarton":90,"cartonNetWeight":0,"cartonGrossWeight":0},{"moq":0,"sku":"V4-01-NECK-POUCH-GREEN","upc":2,"vel":[1.84,1.36,1.77,2.1,2.77,2.3,2.26,2.13,1.4,1.61,1.57,1.97],"asin":"","name":"Neck Pouch Original - Green","fnsku":"","notes":"China WH stock: 600","maxDOS":120,"minDOS":90,"dimUnit":"cm","unitsWH":{"east":150,"west":221},"velEast":[0.92,0.68,0.89,1.05,1.39,1.15,1.13,1.06,0.7,0.81,0.79,0.98],"velWest":[0.92,0.68,0.89,1.05,1.39,1.15,1.13,1.06,0.7,0.81,0.79,0.98],"whRatio":{"east":50,"west":50},"prodDays":61,"shipDays":35,"sellPrice":"23.95","unitWidth":0,"unitHeight":0,"unitLength":0,"cartonWidth":0,"cartonHeight":0,"cartonLength":0,"pricePerUnit":"2.86","qtyPerCarton":150,"cartonNetWeight":0,"cartonGrossWeight":0},{"moq":0,"sku":"25-2V3N-1GRN","upc":2,"vel":[1.26,2.14,2.71,0.03,1.06,2.03,1.55,1.87,2.07,0.84,0.3,0.61],"asin":"","name":"Money Belt + Sleeves - Beige","fnsku":"","notes":"","maxDOS":120,"minDOS":90,"dimUnit":"cm","unitsWH":{"east":450,"west":1},"velEast":[0.63,1.07,1.35,0.01,0.53,1.01,0.78,0.94,1.03,0.42,0.15,0.3],"velWest":[0.63,1.07,1.35,0.01,0.53,1.01,0.78,0.94,1.03,0.42,0.15,0.3],"whRatio":{"east":50,"west":50},"prodDays":61,"shipDays":35,"sellPrice":"19.95","unitWidth":0,"unitHeight":0,"unitLength":0,"cartonWidth":0,"cartonHeight":0,"cartonLength":0,"pricePerUnit":"2.86","qtyPerCarton":90,"cartonNetWeight":0,"cartonGrossWeight":0},{"moq":0,"sku":"V4-01-MONEY-BELT-TURQUOISE","upc":2,"vel":[0.74,1.54,1.71,1.87,2.77,1.4,1.45,1.71,1.13,1.23,1.4,1.87],"asin":"","name":"Money Belt - Turquoise","fnsku":"","notes":"","maxDOS":120,"minDOS":90,"dimUnit":"cm","unitsWH":{"east":0,"west":180},"velEast":[0.37,0.77,0.85,0.94,1.39,0.7,0.72,0.85,0.56,0.61,0.7,0.94],"velWest":[0.37,0.77,0.85,0.94,1.39,0.7,0.72,0.85,0.56,0.61,0.7,0.94],"whRatio":{"east":50,"west":50},"prodDays":61,"shipDays":35,"sellPrice":"24.95","unitWidth":0,"unitHeight":0,"unitLength":0,"cartonWidth":0,"cartonHeight":0,"cartonLength":0,"pricePerUnit":"2.86","qtyPerCarton":90,"cartonNetWeight":0,"cartonGrossWeight":0},{"moq":0,"sku":"V4-02-MONEY-BELT-ARMY","upc":2,"vel":[1.39,1.54,2.39,1.17,1.71,1.87,1.39,1.65,1.83,1.9,1.0,2.23],"asin":"","name":"Simplified Money Belt - Army","fnsku":"","notes":"China WH stock: 30","maxDOS":120,"minDOS":90,"dimUnit":"cm","unitsWH":{"east":270,"west":35},"velEast":[0.69,0.77,1.2,0.58,0.85,0.94,0.69,0.82,0.92,0.95,0.5,1.11],"velWest":[0.69,0.77,1.2,0.58,0.85,0.94,0.69,0.82,0.92,0.95,0.5,1.11],"whRatio":{"east":50,"west":50},"prodDays":61,"shipDays":35,"sellPrice":"24.95","unitWidth":0,"unitHeight":0,"unitLength":0,"cartonWidth":0,"cartonHeight":0,"cartonLength":0,"pricePerUnit":"3.34","qtyPerCarton":90,"cartonNetWeight":0,"cartonGrossWeight":0},{"moq":0,"sku":"V4-02-NECK-POUCH-BLACK","upc":2,"vel":[1.03,1.11,1.45,1.77,2.29,1.93,1.9,1.77,1.13,1.35,1.33,1.94],"asin":"","name":"New Design Neck Pouch - Black","fnsku":"","notes":"China WH stock: 300","maxDOS":120,"minDOS":90,"dimUnit":"cm","unitsWH":{"east":150,"west":172},"velEast":[0.52,0.56,0.72,0.89,1.15,0.96,0.95,0.89,0.56,0.68,0.67,0.97],"velWest":[0.52,0.56,0.72,0.89,1.15,0.96,0.95,0.89,0.56,0.68,0.67,0.97],"whRatio":{"east":50,"west":50},"prodDays":61,"shipDays":35,"sellPrice":"18.95","unitWidth":0,"unitHeight":0,"unitLength":0,"cartonWidth":0,"cartonHeight":0,"cartonLength":0,"pricePerUnit":"2.86","qtyPerCarton":150,"cartonNetWeight":0,"cartonGrossWeight":0},{"moq":0,"sku":"V4-03-NECK-POUCH-GRAY","upc":2,"vel":[1.52,1.46,1.74,1.73,2.29,1.93,1.84,1.77,1.13,1.32,1.33,2.29],"asin":"","name":"Simplified Neck Pouch - Gray","fnsku":"","notes":"China WH stock: 1650","maxDOS":120,"minDOS":90,"dimUnit":"cm","unitsWH":{"east":0,"west":219},"velEast":[0.76,0.73,0.87,0.86,1.15,0.96,0.92,0.89,0.56,0.66,0.67,1.15],"velWest":[0.76,0.73,0.87,0.86,1.15,0.96,0.92,0.89,0.56,0.66,0.67,1.15],"whRatio":{"east":50,"west":50},"prodDays":61,"shipDays":35,"sellPrice":"23.95","unitWidth":0,"unitHeight":0,"unitLength":0,"cartonWidth":0,"cartonHeight":0,"cartonLength":0,"pricePerUnit":"3.31","qtyPerCarton":150,"cartonNetWeight":0,"cartonGrossWeight":0},{"moq":0,"sku":"V4-03-TOILETRYBAG-PURPLE-MINT","upc":2,"vel":[1.55,0.71,1.58,1.63,2.1,2.1,2.48,2.0,1.73,1.94,2.2,2.65],"asin":"","name":"VENTURE 4TH Toiletry Bag - Purple/Mint","fnsku":"","notes":"China WH stock: 240","maxDOS":120,"minDOS":90,"dimUnit":"cm","unitsWH":{"east":120,"west":124},"velEast":[0.78,0.35,0.79,0.81,1.05,1.05,1.24,1.0,0.86,0.97,1.1,1.32],"velWest":[0.78,0.35,0.79,0.81,1.05,1.05,1.24,1.0,0.86,0.97,1.1,1.32],"whRatio":{"east":50,"west":50},"prodDays":61,"shipDays":35,"sellPrice":"27.95","unitWidth":0,"unitHeight":0,"unitLength":0,"cartonWidth":0,"cartonHeight":0,"cartonLength":0,"pricePerUnit":"5.726","qtyPerCarton":30,"cartonNetWeight":0,"cartonGrossWeight":0},{"moq":0,"sku":"V4-02-TOILETRYBAG-FLAMINGO","upc":2,"vel":[1.35,1.11,1.32,1.6,2.0,2.0,2.42,1.9,1.77,2.06,2.23,2.84],"asin":"","name":"VENTURE 4TH Toiletry Bag - Pink Flamingo","fnsku":"","notes":"China WH stock: 480","maxDOS":120,"minDOS":90,"dimUnit":"cm","unitsWH":{"east":240,"west":110},"velEast":[0.68,0.56,0.66,0.8,1.0,1.0,1.21,0.95,0.89,1.03,1.11,1.42],"velWest":[0.68,0.56,0.66,0.8,1.0,1.0,1.21,0.95,0.89,1.03,1.11,1.42],"whRatio":{"east":50,"west":50},"prodDays":61,"shipDays":35,"sellPrice":"28.95","unitWidth":0,"unitHeight":0,"unitLength":0,"cartonWidth":0,"cartonHeight":0,"cartonLength":0,"pricePerUnit":"5.84","qtyPerCarton":30,"cartonNetWeight":0,"cartonGrossWeight":0},{"moq":0,"sku":"V4-03-TOILETRYBAG-LIGHTBLUE","upc":2,"vel":[1.32,0.79,1.74,1.5,1.9,1.93,2.29,1.81,1.57,1.94,2.07,2.87],"asin":"","name":"VENTURE 4TH Toiletry Bag - Light Blue","fnsku":"","notes":"China WH stock: 790","maxDOS":120,"minDOS":90,"dimUnit":"cm","unitsWH":{"east":60,"west":121},"velEast":[0.66,0.4,0.87,0.75,0.95,0.96,1.15,0.91,0.79,0.97,1.03,1.44],"velWest":[0.66,0.4,0.87,0.75,0.95,0.96,1.15,0.91,0.79,0.97,1.03,1.44],"whRatio":{"east":50,"west":50},"prodDays":61,"shipDays":35,"sellPrice":"27.95","unitWidth":0,"unitHeight":0,"unitLength":0,"cartonWidth":0,"cartonHeight":0,"cartonLength":0,"pricePerUnit":"5.726","qtyPerCarton":30,"cartonNetWeight":0,"cartonGrossWeight":0},{"moq":0,"sku":"V4-02-TOILETRYBAG-ELEPHANT","upc":2,"vel":[1.03,0.93,1.77,1.47,1.87,1.9,2.23,1.81,1.27,1.68,1.63,2.94],"asin":"","name":"VENTURE 4TH Toiletry Bag - Blue Elephant","fnsku":"","notes":"China WH stock: 480","maxDOS":120,"minDOS":90,"dimUnit":"cm","unitsWH":{"east":120,"west":130},"velEast":[0.52,0.47,0.89,0.73,0.94,0.95,1.11,0.91,0.64,0.84,0.81,1.47],"velWest":[0.52,0.47,0.89,0.73,0.94,0.95,1.11,0.91,0.64,0.84,0.81,1.47],"whRatio":{"east":50,"west":50},"prodDays":61,"shipDays":35,"sellPrice":"28.95","unitWidth":0,"unitHeight":0,"unitLength":0,"cartonWidth":0,"cartonHeight":0,"cartonLength":0,"pricePerUnit":"5.84","qtyPerCarton":30,"cartonNetWeight":0,"cartonGrossWeight":0},{"moq":0,"sku":"V4-01-MONEY-BELT-RED","upc":2,"vel":[1.06,0.96,1.84,1.43,2.16,1.5,1.1,1.35,1.07,1.26,1.47,1.32],"asin":"","name":"Money Belt - Red","fnsku":"","notes":"China WH stock: 90","maxDOS":120,"minDOS":90,"dimUnit":"cm","unitsWH":{"east":90,"west":110},"velEast":[0.53,0.48,0.92,0.71,1.08,0.75,0.55,0.68,0.54,0.63,0.73,0.66],"velWest":[0.53,0.48,0.92,0.71,1.08,0.75,0.55,0.68,0.54,0.63,0.73,0.66],"whRatio":{"east":50,"west":50},"prodDays":61,"shipDays":35,"sellPrice":"24.95","unitWidth":0,"unitHeight":0,"unitLength":0,"cartonWidth":0,"cartonHeight":0,"cartonLength":0,"pricePerUnit":"2.86","qtyPerCarton":90,"cartonNetWeight":0,"cartonGrossWeight":0},{"moq":0,"sku":"V4-02-TOILETRYBAG-DIAMONDS","upc":2,"vel":[1.13,1.07,1.06,1.37,1.74,1.77,2.06,1.68,0.4,1.39,1.77,3.42],"asin":"","name":"VENTURE 4TH Toiletry Bag - Beige Diamonds","fnsku":"","notes":"China WH stock: 360","maxDOS":120,"minDOS":90,"dimUnit":"cm","unitsWH":{"east":270,"west":91},"velEast":[0.56,0.54,0.53,0.69,0.87,0.89,1.03,0.84,0.2,0.69,0.89,1.71],"velWest":[0.56,0.54,0.53,0.69,0.87,0.89,1.03,0.84,0.2,0.69,0.89,1.71],"whRatio":{"east":50,"west":50},"prodDays":61,"shipDays":35,"sellPrice":"28.95","unitWidth":0,"unitHeight":0,"unitLength":0,"cartonWidth":0,"cartonHeight":0,"cartonLength":0,"pricePerUnit":"5.84","qtyPerCarton":30,"cartonNetWeight":0,"cartonGrossWeight":0},{"moq":0,"sku":"V4-03-NECK-POUCH-NAVY","upc":2,"vel":[1.13,1.32,1.1,1.37,1.77,1.5,1.45,1.39,0.87,1.06,1.03,3.03],"asin":"","name":"Simplified Neck Pouch - Navy","fnsku":"","notes":"China WH stock: 300","maxDOS":120,"minDOS":90,"dimUnit":"cm","unitsWH":{"east":150,"west":152},"velEast":[0.56,0.66,0.55,0.69,0.89,0.75,0.72,0.69,0.43,0.53,0.52,1.51],"velWest":[0.56,0.66,0.55,0.69,0.89,0.75,0.72,0.69,0.43,0.53,0.52,1.51],"whRatio":{"east":50,"west":50},"prodDays":61,"shipDays":35,"sellPrice":"23.95","unitWidth":0,"unitHeight":0,"unitLength":0,"cartonWidth":0,"cartonHeight":0,"cartonLength":0,"pricePerUnit":"3.31","qtyPerCarton":150,"cartonNetWeight":0,"cartonGrossWeight":0},{"moq":0,"sku":"4L-G8N3-50D3","upc":2,"vel":[0.35,0.71,1.0,1.2,1.84,1.23,0.94,1.13,2.23,1.29,0.87,0.65],"asin":"","name":"Money Belt + Sleeves - Gray","fnsku":"","notes":"China WH stock: 360","maxDOS":120,"minDOS":90,"dimUnit":"cm","unitsWH":{"east":90,"west":126},"velEast":[0.17,0.35,0.5,0.6,0.92,0.61,0.47,0.56,1.11,0.65,0.43,0.33],"velWest":[0.17,0.35,0.5,0.6,0.92,0.61,0.47,0.56,1.11,0.65,0.43,0.33],"whRatio":{"east":50,"west":50},"prodDays":61,"shipDays":35,"sellPrice":"19.95","unitWidth":0,"unitHeight":0,"unitLength":0,"cartonWidth":0,"cartonHeight":0,"cartonLength":0,"pricePerUnit":"2.86","qtyPerCarton":90,"cartonNetWeight":0,"cartonGrossWeight":0},{"moq":0,"sku":"V4-02-NECK-POUCH-GRAY","upc":2,"vel":[0.39,0.79,1.39,1.17,1.52,1.3,1.26,1.19,0.77,0.9,0.9,0.55],"asin":"","name":"New Design Neck Pouch - Gray","fnsku":"","notes":"","maxDOS":120,"minDOS":90,"dimUnit":"cm","unitsWH":{"east":0,"west":133},"velEast":[0.2,0.4,0.69,0.58,0.76,0.65,0.63,0.59,0.39,0.45,0.45,0.28],"velWest":[0.2,0.4,0.69,0.58,0.76,0.65,0.63,0.59,0.39,0.45,0.45,0.28],"whRatio":{"east":50,"west":50},"prodDays":61,"shipDays":35,"sellPrice":"18.95","unitWidth":0,"unitHeight":0,"unitLength":0,"cartonWidth":0,"cartonHeight":0,"cartonLength":0,"pricePerUnit":"2.86","qtyPerCarton":150,"cartonNetWeight":0,"cartonGrossWeight":0},{"moq":0,"sku":"4O-L6LH-F8FH","upc":2,"vel":[1.0,0.79,1.03,1.1,1.68,1.13,0.87,1.03,1.6,1.13,1.2,1.26],"asin":"","name":"Money Belt + Sleeves - Silver","fnsku":"","notes":"China WH stock: 180","maxDOS":120,"minDOS":90,"dimUnit":"cm","unitsWH":{"east":90,"west":88},"velEast":[0.5,0.4,0.52,0.55,0.84,0.56,0.43,0.52,0.8,0.56,0.6,0.63],"velWest":[0.5,0.4,0.52,0.55,0.84,0.56,0.43,0.52,0.8,0.56,0.6,0.63],"whRatio":{"east":50,"west":50},"prodDays":61,"shipDays":35,"sellPrice":"19.95","unitWidth":0,"unitHeight":0,"unitLength":0,"cartonWidth":0,"cartonHeight":0,"cartonLength":0,"pricePerUnit":"2.86","qtyPerCarton":90,"cartonNetWeight":0,"cartonGrossWeight":0},{"moq":0,"sku":"V4-02-NECK-POUCH-BLUE","upc":2,"vel":[1.19,0.71,0.77,0.43,0.9,1.17,1.13,1.03,0.7,0.81,0.77,1.48],"asin":"","name":"New Design Neck Pouch - Blue","fnsku":"","notes":"China WH stock: 150","maxDOS":120,"minDOS":90,"dimUnit":"cm","unitsWH":{"east":150,"west":13},"velEast":[0.59,0.35,0.39,0.21,0.45,0.58,0.56,0.52,0.35,0.41,0.39,0.74],"velWest":[0.59,0.35,0.39,0.21,0.45,0.58,0.56,0.52,0.35,0.41,0.39,0.74],"whRatio":{"east":50,"west":50},"prodDays":61,"shipDays":35,"sellPrice":"18.95","unitWidth":0,"unitHeight":0,"unitLength":0,"cartonWidth":0,"cartonHeight":0,"cartonLength":0,"pricePerUnit":"2.86","qtyPerCarton":150,"cartonNetWeight":0,"cartonGrossWeight":0},{"moq":0,"sku":"V4-03-NECK-POUCH-PURPLE","upc":2,"vel":[0.97,1.11,0.9,1.0,1.32,1.13,1.06,1.03,0.67,0.77,0.77,1.29],"asin":"","name":"Simplified Neck Pouch - Purple","fnsku":"","notes":"","maxDOS":120,"minDOS":90,"dimUnit":"cm","unitsWH":{"east":150,"west":48},"velEast":[0.48,0.56,0.45,0.5,0.66,0.56,0.53,0.52,0.34,0.39,0.39,0.65],"velWest":[0.48,0.56,0.45,0.5,0.66,0.56,0.53,0.52,0.34,0.39,0.39,0.65],"whRatio":{"east":50,"west":50},"prodDays":61,"shipDays":35,"sellPrice":"23.95","unitWidth":0,"unitHeight":0,"unitLength":0,"cartonWidth":0,"cartonHeight":0,"cartonLength":0,"pricePerUnit":"3.31","qtyPerCarton":150,"cartonNetWeight":0,"cartonGrossWeight":0},{"moq":0,"sku":"D7-PPK1-HYZR","upc":2,"vel":[0.87,0.71,0.65,0.93,1.23,1.0,1.0,0.97,0.6,0.71,0.7,1.23],"asin":"","name":"Neck Pouch Original - Brown","fnsku":"","notes":"","maxDOS":120,"minDOS":90,"dimUnit":"cm","unitsWH":{"east":0,"west":125},"velEast":[0.43,0.35,0.33,0.47,0.61,0.5,0.5,0.48,0.3,0.35,0.35,0.61],"velWest":[0.43,0.35,0.33,0.47,0.61,0.5,0.5,0.48,0.3,0.35,0.35,0.61],"whRatio":{"east":50,"west":50},"prodDays":61,"shipDays":35,"sellPrice":"23.95","unitWidth":0,"unitHeight":0,"unitLength":0,"cartonWidth":0,"cartonHeight":0,"cartonLength":0,"pricePerUnit":"2.86","qtyPerCarton":150,"cartonNetWeight":0,"cartonGrossWeight":0},{"moq":0,"sku":"V4-02-MONEY-BELT-BLUE","upc":2,"vel":[0.58,0.71,1.1,0.9,1.35,0.93,0.32,0.65,0.9,0.87,0.67,0.84],"asin":"","name":"Simplified Money Belt - Blue","fnsku":"","notes":"China WH stock: 60","maxDOS":120,"minDOS":90,"dimUnit":"cm","unitsWH":{"east":0,"west":107},"velEast":[0.29,0.35,0.55,0.45,0.68,0.47,0.16,0.33,0.45,0.43,0.34,0.42],"velWest":[0.29,0.35,0.55,0.45,0.68,0.47,0.16,0.33,0.45,0.43,0.34,0.42],"whRatio":{"east":50,"west":50},"prodDays":61,"shipDays":35,"sellPrice":"24.95","unitWidth":0,"unitHeight":0,"unitLength":0,"cartonWidth":0,"cartonHeight":0,"cartonLength":0,"pricePerUnit":"3.34","qtyPerCarton":90,"cartonNetWeight":0,"cartonGrossWeight":0},{"moq":0,"sku":"V4-02-NECK-POUCH-GREEN","upc":2,"vel":[0.81,0.43,0.71,0.77,1.0,0.87,0.84,0.77,0.5,0.61,0.6,1.23],"asin":"","name":"New Design Neck Pouch - Green","fnsku":"","notes":"","maxDOS":120,"minDOS":90,"dimUnit":"cm","unitsWH":{"east":0,"west":169},"velEast":[0.41,0.21,0.35,0.39,0.5,0.43,0.42,0.39,0.25,0.3,0.3,0.61],"velWest":[0.41,0.21,0.35,0.39,0.5,0.43,0.42,0.39,0.25,0.3,0.3,0.61],"whRatio":{"east":50,"west":50},"prodDays":61,"shipDays":35,"sellPrice":"18.95","unitWidth":0,"unitHeight":0,"unitLength":0,"cartonWidth":0,"cartonHeight":0,"cartonLength":0,"pricePerUnit":"2.86","qtyPerCarton":150,"cartonNetWeight":0,"cartonGrossWeight":0},{"moq":0,"sku":"V4-03-NECK-POUCH-ARMY","upc":2,"vel":[0.68,0.5,0.77,0.7,0.97,0.8,0.77,0.74,0.47,0.55,0.53,1.13],"asin":"","name":"Simplified Neck Pouch - Army","fnsku":"","notes":"China WH stock: 300","maxDOS":120,"minDOS":90,"dimUnit":"cm","unitsWH":{"east":150,"west":40},"velEast":[0.34,0.25,0.39,0.35,0.48,0.4,0.39,0.37,0.23,0.28,0.27,0.56],"velWest":[0.34,0.25,0.39,0.35,0.48,0.4,0.39,0.37,0.23,0.28,0.27,0.56],"whRatio":{"east":50,"west":50},"prodDays":61,"shipDays":35,"sellPrice":"23.95","unitWidth":0,"unitHeight":0,"unitLength":0,"cartonWidth":0,"cartonHeight":0,"cartonLength":0,"pricePerUnit":"3.31","qtyPerCarton":150,"cartonNetWeight":0,"cartonGrossWeight":0},{"moq":0,"sku":"V4-03-NECK-POUCH-BLUE","upc":2,"vel":[0.32,0.39,0.65,0.6,0.77,0.67,0.65,0.61,0.4,0.48,0.47,0.65],"asin":"","name":"Simplified Neck Pouch - Blue","fnsku":"","notes":"China WH stock: 750","maxDOS":120,"minDOS":90,"dimUnit":"cm","unitsWH":{"east":0,"west":132},"velEast":[0.16,0.2,0.33,0.3,0.39,0.34,0.33,0.3,0.2,0.24,0.23,0.33],"velWest":[0.16,0.2,0.33,0.3,0.39,0.34,0.33,0.3,0.2,0.24,0.23,0.33],"whRatio":{"east":50,"west":50},"prodDays":61,"shipDays":35,"sellPrice":"23.95","unitWidth":0,"unitHeight":0,"unitLength":0,"cartonWidth":0,"cartonHeight":0,"cartonLength":0,"pricePerUnit":"3.31","qtyPerCarton":150,"cartonNetWeight":0,"cartonGrossWeight":0},{"moq":0,"sku":"V4-02-NECK-POUCH-RED","upc":2,"vel":[0.45,0.29,0.19,0.43,0.55,0.5,0.45,0.45,0.3,0.32,0.33,0.74],"asin":"","name":"New Design Neck Pouch - Red","fnsku":"","notes":"China WH stock: 150","maxDOS":120,"minDOS":90,"dimUnit":"cm","unitsWH":{"east":0,"west":136},"velEast":[0.23,0.14,0.1,0.21,0.28,0.25,0.23,0.23,0.15,0.16,0.17,0.37],"velWest":[0.23,0.14,0.1,0.21,0.28,0.25,0.23,0.23,0.15,0.16,0.17,0.37],"whRatio":{"east":50,"west":50},"prodDays":61,"shipDays":35,"sellPrice":"18.95","unitWidth":0,"unitHeight":0,"unitLength":0,"cartonWidth":0,"cartonHeight":0,"cartonLength":0,"pricePerUnit":"2.86","qtyPerCarton":150,"cartonNetWeight":0,"cartonGrossWeight":0},{"moq":0,"sku":"CG-O1P1-U95R","upc":2,"vel":[0.26,0.18,0.32,0.33,0.52,0.33,0.26,0.32,0.43,0.42,0.43,0.55],"asin":"","name":"Money Belt + Sleeves - Brown","fnsku":"","notes":"","maxDOS":120,"minDOS":90,"dimUnit":"cm","unitsWH":{"east":0,"west":152},"velEast":[0.13,0.09,0.16,0.17,0.26,0.17,0.13,0.16,0.21,0.21,0.21,0.28],"velWest":[0.13,0.09,0.16,0.17,0.26,0.17,0.13,0.16,0.21,0.21,0.21,0.28],"whRatio":{"east":50,"west":50},"prodDays":61,"shipDays":35,"sellPrice":"19.95","unitWidth":0,"unitHeight":0,"unitLength":0,"cartonWidth":0,"cartonHeight":0,"cartonLength":0,"pricePerUnit":"2.86","qtyPerCarton":90,"cartonNetWeight":0,"cartonGrossWeight":0}];

const PO_SEED = [{"id":1,"poNumber":"PO-00390","orderDate":"2026-03-01","eta":"2026-04-15","product":"Sleeping Bag - 3-Season Black/Silver","sku":"V4-02-SLEEPING-BAG-BLK","asin":"B081VXZ4YH","qty":504,"unitPrice":8.0,"cartons":63,"inspectionDate":"","pickupDate":"","notes":"","destination":"China Warehouse"},{"id":2,"poNumber":"PO-00390","orderDate":"2026-03-01","eta":"2026-04-15","product":"Sleeping Bag - 3-Season Blue/Gray","sku":"V4-02-SLEEPING-BAG-BLUE","asin":"B081VW93HX","qty":504,"unitPrice":8.0,"cartons":63,"inspectionDate":"","pickupDate":"","notes":"","destination":"China Warehouse"},{"id":3,"poNumber":"PO-00390","orderDate":"2026-03-01","eta":"2026-04-15","product":"Sleeping Bag - Summer Blue/Black","sku":"V4-03-SLEEPING-BAG-BLUE","asin":"B097YTDHKC","qty":500,"unitPrice":6.88,"cartons":50,"inspectionDate":"","pickupDate":"","notes":"","destination":"China Warehouse"},{"id":4,"poNumber":"PO-00390","orderDate":"2026-03-01","eta":"2026-04-15","product":"Sleeping Bag - Summer Orange/Black","sku":"V4-03-SLEEPING-BAG-ORANGE","asin":"B097YVH4GN","qty":500,"unitPrice":6.88,"cartons":50,"inspectionDate":"","pickupDate":"","notes":"","destination":"China Warehouse"},{"id":5,"poNumber":"PO-00390","orderDate":"2026-03-01","eta":"2026-04-15","product":"Sleeping Bag - Summer Silver/Black","sku":"V4-03-SLEEPING-BAG-BLACK","asin":"B097YTSTL7","qty":500,"unitPrice":6.88,"cartons":50,"inspectionDate":"","pickupDate":"","notes":"","destination":"China Warehouse"},{"id":6,"poNumber":"PO-00390","orderDate":"2026-03-01","eta":"2026-04-15","product":"Sleeping Bag - XXL Black/Black","sku":"V4-02-XXL-SLEEPING-BAG-BLACK","asin":"B097YXGTHQ","qty":600,"unitPrice":8.95,"cartons":120,"inspectionDate":"","pickupDate":"","notes":"","destination":"China Warehouse"},{"id":7,"poNumber":"PO-00390","orderDate":"2026-03-01","eta":"2026-04-15","product":"Sleeping Bag - XXL Black/Silver","sku":"V4-02-XXL-SLEEPING-BAG-SILVER","asin":"B0896X17S5","qty":1200,"unitPrice":8.85,"cartons":240,"inspectionDate":"","pickupDate":"","notes":"","destination":"China Warehouse"},{"id":8,"poNumber":"PO-00390","orderDate":"2026-03-01","eta":"2026-04-15","product":"Sleeping Bag - XXL Blue/Black","sku":"V4-02-XXL-SLEEPING-BAG-BLUE","asin":"B081VTZH2F","qty":1200,"unitPrice":8.85,"cartons":240,"inspectionDate":"","pickupDate":"","notes":"","destination":"China Warehouse"},{"id":9,"poNumber":"PO-00390","orderDate":"2026-03-01","eta":"2026-04-15","product":"Sleeping Bag - XXL Green/Gray","sku":"V4-02-XXL-SLEEPING-BAG-GREEN","asin":"B0896VSBVL","qty":500,"unitPrice":8.85,"cartons":100,"inspectionDate":"","pickupDate":"","notes":"","destination":"China Warehouse"},{"id":10,"poNumber":"PO-00390","orderDate":"2026-03-01","eta":"2026-04-15","product":"Sleeping Bag - XXL Orange/Gray","sku":"V4-02-XXL-SLEEPING-BAG-ORANGE","asin":"B0897D54RX","qty":800,"unitPrice":8.85,"cartons":160,"inspectionDate":"","pickupDate":"","notes":"","destination":"China Warehouse"},{"id":11,"poNumber":"PO-00391","orderDate":"2026-03-19","eta":"2026-04-18","product":"Beach Towel - Purple Mandala","sku":"V4-02-BEACHTOWEL-XL-PURPLEMANDALA","asin":"B0BWKGQNH4","qty":504,"unitPrice":4.05,"cartons":14,"inspectionDate":"","pickupDate":"","notes":"","destination":"China Warehouse"},{"id":12,"poNumber":"PO-00391","orderDate":"2026-03-19","eta":"2026-04-18","product":"Beach Towel - Ocean Vibe","sku":"V4-02-BEACHTOWEL-XL-OCEANVIBE","asin":"B0CCB5W5X2","qty":504,"unitPrice":4.05,"cartons":14,"inspectionDate":"","pickupDate":"","notes":"","destination":"China Warehouse"},{"id":13,"poNumber":"PO-00391","orderDate":"2026-03-19","eta":"2026-04-18","product":"Beach Towel - Sky's The Limit","sku":"V4-02-BEACHTOWEL-XL-SKYLIMIT","asin":"B0CCBM3NND","qty":504,"unitPrice":4.05,"cartons":14,"inspectionDate":"","pickupDate":"","notes":"","destination":"China Warehouse"},{"id":14,"poNumber":"PO-00391","orderDate":"2026-03-19","eta":"2026-04-18","product":"Travel Towel - Blue-Pink Large","sku":"V4-1-TT-LG-BLPI","asin":"B0766313HW","qty":200,"unitPrice":2.5,"cartons":5,"inspectionDate":"","pickupDate":"","notes":"","destination":"China Warehouse"},{"id":15,"poNumber":"PO-00391","orderDate":"2026-03-19","eta":"2026-04-18","product":"Travel Towel - Gray-Pink Large","sku":"V4-1-TRAVEL-TOWEL-LG-GRPI","asin":"B07GSH1FFZ","qty":200,"unitPrice":2.5,"cartons":5,"inspectionDate":"","pickupDate":"","notes":"","destination":"China Warehouse"},{"id":16,"poNumber":"PO-00391","orderDate":"2026-03-19","eta":"2026-04-18","product":"Travel Towel - Black Large","sku":"V4-02-TRAVEL-TOWEL-LG-BLK","asin":"B0CHN7GL7C","qty":400,"unitPrice":2.5,"cartons":8,"inspectionDate":"","pickupDate":"","notes":"","destination":"China Warehouse"},{"id":17,"poNumber":"PO-00391","orderDate":"2026-03-19","eta":"2026-04-18","product":"Travel Towel - Black Medium","sku":"V4-02-TRAVEL-TOWEL-MED-BLK","asin":"B0CHN5SZGL","qty":720,"unitPrice":1.58,"cartons":9,"inspectionDate":"","pickupDate":"","notes":"","destination":"China Warehouse"},{"id":18,"poNumber":"PO-00392","orderDate":"2026-03-26","eta":"2026-06-09","product":"Money Belt - Beige","sku":"2O-SPW8-7NFL","asin":"B00UKEJH14","qty":1350,"unitPrice":2.86,"cartons":15,"inspectionDate":"","pickupDate":"","notes":"","destination":"China Warehouse"},{"id":19,"poNumber":"PO-00392","orderDate":"2026-03-26","eta":"2026-06-09","product":"Money Belt - Black","sku":"UM-MR6P-WQWZ","asin":"B00WBMQ89C","qty":3600,"unitPrice":2.86,"cartons":40,"inspectionDate":"","pickupDate":"","notes":"","destination":"China Warehouse"},{"id":20,"poNumber":"PO-00392","orderDate":"2026-03-26","eta":"2026-06-09","product":"Money Belt - Gray","sku":"26-AFDM-I303","asin":"B01FWC9XOE","qty":2700,"unitPrice":2.86,"cartons":30,"inspectionDate":"","pickupDate":"","notes":"","destination":"China Warehouse"},{"id":21,"poNumber":"PO-00392","orderDate":"2026-03-26","eta":"2026-06-09","product":"Money Belt - Silver","sku":"TF-II1Y-DEEM","asin":"B01MFF8AEO","qty":1080,"unitPrice":2.86,"cartons":12,"inspectionDate":"","pickupDate":"","notes":"","destination":"China Warehouse"},{"id":22,"poNumber":"PO-00392","orderDate":"2026-03-26","eta":"2026-06-09","product":"Money Belt - Navy Blue","sku":"V4-01-MONEY-BELT-NAVY-BLUE","asin":"B0BZQP8JPH","qty":1080,"unitPrice":2.86,"cartons":12,"inspectionDate":"","pickupDate":"","notes":"","destination":"China Warehouse"},{"id":23,"poNumber":"PO-00392","orderDate":"2026-03-26","eta":"2026-06-09","product":"Money Belt - Pure Black","sku":"V4-01-MONEY-BELT-PURE-BLACK","asin":"B0BZQL5LR2","qty":1350,"unitPrice":2.86,"cartons":15,"inspectionDate":"","pickupDate":"","notes":"","destination":"China Warehouse"},{"id":24,"poNumber":"PO-00392","orderDate":"2026-03-26","eta":"2026-06-09","product":"Simplified Money Belt - Beige","sku":"V4-02-MONEY-BELT-BEIGE","asin":"B0CXRHJLKJ","qty":1080,"unitPrice":3.34,"cartons":12,"inspectionDate":"","pickupDate":"","notes":"","destination":"China Warehouse"},{"id":25,"poNumber":"PO-00392","orderDate":"2026-03-26","eta":"2026-06-09","product":"Simplified Money Belt - Black","sku":"V4-02-MONEY-BELT-BLACK","asin":"B0CXR618Y1","qty":1080,"unitPrice":3.34,"cartons":12,"inspectionDate":"","pickupDate":"","notes":"","destination":"China Warehouse"},{"id":26,"poNumber":"PO-00392","orderDate":"2026-03-26","eta":"2026-06-09","product":"Neck Pouch Original - Pure Black","sku":"V4-01-NECK-POUCH-PURE-BLACK","asin":"B0BZQKN2B7","qty":1050,"unitPrice":2.86,"cartons":7,"inspectionDate":"","pickupDate":"","notes":"","destination":"China Warehouse"},{"id":27,"poNumber":"PO-00394","orderDate":"2026-03-26","eta":"2026-05-25","product":"Toiletry Bag - Shadow Gray","sku":"TGTTBGray05","asin":"B07RK1162H","qty":600,"unitPrice":5.726,"cartons":20,"inspectionDate":"","pickupDate":"","notes":"","destination":"China Warehouse"},{"id":28,"poNumber":"PO-00394","orderDate":"2026-03-26","eta":"2026-05-25","product":"Toiletry Bag - Light Blue","sku":"TGTTBBlue02","asin":"B01N7J2VQJ","qty":600,"unitPrice":5.726,"cartons":20,"inspectionDate":"","pickupDate":"","notes":"","destination":"China Warehouse"},{"id":29,"poNumber":"PO-00394","orderDate":"2026-03-26","eta":"2026-05-25","product":"VENTURE 4TH Toiletry Bag - Surfing Vibes","sku":"V4-02-TOILETRYBAG-SURFING","asin":"B0BJGD9V8T","qty":600,"unitPrice":5.84,"cartons":20,"inspectionDate":"","pickupDate":"","notes":"","destination":"China Warehouse"},{"id":30,"poNumber":"PO-00394","orderDate":"2026-03-26","eta":"2026-05-25","product":"VENTURE 4TH Toiletry Bag - Green Leaves","sku":"V4-02-TOILETRYBAG-GREENLEAVES","asin":"B0BJGR4V67","qty":600,"unitPrice":5.84,"cartons":20,"inspectionDate":"","pickupDate":"","notes":"","destination":"China Warehouse"},{"id":31,"poNumber":"PO-00394","orderDate":"2026-03-26","eta":"2026-05-25","product":"VENTURE 4TH Toiletry Bag - Dark Green","sku":"V4-03-TOILETRYBAG-DARKGREEN","asin":"B0C7YMK5P3","qty":600,"unitPrice":5.726,"cartons":20,"inspectionDate":"","pickupDate":"","notes":"","destination":"China Warehouse"},{"id":32,"poNumber":"PO-00394","orderDate":"2026-03-26","eta":"2026-05-25","product":"Money Belt - Beige","sku":"2O-SPW8-7NFL","asin":"B00UKEJH14","qty":1440,"unitPrice":2.86,"cartons":16,"inspectionDate":"","pickupDate":"","notes":"","destination":"China Warehouse"},{"id":33,"poNumber":"PO-00394","orderDate":"2026-03-26","eta":"2026-05-25","product":"Money Belt - Black","sku":"UM-MR6P-WQWZ","asin":"B00WBMQ89C","qty":3600,"unitPrice":2.86,"cartons":40,"inspectionDate":"","pickupDate":"","notes":"","destination":"China Warehouse"},{"id":34,"poNumber":"PO-00394","orderDate":"2026-03-26","eta":"2026-05-25","product":"Money Belt - Gray","sku":"26-AFDM-I303","asin":"B01FWC9XOE","qty":2700,"unitPrice":2.86,"cartons":30,"inspectionDate":"","pickupDate":"","notes":"","destination":"China Warehouse"},{"id":35,"poNumber":"PO-00394","orderDate":"2026-03-26","eta":"2026-05-25","product":"Money Belt - Green","sku":"V4-01-MONEY-BELT-GREEN","asin":"B07GSJ5B2Z","qty":540,"unitPrice":2.86,"cartons":6,"inspectionDate":"","pickupDate":"","notes":"","destination":"China Warehouse"},{"id":36,"poNumber":"PO-00394","orderDate":"2026-03-26","eta":"2026-05-25","product":"Money Belt - Purple","sku":"V4-01-MONEY-BELT-PURPLE","asin":"B07GSHT14K","qty":540,"unitPrice":2.86,"cartons":6,"inspectionDate":"","pickupDate":"","notes":"","destination":"China Warehouse"},{"id":37,"poNumber":"PO-00394","orderDate":"2026-03-26","eta":"2026-05-25","product":"Money Belt - Turquoise","sku":"V4-01-MONEY-BELT-TURQUOISE","asin":"B07GSHNJBJ","qty":360,"unitPrice":2.86,"cartons":4,"inspectionDate":"","pickupDate":"","notes":"","destination":"China Warehouse"},{"id":38,"poNumber":"PO-00394","orderDate":"2026-03-26","eta":"2026-05-25","product":"Money Belt - Pure Black","sku":"V4-01-MONEY-BELT-PURE-BLACK","asin":"B0BZQL5LR2","qty":2700,"unitPrice":2.86,"cartons":30,"inspectionDate":"","pickupDate":"","notes":"","destination":"China Warehouse"},{"id":39,"poNumber":"PO-00394","orderDate":"2026-03-26","eta":"2026-05-25","product":"Money Belt - Navy Blue","sku":"V4-01-MONEY-BELT-NAVY-BLUE","asin":"B0BZQP8JPH","qty":1080,"unitPrice":2.86,"cartons":12,"inspectionDate":"","pickupDate":"","notes":"","destination":"China Warehouse"},{"id":40,"poNumber":"PO-00394","orderDate":"2026-03-26","eta":"2026-05-25","product":"Simplified Money Belt - Black","sku":"V4-02-MONEY-BELT-BLACK","asin":"B0CXR618Y1","qty":1080,"unitPrice":3.34,"cartons":12,"inspectionDate":"","pickupDate":"","notes":"","destination":"China Warehouse"},{"id":41,"poNumber":"PO-00394","orderDate":"2026-03-26","eta":"2026-05-25","product":"Simplified Money Belt - Army","sku":"V4-02-MONEY-BELT-ARMY","asin":"B0CXRN8HZC","qty":360,"unitPrice":3.34,"cartons":4,"inspectionDate":"","pickupDate":"","notes":"","destination":"China Warehouse"},{"id":42,"poNumber":"PO-00394","orderDate":"2026-03-26","eta":"2026-05-25","product":"Simplified Money Belt - Beige","sku":"V4-02-MONEY-BELT-BEIGE","asin":"B0CXRHJLKJ","qty":1080,"unitPrice":3.34,"cartons":12,"inspectionDate":"","pickupDate":"","notes":"","destination":"China Warehouse"},{"id":43,"poNumber":"PO-00394","orderDate":"2026-03-26","eta":"2026-05-25","product":"Money Belt + Sleeves - Beige","sku":"25-2V3N-1GRN","asin":"B01M8Q1QKG","qty":540,"unitPrice":2.86,"cartons":6,"inspectionDate":"","pickupDate":"","notes":"","destination":"China Warehouse"},{"id":44,"poNumber":"PO-00394","orderDate":"2026-03-26","eta":"2026-05-25","product":"Money Belt + Sleeves - Black","sku":"34-UKXU-IUOP","asin":"B01M9IPIFV","qty":360,"unitPrice":2.86,"cartons":4,"inspectionDate":"","pickupDate":"","notes":"","destination":"China Warehouse"},{"id":45,"poNumber":"PO-00394","orderDate":"2026-03-26","eta":"2026-05-25","product":"Money Belt + Sleeves - Brown","sku":"CG-O1P1-U95R","asin":"B01M4QWYK1","qty":360,"unitPrice":2.86,"cartons":4,"inspectionDate":"","pickupDate":"","notes":"","destination":"China Warehouse"},{"id":46,"poNumber":"PO-00394","orderDate":"2026-03-26","eta":"2026-05-25","product":"Neck Pouch Original - Beige","sku":"YM-MCR3-QEPV","asin":"B0743LHBN8","qty":600,"unitPrice":2.86,"cartons":4,"inspectionDate":"","pickupDate":"","notes":"","destination":"China Warehouse"},{"id":47,"poNumber":"PO-00394","orderDate":"2026-03-26","eta":"2026-05-25","product":"Neck Pouch Original - Brown","sku":"D7-PPK1-HYZR","asin":"B010LSCH0G","qty":300,"unitPrice":2.86,"cartons":2,"inspectionDate":"","pickupDate":"","notes":"","destination":"China Warehouse"},{"id":48,"poNumber":"PO-00394","orderDate":"2026-03-26","eta":"2026-05-25","product":"Neck Pouch Original - Silver","sku":"0T-JJOI-CKVF","asin":"B01MD19VH3","qty":300,"unitPrice":2.86,"cartons":2,"inspectionDate":"","pickupDate":"","notes":"","destination":"China Warehouse"},{"id":49,"poNumber":"PO-00394","orderDate":"2026-03-26","eta":"2026-05-25","product":"Simplified Neck Pouch - Black","sku":"V4-03-NECK-POUCH-BLACK","asin":"B0CXQLMX4G","qty":300,"unitPrice":3.31,"cartons":2,"inspectionDate":"","pickupDate":"","notes":"","destination":"China Warehouse"},{"id":50,"poNumber":"PO-00394","orderDate":"2026-03-26","eta":"2026-05-25","product":"Simplified Neck Pouch - Silver","sku":"V4-03-NECK-POUCH-SILVER","asin":"B0CXRDK78H","qty":300,"unitPrice":3.31,"cartons":2,"inspectionDate":"","pickupDate":"","notes":"","destination":"China Warehouse"},{"id":51,"poNumber":"PO-00394","orderDate":"2026-03-26","eta":"2026-05-25","product":"New Design Neck Pouch - Blue","sku":"V4-02-NECK-POUCH-BLUE","asin":"B07FPQ42L7","qty":300,"unitPrice":2.86,"cartons":2,"inspectionDate":"","pickupDate":"","notes":"","destination":"China Warehouse"},{"id":52,"poNumber":"PO-00394","orderDate":"2026-03-26","eta":"2026-05-25","product":"New Design Neck Pouch - Gray","sku":"V4-02-NECK-POUCH-GRAY","asin":"B07TCPVY4C","qty":300,"unitPrice":2.86,"cartons":2,"inspectionDate":"","pickupDate":"","notes":"","destination":"China Warehouse"},{"id":53,"poNumber":"PO-00394","orderDate":"2026-03-26","eta":"2026-05-25","product":"New Design Neck Pouch - Green","sku":"V4-02-NECK-POUCH-GREEN","asin":"B07FPS474D","qty":300,"unitPrice":2.86,"cartons":2,"inspectionDate":"","pickupDate":"","notes":"","destination":"China Warehouse"},{"id":54,"poNumber":"PO-00394","orderDate":"2026-03-26","eta":"2026-05-25","product":"Toiletry Bag - Green","sku":"TGTTBGree04","asin":"B075SP9QL4","qty":600,"unitPrice":5.726,"cartons":20,"inspectionDate":"","pickupDate":"","notes":"","destination":"China Warehouse"},{"id":55,"poNumber":"PO-00394","orderDate":"2026-03-26","eta":"2026-05-25","product":"VENTURE 4TH Toiletry Bag - Black","sku":"V4-03-TOILETRYBAG-BLACK","asin":"B0C7YTYP77","qty":900,"unitPrice":5.726,"cartons":30,"inspectionDate":"","pickupDate":"","notes":"","destination":"China Warehouse"},{"id":56,"poNumber":"PO-00394","orderDate":"2026-03-26","eta":"2026-05-25","product":"VENTURE 4TH Toiletry Bag - Purple","sku":"V4-03-TOILETRYBAG-PURPLE","asin":"B0C7YRL573","qty":600,"unitPrice":5.726,"cartons":20,"inspectionDate":"","pickupDate":"","notes":"","destination":"China Warehouse"},{"id":57,"poNumber":"PO-00394","orderDate":"2026-03-26","eta":"2026-05-25","product":"Neck Pouch Original - Black","sku":"VT-ZDCT-G7ML","asin":"B014UULU7M","qty":300,"unitPrice":2.86,"cartons":2,"inspectionDate":"","pickupDate":"","notes":"","destination":"China Warehouse"}];

const SHIPMENTS_SEED = [];

const SUGGESTED_SEED = [
];
const VENDORS_SEED = [{"id":1,"businessName":"Shenzhen Charming Luggage Co.","pointOfContact":"Betty","last4Account":"","address":"Floor 2,Yinliantong Industrial zone\nZhangbei Road, Ailian,Longgang District\nShenzhen\nGuangdong\n518172\nCN"},{"id":2,"businessName":"JIANGSU NEW FEELING OUTDOORS MANUFACTURING CO.,LTD","pointOfContact":"Sherry Yin","last4Account":"","address":"312\nDaoshu Town\nDanyang City\nJiangsu\n212300\nCN"},{"id":3,"businessName":"CHANGZHOU NEW LIFE TEXTILE CO., LTD","pointOfContact":"","last4Account":"","address":"Chengxi Industrial Park, Hutang Town\nWujin District, Changzhou\nJiangsu\n213164\nCN"},{"id":4,"businessName":"Ningbo Golden Fox Outdoor Products Co., Ltd.","pointOfContact":"David Shui","last4Account":"","address":"No.7 Xiulian Rd, Gaoqiao Zhen Haishu District\nNingbo\nZhejiang\n315016\nCN"},{"id":5,"businessName":"Shaoxing City Haiyuan Knitting and Textile Co.,Ltd","pointOfContact":"Lizzy","last4Account":"","address":"No. 1, Qianfan Road\nAnchang Industrial Zone\nShaoxing City, Keqiao District\nZhejiang\n312000\nCN"},{"id":6,"businessName":"Guangzhou Tuomashi Bags Technology Co., Ltd.","pointOfContact":"","last4Account":"","address":"No.15, 1 Lane, Xinzhuang, 8 Team\nYishan Village, Shiling Town, Huadu District\nGuangzhou\nGuangdong\n510860\nCN"},{"id":7,"businessName":"THAIBINH GROUP","pointOfContact":"Than Thi Thanh Thuy","last4Account":"","address":"5A XUYEN A HIGHWAY\nAN BINH WARD\nDI AN CITY\nB\u00ecnh D\u01b0\u01a1ng\n720000\nVN"}];

const PO_PAYMENTS_SEED = [];

const WH_SETTINGS_SEED = {"east":{"name":"AWD","ratio":60},"west":{"name":"FBA","ratio":40}};

// ─── Storage Locations ────────────────────────────────────────────────────────
const LOCATIONS_SEED = [{"id":1,"name":"China Warehouse","type":"storage","notes":"Factory/supplier stock in China"}];
// Each location: { id, name, type, notes }
// type: "supplier"    — origin / factory (shown in From dropdowns)
//       "fulfillment" — destination that counts toward forecasting inventory
//       "storage"     — destination EXCLUDED from forecasting available inventory
// The primary WHs (A2BE / A2BW) are NOT in this list — they are defined by warehouseSettings.

const EMPTY_LOCATION = { id:null, name:"", type:"fulfillment", notes:"" };
// Helper: returns true if a location name resolves to a storage-only location
const isStorageLoc = (destName, locations) =>
  !!(locations||[]).find(l => l.name === destName && l.type === "storage");

// Renders grouped <option> elements for location dropdowns
// mode: "from" = supplier + fulfillment + storage | "to" = fulfillment + storage only
function LocationOptions({locations, warehouseSettings, mode="to", includeFactory=false}) {
  const suppliers   = (locations||[]).filter(l=>l.type==="supplier");
  const fulfillment = (locations||[]).filter(l=>l.type==="fulfillment");
  const storage     = (locations||[]).filter(l=>l.type==="storage");
  const en = warehouseSettings?.east?.name||"A2BE";
  const wn = warehouseSettings?.west?.name||"A2BW";
  return (
    <>
      {mode==="from" && (
        <optgroup label="Supplier Locations">
          {includeFactory && <option value="Factory">Factory / Supplier</option>}
          {suppliers.map(l=><option key={l.id} value={l.name}>{l.name}</option>)}
          {suppliers.length===0 && !includeFactory && <option value="Factory">Factory / Supplier</option>}
        </optgroup>
      )}
      <optgroup label="Fulfillment Warehouses">
        <option value={en}>{en} (East)</option>
        <option value={wn}>{wn} (West)</option>
        {fulfillment.map(l=><option key={l.id} value={l.name}>{l.name}</option>)}
      </optgroup>
      {storage.length>0 && (
        <optgroup label="Storage Warehouses (excluded from forecasting)">
          {storage.map(l=><option key={l.id} value={l.name}>{l.name}</option>)}
        </optgroup>
      )}
    </>
  );
}

const EMPTY_VENDOR = { id:null, businessName:"", pointOfContact:"", last4Account:"", address:"" };

// ─── Demo starting state ─────────────────────────────────────────────────────
// This is the pre-loaded demo data. Replace with your own data by:
// 1. Entering your products in the Dashboard tab
// 2. Adding your POs and shipments
// 3. Using Reports → Export JSON to save your state
// 4. Paste the exported JSON here as LATEST_EXPORT to persist across deployments
const LATEST_EXPORT = {"exportedAt":"2026-04-06T00:00:00.000Z","version":1,"state":{"pos":[{"id":1,"poNumber":"PO-00390","orderDate":"2026-03-01","eta":"2026-04-15","product":"Sleeping Bag - 3-Season Black/Silver","sku":"V4-02-SLEEPING-BAG-BLK","asin":"B081VXZ4YH","qty":504,"unitPrice":8.0,"cartons":63,"inspectionDate":"","pickupDate":"","notes":"","destination":"China Warehouse"},{"id":2,"poNumber":"PO-00390","orderDate":"2026-03-01","eta":"2026-04-15","product":"Sleeping Bag - 3-Season Blue/Gray","sku":"V4-02-SLEEPING-BAG-BLUE","asin":"B081VW93HX","qty":504,"unitPrice":8.0,"cartons":63,"inspectionDate":"","pickupDate":"","notes":"","destination":"China Warehouse"},{"id":3,"poNumber":"PO-00390","orderDate":"2026-03-01","eta":"2026-04-15","product":"Sleeping Bag - Summer Blue/Black","sku":"V4-03-SLEEPING-BAG-BLUE","asin":"B097YTDHKC","qty":500,"unitPrice":6.88,"cartons":50,"inspectionDate":"","pickupDate":"","notes":"","destination":"China Warehouse"},{"id":4,"poNumber":"PO-00390","orderDate":"2026-03-01","eta":"2026-04-15","product":"Sleeping Bag - Summer Orange/Black","sku":"V4-03-SLEEPING-BAG-ORANGE","asin":"B097YVH4GN","qty":500,"unitPrice":6.88,"cartons":50,"inspectionDate":"","pickupDate":"","notes":"","destination":"China Warehouse"},{"id":5,"poNumber":"PO-00390","orderDate":"2026-03-01","eta":"2026-04-15","product":"Sleeping Bag - Summer Silver/Black","sku":"V4-03-SLEEPING-BAG-BLACK","asin":"B097YTSTL7","qty":500,"unitPrice":6.88,"cartons":50,"inspectionDate":"","pickupDate":"","notes":"","destination":"China Warehouse"},{"id":6,"poNumber":"PO-00390","orderDate":"2026-03-01","eta":"2026-04-15","product":"Sleeping Bag - XXL Black/Black","sku":"V4-02-XXL-SLEEPING-BAG-BLACK","asin":"B097YXGTHQ","qty":600,"unitPrice":8.95,"cartons":120,"inspectionDate":"","pickupDate":"","notes":"","destination":"China Warehouse"},{"id":7,"poNumber":"PO-00390","orderDate":"2026-03-01","eta":"2026-04-15","product":"Sleeping Bag - XXL Black/Silver","sku":"V4-02-XXL-SLEEPING-BAG-SILVER","asin":"B0896X17S5","qty":1200,"unitPrice":8.85,"cartons":240,"inspectionDate":"","pickupDate":"","notes":"","destination":"China Warehouse"},{"id":8,"poNumber":"PO-00390","orderDate":"2026-03-01","eta":"2026-04-15","product":"Sleeping Bag - XXL Blue/Black","sku":"V4-02-XXL-SLEEPING-BAG-BLUE","asin":"B081VTZH2F","qty":1200,"unitPrice":8.85,"cartons":240,"inspectionDate":"","pickupDate":"","notes":"","destination":"China Warehouse"},{"id":9,"poNumber":"PO-00390","orderDate":"2026-03-01","eta":"2026-04-15","product":"Sleeping Bag - XXL Green/Gray","sku":"V4-02-XXL-SLEEPING-BAG-GREEN","asin":"B0896VSBVL","qty":500,"unitPrice":8.85,"cartons":100,"inspectionDate":"","pickupDate":"","notes":"","destination":"China Warehouse"},{"id":10,"poNumber":"PO-00390","orderDate":"2026-03-01","eta":"2026-04-15","product":"Sleeping Bag - XXL Orange/Gray","sku":"V4-02-XXL-SLEEPING-BAG-ORANGE","asin":"B0897D54RX","qty":800,"unitPrice":8.85,"cartons":160,"inspectionDate":"","pickupDate":"","notes":"","destination":"China Warehouse"},{"id":11,"poNumber":"PO-00391","orderDate":"2026-03-19","eta":"2026-04-18","product":"Beach Towel - Purple Mandala","sku":"V4-02-BEACHTOWEL-XL-PURPLEMANDALA","asin":"B0BWKGQNH4","qty":504,"unitPrice":4.05,"cartons":14,"inspectionDate":"","pickupDate":"","notes":"","destination":"China Warehouse"},{"id":12,"poNumber":"PO-00391","orderDate":"2026-03-19","eta":"2026-04-18","product":"Beach Towel - Ocean Vibe","sku":"V4-02-BEACHTOWEL-XL-OCEANVIBE","asin":"B0CCB5W5X2","qty":504,"unitPrice":4.05,"cartons":14,"inspectionDate":"","pickupDate":"","notes":"","destination":"China Warehouse"},{"id":13,"poNumber":"PO-00391","orderDate":"2026-03-19","eta":"2026-04-18","product":"Beach Towel - Sky's The Limit","sku":"V4-02-BEACHTOWEL-XL-SKYLIMIT","asin":"B0CCBM3NND","qty":504,"unitPrice":4.05,"cartons":14,"inspectionDate":"","pickupDate":"","notes":"","destination":"China Warehouse"},{"id":14,"poNumber":"PO-00391","orderDate":"2026-03-19","eta":"2026-04-18","product":"Travel Towel - Blue-Pink Large","sku":"V4-1-TT-LG-BLPI","asin":"B0766313HW","qty":200,"unitPrice":2.5,"cartons":5,"inspectionDate":"","pickupDate":"","notes":"","destination":"China Warehouse"},{"id":15,"poNumber":"PO-00391","orderDate":"2026-03-19","eta":"2026-04-18","product":"Travel Towel - Gray-Pink Large","sku":"V4-1-TRAVEL-TOWEL-LG-GRPI","asin":"B07GSH1FFZ","qty":200,"unitPrice":2.5,"cartons":5,"inspectionDate":"","pickupDate":"","notes":"","destination":"China Warehouse"},{"id":16,"poNumber":"PO-00391","orderDate":"2026-03-19","eta":"2026-04-18","product":"Travel Towel - Black Large","sku":"V4-02-TRAVEL-TOWEL-LG-BLK","asin":"B0CHN7GL7C","qty":400,"unitPrice":2.5,"cartons":8,"inspectionDate":"","pickupDate":"","notes":"","destination":"China Warehouse"},{"id":17,"poNumber":"PO-00391","orderDate":"2026-03-19","eta":"2026-04-18","product":"Travel Towel - Black Medium","sku":"V4-02-TRAVEL-TOWEL-MED-BLK","asin":"B0CHN5SZGL","qty":720,"unitPrice":1.58,"cartons":9,"inspectionDate":"","pickupDate":"","notes":"","destination":"China Warehouse"},{"id":18,"poNumber":"PO-00392","orderDate":"2026-03-26","eta":"2026-06-09","product":"Money Belt - Beige","sku":"2O-SPW8-7NFL","asin":"B00UKEJH14","qty":1350,"unitPrice":2.86,"cartons":15,"inspectionDate":"","pickupDate":"","notes":"","destination":"China Warehouse"},{"id":19,"poNumber":"PO-00392","orderDate":"2026-03-26","eta":"2026-06-09","product":"Money Belt - Black","sku":"UM-MR6P-WQWZ","asin":"B00WBMQ89C","qty":3600,"unitPrice":2.86,"cartons":40,"inspectionDate":"","pickupDate":"","notes":"","destination":"China Warehouse"},{"id":20,"poNumber":"PO-00392","orderDate":"2026-03-26","eta":"2026-06-09","product":"Money Belt - Gray","sku":"26-AFDM-I303","asin":"B01FWC9XOE","qty":2700,"unitPrice":2.86,"cartons":30,"inspectionDate":"","pickupDate":"","notes":"","destination":"China Warehouse"},{"id":21,"poNumber":"PO-00392","orderDate":"2026-03-26","eta":"2026-06-09","product":"Money Belt - Silver","sku":"TF-II1Y-DEEM","asin":"B01MFF8AEO","qty":1080,"unitPrice":2.86,"cartons":12,"inspectionDate":"","pickupDate":"","notes":"","destination":"China Warehouse"},{"id":22,"poNumber":"PO-00392","orderDate":"2026-03-26","eta":"2026-06-09","product":"Money Belt - Navy Blue","sku":"V4-01-MONEY-BELT-NAVY-BLUE","asin":"B0BZQP8JPH","qty":1080,"unitPrice":2.86,"cartons":12,"inspectionDate":"","pickupDate":"","notes":"","destination":"China Warehouse"},{"id":23,"poNumber":"PO-00392","orderDate":"2026-03-26","eta":"2026-06-09","product":"Money Belt - Pure Black","sku":"V4-01-MONEY-BELT-PURE-BLACK","asin":"B0BZQL5LR2","qty":1350,"unitPrice":2.86,"cartons":15,"inspectionDate":"","pickupDate":"","notes":"","destination":"China Warehouse"},{"id":24,"poNumber":"PO-00392","orderDate":"2026-03-26","eta":"2026-06-09","product":"Simplified Money Belt - Beige","sku":"V4-02-MONEY-BELT-BEIGE","asin":"B0CXRHJLKJ","qty":1080,"unitPrice":3.34,"cartons":12,"inspectionDate":"","pickupDate":"","notes":"","destination":"China Warehouse"},{"id":25,"poNumber":"PO-00392","orderDate":"2026-03-26","eta":"2026-06-09","product":"Simplified Money Belt - Black","sku":"V4-02-MONEY-BELT-BLACK","asin":"B0CXR618Y1","qty":1080,"unitPrice":3.34,"cartons":12,"inspectionDate":"","pickupDate":"","notes":"","destination":"China Warehouse"},{"id":26,"poNumber":"PO-00392","orderDate":"2026-03-26","eta":"2026-06-09","product":"Neck Pouch Original - Pure Black","sku":"V4-01-NECK-POUCH-PURE-BLACK","asin":"B0BZQKN2B7","qty":1050,"unitPrice":2.86,"cartons":7,"inspectionDate":"","pickupDate":"","notes":"","destination":"China Warehouse"},{"id":27,"poNumber":"PO-00394","orderDate":"2026-03-26","eta":"2026-05-25","product":"Toiletry Bag - Shadow Gray","sku":"TGTTBGray05","asin":"B07RK1162H","qty":600,"unitPrice":5.726,"cartons":20,"inspectionDate":"","pickupDate":"","notes":"","destination":"China Warehouse"},{"id":28,"poNumber":"PO-00394","orderDate":"2026-03-26","eta":"2026-05-25","product":"Toiletry Bag - Light Blue","sku":"TGTTBBlue02","asin":"B01N7J2VQJ","qty":600,"unitPrice":5.726,"cartons":20,"inspectionDate":"","pickupDate":"","notes":"","destination":"China Warehouse"},{"id":29,"poNumber":"PO-00394","orderDate":"2026-03-26","eta":"2026-05-25","product":"VENTURE 4TH Toiletry Bag - Surfing Vibes","sku":"V4-02-TOILETRYBAG-SURFING","asin":"B0BJGD9V8T","qty":600,"unitPrice":5.84,"cartons":20,"inspectionDate":"","pickupDate":"","notes":"","destination":"China Warehouse"},{"id":30,"poNumber":"PO-00394","orderDate":"2026-03-26","eta":"2026-05-25","product":"VENTURE 4TH Toiletry Bag - Green Leaves","sku":"V4-02-TOILETRYBAG-GREENLEAVES","asin":"B0BJGR4V67","qty":600,"unitPrice":5.84,"cartons":20,"inspectionDate":"","pickupDate":"","notes":"","destination":"China Warehouse"},{"id":31,"poNumber":"PO-00394","orderDate":"2026-03-26","eta":"2026-05-25","product":"VENTURE 4TH Toiletry Bag - Dark Green","sku":"V4-03-TOILETRYBAG-DARKGREEN","asin":"B0C7YMK5P3","qty":600,"unitPrice":5.726,"cartons":20,"inspectionDate":"","pickupDate":"","notes":"","destination":"China Warehouse"},{"id":32,"poNumber":"PO-00394","orderDate":"2026-03-26","eta":"2026-05-25","product":"Money Belt - Beige","sku":"2O-SPW8-7NFL","asin":"B00UKEJH14","qty":1440,"unitPrice":2.86,"cartons":16,"inspectionDate":"","pickupDate":"","notes":"","destination":"China Warehouse"},{"id":33,"poNumber":"PO-00394","orderDate":"2026-03-26","eta":"2026-05-25","product":"Money Belt - Black","sku":"UM-MR6P-WQWZ","asin":"B00WBMQ89C","qty":3600,"unitPrice":2.86,"cartons":40,"inspectionDate":"","pickupDate":"","notes":"","destination":"China Warehouse"},{"id":34,"poNumber":"PO-00394","orderDate":"2026-03-26","eta":"2026-05-25","product":"Money Belt - Gray","sku":"26-AFDM-I303","asin":"B01FWC9XOE","qty":2700,"unitPrice":2.86,"cartons":30,"inspectionDate":"","pickupDate":"","notes":"","destination":"China Warehouse"},{"id":35,"poNumber":"PO-00394","orderDate":"2026-03-26","eta":"2026-05-25","product":"Money Belt - Green","sku":"V4-01-MONEY-BELT-GREEN","asin":"B07GSJ5B2Z","qty":540,"unitPrice":2.86,"cartons":6,"inspectionDate":"","pickupDate":"","notes":"","destination":"China Warehouse"},{"id":36,"poNumber":"PO-00394","orderDate":"2026-03-26","eta":"2026-05-25","product":"Money Belt - Purple","sku":"V4-01-MONEY-BELT-PURPLE","asin":"B07GSHT14K","qty":540,"unitPrice":2.86,"cartons":6,"inspectionDate":"","pickupDate":"","notes":"","destination":"China Warehouse"},{"id":37,"poNumber":"PO-00394","orderDate":"2026-03-26","eta":"2026-05-25","product":"Money Belt - Turquoise","sku":"V4-01-MONEY-BELT-TURQUOISE","asin":"B07GSHNJBJ","qty":360,"unitPrice":2.86,"cartons":4,"inspectionDate":"","pickupDate":"","notes":"","destination":"China Warehouse"},{"id":38,"poNumber":"PO-00394","orderDate":"2026-03-26","eta":"2026-05-25","product":"Money Belt - Pure Black","sku":"V4-01-MONEY-BELT-PURE-BLACK","asin":"B0BZQL5LR2","qty":2700,"unitPrice":2.86,"cartons":30,"inspectionDate":"","pickupDate":"","notes":"","destination":"China Warehouse"},{"id":39,"poNumber":"PO-00394","orderDate":"2026-03-26","eta":"2026-05-25","product":"Money Belt - Navy Blue","sku":"V4-01-MONEY-BELT-NAVY-BLUE","asin":"B0BZQP8JPH","qty":1080,"unitPrice":2.86,"cartons":12,"inspectionDate":"","pickupDate":"","notes":"","destination":"China Warehouse"},{"id":40,"poNumber":"PO-00394","orderDate":"2026-03-26","eta":"2026-05-25","product":"Simplified Money Belt - Black","sku":"V4-02-MONEY-BELT-BLACK","asin":"B0CXR618Y1","qty":1080,"unitPrice":3.34,"cartons":12,"inspectionDate":"","pickupDate":"","notes":"","destination":"China Warehouse"},{"id":41,"poNumber":"PO-00394","orderDate":"2026-03-26","eta":"2026-05-25","product":"Simplified Money Belt - Army","sku":"V4-02-MONEY-BELT-ARMY","asin":"B0CXRN8HZC","qty":360,"unitPrice":3.34,"cartons":4,"inspectionDate":"","pickupDate":"","notes":"","destination":"China Warehouse"},{"id":42,"poNumber":"PO-00394","orderDate":"2026-03-26","eta":"2026-05-25","product":"Simplified Money Belt - Beige","sku":"V4-02-MONEY-BELT-BEIGE","asin":"B0CXRHJLKJ","qty":1080,"unitPrice":3.34,"cartons":12,"inspectionDate":"","pickupDate":"","notes":"","destination":"China Warehouse"},{"id":43,"poNumber":"PO-00394","orderDate":"2026-03-26","eta":"2026-05-25","product":"Money Belt + Sleeves - Beige","sku":"25-2V3N-1GRN","asin":"B01M8Q1QKG","qty":540,"unitPrice":2.86,"cartons":6,"inspectionDate":"","pickupDate":"","notes":"","destination":"China Warehouse"},{"id":44,"poNumber":"PO-00394","orderDate":"2026-03-26","eta":"2026-05-25","product":"Money Belt + Sleeves - Black","sku":"34-UKXU-IUOP","asin":"B01M9IPIFV","qty":360,"unitPrice":2.86,"cartons":4,"inspectionDate":"","pickupDate":"","notes":"","destination":"China Warehouse"},{"id":45,"poNumber":"PO-00394","orderDate":"2026-03-26","eta":"2026-05-25","product":"Money Belt + Sleeves - Brown","sku":"CG-O1P1-U95R","asin":"B01M4QWYK1","qty":360,"unitPrice":2.86,"cartons":4,"inspectionDate":"","pickupDate":"","notes":"","destination":"China Warehouse"},{"id":46,"poNumber":"PO-00394","orderDate":"2026-03-26","eta":"2026-05-25","product":"Neck Pouch Original - Beige","sku":"YM-MCR3-QEPV","asin":"B0743LHBN8","qty":600,"unitPrice":2.86,"cartons":4,"inspectionDate":"","pickupDate":"","notes":"","destination":"China Warehouse"},{"id":47,"poNumber":"PO-00394","orderDate":"2026-03-26","eta":"2026-05-25","product":"Neck Pouch Original - Brown","sku":"D7-PPK1-HYZR","asin":"B010LSCH0G","qty":300,"unitPrice":2.86,"cartons":2,"inspectionDate":"","pickupDate":"","notes":"","destination":"China Warehouse"},{"id":48,"poNumber":"PO-00394","orderDate":"2026-03-26","eta":"2026-05-25","product":"Neck Pouch Original - Silver","sku":"0T-JJOI-CKVF","asin":"B01MD19VH3","qty":300,"unitPrice":2.86,"cartons":2,"inspectionDate":"","pickupDate":"","notes":"","destination":"China Warehouse"},{"id":49,"poNumber":"PO-00394","orderDate":"2026-03-26","eta":"2026-05-25","product":"Simplified Neck Pouch - Black","sku":"V4-03-NECK-POUCH-BLACK","asin":"B0CXQLMX4G","qty":300,"unitPrice":3.31,"cartons":2,"inspectionDate":"","pickupDate":"","notes":"","destination":"China Warehouse"},{"id":50,"poNumber":"PO-00394","orderDate":"2026-03-26","eta":"2026-05-25","product":"Simplified Neck Pouch - Silver","sku":"V4-03-NECK-POUCH-SILVER","asin":"B0CXRDK78H","qty":300,"unitPrice":3.31,"cartons":2,"inspectionDate":"","pickupDate":"","notes":"","destination":"China Warehouse"},{"id":51,"poNumber":"PO-00394","orderDate":"2026-03-26","eta":"2026-05-25","product":"New Design Neck Pouch - Blue","sku":"V4-02-NECK-POUCH-BLUE","asin":"B07FPQ42L7","qty":300,"unitPrice":2.86,"cartons":2,"inspectionDate":"","pickupDate":"","notes":"","destination":"China Warehouse"},{"id":52,"poNumber":"PO-00394","orderDate":"2026-03-26","eta":"2026-05-25","product":"New Design Neck Pouch - Gray","sku":"V4-02-NECK-POUCH-GRAY","asin":"B07TCPVY4C","qty":300,"unitPrice":2.86,"cartons":2,"inspectionDate":"","pickupDate":"","notes":"","destination":"China Warehouse"},{"id":53,"poNumber":"PO-00394","orderDate":"2026-03-26","eta":"2026-05-25","product":"New Design Neck Pouch - Green","sku":"V4-02-NECK-POUCH-GREEN","asin":"B07FPS474D","qty":300,"unitPrice":2.86,"cartons":2,"inspectionDate":"","pickupDate":"","notes":"","destination":"China Warehouse"},{"id":54,"poNumber":"PO-00394","orderDate":"2026-03-26","eta":"2026-05-25","product":"Toiletry Bag - Green","sku":"TGTTBGree04","asin":"B075SP9QL4","qty":600,"unitPrice":5.726,"cartons":20,"inspectionDate":"","pickupDate":"","notes":"","destination":"China Warehouse"},{"id":55,"poNumber":"PO-00394","orderDate":"2026-03-26","eta":"2026-05-25","product":"VENTURE 4TH Toiletry Bag - Black","sku":"V4-03-TOILETRYBAG-BLACK","asin":"B0C7YTYP77","qty":900,"unitPrice":5.726,"cartons":30,"inspectionDate":"","pickupDate":"","notes":"","destination":"China Warehouse"},{"id":56,"poNumber":"PO-00394","orderDate":"2026-03-26","eta":"2026-05-25","product":"VENTURE 4TH Toiletry Bag - Purple","sku":"V4-03-TOILETRYBAG-PURPLE","asin":"B0C7YRL573","qty":600,"unitPrice":5.726,"cartons":20,"inspectionDate":"","pickupDate":"","notes":"","destination":"China Warehouse"},{"id":57,"poNumber":"PO-00394","orderDate":"2026-03-26","eta":"2026-05-25","product":"Neck Pouch Original - Black","sku":"VT-ZDCT-G7ML","asin":"B014UULU7M","qty":300,"unitPrice":2.86,"cartons":2,"inspectionDate":"","pickupDate":"","notes":"","destination":"China Warehouse"}],"products":[{"moq":0,"sku":"V4-02-TRAVEL-TOWEL-MED-BLK","upc":2,"vel":[4.16,4.96,4.94,5.07,6.81,7.03,6.55,5.68,4.4,4.48,5.63,5.68],"asin":"","name":"Travel Towel - Black Medium","fnsku":"","notes":"","maxDOS":120,"minDOS":90,"dimUnit":"cm","unitsWH":{"east":320,"west":310},"velEast":[2.08,2.48,2.47,2.54,3.4,3.52,3.27,2.84,2.2,2.24,2.81,2.84],"velWest":[2.08,2.48,2.47,2.54,3.4,3.52,3.27,2.84,2.2,2.24,2.81,2.84],"whRatio":{"east":50,"west":50},"prodDays":31,"shipDays":35,"sellPrice":"9.99","unitWidth":0,"unitHeight":0,"unitLength":0,"cartonWidth":0,"cartonHeight":0,"cartonLength":0,"pricePerUnit":"1.58","qtyPerCarton":80,"cartonNetWeight":0,"cartonGrossWeight":0},{"moq":0,"sku":"V4-03-TRAVEL-TOWEL-MED-4PACK-A","upc":2,"vel":[2.94,3.61,4.03,3.53,4.77,4.93,4.58,3.97,3.07,3.13,3.97,3.97],"asin":"","name":"Travel Towel - 4 Pack Multicolor Medium","fnsku":"","notes":"China WH stock: 250","maxDOS":120,"minDOS":90,"dimUnit":"cm","unitsWH":{"east":160,"west":249},"velEast":[1.47,1.8,2.02,1.76,2.38,2.46,2.29,1.99,1.53,1.56,1.99,1.99],"velWest":[1.47,1.8,2.02,1.76,2.38,2.46,2.29,1.99,1.53,1.56,1.99,1.99],"whRatio":{"east":50,"west":50},"prodDays":90,"shipDays":10,"sellPrice":"24.95","unitWidth":0,"unitHeight":0,"unitLength":0,"cartonWidth":0,"cartonHeight":0,"cartonLength":0,"pricePerUnit":"3.95","qtyPerCarton":20,"cartonNetWeight":0,"cartonGrossWeight":0},{"moq":0,"sku":"V4-02-BEACHTOWEL-XL-SKYLIMIT","upc":2,"vel":[2.52,2.46,4.94,2.83,3.32,3.73,2.58,1.9,1.77,1.13,2.27,3.03],"asin":"","name":"Beach Towel - Sky's The Limit","fnsku":"","notes":"","maxDOS":120,"minDOS":90,"dimUnit":"cm","unitsWH":{"east":180,"west":166},"velEast":[1.26,1.23,2.47,1.42,1.66,1.86,1.29,0.95,0.89,0.56,1.14,1.51],"velWest":[1.26,1.23,2.47,1.42,1.66,1.86,1.29,0.95,0.89,0.56,1.14,1.51],"whRatio":{"east":50,"west":50},"prodDays":46,"shipDays":35,"sellPrice":"21.95","unitWidth":0,"unitHeight":0,"unitLength":0,"cartonWidth":0,"cartonHeight":0,"cartonLength":0,"pricePerUnit":"4.05","qtyPerCarton":36,"cartonNetWeight":0,"cartonGrossWeight":0},{"moq":0,"sku":"V4-02-TRAVEL-TOWEL-XL-BLK","upc":2,"vel":[2.26,2.21,2.42,2.73,3.68,3.8,3.52,3.06,2.37,2.42,3.07,3.06],"asin":"","name":"Travel Towel - Black Extra Large","fnsku":"","notes":"China WH stock: 320","maxDOS":120,"minDOS":90,"dimUnit":"cm","unitsWH":{"east":120,"west":153},"velEast":[1.13,1.1,1.21,1.36,1.84,1.9,1.76,1.53,1.19,1.21,1.53,1.53],"velWest":[1.13,1.1,1.21,1.36,1.84,1.9,1.76,1.53,1.19,1.21,1.53,1.53],"whRatio":{"east":50,"west":50},"prodDays":31,"shipDays":35,"sellPrice":"16.95","unitWidth":0,"unitHeight":0,"unitLength":0,"cartonWidth":0,"cartonHeight":0,"cartonLength":0,"pricePerUnit":"2.8","qtyPerCarton":40,"cartonNetWeight":0,"cartonGrossWeight":0},{"moq":0,"sku":"V4-02-BEACHTOWEL-XL-NAVYTURTLE","upc":2,"vel":[2.42,1.54,4.9,1.2,2.1,3.43,2.42,1.77,0.73,0.58,2.73,3.68],"asin":"","name":"Beach Towel - Navy Turtle","fnsku":"","notes":"China WH stock: 432","maxDOS":120,"minDOS":90,"dimUnit":"cm","unitsWH":{"east":72,"west":36},"velEast":[1.21,0.77,2.45,0.6,1.05,1.72,1.21,0.89,0.36,0.29,1.36,1.84],"velWest":[1.21,0.77,2.45,0.6,1.05,1.72,1.21,0.89,0.36,0.29,1.36,1.84],"whRatio":{"east":50,"west":50},"prodDays":46,"shipDays":35,"sellPrice":"21.95","unitWidth":0,"unitHeight":0,"unitLength":0,"cartonWidth":0,"cartonHeight":0,"cartonLength":0,"pricePerUnit":"4.05","qtyPerCarton":36,"cartonNetWeight":0,"cartonGrossWeight":0},{"moq":0,"sku":"V4-03-TRAVEL-TOWEL-LG-4PACK-A","upc":2,"vel":[2.06,1.71,2.45,2.5,3.42,3.5,3.26,2.84,2.2,2.23,2.83,2.84],"asin":"","name":"Travel Towel - 4 Pack Multicolor Large","fnsku":"","notes":"China WH stock: 230","maxDOS":120,"minDOS":90,"dimUnit":"cm","unitsWH":{"east":200,"west":112},"velEast":[1.03,0.85,1.23,1.25,1.71,1.75,1.63,1.42,1.1,1.11,1.42,1.42],"velWest":[1.03,0.85,1.23,1.25,1.71,1.75,1.63,1.42,1.1,1.11,1.42,1.42],"whRatio":{"east":50,"west":50},"prodDays":90,"shipDays":10,"sellPrice":"36.95","unitWidth":0,"unitHeight":0,"unitLength":0,"cartonWidth":0,"cartonHeight":0,"cartonLength":0,"pricePerUnit":"7.55","qtyPerCarton":10,"cartonNetWeight":0,"cartonGrossWeight":0},{"moq":0,"sku":"V4-02-TRAVEL-TOWEL-LG-BLK","upc":2,"vel":[1.87,1.82,1.74,2.27,3.06,3.13,2.97,2.55,1.97,2.03,2.53,2.55],"asin":"","name":"Travel Towel - Black Large","fnsku":"","notes":"China WH stock: 50","maxDOS":120,"minDOS":90,"dimUnit":"cm","unitsWH":{"east":250,"west":168},"velEast":[0.94,0.91,0.87,1.14,1.53,1.56,1.49,1.27,0.98,1.01,1.26,1.27],"velWest":[0.94,0.91,0.87,1.14,1.53,1.56,1.49,1.27,0.98,1.01,1.26,1.27],"whRatio":{"east":50,"west":50},"prodDays":31,"shipDays":35,"sellPrice":"14.95","unitWidth":0,"unitHeight":0,"unitLength":0,"cartonWidth":0,"cartonHeight":0,"cartonLength":0,"pricePerUnit":"2.5","qtyPerCarton":50,"cartonNetWeight":0,"cartonGrossWeight":0},{"moq":0,"sku":"V4-02-BEACHTOWEL-XL-PURPLEMANDALA","upc":2,"vel":[1.29,1.71,3.35,2.0,2.35,2.67,1.84,1.35,0.73,1.03,1.3,1.97],"asin":"","name":"Beach Towel - Purple Mandala","fnsku":"","notes":"China WH stock: 72","maxDOS":120,"minDOS":90,"dimUnit":"cm","unitsWH":{"east":72,"west":111},"velEast":[0.65,0.85,1.68,1.0,1.18,1.33,0.92,0.68,0.36,0.52,0.65,0.98],"velWest":[0.65,0.85,1.68,1.0,1.18,1.33,0.92,0.68,0.36,0.52,0.65,0.98],"whRatio":{"east":50,"west":50},"prodDays":46,"shipDays":35,"sellPrice":"21.95","unitWidth":0,"unitHeight":0,"unitLength":0,"cartonWidth":0,"cartonHeight":0,"cartonLength":0,"pricePerUnit":"4.05","qtyPerCarton":36,"cartonNetWeight":0,"cartonGrossWeight":0},{"moq":0,"sku":"V4-02-BEACHTOWEL-XL-WATERMELON","upc":2,"vel":[1.48,1.71,4.39,1.97,1.58,2.6,0.94,1.35,0.87,1.1,1.63,1.71],"asin":"","name":"Beach Towel - Watermelon","fnsku":"","notes":"China WH stock: 108","maxDOS":120,"minDOS":90,"dimUnit":"cm","unitsWH":{"east":36,"west":59},"velEast":[0.74,0.85,2.19,0.98,0.79,1.3,0.47,0.68,0.43,0.55,0.81,0.85],"velWest":[0.74,0.85,2.19,0.98,0.79,1.3,0.47,0.68,0.43,0.55,0.81,0.85],"whRatio":{"east":50,"west":50},"prodDays":46,"shipDays":35,"sellPrice":"21.95","unitWidth":0,"unitHeight":0,"unitLength":0,"cartonWidth":0,"cartonHeight":0,"cartonLength":0,"pricePerUnit":"4.05","qtyPerCarton":36,"cartonNetWeight":0,"cartonGrossWeight":0},{"moq":0,"sku":"V4-03-TRAVEL-TOWEL-XL-4PACK-A","upc":2,"vel":[1.58,1.32,2.13,1.93,2.58,2.7,2.52,2.13,1.67,1.71,2.17,2.16],"asin":"","name":"Travel Towel - 4 Pack Multicolor Extra Large","fnsku":"","notes":"China WH stock: 150","maxDOS":120,"minDOS":90,"dimUnit":"cm","unitsWH":{"east":50,"west":122},"velEast":[0.79,0.66,1.06,0.96,1.29,1.35,1.26,1.06,0.83,0.85,1.08,1.08],"velWest":[0.79,0.66,1.06,0.96,1.29,1.35,1.26,1.06,0.83,0.85,1.08,1.08],"whRatio":{"east":50,"west":50},"prodDays":90,"shipDays":10,"sellPrice":"39.95","unitWidth":0,"unitHeight":0,"unitLength":0,"cartonWidth":0,"cartonHeight":0,"cartonLength":0,"pricePerUnit":"8.6","qtyPerCarton":10,"cartonNetWeight":0,"cartonGrossWeight":0},{"moq":0,"sku":"V4-02-BEACHTOWEL-XL-BOHEMIANSUMMER","upc":2,"vel":[1.61,1.68,1.74,1.67,1.97,2.2,1.52,1.13,1.0,0.94,1.23,1.77],"asin":"","name":"Beach Towel - Bohemian Summer","fnsku":"","notes":"China WH stock: 360","maxDOS":120,"minDOS":90,"dimUnit":"cm","unitsWH":{"east":0,"west":138},"velEast":[0.81,0.84,0.87,0.83,0.98,1.1,0.76,0.56,0.5,0.47,0.61,0.89],"velWest":[0.81,0.84,0.87,0.83,0.98,1.1,0.76,0.56,0.5,0.47,0.61,0.89],"whRatio":{"east":50,"west":50},"prodDays":46,"shipDays":35,"sellPrice":"21.95","unitWidth":0,"unitHeight":0,"unitLength":0,"cartonWidth":0,"cartonHeight":0,"cartonLength":0,"pricePerUnit":"4.05","qtyPerCarton":36,"cartonNetWeight":0,"cartonGrossWeight":0},{"moq":0,"sku":"V4-02-TRAVEL-TOWEL-MED-GRN","upc":2,"vel":[1.29,1.61,1.58,1.57,2.1,2.2,2.03,1.77,1.37,1.42,1.73,1.77],"asin":"","name":"Travel Towel - Army Green Medium","fnsku":"","notes":"China WH stock: 240","maxDOS":120,"minDOS":90,"dimUnit":"cm","unitsWH":{"east":80,"west":163},"velEast":[0.65,0.81,0.79,0.79,1.05,1.1,1.01,0.89,0.69,0.71,0.86,0.89],"velWest":[0.65,0.81,0.79,0.79,1.05,1.1,1.01,0.89,0.69,0.71,0.86,0.89],"whRatio":{"east":50,"west":50},"prodDays":31,"shipDays":35,"sellPrice":"9.99","unitWidth":0,"unitHeight":0,"unitLength":0,"cartonWidth":0,"cartonHeight":0,"cartonLength":0,"pricePerUnit":"1.58","qtyPerCarton":80,"cartonNetWeight":0,"cartonGrossWeight":0},{"moq":0,"sku":"V4-1-BEACHTOWEL-XL-DARKBLUE","upc":2,"vel":[0.58,1.21,2.26,1.5,1.35,2.0,1.42,1.03,0.9,0.65,0.7,1.55],"asin":"","name":"Beach Towel - XL Dark Blue","fnsku":"","notes":"China WH stock: 144","maxDOS":120,"minDOS":90,"dimUnit":"cm","unitsWH":{"east":108,"west":50},"velEast":[0.29,0.6,1.13,0.75,0.68,1.0,0.71,0.52,0.45,0.33,0.35,0.78],"velWest":[0.29,0.6,1.13,0.75,0.68,1.0,0.71,0.52,0.45,0.33,0.35,0.78],"whRatio":{"east":50,"west":50},"prodDays":46,"shipDays":35,"sellPrice":"21.95","unitWidth":0,"unitHeight":0,"unitLength":0,"cartonWidth":0,"cartonHeight":0,"cartonLength":0,"pricePerUnit":"4.05","qtyPerCarton":36,"cartonNetWeight":0,"cartonGrossWeight":0},{"moq":0,"sku":"V4-02-BEACHTOWEL-XL-OCEANMANDALA","upc":2,"vel":[1.06,1.07,1.61,0.63,1.03,1.7,1.19,0.87,0.73,0.55,0.5,1.61],"asin":"","name":"Beach Towel - Ocean Mandala","fnsku":"","notes":"China WH stock: 288","maxDOS":120,"minDOS":90,"dimUnit":"cm","unitsWH":{"east":108,"west":19},"velEast":[0.53,0.54,0.81,0.32,0.52,0.85,0.59,0.43,0.36,0.28,0.25,0.81],"velWest":[0.53,0.54,0.81,0.32,0.52,0.85,0.59,0.43,0.36,0.28,0.25,0.81],"whRatio":{"east":50,"west":50},"prodDays":46,"shipDays":35,"sellPrice":"21.95","unitWidth":0,"unitHeight":0,"unitLength":0,"cartonWidth":0,"cartonHeight":0,"cartonLength":0,"pricePerUnit":"4.05","qtyPerCarton":36,"cartonNetWeight":0,"cartonGrossWeight":0},{"moq":0,"sku":"V4-02-BEACHTOWEL-XL-HIBISCUS","upc":2,"vel":[0.42,0.79,2.0,1.27,1.06,1.7,1.16,0.87,0.77,0.35,0.83,1.94],"asin":"","name":"Beach Towel - Hibiscus","fnsku":"","notes":"China WH stock: 360","maxDOS":120,"minDOS":90,"dimUnit":"cm","unitsWH":{"east":0,"west":40},"velEast":[0.21,0.4,1.0,0.64,0.53,0.85,0.58,0.43,0.39,0.17,0.41,0.97],"velWest":[0.21,0.4,1.0,0.64,0.53,0.85,0.58,0.43,0.39,0.17,0.41,0.97],"whRatio":{"east":50,"west":50},"prodDays":46,"shipDays":35,"sellPrice":"21.95","unitWidth":0,"unitHeight":0,"unitLength":0,"cartonWidth":0,"cartonHeight":0,"cartonLength":0,"pricePerUnit":"4.05","qtyPerCarton":36,"cartonNetWeight":0,"cartonGrossWeight":0},{"moq":0,"sku":"V4-02-BEACHTOWEL-XL-BLUELAGOON","upc":2,"vel":[1.23,1.29,2.55,1.2,1.42,1.6,1.13,0.81,0,0.13,0.97,2.13],"asin":"","name":"Beach Towel - Blue Lagoon","fnsku":"","notes":"China WH stock: 288","maxDOS":120,"minDOS":90,"dimUnit":"cm","unitsWH":{"east":0,"west":56},"velEast":[0.61,0.65,1.27,0.6,0.71,0.8,0.56,0.41,0.0,0.07,0.48,1.06],"velWest":[0.61,0.65,1.27,0.6,0.71,0.8,0.56,0.41,0.0,0.07,0.48,1.06],"whRatio":{"east":50,"west":50},"prodDays":46,"shipDays":35,"sellPrice":"21.95","unitWidth":0,"unitHeight":0,"unitLength":0,"cartonWidth":0,"cartonHeight":0,"cartonLength":0,"pricePerUnit":"4.05","qtyPerCarton":36,"cartonNetWeight":0,"cartonGrossWeight":0},{"moq":0,"sku":"V4-02-BEACHTOWEL-XL-BLUEMANDALA","upc":2,"vel":[0.65,0.86,1.42,1.17,1.39,1.57,1.06,0.81,0.53,0.61,0.83,0.97],"asin":"","name":"Beach Towel - Blue Mandala","fnsku":"","notes":"China WH stock: 360","maxDOS":120,"minDOS":90,"dimUnit":"cm","unitsWH":{"east":0,"west":39},"velEast":[0.33,0.43,0.71,0.58,0.69,0.79,0.53,0.41,0.27,0.3,0.41,0.48],"velWest":[0.33,0.43,0.71,0.58,0.69,0.79,0.53,0.41,0.27,0.3,0.41,0.48],"whRatio":{"east":50,"west":50},"prodDays":46,"shipDays":35,"sellPrice":"21.95","unitWidth":0,"unitHeight":0,"unitLength":0,"cartonWidth":0,"cartonHeight":0,"cartonLength":0,"pricePerUnit":"4.05","qtyPerCarton":36,"cartonNetWeight":0,"cartonGrossWeight":0},{"moq":0,"sku":"V4-02-TRAVEL-TOWEL-MED-LTGR","upc":2,"vel":[0.97,0.96,0.42,1.17,1.58,1.63,1.55,1.29,1.03,1.03,1.33,1.32],"asin":"","name":"Travel Towel - Light Gray Medium","fnsku":"","notes":"China WH stock: 80","maxDOS":120,"minDOS":90,"dimUnit":"cm","unitsWH":{"east":0,"west":156},"velEast":[0.48,0.48,0.21,0.58,0.79,0.81,0.78,0.65,0.52,0.52,0.67,0.66],"velWest":[0.48,0.48,0.21,0.58,0.79,0.81,0.78,0.65,0.52,0.52,0.67,0.66],"whRatio":{"east":50,"west":50},"prodDays":31,"shipDays":35,"sellPrice":"9.99","unitWidth":0,"unitHeight":0,"unitLength":0,"cartonWidth":0,"cartonHeight":0,"cartonLength":0,"pricePerUnit":"1.58","qtyPerCarton":80,"cartonNetWeight":0,"cartonGrossWeight":0},{"moq":0,"sku":"V4-02-BEACHTOWEL-XL-ORANGEMANDALA","upc":2,"vel":[1.1,1.21,1.58,0.93,0.94,1.5,1.06,0.77,0.6,0.58,0.83,0.9],"asin":"","name":"Beach Towel - Orange Mandala","fnsku":"","notes":"China WH stock: 252","maxDOS":120,"minDOS":90,"dimUnit":"cm","unitsWH":{"east":36,"west":28},"velEast":[0.55,0.6,0.79,0.47,0.47,0.75,0.53,0.39,0.3,0.29,0.41,0.45],"velWest":[0.55,0.6,0.79,0.47,0.47,0.75,0.53,0.39,0.3,0.29,0.41,0.45],"whRatio":{"east":50,"west":50},"prodDays":46,"shipDays":35,"sellPrice":"21.95","unitWidth":0,"unitHeight":0,"unitLength":0,"cartonWidth":0,"cartonHeight":0,"cartonLength":0,"pricePerUnit":"4.05","qtyPerCarton":36,"cartonNetWeight":0,"cartonGrossWeight":0},{"moq":0,"sku":"V4-02-TRAVEL-TOWEL-LG-GRN","upc":2,"vel":[0.94,1.07,1.71,1.1,1.52,1.57,1.45,1.26,1.0,0.97,1.27,1.26],"asin":"","name":"Travel Towel - Army Green Large","fnsku":"","notes":"China WH stock: 100","maxDOS":120,"minDOS":90,"dimUnit":"cm","unitsWH":{"east":100,"west":43},"velEast":[0.47,0.54,0.85,0.55,0.76,0.79,0.72,0.63,0.5,0.48,0.64,0.63],"velWest":[0.47,0.54,0.85,0.55,0.76,0.79,0.72,0.63,0.5,0.48,0.64,0.63],"whRatio":{"east":50,"west":50},"prodDays":31,"shipDays":35,"sellPrice":"14.95","unitWidth":0,"unitHeight":0,"unitLength":0,"cartonWidth":0,"cartonHeight":0,"cartonLength":0,"pricePerUnit":"2.5","qtyPerCarton":50,"cartonNetWeight":0,"cartonGrossWeight":0},{"moq":0,"sku":"V4-1-TT-LG-GRBL","upc":2,"vel":[0.9,0.57,1.16,1.07,1.48,1.53,1.42,1.23,0.97,0.97,1.23,1.23],"asin":"","name":"Travel Towel - Gray-Blue Large","fnsku":"","notes":"China WH stock: 240","maxDOS":120,"minDOS":90,"dimUnit":"cm","unitsWH":{"east":40,"west":54},"velEast":[0.45,0.28,0.58,0.54,0.74,0.77,0.71,0.61,0.48,0.48,0.61,0.61],"velWest":[0.45,0.28,0.58,0.54,0.74,0.77,0.71,0.61,0.48,0.48,0.61,0.61],"whRatio":{"east":50,"west":50},"prodDays":31,"shipDays":35,"sellPrice":"14.95","unitWidth":0,"unitHeight":0,"unitLength":0,"cartonWidth":0,"cartonHeight":0,"cartonLength":0,"pricePerUnit":"2.5","qtyPerCarton":40,"cartonNetWeight":0,"cartonGrossWeight":0},{"moq":0,"sku":"V4-02-BEACHTOWEL-XL-TURQFLAMINGO","upc":2,"vel":[0.45,0.86,1.35,0,0.87,1.43,1.03,0.74,0.5,0.45,0.6,1.03],"asin":"","name":"Beach Towel - Turquoise Flamingo","fnsku":"","notes":"China WH stock: 288","maxDOS":120,"minDOS":90,"dimUnit":"cm","unitsWH":{"east":108,"west":0},"velEast":[0.23,0.43,0.68,0.0,0.43,0.71,0.52,0.37,0.25,0.23,0.3,0.52],"velWest":[0.23,0.43,0.68,0.0,0.43,0.71,0.52,0.37,0.25,0.23,0.3,0.52],"whRatio":{"east":50,"west":50},"prodDays":46,"shipDays":35,"sellPrice":"21.95","unitWidth":0,"unitHeight":0,"unitLength":0,"cartonWidth":0,"cartonHeight":0,"cartonLength":0,"pricePerUnit":"4.05","qtyPerCarton":36,"cartonNetWeight":0,"cartonGrossWeight":0},{"moq":0,"sku":"V4-02-TRAVEL-TOWEL-XL-PUR","upc":2,"vel":[0.9,0.43,0.35,1.07,1.1,1.53,1.42,1.23,0.97,0.97,1.23,1.23],"asin":"","name":"Travel Towel - Purple Extra Large","fnsku":"","notes":"China WH stock: 200","maxDOS":120,"minDOS":90,"dimUnit":"cm","unitsWH":{"east":40,"west":35},"velEast":[0.45,0.21,0.17,0.54,0.55,0.77,0.71,0.61,0.48,0.48,0.61,0.61],"velWest":[0.45,0.21,0.17,0.54,0.55,0.77,0.71,0.61,0.48,0.48,0.61,0.61],"whRatio":{"east":50,"west":50},"prodDays":31,"shipDays":35,"sellPrice":"16.95","unitWidth":0,"unitHeight":0,"unitLength":0,"cartonWidth":0,"cartonHeight":0,"cartonLength":0,"pricePerUnit":"2.8","qtyPerCarton":40,"cartonNetWeight":0,"cartonGrossWeight":0},{"moq":0,"sku":"V4-1-TT-XL-BLPI","upc":2,"vel":[0.87,0.54,1.58,0.7,0.97,1.43,1.32,1.16,0.9,0.94,1.13,1.16],"asin":"","name":"Travel Towel - Blue-Pink XL","fnsku":"","notes":"China WH stock: 100","maxDOS":120,"minDOS":90,"dimUnit":"cm","unitsWH":{"east":100,"west":21},"velEast":[0.43,0.27,0.79,0.35,0.48,0.71,0.66,0.58,0.45,0.47,0.56,0.58],"velWest":[0.43,0.27,0.79,0.35,0.48,0.71,0.66,0.58,0.45,0.47,0.56,0.58],"whRatio":{"east":50,"west":50},"prodDays":31,"shipDays":35,"sellPrice":"16.95","unitWidth":0,"unitHeight":0,"unitLength":0,"cartonWidth":0,"cartonHeight":0,"cartonLength":0,"pricePerUnit":"2.8","qtyPerCarton":25,"cartonNetWeight":0,"cartonGrossWeight":0},{"moq":0,"sku":"V4-02-BEACHTOWEL-XL-RAINFORESTCOCKATOO","upc":2,"vel":[0.48,0.71,0.97,1.0,1.06,1.33,0.94,0.68,0.47,0.65,0.63,0.84],"asin":"","name":"Beach Towel - Rainforest Cockatoo","fnsku":"","notes":"China WH stock: 504","maxDOS":120,"minDOS":90,"dimUnit":"cm","unitsWH":{"east":36,"west":39},"velEast":[0.24,0.35,0.48,0.5,0.53,0.67,0.47,0.34,0.23,0.33,0.32,0.42],"velWest":[0.24,0.35,0.48,0.5,0.53,0.67,0.47,0.34,0.23,0.33,0.32,0.42],"whRatio":{"east":50,"west":50},"prodDays":46,"shipDays":35,"sellPrice":"21.95","unitWidth":0,"unitHeight":0,"unitLength":0,"cartonWidth":0,"cartonHeight":0,"cartonLength":0,"pricePerUnit":"4.05","qtyPerCarton":36,"cartonNetWeight":0,"cartonGrossWeight":0},{"moq":0,"sku":"V4-03-TRAVEL-TOWEL-XL-4PACK-B","upc":2,"vel":[0.84,0.75,1.1,0.97,1.35,1.4,1.29,1.13,0.87,0.87,1.1,1.13],"asin":"","name":"Travel Towel - 4 Pack Black Extra Large","fnsku":"","notes":"","maxDOS":120,"minDOS":90,"dimUnit":"cm","unitsWH":{"east":200,"west":62},"velEast":[0.42,0.38,0.55,0.48,0.68,0.7,0.65,0.56,0.43,0.43,0.55,0.56],"velWest":[0.42,0.38,0.55,0.48,0.68,0.7,0.65,0.56,0.43,0.43,0.55,0.56],"whRatio":{"east":50,"west":50},"prodDays":90,"shipDays":10,"sellPrice":"39.95","unitWidth":0,"unitHeight":0,"unitLength":0,"cartonWidth":0,"cartonHeight":0,"cartonLength":0,"pricePerUnit":"8.6","qtyPerCarton":10,"cartonNetWeight":0,"cartonGrossWeight":0},{"moq":0,"sku":"V4-1-BEACHTOWEL-XL-SKYBLUE","upc":2,"vel":[0.58,0.86,1.58,0.97,1.16,1.27,0.9,0.68,0.23,0.26,0.77,0.87],"asin":"","name":"Beach Towel - XL Sky Blue","fnsku":"","notes":"China WH stock: 72","maxDOS":120,"minDOS":90,"dimUnit":"cm","unitsWH":{"east":36,"west":43},"velEast":[0.29,0.43,0.79,0.48,0.58,0.64,0.45,0.34,0.12,0.13,0.39,0.43],"velWest":[0.29,0.43,0.79,0.48,0.58,0.64,0.45,0.34,0.12,0.13,0.39,0.43],"whRatio":{"east":50,"west":50},"prodDays":46,"shipDays":35,"sellPrice":"21.95","unitWidth":0,"unitHeight":0,"unitLength":0,"cartonWidth":0,"cartonHeight":0,"cartonLength":0,"pricePerUnit":"4.05","qtyPerCarton":36,"cartonNetWeight":0,"cartonGrossWeight":0},{"moq":0,"sku":"V4-02-TRAVEL-TOWEL-XL-DKGR","upc":2,"vel":[0.77,1.11,1.06,0.93,1.29,1.33,1.23,1.06,0.83,0.84,1.07,1.06],"asin":"","name":"Travel Towel - Charcoal Extra Large","fnsku":"","notes":"","maxDOS":120,"minDOS":90,"dimUnit":"cm","unitsWH":{"east":80,"west":14},"velEast":[0.39,0.56,0.53,0.47,0.65,0.67,0.61,0.53,0.41,0.42,0.54,0.53],"velWest":[0.39,0.56,0.53,0.47,0.65,0.67,0.61,0.53,0.41,0.42,0.54,0.53],"whRatio":{"east":50,"west":50},"prodDays":31,"shipDays":35,"sellPrice":"16.95","unitWidth":0,"unitHeight":0,"unitLength":0,"cartonWidth":0,"cartonHeight":0,"cartonLength":0,"pricePerUnit":"2.8","qtyPerCarton":40,"cartonNetWeight":0,"cartonGrossWeight":0},{"moq":0,"sku":"V4-1-TT-LG-BLPI","upc":2,"vel":[0.77,0.75,1.03,0.93,1.29,1.33,1.23,1.06,0.83,0.84,1.07,1.06],"asin":"","name":"Travel Towel - Blue-Pink Large","fnsku":"","notes":"","maxDOS":120,"minDOS":90,"dimUnit":"cm","unitsWH":{"east":0,"west":57},"velEast":[0.39,0.38,0.52,0.47,0.65,0.67,0.61,0.53,0.41,0.42,0.54,0.53],"velWest":[0.39,0.38,0.52,0.47,0.65,0.67,0.61,0.53,0.41,0.42,0.54,0.53],"whRatio":{"east":50,"west":50},"prodDays":31,"shipDays":35,"sellPrice":"14.95","unitWidth":0,"unitHeight":0,"unitLength":0,"cartonWidth":0,"cartonHeight":0,"cartonLength":0,"pricePerUnit":"2.5","qtyPerCarton":40,"cartonNetWeight":0,"cartonGrossWeight":0},{"moq":0,"sku":"V4-02-BEACHTOWEL-XL-STRIPEDTURTLE","upc":2,"vel":[0.77,0.57,0.9,0.93,1.1,1.23,0.84,0.65,0.3,0.39,0.5,0.61],"asin":"","name":"Beach Towel - Striped Turtle","fnsku":"","notes":"China WH stock: 216","maxDOS":120,"minDOS":90,"dimUnit":"cm","unitsWH":{"east":0,"west":95},"velEast":[0.39,0.28,0.45,0.47,0.55,0.61,0.42,0.33,0.15,0.2,0.25,0.3],"velWest":[0.39,0.28,0.45,0.47,0.55,0.61,0.42,0.33,0.15,0.2,0.25,0.3],"whRatio":{"east":50,"west":50},"prodDays":46,"shipDays":35,"sellPrice":"21.95","unitWidth":0,"unitHeight":0,"unitLength":0,"cartonWidth":0,"cartonHeight":0,"cartonLength":0,"pricePerUnit":"4.05","qtyPerCarton":36,"cartonNetWeight":0,"cartonGrossWeight":0},{"moq":0,"sku":"V4-1-TT-GR-GRBL","upc":2,"vel":[0.77,0.43,0.68,0.93,1.26,1.3,1.19,1.06,0.8,0.81,1.07,1.03],"asin":"","name":"Travel Towel - Gray-Blue XL","fnsku":"","notes":"China WH stock: 250","maxDOS":120,"minDOS":90,"dimUnit":"cm","unitsWH":{"east":0,"west":70},"velEast":[0.39,0.21,0.34,0.47,0.63,0.65,0.59,0.53,0.4,0.41,0.54,0.52],"velWest":[0.39,0.21,0.34,0.47,0.63,0.65,0.59,0.53,0.4,0.41,0.54,0.52],"whRatio":{"east":50,"west":50},"prodDays":31,"shipDays":35,"sellPrice":"16.95","unitWidth":0,"unitHeight":0,"unitLength":0,"cartonWidth":0,"cartonHeight":0,"cartonLength":0,"pricePerUnit":"2.8","qtyPerCarton":25,"cartonNetWeight":0,"cartonGrossWeight":0},{"moq":0,"sku":"V4-02-BEACHTOWEL-XL-NAVYFLAMINGO","upc":2,"vel":[0.52,1.07,0.94,0.87,1.03,1.17,0.71,0.58,0.3,0.42,0.73,1.16],"asin":"","name":"Beach Towel - Navy Flamingo","fnsku":"","notes":"","maxDOS":120,"minDOS":90,"dimUnit":"cm","unitsWH":{"east":0,"west":109},"velEast":[0.26,0.54,0.47,0.43,0.52,0.58,0.35,0.29,0.15,0.21,0.36,0.58],"velWest":[0.26,0.54,0.47,0.43,0.52,0.58,0.35,0.29,0.15,0.21,0.36,0.58],"whRatio":{"east":50,"west":50},"prodDays":46,"shipDays":35,"sellPrice":"21.95","unitWidth":0,"unitHeight":0,"unitLength":0,"cartonWidth":0,"cartonHeight":0,"cartonLength":0,"pricePerUnit":"4.05","qtyPerCarton":36,"cartonNetWeight":0,"cartonGrossWeight":0},{"moq":0,"sku":"V4-02-TRAVEL-TOWEL-XL-GRN","upc":2,"vel":[0.74,0.96,0.9,0.87,1.19,1.23,1.13,1.0,0.77,0.77,0.97,1.0],"asin":"","name":"Travel Towel - Army Green Extra Large","fnsku":"","notes":"China WH stock: 120","maxDOS":120,"minDOS":90,"dimUnit":"cm","unitsWH":{"east":80,"west":66},"velEast":[0.37,0.48,0.45,0.43,0.59,0.61,0.56,0.5,0.39,0.39,0.48,0.5],"velWest":[0.37,0.48,0.45,0.43,0.59,0.61,0.56,0.5,0.39,0.39,0.48,0.5],"whRatio":{"east":50,"west":50},"prodDays":31,"shipDays":35,"sellPrice":"16.95","unitWidth":0,"unitHeight":0,"unitLength":0,"cartonWidth":0,"cartonHeight":0,"cartonLength":0,"pricePerUnit":"2.8","qtyPerCarton":40,"cartonNetWeight":0,"cartonGrossWeight":0},{"moq":0,"sku":"V4-02-BEACHTOWEL-XL-NAVYCOCKATOO","upc":2,"vel":[0.65,0.89,1.26,0.87,1.0,1.13,0.81,0.58,0.2,0.42,0.87,0.48],"asin":"","name":"Beach Towel - Navy Cockatoo","fnsku":"","notes":"China WH stock: 396","maxDOS":120,"minDOS":90,"dimUnit":"cm","unitsWH":{"east":36,"west":52},"velEast":[0.33,0.45,0.63,0.43,0.5,0.56,0.41,0.29,0.1,0.21,0.43,0.24],"velWest":[0.33,0.45,0.63,0.43,0.5,0.56,0.41,0.29,0.1,0.21,0.43,0.24],"whRatio":{"east":50,"west":50},"prodDays":46,"shipDays":35,"sellPrice":"21.95","unitWidth":0,"unitHeight":0,"unitLength":0,"cartonWidth":0,"cartonHeight":0,"cartonLength":0,"pricePerUnit":"4.05","qtyPerCarton":36,"cartonNetWeight":0,"cartonGrossWeight":0},{"moq":0,"sku":"V4-1-TT-MED-BLPI","upc":2,"vel":[0.71,0.96,0.97,0.83,1.16,1.2,1.13,0.97,0.77,0.74,0.97,0.97],"asin":"","name":"Travel Towel - Blue-Pink Medium","fnsku":"","notes":"China WH stock: 140","maxDOS":120,"minDOS":90,"dimUnit":"cm","unitsWH":{"east":0,"west":119},"velEast":[0.35,0.48,0.48,0.41,0.58,0.6,0.56,0.48,0.39,0.37,0.48,0.48],"velWest":[0.35,0.48,0.48,0.41,0.58,0.6,0.56,0.48,0.39,0.37,0.48,0.48],"whRatio":{"east":50,"west":50},"prodDays":31,"shipDays":35,"sellPrice":"9.99","unitWidth":0,"unitHeight":0,"unitLength":0,"cartonWidth":0,"cartonHeight":0,"cartonLength":0,"pricePerUnit":"1.58","qtyPerCarton":70,"cartonNetWeight":0,"cartonGrossWeight":0},{"moq":0,"sku":"V4-1-TRAVEL-TOWEL-XL-NAVGR","upc":2,"vel":[0.71,0.43,0.94,0.83,1.13,1.2,1.1,0.94,0.73,0.74,0.93,0.97],"asin":"","name":"Travel Towel - Navy-Gray XL","fnsku":"","notes":"China WH stock: 275","maxDOS":120,"minDOS":90,"dimUnit":"cm","unitsWH":{"east":0,"west":34},"velEast":[0.35,0.21,0.47,0.41,0.56,0.6,0.55,0.47,0.36,0.37,0.47,0.48],"velWest":[0.35,0.21,0.47,0.41,0.56,0.6,0.55,0.47,0.36,0.37,0.47,0.48],"whRatio":{"east":50,"west":50},"prodDays":31,"shipDays":35,"sellPrice":"16.95","unitWidth":0,"unitHeight":0,"unitLength":0,"cartonWidth":0,"cartonHeight":0,"cartonLength":0,"pricePerUnit":"2.8","qtyPerCarton":25,"cartonNetWeight":0,"cartonGrossWeight":0},{"moq":0,"sku":"V4-02-BEACHTOWEL-XL-TURTLEBAY","upc":2,"vel":[0.48,0.54,1.26,0.8,0.84,1.07,0.77,0.55,0.3,0.48,0.4,0.61],"asin":"","name":"Beach Towel - Turtle Bay","fnsku":"","notes":"China WH stock: 144","maxDOS":120,"minDOS":90,"dimUnit":"cm","unitsWH":{"east":36,"west":30},"velEast":[0.24,0.27,0.63,0.4,0.42,0.54,0.39,0.28,0.15,0.24,0.2,0.3],"velWest":[0.24,0.27,0.63,0.4,0.42,0.54,0.39,0.28,0.15,0.24,0.2,0.3],"whRatio":{"east":50,"west":50},"prodDays":46,"shipDays":35,"sellPrice":"21.95","unitWidth":0,"unitHeight":0,"unitLength":0,"cartonWidth":0,"cartonHeight":0,"cartonLength":0,"pricePerUnit":"4.05","qtyPerCarton":36,"cartonNetWeight":0,"cartonGrossWeight":0},{"moq":0,"sku":"V4-02-BEACHTOWEL-XL-OCEANVIBE","upc":2,"vel":[0.39,1.36,0.48,0.03,0.26,1.07,0.74,0.55,0.4,0.23,0.47,0.74],"asin":"","name":"Beach Towel - Ocean Vibe","fnsku":"","notes":"","maxDOS":120,"minDOS":90,"dimUnit":"cm","unitsWH":{"east":0,"west":1},"velEast":[0.2,0.68,0.24,0.01,0.13,0.54,0.37,0.28,0.2,0.12,0.23,0.37],"velWest":[0.2,0.68,0.24,0.01,0.13,0.54,0.37,0.28,0.2,0.12,0.23,0.37],"whRatio":{"east":50,"west":50},"prodDays":46,"shipDays":35,"sellPrice":"21.95","unitWidth":0,"unitHeight":0,"unitLength":0,"cartonWidth":0,"cartonHeight":0,"cartonLength":0,"pricePerUnit":"4.05","qtyPerCarton":36,"cartonNetWeight":0,"cartonGrossWeight":0},{"moq":0,"sku":"V4-03-TRAVEL-TOWEL-MED-4PACK-B","upc":2,"vel":[0.61,0.57,0.65,0.73,1.03,1.07,1.0,0.87,0.67,0.65,0.87,0.87],"asin":"","name":"Travel Towel - 4 Pack Black Medium","fnsku":"","notes":"China WH stock: 80","maxDOS":120,"minDOS":90,"dimUnit":"cm","unitsWH":{"east":60,"west":70},"velEast":[0.3,0.28,0.33,0.36,0.52,0.54,0.5,0.43,0.34,0.33,0.43,0.43],"velWest":[0.3,0.28,0.33,0.36,0.52,0.54,0.5,0.43,0.34,0.33,0.43,0.43],"whRatio":{"east":50,"west":50},"prodDays":90,"shipDays":10,"sellPrice":"24.95","unitWidth":0,"unitHeight":0,"unitLength":0,"cartonWidth":0,"cartonHeight":0,"cartonLength":0,"pricePerUnit":"3.95","qtyPerCarton":20,"cartonNetWeight":0,"cartonGrossWeight":0},{"moq":0,"sku":"V4-02-TRAVEL-TOWEL-LG-BL","upc":2,"vel":[0.58,0.5,1.06,0.7,0.97,0.97,0.94,0.81,0.6,0.65,0.77,0.81],"asin":"","name":"Travel Towel - Blue Large","fnsku":"","notes":"China WH stock: 50","maxDOS":120,"minDOS":90,"dimUnit":"cm","unitsWH":{"east":0,"west":44},"velEast":[0.29,0.25,0.53,0.35,0.48,0.48,0.47,0.41,0.3,0.33,0.39,0.41],"velWest":[0.29,0.25,0.53,0.35,0.48,0.48,0.47,0.41,0.3,0.33,0.39,0.41],"whRatio":{"east":50,"west":50},"prodDays":31,"shipDays":35,"sellPrice":"14.95","unitWidth":0,"unitHeight":0,"unitLength":0,"cartonWidth":0,"cartonHeight":0,"cartonLength":0,"pricePerUnit":"2.5","qtyPerCarton":50,"cartonNetWeight":0,"cartonGrossWeight":0},{"moq":0,"sku":"V4-1-TT-LG-PIGR","upc":2,"vel":[0.58,0.61,0.52,0.67,0.94,0.93,0.9,0.74,0.6,0.61,0.73,0.77],"asin":"","name":"Travel Towel - Pink-Gray Large","fnsku":"","notes":"China WH stock: 160","maxDOS":120,"minDOS":90,"dimUnit":"cm","unitsWH":{"east":0,"west":16},"velEast":[0.29,0.3,0.26,0.34,0.47,0.47,0.45,0.37,0.3,0.3,0.36,0.39],"velWest":[0.29,0.3,0.26,0.34,0.47,0.47,0.45,0.37,0.3,0.3,0.36,0.39],"whRatio":{"east":50,"west":50},"prodDays":31,"shipDays":35,"sellPrice":"14.95","unitWidth":0,"unitHeight":0,"unitLength":0,"cartonWidth":0,"cartonHeight":0,"cartonLength":0,"pricePerUnit":"2.5","qtyPerCarton":40,"cartonNetWeight":0,"cartonGrossWeight":0},{"moq":0,"sku":"V4-1-TT-MED-GRBL","upc":2,"vel":[0.58,0.29,0.58,0.67,0.94,0.93,0.9,0.74,0.6,0.61,0.73,0.77],"asin":"","name":"Travel Towel - Gray-Blue Medium","fnsku":"","notes":"China WH stock: 350","maxDOS":120,"minDOS":90,"dimUnit":"cm","unitsWH":{"east":0,"west":74},"velEast":[0.29,0.14,0.29,0.34,0.47,0.47,0.45,0.37,0.3,0.3,0.36,0.39],"velWest":[0.29,0.14,0.29,0.34,0.47,0.47,0.45,0.37,0.3,0.3,0.36,0.39],"whRatio":{"east":50,"west":50},"prodDays":31,"shipDays":35,"sellPrice":"9.99","unitWidth":0,"unitHeight":0,"unitLength":0,"cartonWidth":0,"cartonHeight":0,"cartonLength":0,"pricePerUnit":"1.58","qtyPerCarton":70,"cartonNetWeight":0,"cartonGrossWeight":0},{"moq":0,"sku":"V4-02-TRAVEL-TOWEL-MED-NVY","upc":2,"vel":[0.52,0.5,0.45,0.63,0.71,0.9,0.84,0.71,0.57,0.55,0.7,0.74],"asin":"","name":"Travel Towel - Navy Blue Medium","fnsku":"","notes":"China WH stock: 80","maxDOS":120,"minDOS":90,"dimUnit":"cm","unitsWH":{"east":80,"west":23},"velEast":[0.26,0.25,0.23,0.32,0.35,0.45,0.42,0.35,0.28,0.28,0.35,0.37],"velWest":[0.26,0.25,0.23,0.32,0.35,0.45,0.42,0.35,0.28,0.28,0.35,0.37],"whRatio":{"east":50,"west":50},"prodDays":31,"shipDays":35,"sellPrice":"9.99","unitWidth":0,"unitHeight":0,"unitLength":0,"cartonWidth":0,"cartonHeight":0,"cartonLength":0,"pricePerUnit":"1.58","qtyPerCarton":80,"cartonNetWeight":0,"cartonGrossWeight":0},{"moq":0,"sku":"V4-02-TRAVEL-TOWEL-LG-DKGR","upc":2,"vel":[0.52,0.5,0.48,0.6,0.81,0.83,0.77,0.68,0.53,0.52,0.67,0.68],"asin":"","name":"Travel Towel - Charcoal Large","fnsku":"","notes":"China WH stock: 100","maxDOS":120,"minDOS":90,"dimUnit":"cm","unitsWH":{"east":0,"west":73},"velEast":[0.26,0.25,0.24,0.3,0.41,0.41,0.39,0.34,0.27,0.26,0.34,0.34],"velWest":[0.26,0.25,0.24,0.3,0.41,0.41,0.39,0.34,0.27,0.26,0.34,0.34],"whRatio":{"east":50,"west":50},"prodDays":31,"shipDays":35,"sellPrice":"14.95","unitWidth":0,"unitHeight":0,"unitLength":0,"cartonWidth":0,"cartonHeight":0,"cartonLength":0,"pricePerUnit":"2.5","qtyPerCarton":50,"cartonNetWeight":0,"cartonGrossWeight":0},{"moq":0,"sku":"V4-02-TRAVEL-TOWEL-MED-DKGR","upc":2,"vel":[0.48,0.54,0.84,0.57,0.77,0.83,0.74,0.68,0.5,0.52,0.67,0.65],"asin":"","name":"Travel Towel - Charcoal Medium","fnsku":"","notes":"China WH stock: 80","maxDOS":120,"minDOS":90,"dimUnit":"cm","unitsWH":{"east":80,"west":52},"velEast":[0.24,0.27,0.42,0.28,0.39,0.41,0.37,0.34,0.25,0.26,0.34,0.33],"velWest":[0.24,0.27,0.42,0.28,0.39,0.41,0.37,0.34,0.25,0.26,0.34,0.33],"whRatio":{"east":50,"west":50},"prodDays":31,"shipDays":35,"sellPrice":"9.99","unitWidth":0,"unitHeight":0,"unitLength":0,"cartonWidth":0,"cartonHeight":0,"cartonLength":0,"pricePerUnit":"1.58","qtyPerCarton":80,"cartonNetWeight":0,"cartonGrossWeight":0},{"moq":0,"sku":"V4-02-TRAVEL-TOWEL-XL-OR","upc":2,"vel":[0.48,0.43,1.39,0.53,0.77,0.77,0.71,0.65,0.47,0.48,0.63,0.61],"asin":"","name":"Travel Towel - Orange Extra Large","fnsku":"","notes":"China WH stock: 240","maxDOS":120,"minDOS":90,"dimUnit":"cm","unitsWH":{"east":80,"west":47},"velEast":[0.24,0.21,0.69,0.27,0.39,0.39,0.35,0.33,0.23,0.24,0.32,0.3],"velWest":[0.24,0.21,0.69,0.27,0.39,0.39,0.35,0.33,0.23,0.24,0.32,0.3],"whRatio":{"east":50,"west":50},"prodDays":31,"shipDays":35,"sellPrice":"16.95","unitWidth":0,"unitHeight":0,"unitLength":0,"cartonWidth":0,"cartonHeight":0,"cartonLength":0,"pricePerUnit":"2.8","qtyPerCarton":40,"cartonNetWeight":0,"cartonGrossWeight":0},{"moq":0,"sku":"V4-02-TRAVEL-TOWEL-LG-LTGR","upc":2,"vel":[0.45,0.43,0.35,0.53,0.74,0.77,0.71,0.61,0.47,0.52,0.6,0.61],"asin":"","name":"Travel Towel - Light Gray Large","fnsku":"","notes":"China WH stock: 200","maxDOS":120,"minDOS":90,"dimUnit":"cm","unitsWH":{"east":0,"west":58},"velEast":[0.23,0.21,0.17,0.27,0.37,0.39,0.35,0.3,0.23,0.26,0.3,0.3],"velWest":[0.23,0.21,0.17,0.27,0.37,0.39,0.35,0.3,0.23,0.26,0.3,0.3],"whRatio":{"east":50,"west":50},"prodDays":31,"shipDays":35,"sellPrice":"14.95","unitWidth":0,"unitHeight":0,"unitLength":0,"cartonWidth":0,"cartonHeight":0,"cartonLength":0,"pricePerUnit":"2.5","qtyPerCarton":50,"cartonNetWeight":0,"cartonGrossWeight":0},{"moq":0,"sku":"V4-03-TRAVEL-TOWEL-LG-4PACK-B","upc":2,"vel":[0.45,0.57,0.42,0.53,0.71,0.77,0.71,0.58,0.5,0.45,0.6,0.61],"asin":"","name":"Travel Towel - 4 Pack Black Large","fnsku":"","notes":"China WH stock: 120","maxDOS":120,"minDOS":90,"dimUnit":"cm","unitsWH":{"east":80,"west":40},"velEast":[0.23,0.28,0.21,0.27,0.35,0.39,0.35,0.29,0.25,0.23,0.3,0.3],"velWest":[0.23,0.28,0.21,0.27,0.35,0.39,0.35,0.29,0.25,0.23,0.3,0.3],"whRatio":{"east":50,"west":50},"prodDays":90,"shipDays":10,"sellPrice":"36.95","unitWidth":0,"unitHeight":0,"unitLength":0,"cartonWidth":0,"cartonHeight":0,"cartonLength":0,"pricePerUnit":"7.55","qtyPerCarton":10,"cartonNetWeight":0,"cartonGrossWeight":0},{"moq":0,"sku":"V4-02-BEACHTOWEL-XL-TURQTURTLE","upc":2,"vel":[0.42,0.21,0.9,0.5,0.61,0.7,0.48,0.35,0.17,0.1,0.37,0.58],"asin":"","name":"Beach Towel - Turquoise Turtle","fnsku":"","notes":"China WH stock: 432","maxDOS":120,"minDOS":90,"dimUnit":"cm","unitsWH":{"east":0,"west":35},"velEast":[0.21,0.1,0.45,0.25,0.3,0.35,0.24,0.17,0.09,0.05,0.18,0.29],"velWest":[0.21,0.1,0.45,0.25,0.3,0.35,0.24,0.17,0.09,0.05,0.18,0.29],"whRatio":{"east":50,"west":50},"prodDays":46,"shipDays":35,"sellPrice":"21.95","unitWidth":0,"unitHeight":0,"unitLength":0,"cartonWidth":0,"cartonHeight":0,"cartonLength":0,"pricePerUnit":"4.05","qtyPerCarton":36,"cartonNetWeight":0,"cartonGrossWeight":0},{"moq":0,"sku":"V4-02-BEACHTOWEL-XL-STRIPEDSTARFISH","upc":2,"vel":[0.48,0.39,0.68,0.5,0.61,0.7,0.48,0.35,0.13,0.29,0.3,0.52],"asin":"","name":"Beach Towel - Striped Starfish","fnsku":"","notes":"China WH stock: 108","maxDOS":120,"minDOS":90,"dimUnit":"cm","unitsWH":{"east":72,"west":65},"velEast":[0.24,0.2,0.34,0.25,0.3,0.35,0.24,0.17,0.07,0.14,0.15,0.26],"velWest":[0.24,0.2,0.34,0.25,0.3,0.35,0.24,0.17,0.07,0.14,0.15,0.26],"whRatio":{"east":50,"west":50},"prodDays":46,"shipDays":35,"sellPrice":"21.95","unitWidth":0,"unitHeight":0,"unitLength":0,"cartonWidth":0,"cartonHeight":0,"cartonLength":0,"pricePerUnit":"4.05","qtyPerCarton":36,"cartonNetWeight":0,"cartonGrossWeight":0},{"moq":0,"sku":"V4-02-TRAVEL-TOWEL-MED-BL","upc":2,"vel":[0.42,0.39,0.61,0.5,0.68,0.73,0.65,0.58,0.47,0.45,0.57,0.58],"asin":"","name":"Travel Towel - Blue Medium","fnsku":"","notes":"China WH stock: 160","maxDOS":120,"minDOS":90,"dimUnit":"cm","unitsWH":{"east":80,"west":27},"velEast":[0.21,0.2,0.3,0.25,0.34,0.36,0.33,0.29,0.23,0.23,0.28,0.29],"velWest":[0.21,0.2,0.3,0.25,0.34,0.36,0.33,0.29,0.23,0.23,0.28,0.29],"whRatio":{"east":50,"west":50},"prodDays":31,"shipDays":35,"sellPrice":"9.99","unitWidth":0,"unitHeight":0,"unitLength":0,"cartonWidth":0,"cartonHeight":0,"cartonLength":0,"pricePerUnit":"1.58","qtyPerCarton":80,"cartonNetWeight":0,"cartonGrossWeight":0},{"moq":0,"sku":"V4-02-TRAVEL-TOWEL-MED-OR","upc":2,"vel":[0.42,0.36,0.48,0.5,0.68,0.7,0.65,0.58,0.43,0.45,0.53,0.58],"asin":"","name":"Travel Towel - Orange Medium","fnsku":"","notes":"China WH stock: 240","maxDOS":120,"minDOS":90,"dimUnit":"cm","unitsWH":{"east":160,"west":89},"velEast":[0.21,0.18,0.24,0.25,0.34,0.35,0.33,0.29,0.21,0.23,0.27,0.29],"velWest":[0.21,0.18,0.24,0.25,0.34,0.35,0.33,0.29,0.21,0.23,0.27,0.29],"whRatio":{"east":50,"west":50},"prodDays":31,"shipDays":35,"sellPrice":"9.99","unitWidth":0,"unitHeight":0,"unitLength":0,"cartonWidth":0,"cartonHeight":0,"cartonLength":0,"pricePerUnit":"1.58","qtyPerCarton":80,"cartonNetWeight":0,"cartonGrossWeight":0},{"moq":0,"sku":"V4-02-TRAVEL-TOWEL-MED-PUR","upc":2,"vel":[0.42,0.39,0.77,0.47,0.68,0.67,0.65,0.55,0.43,0.42,0.57,0.55],"asin":"","name":"Travel Towel - Purple Medium","fnsku":"","notes":"","maxDOS":120,"minDOS":90,"dimUnit":"cm","unitsWH":{"east":80,"west":40},"velEast":[0.21,0.2,0.39,0.23,0.34,0.34,0.33,0.28,0.21,0.21,0.28,0.28],"velWest":[0.21,0.2,0.39,0.23,0.34,0.34,0.33,0.28,0.21,0.21,0.28,0.28],"whRatio":{"east":50,"west":50},"prodDays":31,"shipDays":35,"sellPrice":"9.99","unitWidth":0,"unitHeight":0,"unitLength":0,"cartonWidth":0,"cartonHeight":0,"cartonLength":0,"pricePerUnit":"1.58","qtyPerCarton":80,"cartonNetWeight":0,"cartonGrossWeight":0},{"moq":0,"sku":"V4-02-TRAVEL-TOWEL-LG-NVY","upc":2,"vel":[0.39,0.21,0.35,0.47,0.61,0.67,0.58,0.55,0.4,0.42,0.5,0.55],"asin":"","name":"Travel Towel - Navy Blue Large","fnsku":"","notes":"China WH stock: 250","maxDOS":120,"minDOS":90,"dimUnit":"cm","unitsWH":{"east":0,"west":43},"velEast":[0.2,0.1,0.17,0.23,0.3,0.34,0.29,0.28,0.2,0.21,0.25,0.28],"velWest":[0.2,0.1,0.17,0.23,0.3,0.34,0.29,0.28,0.2,0.21,0.25,0.28],"whRatio":{"east":50,"west":50},"prodDays":31,"shipDays":35,"sellPrice":"14.95","unitWidth":0,"unitHeight":0,"unitLength":0,"cartonWidth":0,"cartonHeight":0,"cartonLength":0,"pricePerUnit":"2.5","qtyPerCarton":50,"cartonNetWeight":0,"cartonGrossWeight":0},{"moq":0,"sku":"V4-02-TRAVEL-TOWEL-XL-LTGR","upc":2,"vel":[0.39,0.57,0.39,0.47,0.61,0.67,0.58,0.55,0.4,0.42,0.5,0.55],"asin":"","name":"Travel Towel - Light Gray Extra Large","fnsku":"","notes":"China WH stock: 160","maxDOS":120,"minDOS":90,"dimUnit":"cm","unitsWH":{"east":40,"west":46},"velEast":[0.2,0.28,0.2,0.23,0.3,0.34,0.29,0.28,0.2,0.21,0.25,0.28],"velWest":[0.2,0.28,0.2,0.23,0.3,0.34,0.29,0.28,0.2,0.21,0.25,0.28],"whRatio":{"east":50,"west":50},"prodDays":31,"shipDays":35,"sellPrice":"16.95","unitWidth":0,"unitHeight":0,"unitLength":0,"cartonWidth":0,"cartonHeight":0,"cartonLength":0,"pricePerUnit":"2.8","qtyPerCarton":40,"cartonNetWeight":0,"cartonGrossWeight":0},{"moq":0,"sku":"V4-02-TRAVEL-TOWEL-LG-BG","upc":2,"vel":[0.39,0.07,0.61,0.43,0.61,0.67,0.58,0.52,0.4,0.42,0.5,0.52],"asin":"","name":"Travel Towel - Beige Large","fnsku":"","notes":"China WH stock: 100","maxDOS":120,"minDOS":90,"dimUnit":"cm","unitsWH":{"east":50,"west":35},"velEast":[0.2,0.04,0.3,0.21,0.3,0.34,0.29,0.26,0.2,0.21,0.25,0.26],"velWest":[0.2,0.04,0.3,0.21,0.3,0.34,0.29,0.26,0.2,0.21,0.25,0.26],"whRatio":{"east":50,"west":50},"prodDays":31,"shipDays":35,"sellPrice":"14.95","unitWidth":0,"unitHeight":0,"unitLength":0,"cartonWidth":0,"cartonHeight":0,"cartonLength":0,"pricePerUnit":"2.5","qtyPerCarton":50,"cartonNetWeight":0,"cartonGrossWeight":0},{"moq":0,"sku":"V4-1-TT-LG-GRNBL","upc":2,"vel":[0.35,0.14,0.68,0.43,0.61,0.63,0.58,0.52,0.37,0.42,0.5,0.52],"asin":"","name":"Travel Towel - Green-Blue Large","fnsku":"","notes":"China WH stock: 200","maxDOS":120,"minDOS":90,"dimUnit":"cm","unitsWH":{"east":0,"west":51},"velEast":[0.17,0.07,0.34,0.21,0.3,0.32,0.29,0.26,0.18,0.21,0.25,0.26],"velWest":[0.17,0.07,0.34,0.21,0.3,0.32,0.29,0.26,0.18,0.21,0.25,0.26],"whRatio":{"east":50,"west":50},"prodDays":31,"shipDays":35,"sellPrice":"14.95","unitWidth":0,"unitHeight":0,"unitLength":0,"cartonWidth":0,"cartonHeight":0,"cartonLength":0,"pricePerUnit":"2.5","qtyPerCarton":40,"cartonNetWeight":0,"cartonGrossWeight":0},{"moq":0,"sku":"V4-02-TRAVEL-TOWEL-LG-PUR","upc":2,"vel":[0.35,0.39,0.58,0.43,0.61,0.63,0.58,0.52,0.37,0.42,0.5,0.52],"asin":"","name":"Travel Towel - Purple Large","fnsku":"","notes":"China WH stock: 100","maxDOS":120,"minDOS":90,"dimUnit":"cm","unitsWH":{"east":50,"west":25},"velEast":[0.17,0.2,0.29,0.21,0.3,0.32,0.29,0.26,0.18,0.21,0.25,0.26],"velWest":[0.17,0.2,0.29,0.21,0.3,0.32,0.29,0.26,0.18,0.21,0.25,0.26],"whRatio":{"east":50,"west":50},"prodDays":31,"shipDays":35,"sellPrice":"14.95","unitWidth":0,"unitHeight":0,"unitLength":0,"cartonWidth":0,"cartonHeight":0,"cartonLength":0,"pricePerUnit":"2.5","qtyPerCarton":50,"cartonNetWeight":0,"cartonGrossWeight":0},{"moq":0,"sku":"V4-1-TRAVEL-TOWEL-LG-GRPI","upc":2,"vel":[0.35,0.32,0.61,0.4,0.58,0.6,0.58,0.48,0.37,0.39,0.47,0.48],"asin":"","name":"Travel Towel - Gray-Pink Large","fnsku":"","notes":"","maxDOS":120,"minDOS":90,"dimUnit":"cm","unitsWH":{"east":80,"west":44},"velEast":[0.17,0.16,0.3,0.2,0.29,0.3,0.29,0.24,0.18,0.2,0.23,0.24],"velWest":[0.17,0.16,0.3,0.2,0.29,0.3,0.29,0.24,0.18,0.2,0.23,0.24],"whRatio":{"east":50,"west":50},"prodDays":31,"shipDays":35,"sellPrice":"14.95","unitWidth":0,"unitHeight":0,"unitLength":0,"cartonWidth":0,"cartonHeight":0,"cartonLength":0,"pricePerUnit":"2.5","qtyPerCarton":40,"cartonNetWeight":0,"cartonGrossWeight":0},{"moq":0,"sku":"V4-1-TT-MED-PIGR","upc":2,"vel":[0.35,0.36,0.55,0.4,0.58,0.6,0.58,0.48,0.37,0.39,0.47,0.48],"asin":"","name":"Travel Towel - Pink-Gray Medium","fnsku":"","notes":"China WH stock: 210","maxDOS":120,"minDOS":90,"dimUnit":"cm","unitsWH":{"east":0,"west":56},"velEast":[0.17,0.18,0.28,0.2,0.29,0.3,0.29,0.24,0.18,0.2,0.23,0.24],"velWest":[0.17,0.18,0.28,0.2,0.29,0.3,0.29,0.24,0.18,0.2,0.23,0.24],"whRatio":{"east":50,"west":50},"prodDays":31,"shipDays":35,"sellPrice":"9.99","unitWidth":0,"unitHeight":0,"unitLength":0,"cartonWidth":0,"cartonHeight":0,"cartonLength":0,"pricePerUnit":"1.58","qtyPerCarton":70,"cartonNetWeight":0,"cartonGrossWeight":0},{"moq":0,"sku":"V4-02-BEACHTOWEL-XL-TROPICALSCENT","upc":2,"vel":[0.29,0.29,0.32,0.4,0.48,0.57,0.39,0.29,0.1,0.13,0.33,0.35],"asin":"","name":"Beach Towel - Tropical Scent","fnsku":"","notes":"China WH stock: 504","maxDOS":120,"minDOS":90,"dimUnit":"cm","unitsWH":{"east":0,"west":23},"velEast":[0.14,0.14,0.16,0.2,0.24,0.28,0.2,0.14,0.05,0.07,0.17,0.17],"velWest":[0.14,0.14,0.16,0.2,0.24,0.28,0.2,0.14,0.05,0.07,0.17,0.17],"whRatio":{"east":50,"west":50},"prodDays":46,"shipDays":35,"sellPrice":"21.95","unitWidth":0,"unitHeight":0,"unitLength":0,"cartonWidth":0,"cartonHeight":0,"cartonLength":0,"pricePerUnit":"4.05","qtyPerCarton":36,"cartonNetWeight":0,"cartonGrossWeight":0},{"moq":0,"sku":"V4-1-TT-XL-GRNBL","upc":2,"vel":[0.32,0.25,0.32,0.4,0.52,0.57,0.55,0.45,0.33,0.35,0.47,0.45],"asin":"","name":"Travel Towel - Green-Blue XL","fnsku":"","notes":"China WH stock: 150","maxDOS":120,"minDOS":90,"dimUnit":"cm","unitsWH":{"east":25,"west":28},"velEast":[0.16,0.12,0.16,0.2,0.26,0.28,0.28,0.23,0.17,0.17,0.23,0.23],"velWest":[0.16,0.12,0.16,0.2,0.26,0.28,0.28,0.23,0.17,0.17,0.23,0.23],"whRatio":{"east":50,"west":50},"prodDays":31,"shipDays":35,"sellPrice":"16.95","unitWidth":0,"unitHeight":0,"unitLength":0,"cartonWidth":0,"cartonHeight":0,"cartonLength":0,"pricePerUnit":"2.8","qtyPerCarton":25,"cartonNetWeight":0,"cartonGrossWeight":0},{"moq":0,"sku":"V4-02-TRAVEL-TOWEL-XL-BL","upc":2,"vel":[0.32,0.43,0.32,0.4,0.52,0.57,0.55,0.45,0.33,0.35,0.47,0.45],"asin":"","name":"Travel Towel - Blue Extra Large","fnsku":"","notes":"China WH stock: 160","maxDOS":120,"minDOS":90,"dimUnit":"cm","unitsWH":{"east":0,"west":55},"velEast":[0.16,0.21,0.16,0.2,0.26,0.28,0.28,0.23,0.17,0.17,0.23,0.23],"velWest":[0.16,0.21,0.16,0.2,0.26,0.28,0.28,0.23,0.17,0.17,0.23,0.23],"whRatio":{"east":50,"west":50},"prodDays":31,"shipDays":35,"sellPrice":"16.95","unitWidth":0,"unitHeight":0,"unitLength":0,"cartonWidth":0,"cartonHeight":0,"cartonLength":0,"pricePerUnit":"2.8","qtyPerCarton":40,"cartonNetWeight":0,"cartonGrossWeight":0},{"moq":0,"sku":"V4-1-TRAVEL-TOWEL-MED-ORGR","upc":2,"vel":[0.32,0.32,0.26,0.37,0.55,0.53,0.52,0.45,0.33,0.35,0.43,0.45],"asin":"","name":"Travel Towel - Orange-Gray Medium","fnsku":"","notes":"China WH stock: 70","maxDOS":120,"minDOS":90,"dimUnit":"cm","unitsWH":{"east":70,"west":36},"velEast":[0.16,0.16,0.13,0.18,0.28,0.27,0.26,0.23,0.17,0.17,0.21,0.23],"velWest":[0.16,0.16,0.13,0.18,0.28,0.27,0.26,0.23,0.17,0.17,0.21,0.23],"whRatio":{"east":50,"west":50},"prodDays":31,"shipDays":35,"sellPrice":"9.99","unitWidth":0,"unitHeight":0,"unitLength":0,"cartonWidth":0,"cartonHeight":0,"cartonLength":0,"pricePerUnit":"1.58","qtyPerCarton":70,"cartonNetWeight":0,"cartonGrossWeight":0},{"moq":0,"sku":"V4-1-TT-GR-PURGR","upc":2,"vel":[0.29,0.25,0.48,0.37,0.52,0.5,0.52,0.42,0.3,0.35,0.43,0.42],"asin":"","name":"Travel Towel - Purple-Gray XL","fnsku":"","notes":"China WH stock: 150","maxDOS":120,"minDOS":90,"dimUnit":"cm","unitsWH":{"east":50,"west":24},"velEast":[0.14,0.12,0.24,0.18,0.26,0.25,0.26,0.21,0.15,0.17,0.21,0.21],"velWest":[0.14,0.12,0.24,0.18,0.26,0.25,0.26,0.21,0.15,0.17,0.21,0.21],"whRatio":{"east":50,"west":50},"prodDays":31,"shipDays":35,"sellPrice":"16.95","unitWidth":0,"unitHeight":0,"unitLength":0,"cartonWidth":0,"cartonHeight":0,"cartonLength":0,"pricePerUnit":"2.8","qtyPerCarton":25,"cartonNetWeight":0,"cartonGrossWeight":0},{"moq":0,"sku":"V4-1-TT-XL-PIGR","upc":2,"vel":[0.29,0.36,0.68,0.37,0.48,0.5,0.48,0.42,0.3,0.32,0.43,0.42],"asin":"","name":"Travel Towel - Pink-Gray XL","fnsku":"","notes":"China WH stock: 75","maxDOS":120,"minDOS":90,"dimUnit":"cm","unitsWH":{"east":75,"west":28},"velEast":[0.14,0.18,0.34,0.18,0.24,0.25,0.24,0.21,0.15,0.16,0.21,0.21],"velWest":[0.14,0.18,0.34,0.18,0.24,0.25,0.24,0.21,0.15,0.16,0.21,0.21],"whRatio":{"east":50,"west":50},"prodDays":31,"shipDays":35,"sellPrice":"16.95","unitWidth":0,"unitHeight":0,"unitLength":0,"cartonWidth":0,"cartonHeight":0,"cartonLength":0,"pricePerUnit":"2.8","qtyPerCarton":25,"cartonNetWeight":0,"cartonGrossWeight":0},{"moq":0,"sku":"V4-1-TT-LG-PURGR","upc":2,"vel":[0.29,0.21,0.35,0.33,0.48,0.5,0.48,0.39,0.3,0.32,0.4,0.42],"asin":"","name":"Travel Towel - Purple-Gray Large","fnsku":"","notes":"China WH stock: 200","maxDOS":120,"minDOS":90,"dimUnit":"cm","unitsWH":{"east":40,"west":32},"velEast":[0.14,0.1,0.17,0.17,0.24,0.25,0.24,0.2,0.15,0.16,0.2,0.21],"velWest":[0.14,0.1,0.17,0.17,0.24,0.25,0.24,0.2,0.15,0.16,0.2,0.21],"whRatio":{"east":50,"west":50},"prodDays":31,"shipDays":35,"sellPrice":"14.95","unitWidth":0,"unitHeight":0,"unitLength":0,"cartonWidth":0,"cartonHeight":0,"cartonLength":0,"pricePerUnit":"2.5","qtyPerCarton":40,"cartonNetWeight":0,"cartonGrossWeight":0},{"moq":0,"sku":"V4-02-TRAVEL-TOWEL-XL-NVY","upc":2,"vel":[0.29,0.36,0.23,0.33,0.48,0.5,0.48,0.39,0.3,0.32,0.4,0.42],"asin":"","name":"Travel Towel - Navy Blue Extra Large","fnsku":"","notes":"China WH stock: 80","maxDOS":120,"minDOS":90,"dimUnit":"cm","unitsWH":{"east":0,"west":28},"velEast":[0.14,0.18,0.12,0.17,0.24,0.25,0.24,0.2,0.15,0.16,0.2,0.21],"velWest":[0.14,0.18,0.12,0.17,0.24,0.25,0.24,0.2,0.15,0.16,0.2,0.21],"whRatio":{"east":50,"west":50},"prodDays":31,"shipDays":35,"sellPrice":"16.95","unitWidth":0,"unitHeight":0,"unitLength":0,"cartonWidth":0,"cartonHeight":0,"cartonLength":0,"pricePerUnit":"2.8","qtyPerCarton":40,"cartonNetWeight":0,"cartonGrossWeight":0},{"moq":0,"sku":"V4-1-TRAVEL-TOWEL-LG-NAVGR","upc":2,"vel":[0.29,0.18,0.26,0.33,0.48,0.47,0.45,0.39,0.3,0.32,0.4,0.39],"asin":"","name":"Travel Towel - Navy-Gray Large","fnsku":"","notes":"China WH stock: 120","maxDOS":120,"minDOS":90,"dimUnit":"cm","unitsWH":{"east":80,"west":52},"velEast":[0.14,0.09,0.13,0.17,0.24,0.23,0.23,0.2,0.15,0.16,0.2,0.2],"velWest":[0.14,0.09,0.13,0.17,0.24,0.23,0.23,0.2,0.15,0.16,0.2,0.2],"whRatio":{"east":50,"west":50},"prodDays":31,"shipDays":35,"sellPrice":"14.95","unitWidth":0,"unitHeight":0,"unitLength":0,"cartonWidth":0,"cartonHeight":0,"cartonLength":0,"pricePerUnit":"2.5","qtyPerCarton":40,"cartonNetWeight":0,"cartonGrossWeight":0},{"moq":0,"sku":"V4-02-TRAVEL-TOWEL-LG-LTGRN","upc":2,"vel":[0.29,0.5,0.55,0.33,0.48,0.47,0.45,0.39,0.3,0.32,0.4,0.39],"asin":"","name":"Travel Towel - Lime Large","fnsku":"","notes":"China WH stock: 200","maxDOS":120,"minDOS":90,"dimUnit":"cm","unitsWH":{"east":150,"west":41},"velEast":[0.14,0.25,0.28,0.17,0.24,0.23,0.23,0.2,0.15,0.16,0.2,0.2],"velWest":[0.14,0.25,0.28,0.17,0.24,0.23,0.23,0.2,0.15,0.16,0.2,0.2],"whRatio":{"east":50,"west":50},"prodDays":31,"shipDays":35,"sellPrice":"14.95","unitWidth":0,"unitHeight":0,"unitLength":0,"cartonWidth":0,"cartonHeight":0,"cartonLength":0,"pricePerUnit":"2.5","qtyPerCarton":50,"cartonNetWeight":0,"cartonGrossWeight":0},{"moq":0,"sku":"V4-02-BEACHTOWEL-XL-MANDALASEAHORSE","upc":2,"vel":[0,0,0,0.23,0,0,0,0,0,0,0,0],"asin":"","name":"Beach Towel - Mandala Seahorse","fnsku":"","notes":"","maxDOS":120,"minDOS":90,"dimUnit":"cm","unitsWH":{"east":0,"west":7},"velEast":[0.0,0.0,0.0,0.12,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0],"velWest":[0.0,0.0,0.0,0.12,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0],"whRatio":{"east":50,"west":50},"prodDays":46,"shipDays":35,"sellPrice":"21.95","unitWidth":0,"unitHeight":0,"unitLength":0,"cartonWidth":0,"cartonHeight":0,"cartonLength":0,"pricePerUnit":"4.05","qtyPerCarton":36,"cartonNetWeight":0,"cartonGrossWeight":0},{"moq":0,"sku":"V4-1-TRAVEL-TOWEL-MED-GRPI","upc":2,"vel":[0.26,0.46,0.29,0.3,0.45,0.43,0.45,0.35,0.27,0.29,0.37,0.35],"asin":"","name":"Travel Towel - Gray-Pink Medium","fnsku":"","notes":"China WH stock: 140","maxDOS":120,"minDOS":90,"dimUnit":"cm","unitsWH":{"east":70,"west":25},"velEast":[0.13,0.23,0.14,0.15,0.23,0.21,0.23,0.17,0.14,0.14,0.18,0.17],"velWest":[0.13,0.23,0.14,0.15,0.23,0.21,0.23,0.17,0.14,0.14,0.18,0.17],"whRatio":{"east":50,"west":50},"prodDays":31,"shipDays":35,"sellPrice":"9.99","unitWidth":0,"unitHeight":0,"unitLength":0,"cartonWidth":0,"cartonHeight":0,"cartonLength":0,"pricePerUnit":"1.58","qtyPerCarton":70,"cartonNetWeight":0,"cartonGrossWeight":0},{"moq":0,"sku":"V4-1-TT-MED-GRNBL","upc":2,"vel":[0.26,0.32,0.32,0.3,0.45,0.43,0.45,0.35,0.27,0.29,0.37,0.35],"asin":"","name":"Travel Towel - Green-Blue Medium","fnsku":"","notes":"China WH stock: 70","maxDOS":120,"minDOS":90,"dimUnit":"cm","unitsWH":{"east":70,"west":23},"velEast":[0.13,0.16,0.16,0.15,0.23,0.21,0.23,0.17,0.14,0.14,0.18,0.17],"velWest":[0.13,0.16,0.16,0.15,0.23,0.21,0.23,0.17,0.14,0.14,0.18,0.17],"whRatio":{"east":50,"west":50},"prodDays":31,"shipDays":35,"sellPrice":"9.99","unitWidth":0,"unitHeight":0,"unitLength":0,"cartonWidth":0,"cartonHeight":0,"cartonLength":0,"pricePerUnit":"1.58","qtyPerCarton":70,"cartonNetWeight":0,"cartonGrossWeight":0},{"moq":0,"sku":"V4-1-TRAVEL-TOWEL-MED-NAVGR","upc":2,"vel":[0.23,0.18,0.26,0.3,0.39,0.43,0.42,0.32,0.27,0.29,0.33,0.35],"asin":"","name":"Travel Towel - Navy-Gray Medium","fnsku":"","notes":"China WH stock: 140","maxDOS":120,"minDOS":90,"dimUnit":"cm","unitsWH":{"east":70,"west":54},"velEast":[0.12,0.09,0.13,0.15,0.2,0.21,0.21,0.16,0.14,0.14,0.17,0.17],"velWest":[0.12,0.09,0.13,0.15,0.2,0.21,0.21,0.16,0.14,0.14,0.17,0.17],"whRatio":{"east":50,"west":50},"prodDays":31,"shipDays":35,"sellPrice":"9.99","unitWidth":0,"unitHeight":0,"unitLength":0,"cartonWidth":0,"cartonHeight":0,"cartonLength":0,"pricePerUnit":"1.58","qtyPerCarton":70,"cartonNetWeight":0,"cartonGrossWeight":0},{"moq":0,"sku":"V4-02-BEACHTOWEL-XL-TURQCOCKATOO","upc":2,"vel":[0.26,0.11,0.29,0.3,0.35,0.4,0.26,0.23,0.2,0.06,0.3,0.29],"asin":"","name":"Beach Towel - Turquoise Cockatoo","fnsku":"","notes":"China WH stock: 216","maxDOS":120,"minDOS":90,"dimUnit":"cm","unitsWH":{"east":0,"west":40},"velEast":[0.13,0.06,0.14,0.15,0.17,0.2,0.13,0.12,0.1,0.03,0.15,0.14],"velWest":[0.13,0.06,0.14,0.15,0.17,0.2,0.13,0.12,0.1,0.03,0.15,0.14],"whRatio":{"east":50,"west":50},"prodDays":46,"shipDays":35,"sellPrice":"21.95","unitWidth":0,"unitHeight":0,"unitLength":0,"cartonWidth":0,"cartonHeight":0,"cartonLength":0,"pricePerUnit":"4.05","qtyPerCarton":36,"cartonNetWeight":0,"cartonGrossWeight":0},{"moq":0,"sku":"V4-02-BEACHTOWEL-XL-TROPICALHEAT","upc":2,"vel":[0.32,0.14,0.29,0.3,0.35,0.4,0.26,0.23,0.13,0.13,0.37,0.35],"asin":"","name":"Beach Towel - Tropical Heat","fnsku":"","notes":"China WH stock: 432","maxDOS":120,"minDOS":90,"dimUnit":"cm","unitsWH":{"east":0,"west":19},"velEast":[0.16,0.07,0.14,0.15,0.17,0.2,0.13,0.12,0.07,0.07,0.18,0.17],"velWest":[0.16,0.07,0.14,0.15,0.17,0.2,0.13,0.12,0.07,0.07,0.18,0.17],"whRatio":{"east":50,"west":50},"prodDays":46,"shipDays":35,"sellPrice":"21.95","unitWidth":0,"unitHeight":0,"unitLength":0,"cartonWidth":0,"cartonHeight":0,"cartonLength":0,"pricePerUnit":"4.05","qtyPerCarton":36,"cartonNetWeight":0,"cartonGrossWeight":0},{"moq":0,"sku":"V4-1-TRAVEL-TOWEL-LG-ORGR","upc":2,"vel":[0.26,0.18,0.26,0.27,0.42,0.4,0.39,0.32,0.27,0.26,0.33,0.32],"asin":"","name":"Travel Towel - Orange-Gray Large","fnsku":"","notes":"China WH stock: 200","maxDOS":120,"minDOS":90,"dimUnit":"cm","unitsWH":{"east":40,"west":24},"velEast":[0.13,0.09,0.13,0.14,0.21,0.2,0.2,0.16,0.14,0.13,0.17,0.16],"velWest":[0.13,0.09,0.13,0.14,0.21,0.2,0.2,0.16,0.14,0.13,0.17,0.16],"whRatio":{"east":50,"west":50},"prodDays":31,"shipDays":35,"sellPrice":"14.95","unitWidth":0,"unitHeight":0,"unitLength":0,"cartonWidth":0,"cartonHeight":0,"cartonLength":0,"pricePerUnit":"2.5","qtyPerCarton":40,"cartonNetWeight":0,"cartonGrossWeight":0},{"moq":0,"sku":"V4-1-TT-XL-REDWHT","upc":2,"vel":[0.23,0.14,0.26,0.27,0.39,0.37,0.35,0.32,0.23,0.26,0.3,0.32],"asin":"","name":"Travel Towel - Red-White XL","fnsku":"","notes":"China WH stock: 50","maxDOS":120,"minDOS":90,"dimUnit":"cm","unitsWH":{"east":0,"west":13},"velEast":[0.12,0.07,0.13,0.14,0.2,0.18,0.17,0.16,0.12,0.13,0.15,0.16],"velWest":[0.12,0.07,0.13,0.14,0.2,0.18,0.17,0.16,0.12,0.13,0.15,0.16],"whRatio":{"east":50,"west":50},"prodDays":31,"shipDays":35,"sellPrice":"17.95","unitWidth":0,"unitHeight":0,"unitLength":0,"cartonWidth":0,"cartonHeight":0,"cartonLength":0,"pricePerUnit":"2.8","qtyPerCarton":25,"cartonNetWeight":0,"cartonGrossWeight":0},{"moq":0,"sku":"V4-02-TRAVEL-TOWEL-MED-LTGRN","upc":2,"vel":[0.23,0.21,0.42,0.27,0.39,0.37,0.35,0.32,0.23,0.26,0.3,0.32],"asin":"","name":"Travel Towel - Lime Medium","fnsku":"","notes":"China WH stock: 160","maxDOS":120,"minDOS":90,"dimUnit":"cm","unitsWH":{"east":80,"west":30},"velEast":[0.12,0.1,0.21,0.14,0.2,0.18,0.17,0.16,0.12,0.13,0.15,0.16],"velWest":[0.12,0.1,0.21,0.14,0.2,0.18,0.17,0.16,0.12,0.13,0.15,0.16],"whRatio":{"east":50,"west":50},"prodDays":31,"shipDays":35,"sellPrice":"9.99","unitWidth":0,"unitHeight":0,"unitLength":0,"cartonWidth":0,"cartonHeight":0,"cartonLength":0,"pricePerUnit":"1.58","qtyPerCarton":80,"cartonNetWeight":0,"cartonGrossWeight":0},{"moq":0,"sku":"V4-1-TT-LG-REDWHT","upc":2,"vel":[0.23,0.04,0.26,0.27,0.39,0.37,0.35,0.32,0.23,0.26,0.3,0.32],"asin":"","name":"Travel Towel - Red-White Large","fnsku":"","notes":"China WH stock: 80","maxDOS":120,"minDOS":90,"dimUnit":"cm","unitsWH":{"east":40,"west":14},"velEast":[0.12,0.02,0.13,0.14,0.2,0.18,0.17,0.16,0.12,0.13,0.15,0.16],"velWest":[0.12,0.02,0.13,0.14,0.2,0.18,0.17,0.16,0.12,0.13,0.15,0.16],"whRatio":{"east":50,"west":50},"prodDays":31,"shipDays":35,"sellPrice":"14.95","unitWidth":0,"unitHeight":0,"unitLength":0,"cartonWidth":0,"cartonHeight":0,"cartonLength":0,"pricePerUnit":"2.5","qtyPerCarton":40,"cartonNetWeight":0,"cartonGrossWeight":0},{"moq":0,"sku":"V4-02-TRAVEL-TOWEL-MED-BG","upc":2,"vel":[0.23,0.29,0.26,0.27,0.39,0.37,0.35,0.32,0.23,0.26,0.3,0.32],"asin":"","name":"Travel Towel - Beige Medium","fnsku":"","notes":"","maxDOS":120,"minDOS":90,"dimUnit":"cm","unitsWH":{"east":0,"west":50},"velEast":[0.12,0.14,0.13,0.14,0.2,0.18,0.17,0.16,0.12,0.13,0.15,0.16],"velWest":[0.12,0.14,0.13,0.14,0.2,0.18,0.17,0.16,0.12,0.13,0.15,0.16],"whRatio":{"east":50,"west":50},"prodDays":31,"shipDays":35,"sellPrice":"9.99","unitWidth":0,"unitHeight":0,"unitLength":0,"cartonWidth":0,"cartonHeight":0,"cartonLength":0,"pricePerUnit":"1.58","qtyPerCarton":80,"cartonNetWeight":0,"cartonGrossWeight":0},{"moq":0,"sku":"V4-02-BEACHTOWEL-XL-STRIPEDSEAHORSE","upc":2,"vel":[0.13,0.25,0.23,0.23,0.29,0.33,0.23,0.16,0.07,0.1,0.1,0.23],"asin":"","name":"Beach Towel - Striped Seahorse","fnsku":"","notes":"China WH stock: 180","maxDOS":120,"minDOS":90,"dimUnit":"cm","unitsWH":{"east":0,"west":31},"velEast":[0.07,0.12,0.12,0.12,0.14,0.17,0.12,0.08,0.04,0.05,0.05,0.12],"velWest":[0.07,0.12,0.12,0.12,0.14,0.17,0.12,0.08,0.04,0.05,0.05,0.12],"whRatio":{"east":50,"west":50},"prodDays":46,"shipDays":35,"sellPrice":"21.95","unitWidth":0,"unitHeight":0,"unitLength":0,"cartonWidth":0,"cartonHeight":0,"cartonLength":0,"pricePerUnit":"4.05","qtyPerCarton":36,"cartonNetWeight":0,"cartonGrossWeight":0},{"moq":0,"sku":"V4-02-TRAVEL-TOWEL-LG-OR","upc":2,"vel":[0.19,0.29,0.19,0.23,0.32,0.33,0.32,0.26,0.23,0.19,0.27,0.29],"asin":"","name":"Travel Towel - Orange Large","fnsku":"","notes":"China WH stock: 200","maxDOS":120,"minDOS":90,"dimUnit":"cm","unitsWH":{"east":100,"west":57},"velEast":[0.1,0.14,0.1,0.12,0.16,0.17,0.16,0.13,0.12,0.1,0.14,0.14],"velWest":[0.1,0.14,0.1,0.12,0.16,0.17,0.16,0.13,0.12,0.1,0.14,0.14],"whRatio":{"east":50,"west":50},"prodDays":31,"shipDays":35,"sellPrice":"14.95","unitWidth":0,"unitHeight":0,"unitLength":0,"cartonWidth":0,"cartonHeight":0,"cartonLength":0,"pricePerUnit":"2.5","qtyPerCarton":50,"cartonNetWeight":0,"cartonGrossWeight":0},{"moq":0,"sku":"V4-1-TRAVEL-TOWEL-MED-PURGR","upc":2,"vel":[0.19,0.21,0.16,0.23,0.29,0.33,0.32,0.26,0.2,0.19,0.27,0.26],"asin":"","name":"Travel Towel - Purple-Gray Medium","fnsku":"","notes":"China WH stock: 70","maxDOS":120,"minDOS":90,"dimUnit":"cm","unitsWH":{"east":0,"west":61},"velEast":[0.1,0.1,0.08,0.12,0.14,0.17,0.16,0.13,0.1,0.1,0.14,0.13],"velWest":[0.1,0.1,0.08,0.12,0.14,0.17,0.16,0.13,0.1,0.1,0.14,0.13],"whRatio":{"east":50,"west":50},"prodDays":31,"shipDays":35,"sellPrice":"9.99","unitWidth":0,"unitHeight":0,"unitLength":0,"cartonWidth":0,"cartonHeight":0,"cartonLength":0,"pricePerUnit":"1.58","qtyPerCarton":70,"cartonNetWeight":0,"cartonGrossWeight":0},{"moq":0,"sku":"V4-02-TRAVEL-TOWEL-XL-LTGRN","upc":2,"vel":[0.19,0.21,0.29,0.23,0.29,0.33,0.32,0.26,0.2,0.19,0.27,0.26],"asin":"","name":"Travel Towel - Lime Extra Large","fnsku":"","notes":"China WH stock: 200","maxDOS":120,"minDOS":90,"dimUnit":"cm","unitsWH":{"east":120,"west":74},"velEast":[0.1,0.1,0.14,0.12,0.14,0.17,0.16,0.13,0.1,0.1,0.14,0.13],"velWest":[0.1,0.1,0.14,0.12,0.14,0.17,0.16,0.13,0.1,0.1,0.14,0.13],"whRatio":{"east":50,"west":50},"prodDays":31,"shipDays":35,"sellPrice":"16.95","unitWidth":0,"unitHeight":0,"unitLength":0,"cartonWidth":0,"cartonHeight":0,"cartonLength":0,"pricePerUnit":"2.8","qtyPerCarton":40,"cartonNetWeight":0,"cartonGrossWeight":0},{"moq":0,"sku":"V4-1-TRAVEL-TOWEL-XL-GRPI","upc":2,"vel":[0.16,0.11,0.19,0.17,0.26,0.27,0.23,0.23,0.17,0.16,0.2,0.23],"asin":"","name":"Travel Towel - Gray-Pink XL","fnsku":"","notes":"China WH stock: 125","maxDOS":120,"minDOS":90,"dimUnit":"cm","unitsWH":{"east":25,"west":22},"velEast":[0.08,0.06,0.1,0.09,0.13,0.14,0.12,0.12,0.09,0.08,0.1,0.12],"velWest":[0.08,0.06,0.1,0.09,0.13,0.14,0.12,0.12,0.09,0.08,0.1,0.12],"whRatio":{"east":50,"west":50},"prodDays":31,"shipDays":35,"sellPrice":"16.95","unitWidth":0,"unitHeight":0,"unitLength":0,"cartonWidth":0,"cartonHeight":0,"cartonLength":0,"pricePerUnit":"2.8","qtyPerCarton":25,"cartonNetWeight":0,"cartonGrossWeight":0},{"moq":0,"sku":"V4-02-BEACHTOWEL-XL-MIDNIGHTBLOM","upc":2,"vel":[0.03,0.11,0.13,0.17,0.23,0.27,0.16,0.13,0.13,0.1,0.23,0.23],"asin":"","name":"Beach Towel - Midnight Bloom","fnsku":"","notes":"China WH stock: 72","maxDOS":120,"minDOS":90,"dimUnit":"cm","unitsWH":{"east":0,"west":26},"velEast":[0.01,0.06,0.07,0.09,0.12,0.14,0.08,0.07,0.07,0.05,0.12,0.12],"velWest":[0.01,0.06,0.07,0.09,0.12,0.14,0.08,0.07,0.07,0.05,0.12,0.12],"whRatio":{"east":50,"west":50},"prodDays":46,"shipDays":35,"sellPrice":"21.95","unitWidth":0,"unitHeight":0,"unitLength":0,"cartonWidth":0,"cartonHeight":0,"cartonLength":0,"pricePerUnit":"4.05","qtyPerCarton":36,"cartonNetWeight":0,"cartonGrossWeight":0},{"moq":0,"sku":"V4-1-TRAVEL-TOWEL-XL-ORGR","upc":2,"vel":[0.13,0.11,0.16,0.17,0.23,0.23,0.23,0.19,0.13,0.16,0.2,0.19],"asin":"","name":"Travel Towel - Orange-Gray XL","fnsku":"","notes":"China WH stock: 200","maxDOS":120,"minDOS":90,"dimUnit":"cm","unitsWH":{"east":0,"west":31},"velEast":[0.07,0.06,0.08,0.09,0.12,0.12,0.12,0.1,0.07,0.08,0.1,0.1],"velWest":[0.07,0.06,0.08,0.09,0.12,0.12,0.12,0.1,0.07,0.08,0.1,0.1],"whRatio":{"east":50,"west":50},"prodDays":31,"shipDays":35,"sellPrice":"16.95","unitWidth":0,"unitHeight":0,"unitLength":0,"cartonWidth":0,"cartonHeight":0,"cartonLength":0,"pricePerUnit":"2.8","qtyPerCarton":25,"cartonNetWeight":0,"cartonGrossWeight":0},{"moq":0,"sku":"V4-1-TT-MED-REDWHT","upc":2,"vel":[0.13,0.11,0.13,0.17,0.23,0.23,0.23,0.19,0.13,0.16,0.2,0.19],"asin":"","name":"Travel Towel - Red-White Medium","fnsku":"","notes":"","maxDOS":120,"minDOS":90,"dimUnit":"cm","unitsWH":{"east":0,"west":70},"velEast":[0.07,0.06,0.07,0.09,0.12,0.12,0.12,0.1,0.07,0.08,0.1,0.1],"velWest":[0.07,0.06,0.07,0.09,0.12,0.12,0.12,0.1,0.07,0.08,0.1,0.1],"whRatio":{"east":50,"west":50},"prodDays":31,"shipDays":35,"sellPrice":"9.99","unitWidth":0,"unitHeight":0,"unitLength":0,"cartonWidth":0,"cartonHeight":0,"cartonLength":0,"pricePerUnit":"1.58","qtyPerCarton":70,"cartonNetWeight":0,"cartonGrossWeight":0},{"moq":0,"sku":"V4-02-TRAVEL-TOWEL-XL-BG","upc":2,"vel":[0.13,0.07,0.1,0.17,0.23,0.23,0.23,0.19,0.13,0.16,0.2,0.19],"asin":"","name":"Travel Towel - Beige Extra Large","fnsku":"","notes":"","maxDOS":120,"minDOS":90,"dimUnit":"cm","unitsWH":{"east":160,"west":14},"velEast":[0.07,0.04,0.05,0.09,0.12,0.12,0.12,0.1,0.07,0.08,0.1,0.1],"velWest":[0.07,0.04,0.05,0.09,0.12,0.12,0.12,0.1,0.07,0.08,0.1,0.1],"whRatio":{"east":50,"west":50},"prodDays":31,"shipDays":35,"sellPrice":"16.95","unitWidth":0,"unitHeight":0,"unitLength":0,"cartonWidth":0,"cartonHeight":0,"cartonLength":0,"pricePerUnit":"2.8","qtyPerCarton":40,"cartonNetWeight":0,"cartonGrossWeight":0},{"moq":0,"sku":"V1-01-ROOFTOP-CARGO-CARRIER-20CUFT-BLACK","upc":2,"vel":[8.19,8.18,8.19,6.8,8.19,8.2,8.19,8.19,8.17,8.19,8.2,8.19],"asin":"","name":"Rooftop Cargo Carrier Bag - 21 Cubic Feet","fnsku":"","notes":"China WH stock: 3000","maxDOS":120,"minDOS":90,"dimUnit":"cm","unitsWH":{"east":840,"west":497},"velEast":[4.09,4.09,4.09,3.4,4.09,4.1,4.09,4.09,4.08,4.09,4.1,4.09],"velWest":[4.09,4.09,4.09,3.4,4.09,4.1,4.09,4.09,4.08,4.09,4.1,4.09],"whRatio":{"east":50,"west":50},"prodDays":97,"shipDays":10,"sellPrice":"99.95","unitWidth":0,"unitHeight":0,"unitLength":0,"cartonWidth":0,"cartonHeight":0,"cartonLength":0,"pricePerUnit":"25.53","qtyPerCarton":3,"cartonNetWeight":0,"cartonGrossWeight":0},{"moq":0,"sku":"V4-02-XXL-SLEEPING-BAG-SILVER","upc":2,"vel":[17.71,15.29,22.16,10.6,17.55,22.3,24.94,6.13,13.27,12.03,17.37,23.26],"asin":"","name":"Sleeping Bag - XXL Black/Silver","fnsku":"","notes":"","maxDOS":120,"minDOS":90,"dimUnit":"cm","unitsWH":{"east":315,"west":649},"velEast":[8.86,7.64,11.08,5.3,8.78,11.15,12.47,3.06,6.63,6.01,8.69,11.63],"velWest":[8.86,7.64,11.08,5.3,8.78,11.15,12.47,3.06,6.63,6.01,8.69,11.63],"whRatio":{"east":50,"west":50},"prodDays":110,"shipDays":14,"sellPrice":"54.95","unitWidth":0,"unitHeight":0,"unitLength":0,"cartonWidth":0,"cartonHeight":0,"cartonLength":0,"pricePerUnit":"8.85","qtyPerCarton":5,"cartonNetWeight":0,"cartonGrossWeight":0},{"moq":0,"sku":"V4-02-XXL-SLEEPING-BAG-ORANGE","upc":2,"vel":[14.16,12.21,21.9,8.47,14.03,17.83,10.97,0,10.6,9.61,13.9,18.58],"asin":"","name":"Sleeping Bag - XXL Orange/Gray","fnsku":"","notes":"","maxDOS":120,"minDOS":90,"dimUnit":"cm","unitsWH":{"east":400,"west":359},"velEast":[7.08,6.11,10.95,4.24,7.01,8.91,5.49,0.0,5.3,4.8,6.95,9.29],"velWest":[7.08,6.11,10.95,4.24,7.01,8.91,5.49,0.0,5.3,4.8,6.95,9.29],"whRatio":{"east":50,"west":50},"prodDays":110,"shipDays":14,"sellPrice":"54.95","unitWidth":0,"unitHeight":0,"unitLength":0,"cartonWidth":0,"cartonHeight":0,"cartonLength":0,"pricePerUnit":"8.85","qtyPerCarton":5,"cartonNetWeight":0,"cartonGrossWeight":0},{"moq":0,"sku":"V4-02-XXL-SLEEPING-BAG-BLUE","upc":2,"vel":[12.39,10.71,14.84,7.43,12.26,15.63,17.45,9.03,9.3,8.42,12.17,16.29],"asin":"","name":"Sleeping Bag - XXL Blue/Black","fnsku":"","notes":"","maxDOS":120,"minDOS":90,"dimUnit":"cm","unitsWH":{"east":200,"west":437},"velEast":[6.2,5.36,7.42,3.71,6.13,7.82,8.72,4.51,4.65,4.21,6.08,8.14],"velWest":[6.2,5.36,7.42,3.71,6.13,7.82,8.72,4.51,4.65,4.21,6.08,8.14],"whRatio":{"east":50,"west":50},"prodDays":110,"shipDays":14,"sellPrice":"54.95","unitWidth":0,"unitHeight":0,"unitLength":0,"cartonWidth":0,"cartonHeight":0,"cartonLength":0,"pricePerUnit":"8.85","qtyPerCarton":5,"cartonNetWeight":0,"cartonGrossWeight":0},{"moq":0,"sku":"V4-02-XXL-SLEEPING-BAG-GREEN","upc":2,"vel":[7.94,6.86,11.48,4.77,7.87,10.03,11.19,7.87,7.17,5.39,7.83,10.45],"asin":"","name":"Sleeping Bag - XXL Green/Gray","fnsku":"","notes":"","maxDOS":120,"minDOS":90,"dimUnit":"cm","unitsWH":{"east":600,"west":274},"velEast":[3.97,3.43,5.74,2.38,3.94,5.01,5.59,3.94,3.58,2.69,3.92,5.22],"velWest":[3.97,3.43,5.74,2.38,3.94,5.01,5.59,3.94,3.58,2.69,3.92,5.22],"whRatio":{"east":50,"west":50},"prodDays":110,"shipDays":14,"sellPrice":"54.95","unitWidth":0,"unitHeight":0,"unitLength":0,"cartonWidth":0,"cartonHeight":0,"cartonLength":0,"pricePerUnit":"8.85","qtyPerCarton":5,"cartonNetWeight":0,"cartonGrossWeight":0},{"moq":0,"sku":"V4-02-XXL-SLEEPING-BAG-BLACK","upc":2,"vel":[6.52,5.64,3.19,3.9,6.45,8.2,9.16,6.45,5.87,4.42,6.37,8.55],"asin":"","name":"Sleeping Bag - XXL Black/Black","fnsku":"","notes":"","maxDOS":120,"minDOS":90,"dimUnit":"cm","unitsWH":{"east":855,"west":276},"velEast":[3.26,2.82,1.59,1.95,3.23,4.1,4.58,3.23,2.94,2.21,3.19,4.28],"velWest":[3.26,2.82,1.59,1.95,3.23,4.1,4.58,3.23,2.94,2.21,3.19,4.28],"whRatio":{"east":50,"west":50},"prodDays":110,"shipDays":14,"sellPrice":"54.95","unitWidth":0,"unitHeight":0,"unitLength":0,"cartonWidth":0,"cartonHeight":0,"cartonLength":0,"pricePerUnit":"8.95","qtyPerCarton":5,"cartonNetWeight":0,"cartonGrossWeight":0},{"moq":0,"sku":"V4-02-DBL-SLEEPING-BAG-BLK","upc":2,"vel":[5.94,5.11,6.58,3.53,5.87,7.5,3.35,0,4.47,4.03,5.8,7.81],"asin":"","name":"Sleeping Bag - Double Black/Silver","fnsku":"","notes":"China WH stock: 171","maxDOS":120,"minDOS":90,"dimUnit":"cm","unitsWH":{"east":183,"west":101},"velEast":[2.97,2.56,3.29,1.76,2.94,3.75,1.68,0.0,2.23,2.02,2.9,3.9],"velWest":[2.97,2.56,3.29,1.76,2.94,3.75,1.68,0.0,2.23,2.02,2.9,3.9],"whRatio":{"east":50,"west":50},"prodDays":110,"shipDays":14,"sellPrice":"64.95","unitWidth":0,"unitHeight":0,"unitLength":0,"cartonWidth":0,"cartonHeight":0,"cartonLength":0,"pricePerUnit":"14.9","qtyPerCarton":3,"cartonNetWeight":0,"cartonGrossWeight":0},{"moq":0,"sku":"V4-02-SLEEPING-BAG-BLUE","upc":2,"vel":[5.0,4.32,5.87,2.47,4.97,6.3,7.06,3.48,3.77,3.39,4.9,6.61],"asin":"","name":"Sleeping Bag - 3-Season Blue/Gray","fnsku":"","notes":"","maxDOS":120,"minDOS":90,"dimUnit":"cm","unitsWH":{"east":104,"west":48},"velEast":[2.5,2.16,2.94,1.24,2.48,3.15,3.53,1.74,1.89,1.7,2.45,3.31],"velWest":[2.5,2.16,2.94,1.24,2.48,3.15,3.53,1.74,1.89,1.7,2.45,3.31],"whRatio":{"east":50,"west":50},"prodDays":110,"shipDays":14,"sellPrice":"39.95","unitWidth":0,"unitHeight":0,"unitLength":0,"cartonWidth":0,"cartonHeight":0,"cartonLength":0,"pricePerUnit":"8.0","qtyPerCarton":8,"cartonNetWeight":0,"cartonGrossWeight":0},{"moq":0,"sku":"V4-02-SLEEPING-BAG-GRN","upc":2,"vel":[4.16,3.64,7.77,1.17,3.26,0.33,0,0,3.13,2.84,4.1,5.48],"asin":"","name":"Sleeping Bag - 3-Season Green/Gray","fnsku":"","notes":"China WH stock: 64","maxDOS":120,"minDOS":90,"dimUnit":"cm","unitsWH":{"east":80,"west":1},"velEast":[2.08,1.82,3.88,0.58,1.63,0.17,0.0,0.0,1.56,1.42,2.05,2.74],"velWest":[2.08,1.82,3.88,0.58,1.63,0.17,0.0,0.0,1.56,1.42,2.05,2.74],"whRatio":{"east":50,"west":50},"prodDays":110,"shipDays":14,"sellPrice":"39.95","unitWidth":0,"unitHeight":0,"unitLength":0,"cartonWidth":0,"cartonHeight":0,"cartonLength":0,"pricePerUnit":"8.0","qtyPerCarton":8,"cartonNetWeight":0,"cartonGrossWeight":0},{"moq":0,"sku":"V4-03-SLEEPING-BAG-ORANGE","upc":2,"vel":[2.32,2.0,2.29,1.4,2.29,2.93,3.29,2.32,2.1,1.58,2.3,3.06],"asin":"","name":"Sleeping Bag - Summer Orange/Black","fnsku":"","notes":"China WH stock: 200","maxDOS":120,"minDOS":90,"dimUnit":"cm","unitsWH":{"east":100,"west":98},"velEast":[1.16,1.0,1.15,0.7,1.15,1.47,1.65,1.16,1.05,0.79,1.15,1.53],"velWest":[1.16,1.0,1.15,0.7,1.15,1.47,1.65,1.16,1.05,0.79,1.15,1.53],"whRatio":{"east":50,"west":50},"prodDays":110,"shipDays":14,"sellPrice":"29.95","unitWidth":0,"unitHeight":0,"unitLength":0,"cartonWidth":0,"cartonHeight":0,"cartonLength":0,"pricePerUnit":"6.88","qtyPerCarton":10,"cartonNetWeight":0,"cartonGrossWeight":0},{"moq":0,"sku":"V4-03-SLEEPING-BAG-BLACK","upc":2,"vel":[2.0,1.75,2.55,1.1,1.97,2.5,2.84,1.97,1.8,1.35,1.97,2.61],"asin":"","name":"Sleeping Bag - Summer Silver/Black","fnsku":"","notes":"China WH stock: 160","maxDOS":120,"minDOS":90,"dimUnit":"cm","unitsWH":{"east":100,"west":17},"velEast":[1.0,0.88,1.27,0.55,0.98,1.25,1.42,0.98,0.9,0.68,0.98,1.3],"velWest":[1.0,0.88,1.27,0.55,0.98,1.25,1.42,0.98,0.9,0.68,0.98,1.3],"whRatio":{"east":50,"west":50},"prodDays":110,"shipDays":14,"sellPrice":"29.95","unitWidth":0,"unitHeight":0,"unitLength":0,"cartonWidth":0,"cartonHeight":0,"cartonLength":0,"pricePerUnit":"6.88","qtyPerCarton":10,"cartonNetWeight":0,"cartonGrossWeight":0},{"moq":0,"sku":"V4-02-SLEEPING-BAG-BLK","upc":2,"vel":[1.87,1.61,1.58,0.07,1.87,2.37,2.65,1.87,1.67,1.29,1.83,2.48],"asin":"","name":"Sleeping Bag - 3-Season Black/Silver","fnsku":"","notes":"","maxDOS":120,"minDOS":90,"dimUnit":"cm","unitsWH":{"east":104,"west":0},"velEast":[0.94,0.81,0.79,0.04,0.94,1.19,1.32,0.94,0.83,0.65,0.92,1.24],"velWest":[0.94,0.81,0.79,0.04,0.94,1.19,1.32,0.94,0.83,0.65,0.92,1.24],"whRatio":{"east":50,"west":50},"prodDays":110,"shipDays":14,"sellPrice":"39.95","unitWidth":0,"unitHeight":0,"unitLength":0,"cartonWidth":0,"cartonHeight":0,"cartonLength":0,"pricePerUnit":"8.0","qtyPerCarton":8,"cartonNetWeight":0,"cartonGrossWeight":0},{"moq":0,"sku":"V4-03-SLEEPING-BAG-BLUE","upc":2,"vel":[1.68,1.5,2.19,1.0,1.68,2.13,2.42,1.68,1.53,1.16,1.63,2.26],"asin":"","name":"Sleeping Bag - Summer Blue/Black","fnsku":"","notes":"China WH stock: 150","maxDOS":120,"minDOS":90,"dimUnit":"cm","unitsWH":{"east":100,"west":58},"velEast":[0.84,0.75,1.09,0.5,0.84,1.06,1.21,0.84,0.77,0.58,0.81,1.13],"velWest":[0.84,0.75,1.09,0.5,0.84,1.06,1.21,0.84,0.77,0.58,0.81,1.13],"whRatio":{"east":50,"west":50},"prodDays":110,"shipDays":14,"sellPrice":"29.95","unitWidth":0,"unitHeight":0,"unitLength":0,"cartonWidth":0,"cartonHeight":0,"cartonLength":0,"pricePerUnit":"6.88","qtyPerCarton":10,"cartonNetWeight":0,"cartonGrossWeight":0},{"moq":0,"sku":"V4-03-SLEEPING-BAG-GREEN","upc":2,"vel":[1.23,1.07,1.0,0.73,1.23,1.53,1.74,1.23,1.1,0.84,1.23,1.61],"asin":"","name":"Sleeping Bag - Summer Green/Black","fnsku":"","notes":"China WH stock: 220","maxDOS":120,"minDOS":90,"dimUnit":"cm","unitsWH":{"east":120,"west":71},"velEast":[0.61,0.54,0.5,0.36,0.61,0.77,0.87,0.61,0.55,0.42,0.61,0.81],"velWest":[0.61,0.54,0.5,0.36,0.61,0.77,0.87,0.61,0.55,0.42,0.61,0.81],"whRatio":{"east":50,"west":50},"prodDays":110,"shipDays":14,"sellPrice":"29.95","unitWidth":0,"unitHeight":0,"unitLength":0,"cartonWidth":0,"cartonHeight":0,"cartonLength":0,"pricePerUnit":"6.88","qtyPerCarton":10,"cartonNetWeight":0,"cartonGrossWeight":0},{"moq":0,"sku":"V4-01-SLEEPING-BAG-BLK","upc":2,"vel":[0.74,0.64,0.32,0.43,0.71,0.93,1.03,0.74,0.63,0.52,0.7,0.97],"asin":"","name":"Sleeping Bag - Summer Black/Silver","fnsku":"","notes":"China WH stock: 200","maxDOS":120,"minDOS":90,"dimUnit":"cm","unitsWH":{"east":90,"west":38},"velEast":[0.37,0.32,0.16,0.21,0.35,0.47,0.52,0.37,0.32,0.26,0.35,0.48],"velWest":[0.37,0.32,0.16,0.21,0.35,0.47,0.52,0.37,0.32,0.26,0.35,0.48],"whRatio":{"east":50,"west":50},"prodDays":110,"shipDays":14,"sellPrice":"29.95","unitWidth":0,"unitHeight":0,"unitLength":0,"cartonWidth":0,"cartonHeight":0,"cartonLength":0,"pricePerUnit":"7.0","qtyPerCarton":10,"cartonNetWeight":0,"cartonGrossWeight":0},{"moq":0,"sku":"V4-01-SLEEPING-BAG-BLUE","upc":2,"vel":[0.74,0.64,0.48,0.43,0.71,0.93,1.03,0.74,0.63,0.52,0.7,0.97],"asin":"","name":"Sleeping Bag - Summer Blue/Gray","fnsku":"","notes":"China WH stock: 270","maxDOS":120,"minDOS":90,"dimUnit":"cm","unitsWH":{"east":120,"west":53},"velEast":[0.37,0.32,0.24,0.21,0.35,0.47,0.52,0.37,0.32,0.26,0.35,0.48],"velWest":[0.37,0.32,0.24,0.21,0.35,0.47,0.52,0.37,0.32,0.26,0.35,0.48],"whRatio":{"east":50,"west":50},"prodDays":110,"shipDays":14,"sellPrice":"29.95","unitWidth":0,"unitHeight":0,"unitLength":0,"cartonWidth":0,"cartonHeight":0,"cartonLength":0,"pricePerUnit":"7.0","qtyPerCarton":10,"cartonNetWeight":0,"cartonGrossWeight":0},{"moq":0,"sku":"V4-01-TRAVELBLANKETPILLOW-PINK","upc":2,"vel":[1.29,1.29,1.32,1.07,1.29,1.3,1.32,1.29,1.3,1.29,1.3,1.32],"asin":"","name":"Travel Blanket and Pillow - Pink","fnsku":"","notes":"China WH stock: 800","maxDOS":120,"minDOS":90,"dimUnit":"cm","unitsWH":{"east":260,"west":186},"velEast":[0.65,0.65,0.66,0.54,0.65,0.65,0.66,0.65,0.65,0.65,0.65,0.66],"velWest":[0.65,0.65,0.66,0.54,0.65,0.65,0.66,0.65,0.65,0.65,0.65,0.66],"whRatio":{"east":50,"west":50},"prodDays":36,"shipDays":45,"sellPrice":"23.95","unitWidth":0,"unitHeight":0,"unitLength":0,"cartonWidth":0,"cartonHeight":0,"cartonLength":0,"pricePerUnit":"5.16","qtyPerCarton":10,"cartonNetWeight":0,"cartonGrossWeight":0},{"moq":0,"sku":"V4-01-TRAVELBLANKETPILLOW-GRAY","upc":2,"vel":[1.06,1.04,1.06,0.87,1.06,1.07,1.06,1.03,1.07,1.06,1.07,1.06],"asin":"","name":"Travel Blanket and Pillow - Gray","fnsku":"","notes":"China WH stock: 2000","maxDOS":120,"minDOS":90,"dimUnit":"cm","unitsWH":{"east":0,"west":145},"velEast":[0.53,0.52,0.53,0.43,0.53,0.54,0.53,0.52,0.54,0.53,0.54,0.53],"velWest":[0.53,0.52,0.53,0.43,0.53,0.54,0.53,0.52,0.54,0.53,0.54,0.53],"whRatio":{"east":50,"west":50},"prodDays":36,"shipDays":45,"sellPrice":"24.95","unitWidth":0,"unitHeight":0,"unitLength":0,"cartonWidth":0,"cartonHeight":0,"cartonLength":0,"pricePerUnit":"5.16","qtyPerCarton":10,"cartonNetWeight":0,"cartonGrossWeight":0},{"moq":0,"sku":"V4-01-TRAVELBLANKETPILLOW-NAVYTEAL","upc":2,"vel":[1.03,1.0,1.0,0.83,1.0,1.0,1.03,1.0,1.0,1.03,1.0,1.0],"asin":"","name":"Travel Blanket and Pillow - Navy/Teal","fnsku":"","notes":"China WH stock: 2400","maxDOS":120,"minDOS":90,"dimUnit":"cm","unitsWH":{"east":260,"west":80},"velEast":[0.52,0.5,0.5,0.41,0.5,0.5,0.52,0.5,0.5,0.52,0.5,0.5],"velWest":[0.52,0.5,0.5,0.41,0.5,0.5,0.52,0.5,0.5,0.52,0.5,0.5],"whRatio":{"east":50,"west":50},"prodDays":36,"shipDays":45,"sellPrice":"24.95","unitWidth":0,"unitHeight":0,"unitLength":0,"cartonWidth":0,"cartonHeight":0,"cartonLength":0,"pricePerUnit":"5.16","qtyPerCarton":10,"cartonNetWeight":0,"cartonGrossWeight":0},{"moq":0,"sku":"V4-01-TRAVELBLANKETPILLOW-GRAYPINK","upc":2,"vel":[0.23,0.21,0.23,0.03,0.06,0.23,0.23,0.26,0.2,0.26,0.2,0.26],"asin":"","name":"Travel Blanket and Pillow - Gray/Pink","fnsku":"","notes":"China WH stock: 2000","maxDOS":120,"minDOS":90,"dimUnit":"cm","unitsWH":{"east":0,"west":1},"velEast":[0.12,0.1,0.12,0.01,0.03,0.12,0.12,0.13,0.1,0.13,0.1,0.13],"velWest":[0.12,0.1,0.12,0.01,0.03,0.12,0.12,0.13,0.1,0.13,0.1,0.13],"whRatio":{"east":50,"west":50},"prodDays":36,"shipDays":45,"sellPrice":"29.95","unitWidth":0,"unitHeight":0,"unitLength":0,"cartonWidth":0,"cartonHeight":0,"cartonLength":0,"pricePerUnit":"5.16","qtyPerCarton":10,"cartonNetWeight":0,"cartonGrossWeight":0},{"moq":0,"sku":"UM-MR6P-WQWZ","upc":2,"vel":[55.81,69.75,114.06,91.63,87.61,92.73,70.13,83.71,85.37,76.68,61.57,86.16],"asin":"","name":"Money Belt - Black","fnsku":"","notes":"","maxDOS":120,"minDOS":90,"dimUnit":"cm","unitsWH":{"east":11340,"west":2795},"velEast":[27.91,34.88,57.03,45.81,43.8,46.37,35.06,41.85,42.69,38.34,30.79,43.08],"velWest":[27.91,34.88,57.03,45.81,43.8,46.37,35.06,41.85,42.69,38.34,30.79,43.08],"whRatio":{"east":50,"west":50},"prodDays":61,"shipDays":35,"sellPrice":"24.95","unitWidth":0,"unitHeight":0,"unitLength":0,"cartonWidth":0,"cartonHeight":0,"cartonLength":0,"pricePerUnit":"2.86","qtyPerCarton":90,"cartonNetWeight":0,"cartonGrossWeight":0},{"moq":0,"sku":"26-AFDM-I303","upc":2,"vel":[19.58,28.29,48.19,12.4,38.58,40.97,30.97,37.0,36.97,31.32,26.1,34.81],"asin":"","name":"Money Belt - Gray","fnsku":"","notes":"","maxDOS":120,"minDOS":90,"dimUnit":"cm","unitsWH":{"east":3960,"west":371},"velEast":[9.79,14.14,24.09,6.2,19.29,20.48,15.48,18.5,18.48,15.66,13.05,17.41],"velWest":[9.79,14.14,24.09,6.2,19.29,20.48,15.48,18.5,18.48,15.66,13.05,17.41],"whRatio":{"east":50,"west":50},"prodDays":61,"shipDays":35,"sellPrice":"24.95","unitWidth":0,"unitHeight":0,"unitLength":0,"cartonWidth":0,"cartonHeight":0,"cartonLength":0,"pricePerUnit":"2.86","qtyPerCarton":90,"cartonNetWeight":0,"cartonGrossWeight":0},{"moq":0,"sku":"2O-SPW8-7NFL","upc":2,"vel":[19.81,26.32,47.52,15.7,38.35,40.67,30.77,36.74,37.47,32.19,20.53,28.06],"asin":"","name":"Money Belt - Beige","fnsku":"","notes":"","maxDOS":120,"minDOS":90,"dimUnit":"cm","unitsWH":{"east":4950,"west":466},"velEast":[9.9,13.16,23.76,7.85,19.18,20.34,15.38,18.37,18.73,16.09,10.27,14.03],"velWest":[9.9,13.16,23.76,7.85,19.18,20.34,15.38,18.37,18.73,16.09,10.27,14.03],"whRatio":{"east":50,"west":50},"prodDays":61,"shipDays":35,"sellPrice":"24.95","unitWidth":0,"unitHeight":0,"unitLength":0,"cartonWidth":0,"cartonHeight":0,"cartonLength":0,"pricePerUnit":"2.86","qtyPerCarton":90,"cartonNetWeight":0,"cartonGrossWeight":0},{"moq":0,"sku":"V4-01-MONEY-BELT-PURE-BLACK","upc":2,"vel":[19.55,28.57,74.65,5.97,17.65,30.97,25.71,30.68,32.8,32.03,15.37,17.74],"asin":"","name":"Money Belt - Pure Black","fnsku":"","notes":"","maxDOS":120,"minDOS":90,"dimUnit":"cm","unitsWH":{"east":2340,"west":85},"velEast":[9.78,14.29,37.33,2.98,8.82,15.48,12.86,15.34,16.4,16.02,7.68,8.87],"velWest":[9.78,14.29,37.33,2.98,8.82,15.48,12.86,15.34,16.4,16.02,7.68,8.87],"whRatio":{"east":50,"west":50},"prodDays":61,"shipDays":35,"sellPrice":"24.95","unitWidth":0,"unitHeight":0,"unitLength":0,"cartonWidth":0,"cartonHeight":0,"cartonLength":0,"pricePerUnit":"2.86","qtyPerCarton":90,"cartonNetWeight":0,"cartonGrossWeight":0},{"moq":0,"sku":"V4-03-TOILETRYBAG-BLACK","upc":2,"vel":[11.74,9.07,12.58,14.23,17.81,17.93,21.39,16.97,11.73,12.32,21.83,32.29],"asin":"","name":"VENTURE 4TH Toiletry Bag - Black","fnsku":"","notes":"China WH stock: 300","maxDOS":120,"minDOS":90,"dimUnit":"cm","unitsWH":{"east":2520,"west":601},"velEast":[5.87,4.54,6.29,7.12,8.9,8.96,10.7,8.48,5.87,6.16,10.91,16.14],"velWest":[5.87,4.54,6.29,7.12,8.9,8.96,10.7,8.48,5.87,6.16,10.91,16.14],"whRatio":{"east":50,"west":50},"prodDays":61,"shipDays":35,"sellPrice":"27.95","unitWidth":0,"unitHeight":0,"unitLength":0,"cartonWidth":0,"cartonHeight":0,"cartonLength":0,"pricePerUnit":"5.726","qtyPerCarton":30,"cartonNetWeight":0,"cartonGrossWeight":0},{"moq":0,"sku":"TGTTBGree04","upc":2,"vel":[8.1,6.54,16.97,12.3,15.39,15.5,18.48,14.65,17.97,21.68,24.5,38.52],"asin":"","name":"Toiletry Bag - Green","fnsku":"","notes":"China WH stock: 840","maxDOS":120,"minDOS":90,"dimUnit":"cm","unitsWH":{"east":1170,"west":501},"velEast":[4.05,3.27,8.48,6.15,7.7,7.75,9.24,7.33,8.98,10.84,12.25,19.26],"velWest":[4.05,3.27,8.48,6.15,7.7,7.75,9.24,7.33,8.98,10.84,12.25,19.26],"whRatio":{"east":50,"west":50},"prodDays":61,"shipDays":35,"sellPrice":"27.95","unitWidth":0,"unitHeight":0,"unitLength":0,"cartonWidth":0,"cartonHeight":0,"cartonLength":0,"pricePerUnit":"5.726","qtyPerCarton":30,"cartonNetWeight":0,"cartonGrossWeight":0},{"moq":0,"sku":"TF-II1Y-DEEM","upc":2,"vel":[4.9,6.29,14.52,2.53,10.03,10.63,8.03,9.61,6.9,4.1,6.7,10.16],"asin":"","name":"Money Belt - Silver","fnsku":"","notes":"","maxDOS":120,"minDOS":90,"dimUnit":"cm","unitsWH":{"east":1170,"west":76},"velEast":[2.45,3.15,7.26,1.26,5.01,5.32,4.01,4.8,3.45,2.05,3.35,5.08],"velWest":[2.45,3.15,7.26,1.26,5.01,5.32,4.01,4.8,3.45,2.05,3.35,5.08],"whRatio":{"east":50,"west":50},"prodDays":61,"shipDays":35,"sellPrice":"24.95","unitWidth":0,"unitHeight":0,"unitLength":0,"cartonWidth":0,"cartonHeight":0,"cartonLength":0,"pricePerUnit":"2.86","qtyPerCarton":90,"cartonNetWeight":0,"cartonGrossWeight":0},{"moq":0,"sku":"V4-02-MONEY-BELT-BEIGE","upc":2,"vel":[8.94,10.07,16.32,5.1,10.74,10.4,7.87,9.42,9.67,3.1,6.83,11.23],"asin":"","name":"Simplified Money Belt - Beige","fnsku":"","notes":"","maxDOS":120,"minDOS":90,"dimUnit":"cm","unitsWH":{"east":1170,"west":2},"velEast":[4.47,5.04,8.16,2.55,5.37,5.2,3.94,4.71,4.83,1.55,3.42,5.62],"velWest":[4.47,5.04,8.16,2.55,5.37,5.2,3.94,4.71,4.83,1.55,3.42,5.62],"whRatio":{"east":50,"west":50},"prodDays":61,"shipDays":35,"sellPrice":"21.95","unitWidth":0,"unitHeight":0,"unitLength":0,"cartonWidth":0,"cartonHeight":0,"cartonLength":0,"pricePerUnit":"3.34","qtyPerCarton":90,"cartonNetWeight":0,"cartonGrossWeight":0},{"moq":0,"sku":"V4-02-MONEY-BELT-NAVY","upc":2,"vel":[3.39,4.5,13.45,5.5,8.81,8.9,5.81,5.97,10.3,11.45,6.93,4.87],"asin":"","name":"Simplified Money Belt - Navy","fnsku":"","notes":"China WH stock: 450","maxDOS":120,"minDOS":90,"dimUnit":"cm","unitsWH":{"east":270,"west":165},"velEast":[1.7,2.25,6.72,2.75,4.41,4.45,2.9,2.98,5.15,5.72,3.46,2.44],"velWest":[1.7,2.25,6.72,2.75,4.41,4.45,2.9,2.98,5.15,5.72,3.46,2.44],"whRatio":{"east":50,"west":50},"prodDays":61,"shipDays":35,"sellPrice":"24.95","unitWidth":0,"unitHeight":0,"unitLength":0,"cartonWidth":0,"cartonHeight":0,"cartonLength":0,"pricePerUnit":"3.34","qtyPerCarton":90,"cartonNetWeight":0,"cartonGrossWeight":0},{"moq":0,"sku":"V4-03-TOILETRYBAG-DARKGREEN","upc":2,"vel":[8.19,9.61,12.84,6.97,6.81,10.2,12.13,9.61,7.4,9.26,12.93,18.97],"asin":"","name":"VENTURE 4TH Toiletry Bag - Dark Green","fnsku":"","notes":"China WH stock: 300","maxDOS":120,"minDOS":90,"dimUnit":"cm","unitsWH":{"east":1050,"west":179},"velEast":[4.09,4.8,6.42,3.48,3.4,5.1,6.07,4.8,3.7,4.63,6.46,9.48],"velWest":[4.09,4.8,6.42,3.48,3.4,5.1,6.07,4.8,3.7,4.63,6.46,9.48],"whRatio":{"east":50,"west":50},"prodDays":61,"shipDays":35,"sellPrice":"27.95","unitWidth":0,"unitHeight":0,"unitLength":0,"cartonWidth":0,"cartonHeight":0,"cartonLength":0,"pricePerUnit":"5.726","qtyPerCarton":30,"cartonNetWeight":0,"cartonGrossWeight":0},{"moq":0,"sku":"V4-02-MONEY-BELT-SILVER","upc":2,"vel":[2.13,4.61,11.65,3.6,6.77,6.87,5.19,6.19,8.07,8.23,4.23,2.74],"asin":"","name":"Simplified Money Belt - Silver","fnsku":"","notes":"China WH stock: 810","maxDOS":120,"minDOS":90,"dimUnit":"cm","unitsWH":{"east":450,"west":108},"velEast":[1.06,2.31,5.83,1.8,3.38,3.44,2.6,3.1,4.04,4.12,2.12,1.37],"velWest":[1.06,2.31,5.83,1.8,3.38,3.44,2.6,3.1,4.04,4.12,2.12,1.37],"whRatio":{"east":50,"west":50},"prodDays":61,"shipDays":35,"sellPrice":"24.95","unitWidth":0,"unitHeight":0,"unitLength":0,"cartonWidth":0,"cartonHeight":0,"cartonLength":0,"pricePerUnit":"3.34","qtyPerCarton":90,"cartonNetWeight":0,"cartonGrossWeight":0},{"moq":0,"sku":"22-B1F0-YH2D","upc":2,"vel":[3.13,3.96,5.1,6.6,8.61,7.27,7.06,6.61,4.3,5.06,4.97,6.0],"asin":"","name":"Neck Pouch Original - Gray","fnsku":"","notes":"China WH stock: 8400","maxDOS":120,"minDOS":90,"dimUnit":"cm","unitsWH":{"east":1350,"west":545},"velEast":[1.56,1.98,2.55,3.3,4.3,3.63,3.53,3.31,2.15,2.53,2.48,3.0],"velWest":[1.56,1.98,2.55,3.3,4.3,3.63,3.53,3.31,2.15,2.53,2.48,3.0],"whRatio":{"east":50,"west":50},"prodDays":61,"shipDays":35,"sellPrice":"23.95","unitWidth":0,"unitHeight":0,"unitLength":0,"cartonWidth":0,"cartonHeight":0,"cartonLength":0,"pricePerUnit":"2.86","qtyPerCarton":150,"cartonNetWeight":0,"cartonGrossWeight":0},{"moq":0,"sku":"V4-01-MONEY-BELT-GREEN","upc":2,"vel":[5.26,4.93,6.48,3.0,6.52,6.6,5.0,5.94,6.13,6.06,5.93,5.77],"asin":"","name":"Money Belt - Green","fnsku":"","notes":"China WH stock: 720","maxDOS":120,"minDOS":90,"dimUnit":"cm","unitsWH":{"east":900,"west":90},"velEast":[2.63,2.46,3.24,1.5,3.26,3.3,2.5,2.97,3.06,3.03,2.96,2.88],"velWest":[2.63,2.46,3.24,1.5,3.26,3.3,2.5,2.97,3.06,3.03,2.96,2.88],"whRatio":{"east":50,"west":50},"prodDays":61,"shipDays":35,"sellPrice":"24.95","unitWidth":0,"unitHeight":0,"unitLength":0,"cartonWidth":0,"cartonHeight":0,"cartonLength":0,"pricePerUnit":"2.86","qtyPerCarton":90,"cartonNetWeight":0,"cartonGrossWeight":0},{"moq":0,"sku":"TGTTBGray05","upc":2,"vel":[5.26,6.07,5.13,5.87,7.35,7.4,8.81,7.0,6.57,6.94,9.33,14.52],"asin":"","name":"Toiletry Bag - Shadow Gray","fnsku":"","notes":"","maxDOS":120,"minDOS":90,"dimUnit":"cm","unitsWH":{"east":1140,"west":332},"velEast":[2.63,3.04,2.56,2.94,3.67,3.7,4.41,3.5,3.29,3.47,4.67,7.26],"velWest":[2.63,3.04,2.56,2.94,3.67,3.7,4.41,3.5,3.29,3.47,4.67,7.26],"whRatio":{"east":50,"west":50},"prodDays":61,"shipDays":35,"sellPrice":"27.95","unitWidth":0,"unitHeight":0,"unitLength":0,"cartonWidth":0,"cartonHeight":0,"cartonLength":0,"pricePerUnit":"5.726","qtyPerCarton":30,"cartonNetWeight":0,"cartonGrossWeight":0},{"moq":0,"sku":"V4-02-MONEY-BELT-GRAY","upc":2,"vel":[3.0,3.29,6.55,5.73,7.84,5.83,4.42,5.23,7.23,7.58,3.67,7.45],"asin":"","name":"Simplified Money Belt - Gray","fnsku":"","notes":"China WH stock: 270","maxDOS":120,"minDOS":90,"dimUnit":"cm","unitsWH":{"east":450,"west":237},"velEast":[1.5,1.65,3.27,2.87,3.92,2.92,2.21,2.62,3.62,3.79,1.83,3.73],"velWest":[1.5,1.65,3.27,2.87,3.92,2.92,2.21,2.62,3.62,3.79,1.83,3.73],"whRatio":{"east":50,"west":50},"prodDays":61,"shipDays":35,"sellPrice":"24.95","unitWidth":0,"unitHeight":0,"unitLength":0,"cartonWidth":0,"cartonHeight":0,"cartonLength":0,"pricePerUnit":"3.34","qtyPerCarton":90,"cartonNetWeight":0,"cartonGrossWeight":0},{"moq":0,"sku":"VT-ZDCT-G7ML","upc":2,"vel":[4.1,3.57,4.35,5.17,6.74,5.73,5.52,5.19,3.37,3.97,3.9,6.23],"asin":"","name":"Neck Pouch Original - Black","fnsku":"","notes":"China WH stock: 900","maxDOS":120,"minDOS":90,"dimUnit":"cm","unitsWH":{"east":450,"west":380},"velEast":[2.05,1.78,2.17,2.58,3.37,2.87,2.76,2.6,1.69,1.99,1.95,3.12],"velWest":[2.05,1.78,2.17,2.58,3.37,2.87,2.76,2.6,1.69,1.99,1.95,3.12],"whRatio":{"east":50,"west":50},"prodDays":61,"shipDays":35,"sellPrice":"23.95","unitWidth":0,"unitHeight":0,"unitLength":0,"cartonWidth":0,"cartonHeight":0,"cartonLength":0,"pricePerUnit":"2.86","qtyPerCarton":150,"cartonNetWeight":0,"cartonGrossWeight":0},{"moq":0,"sku":"V4-01-MONEY-BELT-NAVY-BLUE","upc":2,"vel":[3.23,3.96,4.55,0,4.65,4.9,3.74,4.42,2.67,4.06,3.3,5.13],"asin":"","name":"Money Belt - Navy Blue","fnsku":"","notes":"China WH stock: 30","maxDOS":120,"minDOS":90,"dimUnit":"cm","unitsWH":{"east":990,"west":0},"velEast":[1.61,1.98,2.27,0.0,2.33,2.45,1.87,2.21,1.33,2.03,1.65,2.56],"velWest":[1.61,1.98,2.27,0.0,2.33,2.45,1.87,2.21,1.33,2.03,1.65,2.56],"whRatio":{"east":50,"west":50},"prodDays":61,"shipDays":35,"sellPrice":"21.95","unitWidth":0,"unitHeight":0,"unitLength":0,"cartonWidth":0,"cartonHeight":0,"cartonLength":0,"pricePerUnit":"2.86","qtyPerCarton":90,"cartonNetWeight":0,"cartonGrossWeight":0},{"moq":0,"sku":"V4-03-TOILETRYBAG-GRAY","upc":2,"vel":[2.74,2.71,4.13,4.53,5.68,5.7,6.84,5.39,4.13,5.84,6.97,12.16],"asin":"","name":"VENTURE 4TH Toiletry Bag - Gray","fnsku":"","notes":"China WH stock: 1200","maxDOS":120,"minDOS":90,"dimUnit":"cm","unitsWH":{"east":240,"west":291},"velEast":[1.37,1.35,2.06,2.27,2.84,2.85,3.42,2.69,2.06,2.92,3.48,6.08],"velWest":[1.37,1.35,2.06,2.27,2.84,2.85,3.42,2.69,2.06,2.92,3.48,6.08],"whRatio":{"east":50,"west":50},"prodDays":61,"shipDays":35,"sellPrice":"27.95","unitWidth":0,"unitHeight":0,"unitLength":0,"cartonWidth":0,"cartonHeight":0,"cartonLength":0,"pricePerUnit":"5.726","qtyPerCarton":30,"cartonNetWeight":0,"cartonGrossWeight":0},{"moq":0,"sku":"V4-02-MONEY-BELT-BLACK","upc":2,"vel":[3.48,3.68,1.81,3.7,6.13,4.17,3.16,3.77,3.07,2.03,3.63,4.74],"asin":"","name":"Simplified Money Belt - Black","fnsku":"","notes":"","maxDOS":120,"minDOS":90,"dimUnit":"cm","unitsWH":{"east":1710,"west":2},"velEast":[1.74,1.84,0.91,1.85,3.06,2.08,1.58,1.89,1.53,1.01,1.81,2.37],"velWest":[1.74,1.84,0.91,1.85,3.06,2.08,1.58,1.89,1.53,1.01,1.81,2.37],"whRatio":{"east":50,"west":50},"prodDays":61,"shipDays":35,"sellPrice":"24.95","unitWidth":0,"unitHeight":0,"unitLength":0,"cartonWidth":0,"cartonHeight":0,"cartonLength":0,"pricePerUnit":"3.34","qtyPerCarton":90,"cartonNetWeight":0,"cartonGrossWeight":0},{"moq":0,"sku":"V4-03-TOILETRYBAG-NAVYBLUE","upc":2,"vel":[3.16,2.96,3.61,4.03,5.03,5.07,6.06,4.81,3.8,5.81,6.67,12.42],"asin":"","name":"VENTURE 4TH Toiletry Bag - Navy Blue","fnsku":"","notes":"China WH stock: 900","maxDOS":120,"minDOS":90,"dimUnit":"cm","unitsWH":{"east":990,"west":286},"velEast":[1.58,1.48,1.8,2.02,2.52,2.54,3.03,2.4,1.9,2.9,3.33,6.21],"velWest":[1.58,1.48,1.8,2.02,2.52,2.54,3.03,2.4,1.9,2.9,3.33,6.21],"whRatio":{"east":50,"west":50},"prodDays":61,"shipDays":35,"sellPrice":"27.95","unitWidth":0,"unitHeight":0,"unitLength":0,"cartonWidth":0,"cartonHeight":0,"cartonLength":0,"pricePerUnit":"5.726","qtyPerCarton":30,"cartonNetWeight":0,"cartonGrossWeight":0},{"moq":0,"sku":"TGTTBBlue02","upc":2,"vel":[2.9,2.86,3.58,3.57,4.48,4.5,5.39,4.26,4.57,3.81,4.8,6.48],"asin":"","name":"Toiletry Bag - Light Blue","fnsku":"","notes":"","maxDOS":120,"minDOS":90,"dimUnit":"cm","unitsWH":{"east":360,"west":287},"velEast":[1.45,1.43,1.79,1.78,2.24,2.25,2.69,2.13,2.29,1.91,2.4,3.24],"velWest":[1.45,1.43,1.79,1.78,2.24,2.25,2.69,2.13,2.29,1.91,2.4,3.24],"whRatio":{"east":50,"west":50},"prodDays":61,"shipDays":35,"sellPrice":"27.95","unitWidth":0,"unitHeight":0,"unitLength":0,"cartonWidth":0,"cartonHeight":0,"cartonLength":0,"pricePerUnit":"5.726","qtyPerCarton":30,"cartonNetWeight":0,"cartonGrossWeight":0},{"moq":0,"sku":"V4-01-NECK-POUCH-PURE-BLACK","upc":2,"vel":[4.0,3.43,4.94,3.5,2.52,3.87,3.77,3.52,2.3,2.68,2.67,4.65],"asin":"","name":"Neck Pouch Original - Pure Black","fnsku":"","notes":"","maxDOS":120,"minDOS":90,"dimUnit":"cm","unitsWH":{"east":450,"west":132},"velEast":[2.0,1.72,2.47,1.75,1.26,1.94,1.89,1.76,1.15,1.34,1.33,2.33],"velWest":[2.0,1.72,2.47,1.75,1.26,1.94,1.89,1.76,1.15,1.34,1.33,2.33],"whRatio":{"east":50,"west":50},"prodDays":61,"shipDays":35,"sellPrice":"23.95","unitWidth":0,"unitHeight":0,"unitLength":0,"cartonWidth":0,"cartonHeight":0,"cartonLength":0,"pricePerUnit":"2.86","qtyPerCarton":150,"cartonNetWeight":0,"cartonGrossWeight":0},{"moq":0,"sku":"V4-02-TOILETRYBAG-GREENLEAVES","upc":2,"vel":[2.94,2.61,3.35,3.47,4.29,4.4,5.19,4.13,2.57,3.71,4.0,7.13],"asin":"","name":"VENTURE 4TH Toiletry Bag - Green Leaves","fnsku":"","notes":"China WH stock: 210","maxDOS":120,"minDOS":90,"dimUnit":"cm","unitsWH":{"east":510,"west":218},"velEast":[1.47,1.3,1.68,1.74,2.15,2.2,2.6,2.06,1.28,1.85,2.0,3.56],"velWest":[1.47,1.3,1.68,1.74,2.15,2.2,2.6,2.06,1.28,1.85,2.0,3.56],"whRatio":{"east":50,"west":50},"prodDays":61,"shipDays":35,"sellPrice":"28.95","unitWidth":0,"unitHeight":0,"unitLength":0,"cartonWidth":0,"cartonHeight":0,"cartonLength":0,"pricePerUnit":"5.84","qtyPerCarton":30,"cartonNetWeight":0,"cartonGrossWeight":0},{"moq":0,"sku":"YM-MCR3-QEPV","upc":2,"vel":[2.16,2.57,4.13,3.23,4.23,3.6,3.45,3.26,2.1,2.48,2.43,3.35],"asin":"","name":"Neck Pouch Original - Beige","fnsku":"","notes":"China WH stock: 600","maxDOS":120,"minDOS":90,"dimUnit":"cm","unitsWH":{"east":150,"west":280},"velEast":[1.08,1.28,2.06,1.61,2.12,1.8,1.73,1.63,1.05,1.24,1.22,1.68],"velWest":[1.08,1.28,2.06,1.61,2.12,1.8,1.73,1.63,1.05,1.24,1.22,1.68],"whRatio":{"east":50,"west":50},"prodDays":61,"shipDays":35,"sellPrice":"23.95","unitWidth":0,"unitHeight":0,"unitLength":0,"cartonWidth":0,"cartonHeight":0,"cartonLength":0,"pricePerUnit":"2.86","qtyPerCarton":150,"cartonNetWeight":0,"cartonGrossWeight":0},{"moq":0,"sku":"V4-02-TOILETRYBAG-SURFING","upc":2,"vel":[3.32,2.93,2.55,3.17,3.94,4.0,4.74,3.77,3.5,3.35,4.43,6.65],"asin":"","name":"VENTURE 4TH Toiletry Bag - Surfing Vibes","fnsku":"","notes":"","maxDOS":120,"minDOS":90,"dimUnit":"cm","unitsWH":{"east":210,"west":107},"velEast":[1.66,1.47,1.27,1.58,1.97,2.0,2.37,1.89,1.75,1.68,2.21,3.33],"velWest":[1.66,1.47,1.27,1.58,1.97,2.0,2.37,1.89,1.75,1.68,2.21,3.33],"whRatio":{"east":50,"west":50},"prodDays":61,"shipDays":35,"sellPrice":"28.95","unitWidth":0,"unitHeight":0,"unitLength":0,"cartonWidth":0,"cartonHeight":0,"cartonLength":0,"pricePerUnit":"5.84","qtyPerCarton":30,"cartonNetWeight":0,"cartonGrossWeight":0},{"moq":0,"sku":"V4-01-MONEY-BELT-PURPLE","upc":2,"vel":[2.26,2.36,4.29,0.27,1.61,3.13,2.35,2.81,1.47,0.32,0.33,2.35],"asin":"","name":"Money Belt - Purple","fnsku":"","notes":"","maxDOS":120,"minDOS":90,"dimUnit":"cm","unitsWH":{"east":360,"west":8},"velEast":[1.13,1.18,2.15,0.14,0.81,1.56,1.18,1.41,0.73,0.16,0.17,1.18],"velWest":[1.13,1.18,2.15,0.14,0.81,1.56,1.18,1.41,0.73,0.16,0.17,1.18],"whRatio":{"east":50,"west":50},"prodDays":61,"shipDays":35,"sellPrice":"24.95","unitWidth":0,"unitHeight":0,"unitLength":0,"cartonWidth":0,"cartonHeight":0,"cartonLength":0,"pricePerUnit":"2.86","qtyPerCarton":90,"cartonNetWeight":0,"cartonGrossWeight":0},{"moq":0,"sku":"V4-03-NECK-POUCH-BLACK","upc":2,"vel":[2.74,3.18,3.55,3.03,3.94,3.33,3.26,3.03,1.97,2.32,2.3,3.81],"asin":"","name":"Simplified Neck Pouch - Black","fnsku":"","notes":"China WH stock: 150","maxDOS":120,"minDOS":90,"dimUnit":"cm","unitsWH":{"east":300,"west":155},"velEast":[1.37,1.59,1.77,1.51,1.97,1.67,1.63,1.51,0.98,1.16,1.15,1.91],"velWest":[1.37,1.59,1.77,1.51,1.97,1.67,1.63,1.51,0.98,1.16,1.15,1.91],"whRatio":{"east":50,"west":50},"prodDays":61,"shipDays":35,"sellPrice":"23.95","unitWidth":0,"unitHeight":0,"unitLength":0,"cartonWidth":0,"cartonHeight":0,"cartonLength":0,"pricePerUnit":"3.31","qtyPerCarton":150,"cartonNetWeight":0,"cartonGrossWeight":0},{"moq":0,"sku":"V4-01-MONEY-BELT-BLUE","upc":2,"vel":[1.26,2.18,3.06,3.0,4.42,3.03,2.32,2.74,2.47,2.23,2.27,3.0],"asin":"","name":"Money Belt - Blue","fnsku":"","notes":"China WH stock: 540","maxDOS":120,"minDOS":90,"dimUnit":"cm","unitsWH":{"east":180,"west":152},"velEast":[0.63,1.09,1.53,1.5,2.21,1.51,1.16,1.37,1.24,1.11,1.14,1.5],"velWest":[0.63,1.09,1.53,1.5,2.21,1.51,1.16,1.37,1.24,1.11,1.14,1.5],"whRatio":{"east":50,"west":50},"prodDays":61,"shipDays":35,"sellPrice":"24.95","unitWidth":0,"unitHeight":0,"unitLength":0,"cartonWidth":0,"cartonHeight":0,"cartonLength":0,"pricePerUnit":"2.86","qtyPerCarton":90,"cartonNetWeight":0,"cartonGrossWeight":0},{"moq":0,"sku":"V4-01-NECK-POUCH-NAVY-BLUE","upc":2,"vel":[2.03,2.11,2.81,2.77,3.61,3.07,2.94,2.81,1.8,2.13,2.1,3.03],"asin":"","name":"Neck Pouch Original - Navy Blue","fnsku":"","notes":"China WH stock: 1200","maxDOS":120,"minDOS":90,"dimUnit":"cm","unitsWH":{"east":150,"west":232},"velEast":[1.01,1.05,1.41,1.39,1.8,1.53,1.47,1.41,0.9,1.06,1.05,1.51],"velWest":[1.01,1.05,1.41,1.39,1.8,1.53,1.47,1.41,0.9,1.06,1.05,1.51],"whRatio":{"east":50,"west":50},"prodDays":61,"shipDays":35,"sellPrice":"23.95","unitWidth":0,"unitHeight":0,"unitLength":0,"cartonWidth":0,"cartonHeight":0,"cartonLength":0,"pricePerUnit":"2.86","qtyPerCarton":150,"cartonNetWeight":0,"cartonGrossWeight":0},{"moq":0,"sku":"V4-03-TOILETRYBAG-RED","upc":2,"vel":[2.61,2.0,3.58,2.77,3.48,3.5,4.16,3.29,1.37,3.13,4.67,7.35],"asin":"","name":"VENTURE 4TH Toiletry Bag - Red","fnsku":"","notes":"China WH stock: 150","maxDOS":120,"minDOS":90,"dimUnit":"cm","unitsWH":{"east":210,"west":195},"velEast":[1.3,1.0,1.79,1.39,1.74,1.75,2.08,1.65,0.69,1.56,2.33,3.67],"velWest":[1.3,1.0,1.79,1.39,1.74,1.75,2.08,1.65,0.69,1.56,2.33,3.67],"whRatio":{"east":50,"west":50},"prodDays":61,"shipDays":35,"sellPrice":"27.95","unitWidth":0,"unitHeight":0,"unitLength":0,"cartonWidth":0,"cartonHeight":0,"cartonLength":0,"pricePerUnit":"5.726","qtyPerCarton":30,"cartonNetWeight":0,"cartonGrossWeight":0},{"moq":0,"sku":"V4-03-NECK-POUCH-BEIGE","upc":2,"vel":[1.77,1.89,2.19,2.7,3.48,2.97,2.9,2.68,1.77,2.06,2.03,2.55],"asin":"","name":"Simplified Neck Pouch - Beige","fnsku":"","notes":"China WH stock: 750","maxDOS":120,"minDOS":90,"dimUnit":"cm","unitsWH":{"east":150,"west":196},"velEast":[0.89,0.94,1.09,1.35,1.74,1.49,1.45,1.34,0.89,1.03,1.01,1.27],"velWest":[0.89,0.94,1.09,1.35,1.74,1.49,1.45,1.34,0.89,1.03,1.01,1.27],"whRatio":{"east":50,"west":50},"prodDays":61,"shipDays":35,"sellPrice":"23.95","unitWidth":0,"unitHeight":0,"unitLength":0,"cartonWidth":0,"cartonHeight":0,"cartonLength":0,"pricePerUnit":"3.31","qtyPerCarton":150,"cartonNetWeight":0,"cartonGrossWeight":0},{"moq":0,"sku":"V4-03-TOILETRYBAG-PURPLE","upc":2,"vel":[1.81,2.04,2.29,2.53,3.19,3.23,3.84,3.03,2.2,3.55,3.43,6.23],"asin":"","name":"VENTURE 4TH Toiletry Bag - Purple","fnsku":"","notes":"","maxDOS":120,"minDOS":90,"dimUnit":"cm","unitsWH":{"east":270,"west":94},"velEast":[0.91,1.02,1.15,1.26,1.59,1.61,1.92,1.51,1.1,1.77,1.72,3.12],"velWest":[0.91,1.02,1.15,1.26,1.59,1.61,1.92,1.51,1.1,1.77,1.72,3.12],"whRatio":{"east":50,"west":50},"prodDays":61,"shipDays":35,"sellPrice":"27.95","unitWidth":0,"unitHeight":0,"unitLength":0,"cartonWidth":0,"cartonHeight":0,"cartonLength":0,"pricePerUnit":"5.726","qtyPerCarton":30,"cartonNetWeight":0,"cartonGrossWeight":0},{"moq":0,"sku":"V4-02-TOILETRYBAG-BLUEFLOWERS","upc":2,"vel":[1.42,1.39,2.13,2.43,3.06,3.07,3.68,2.9,2.57,2.71,3.47,5.35],"asin":"","name":"VENTURE 4TH Toiletry Bag - Blue Flowers","fnsku":"","notes":"China WH stock: 420","maxDOS":120,"minDOS":90,"dimUnit":"cm","unitsWH":{"east":210,"west":159},"velEast":[0.71,0.69,1.06,1.22,1.53,1.53,1.84,1.45,1.28,1.35,1.74,2.67],"velWest":[0.71,0.69,1.06,1.22,1.53,1.53,1.84,1.45,1.28,1.35,1.74,2.67],"whRatio":{"east":50,"west":50},"prodDays":61,"shipDays":35,"sellPrice":"28.95","unitWidth":0,"unitHeight":0,"unitLength":0,"cartonWidth":0,"cartonHeight":0,"cartonLength":0,"pricePerUnit":"5.84","qtyPerCarton":30,"cartonNetWeight":0,"cartonGrossWeight":0},{"moq":0,"sku":"V4-03-TOILETRYBAG-BEIGE","upc":2,"vel":[1.06,1.46,1.29,2.3,2.87,2.9,3.48,2.74,1.87,2.94,3.1,4.52],"asin":"","name":"VENTURE 4TH Toiletry Bag - Beige","fnsku":"","notes":"China WH stock: 450","maxDOS":120,"minDOS":90,"dimUnit":"cm","unitsWH":{"east":270,"west":102},"velEast":[0.53,0.73,0.65,1.15,1.44,1.45,1.74,1.37,0.94,1.47,1.55,2.26],"velWest":[0.53,0.73,0.65,1.15,1.44,1.45,1.74,1.37,0.94,1.47,1.55,2.26],"whRatio":{"east":50,"west":50},"prodDays":61,"shipDays":35,"sellPrice":"27.95","unitWidth":0,"unitHeight":0,"unitLength":0,"cartonWidth":0,"cartonHeight":0,"cartonLength":0,"pricePerUnit":"5.726","qtyPerCarton":30,"cartonNetWeight":0,"cartonGrossWeight":0},{"moq":0,"sku":"0T-JJOI-CKVF","upc":2,"vel":[1.74,2.04,2.23,2.3,2.97,2.53,2.45,2.29,1.5,1.77,1.73,3.06],"asin":"","name":"Neck Pouch Original - Silver","fnsku":"","notes":"China WH stock: 600","maxDOS":120,"minDOS":90,"dimUnit":"cm","unitsWH":{"east":150,"west":43},"velEast":[0.87,1.02,1.11,1.15,1.49,1.26,1.23,1.15,0.75,0.89,0.86,1.53],"velWest":[0.87,1.02,1.11,1.15,1.49,1.26,1.23,1.15,0.75,0.89,0.86,1.53],"whRatio":{"east":50,"west":50},"prodDays":61,"shipDays":35,"sellPrice":"23.95","unitWidth":0,"unitHeight":0,"unitLength":0,"cartonWidth":0,"cartonHeight":0,"cartonLength":0,"pricePerUnit":"2.86","qtyPerCarton":150,"cartonNetWeight":0,"cartonGrossWeight":0},{"moq":0,"sku":"2A-3GUR-10XS","upc":2,"vel":[1.06,1.68,2.0,2.27,3.39,2.33,1.74,2.1,1.83,1.65,1.17,1.03],"asin":"","name":"Money Belt - Brown","fnsku":"","notes":"China WH stock: 360","maxDOS":120,"minDOS":90,"dimUnit":"cm","unitsWH":{"east":180,"west":159},"velEast":[0.53,0.84,1.0,1.14,1.7,1.17,0.87,1.05,0.92,0.82,0.58,0.52],"velWest":[0.53,0.84,1.0,1.14,1.7,1.17,0.87,1.05,0.92,0.82,0.58,0.52],"whRatio":{"east":50,"west":50},"prodDays":61,"shipDays":35,"sellPrice":"24.95","unitWidth":0,"unitHeight":0,"unitLength":0,"cartonWidth":0,"cartonHeight":0,"cartonLength":0,"pricePerUnit":"2.86","qtyPerCarton":90,"cartonNetWeight":0,"cartonGrossWeight":0},{"moq":0,"sku":"V4-03-NECK-POUCH-SILVER","upc":2,"vel":[2.06,2.36,3.1,2.23,2.29,2.47,2.39,2.26,1.47,1.71,1.7,2.32],"asin":"","name":"Simplified Neck Pouch - Silver","fnsku":"","notes":"","maxDOS":120,"minDOS":90,"dimUnit":"cm","unitsWH":{"east":300,"west":79},"velEast":[1.03,1.18,1.55,1.11,1.15,1.24,1.2,1.13,0.73,0.85,0.85,1.16],"velWest":[1.03,1.18,1.55,1.11,1.15,1.24,1.2,1.13,0.73,0.85,0.85,1.16],"whRatio":{"east":50,"west":50},"prodDays":61,"shipDays":35,"sellPrice":"23.95","unitWidth":0,"unitHeight":0,"unitLength":0,"cartonWidth":0,"cartonHeight":0,"cartonLength":0,"pricePerUnit":"3.31","qtyPerCarton":150,"cartonNetWeight":0,"cartonGrossWeight":0},{"moq":0,"sku":"V4-02-MONEY-BELT-PURPLE","upc":2,"vel":[0.97,1.04,2.65,2.1,3.16,2.17,1.65,1.94,2.0,3.29,2.9,2.29],"asin":"","name":"Simplified Money Belt - Purple","fnsku":"","notes":"China WH stock: 630","maxDOS":120,"minDOS":90,"dimUnit":"cm","unitsWH":{"east":90,"west":74},"velEast":[0.48,0.52,1.32,1.05,1.58,1.08,0.82,0.97,1.0,1.65,1.45,1.15],"velWest":[0.48,0.52,1.32,1.05,1.58,1.08,0.82,0.97,1.0,1.65,1.45,1.15],"whRatio":{"east":50,"west":50},"prodDays":61,"shipDays":35,"sellPrice":"24.95","unitWidth":0,"unitHeight":0,"unitLength":0,"cartonWidth":0,"cartonHeight":0,"cartonLength":0,"pricePerUnit":"3.34","qtyPerCarton":90,"cartonNetWeight":0,"cartonGrossWeight":0},{"moq":0,"sku":"34-UKXU-IUOP","upc":2,"vel":[1.35,1.5,2.42,2.1,3.16,2.13,1.61,1.94,0.93,0.9,2.0,1.39],"asin":"","name":"Money Belt + Sleeves - Black","fnsku":"","notes":"","maxDOS":120,"minDOS":90,"dimUnit":"cm","unitsWH":{"east":180,"west":148},"velEast":[0.68,0.75,1.21,1.05,1.58,1.06,0.81,0.97,0.47,0.45,1.0,0.69],"velWest":[0.68,0.75,1.21,1.05,1.58,1.06,0.81,0.97,0.47,0.45,1.0,0.69],"whRatio":{"east":50,"west":50},"prodDays":61,"shipDays":35,"sellPrice":"19.95","unitWidth":0,"unitHeight":0,"unitLength":0,"cartonWidth":0,"cartonHeight":0,"cartonLength":0,"pricePerUnit":"2.86","qtyPerCarton":90,"cartonNetWeight":0,"cartonGrossWeight":0},{"moq":0,"sku":"V4-01-NECK-POUCH-GREEN","upc":2,"vel":[1.84,1.36,1.77,2.1,2.77,2.3,2.26,2.13,1.4,1.61,1.57,1.97],"asin":"","name":"Neck Pouch Original - Green","fnsku":"","notes":"China WH stock: 600","maxDOS":120,"minDOS":90,"dimUnit":"cm","unitsWH":{"east":150,"west":221},"velEast":[0.92,0.68,0.89,1.05,1.39,1.15,1.13,1.06,0.7,0.81,0.79,0.98],"velWest":[0.92,0.68,0.89,1.05,1.39,1.15,1.13,1.06,0.7,0.81,0.79,0.98],"whRatio":{"east":50,"west":50},"prodDays":61,"shipDays":35,"sellPrice":"23.95","unitWidth":0,"unitHeight":0,"unitLength":0,"cartonWidth":0,"cartonHeight":0,"cartonLength":0,"pricePerUnit":"2.86","qtyPerCarton":150,"cartonNetWeight":0,"cartonGrossWeight":0},{"moq":0,"sku":"25-2V3N-1GRN","upc":2,"vel":[1.26,2.14,2.71,0.03,1.06,2.03,1.55,1.87,2.07,0.84,0.3,0.61],"asin":"","name":"Money Belt + Sleeves - Beige","fnsku":"","notes":"","maxDOS":120,"minDOS":90,"dimUnit":"cm","unitsWH":{"east":450,"west":1},"velEast":[0.63,1.07,1.35,0.01,0.53,1.01,0.78,0.94,1.03,0.42,0.15,0.3],"velWest":[0.63,1.07,1.35,0.01,0.53,1.01,0.78,0.94,1.03,0.42,0.15,0.3],"whRatio":{"east":50,"west":50},"prodDays":61,"shipDays":35,"sellPrice":"19.95","unitWidth":0,"unitHeight":0,"unitLength":0,"cartonWidth":0,"cartonHeight":0,"cartonLength":0,"pricePerUnit":"2.86","qtyPerCarton":90,"cartonNetWeight":0,"cartonGrossWeight":0},{"moq":0,"sku":"V4-01-MONEY-BELT-TURQUOISE","upc":2,"vel":[0.74,1.54,1.71,1.87,2.77,1.4,1.45,1.71,1.13,1.23,1.4,1.87],"asin":"","name":"Money Belt - Turquoise","fnsku":"","notes":"","maxDOS":120,"minDOS":90,"dimUnit":"cm","unitsWH":{"east":0,"west":180},"velEast":[0.37,0.77,0.85,0.94,1.39,0.7,0.72,0.85,0.56,0.61,0.7,0.94],"velWest":[0.37,0.77,0.85,0.94,1.39,0.7,0.72,0.85,0.56,0.61,0.7,0.94],"whRatio":{"east":50,"west":50},"prodDays":61,"shipDays":35,"sellPrice":"24.95","unitWidth":0,"unitHeight":0,"unitLength":0,"cartonWidth":0,"cartonHeight":0,"cartonLength":0,"pricePerUnit":"2.86","qtyPerCarton":90,"cartonNetWeight":0,"cartonGrossWeight":0},{"moq":0,"sku":"V4-02-MONEY-BELT-ARMY","upc":2,"vel":[1.39,1.54,2.39,1.17,1.71,1.87,1.39,1.65,1.83,1.9,1.0,2.23],"asin":"","name":"Simplified Money Belt - Army","fnsku":"","notes":"China WH stock: 30","maxDOS":120,"minDOS":90,"dimUnit":"cm","unitsWH":{"east":270,"west":35},"velEast":[0.69,0.77,1.2,0.58,0.85,0.94,0.69,0.82,0.92,0.95,0.5,1.11],"velWest":[0.69,0.77,1.2,0.58,0.85,0.94,0.69,0.82,0.92,0.95,0.5,1.11],"whRatio":{"east":50,"west":50},"prodDays":61,"shipDays":35,"sellPrice":"24.95","unitWidth":0,"unitHeight":0,"unitLength":0,"cartonWidth":0,"cartonHeight":0,"cartonLength":0,"pricePerUnit":"3.34","qtyPerCarton":90,"cartonNetWeight":0,"cartonGrossWeight":0},{"moq":0,"sku":"V4-02-NECK-POUCH-BLACK","upc":2,"vel":[1.03,1.11,1.45,1.77,2.29,1.93,1.9,1.77,1.13,1.35,1.33,1.94],"asin":"","name":"New Design Neck Pouch - Black","fnsku":"","notes":"China WH stock: 300","maxDOS":120,"minDOS":90,"dimUnit":"cm","unitsWH":{"east":150,"west":172},"velEast":[0.52,0.56,0.72,0.89,1.15,0.96,0.95,0.89,0.56,0.68,0.67,0.97],"velWest":[0.52,0.56,0.72,0.89,1.15,0.96,0.95,0.89,0.56,0.68,0.67,0.97],"whRatio":{"east":50,"west":50},"prodDays":61,"shipDays":35,"sellPrice":"18.95","unitWidth":0,"unitHeight":0,"unitLength":0,"cartonWidth":0,"cartonHeight":0,"cartonLength":0,"pricePerUnit":"2.86","qtyPerCarton":150,"cartonNetWeight":0,"cartonGrossWeight":0},{"moq":0,"sku":"V4-03-NECK-POUCH-GRAY","upc":2,"vel":[1.52,1.46,1.74,1.73,2.29,1.93,1.84,1.77,1.13,1.32,1.33,2.29],"asin":"","name":"Simplified Neck Pouch - Gray","fnsku":"","notes":"China WH stock: 1650","maxDOS":120,"minDOS":90,"dimUnit":"cm","unitsWH":{"east":0,"west":219},"velEast":[0.76,0.73,0.87,0.86,1.15,0.96,0.92,0.89,0.56,0.66,0.67,1.15],"velWest":[0.76,0.73,0.87,0.86,1.15,0.96,0.92,0.89,0.56,0.66,0.67,1.15],"whRatio":{"east":50,"west":50},"prodDays":61,"shipDays":35,"sellPrice":"23.95","unitWidth":0,"unitHeight":0,"unitLength":0,"cartonWidth":0,"cartonHeight":0,"cartonLength":0,"pricePerUnit":"3.31","qtyPerCarton":150,"cartonNetWeight":0,"cartonGrossWeight":0},{"moq":0,"sku":"V4-03-TOILETRYBAG-PURPLE-MINT","upc":2,"vel":[1.55,0.71,1.58,1.63,2.1,2.1,2.48,2.0,1.73,1.94,2.2,2.65],"asin":"","name":"VENTURE 4TH Toiletry Bag - Purple/Mint","fnsku":"","notes":"China WH stock: 240","maxDOS":120,"minDOS":90,"dimUnit":"cm","unitsWH":{"east":120,"west":124},"velEast":[0.78,0.35,0.79,0.81,1.05,1.05,1.24,1.0,0.86,0.97,1.1,1.32],"velWest":[0.78,0.35,0.79,0.81,1.05,1.05,1.24,1.0,0.86,0.97,1.1,1.32],"whRatio":{"east":50,"west":50},"prodDays":61,"shipDays":35,"sellPrice":"27.95","unitWidth":0,"unitHeight":0,"unitLength":0,"cartonWidth":0,"cartonHeight":0,"cartonLength":0,"pricePerUnit":"5.726","qtyPerCarton":30,"cartonNetWeight":0,"cartonGrossWeight":0},{"moq":0,"sku":"V4-02-TOILETRYBAG-FLAMINGO","upc":2,"vel":[1.35,1.11,1.32,1.6,2.0,2.0,2.42,1.9,1.77,2.06,2.23,2.84],"asin":"","name":"VENTURE 4TH Toiletry Bag - Pink Flamingo","fnsku":"","notes":"China WH stock: 480","maxDOS":120,"minDOS":90,"dimUnit":"cm","unitsWH":{"east":240,"west":110},"velEast":[0.68,0.56,0.66,0.8,1.0,1.0,1.21,0.95,0.89,1.03,1.11,1.42],"velWest":[0.68,0.56,0.66,0.8,1.0,1.0,1.21,0.95,0.89,1.03,1.11,1.42],"whRatio":{"east":50,"west":50},"prodDays":61,"shipDays":35,"sellPrice":"28.95","unitWidth":0,"unitHeight":0,"unitLength":0,"cartonWidth":0,"cartonHeight":0,"cartonLength":0,"pricePerUnit":"5.84","qtyPerCarton":30,"cartonNetWeight":0,"cartonGrossWeight":0},{"moq":0,"sku":"V4-03-TOILETRYBAG-LIGHTBLUE","upc":2,"vel":[1.32,0.79,1.74,1.5,1.9,1.93,2.29,1.81,1.57,1.94,2.07,2.87],"asin":"","name":"VENTURE 4TH Toiletry Bag - Light Blue","fnsku":"","notes":"China WH stock: 790","maxDOS":120,"minDOS":90,"dimUnit":"cm","unitsWH":{"east":60,"west":121},"velEast":[0.66,0.4,0.87,0.75,0.95,0.96,1.15,0.91,0.79,0.97,1.03,1.44],"velWest":[0.66,0.4,0.87,0.75,0.95,0.96,1.15,0.91,0.79,0.97,1.03,1.44],"whRatio":{"east":50,"west":50},"prodDays":61,"shipDays":35,"sellPrice":"27.95","unitWidth":0,"unitHeight":0,"unitLength":0,"cartonWidth":0,"cartonHeight":0,"cartonLength":0,"pricePerUnit":"5.726","qtyPerCarton":30,"cartonNetWeight":0,"cartonGrossWeight":0},{"moq":0,"sku":"V4-02-TOILETRYBAG-ELEPHANT","upc":2,"vel":[1.03,0.93,1.77,1.47,1.87,1.9,2.23,1.81,1.27,1.68,1.63,2.94],"asin":"","name":"VENTURE 4TH Toiletry Bag - Blue Elephant","fnsku":"","notes":"China WH stock: 480","maxDOS":120,"minDOS":90,"dimUnit":"cm","unitsWH":{"east":120,"west":130},"velEast":[0.52,0.47,0.89,0.73,0.94,0.95,1.11,0.91,0.64,0.84,0.81,1.47],"velWest":[0.52,0.47,0.89,0.73,0.94,0.95,1.11,0.91,0.64,0.84,0.81,1.47],"whRatio":{"east":50,"west":50},"prodDays":61,"shipDays":35,"sellPrice":"28.95","unitWidth":0,"unitHeight":0,"unitLength":0,"cartonWidth":0,"cartonHeight":0,"cartonLength":0,"pricePerUnit":"5.84","qtyPerCarton":30,"cartonNetWeight":0,"cartonGrossWeight":0},{"moq":0,"sku":"V4-01-MONEY-BELT-RED","upc":2,"vel":[1.06,0.96,1.84,1.43,2.16,1.5,1.1,1.35,1.07,1.26,1.47,1.32],"asin":"","name":"Money Belt - Red","fnsku":"","notes":"China WH stock: 90","maxDOS":120,"minDOS":90,"dimUnit":"cm","unitsWH":{"east":90,"west":110},"velEast":[0.53,0.48,0.92,0.71,1.08,0.75,0.55,0.68,0.54,0.63,0.73,0.66],"velWest":[0.53,0.48,0.92,0.71,1.08,0.75,0.55,0.68,0.54,0.63,0.73,0.66],"whRatio":{"east":50,"west":50},"prodDays":61,"shipDays":35,"sellPrice":"24.95","unitWidth":0,"unitHeight":0,"unitLength":0,"cartonWidth":0,"cartonHeight":0,"cartonLength":0,"pricePerUnit":"2.86","qtyPerCarton":90,"cartonNetWeight":0,"cartonGrossWeight":0},{"moq":0,"sku":"V4-02-TOILETRYBAG-DIAMONDS","upc":2,"vel":[1.13,1.07,1.06,1.37,1.74,1.77,2.06,1.68,0.4,1.39,1.77,3.42],"asin":"","name":"VENTURE 4TH Toiletry Bag - Beige Diamonds","fnsku":"","notes":"China WH stock: 360","maxDOS":120,"minDOS":90,"dimUnit":"cm","unitsWH":{"east":270,"west":91},"velEast":[0.56,0.54,0.53,0.69,0.87,0.89,1.03,0.84,0.2,0.69,0.89,1.71],"velWest":[0.56,0.54,0.53,0.69,0.87,0.89,1.03,0.84,0.2,0.69,0.89,1.71],"whRatio":{"east":50,"west":50},"prodDays":61,"shipDays":35,"sellPrice":"28.95","unitWidth":0,"unitHeight":0,"unitLength":0,"cartonWidth":0,"cartonHeight":0,"cartonLength":0,"pricePerUnit":"5.84","qtyPerCarton":30,"cartonNetWeight":0,"cartonGrossWeight":0},{"moq":0,"sku":"V4-03-NECK-POUCH-NAVY","upc":2,"vel":[1.13,1.32,1.1,1.37,1.77,1.5,1.45,1.39,0.87,1.06,1.03,3.03],"asin":"","name":"Simplified Neck Pouch - Navy","fnsku":"","notes":"China WH stock: 300","maxDOS":120,"minDOS":90,"dimUnit":"cm","unitsWH":{"east":150,"west":152},"velEast":[0.56,0.66,0.55,0.69,0.89,0.75,0.72,0.69,0.43,0.53,0.52,1.51],"velWest":[0.56,0.66,0.55,0.69,0.89,0.75,0.72,0.69,0.43,0.53,0.52,1.51],"whRatio":{"east":50,"west":50},"prodDays":61,"shipDays":35,"sellPrice":"23.95","unitWidth":0,"unitHeight":0,"unitLength":0,"cartonWidth":0,"cartonHeight":0,"cartonLength":0,"pricePerUnit":"3.31","qtyPerCarton":150,"cartonNetWeight":0,"cartonGrossWeight":0},{"moq":0,"sku":"4L-G8N3-50D3","upc":2,"vel":[0.35,0.71,1.0,1.2,1.84,1.23,0.94,1.13,2.23,1.29,0.87,0.65],"asin":"","name":"Money Belt + Sleeves - Gray","fnsku":"","notes":"China WH stock: 360","maxDOS":120,"minDOS":90,"dimUnit":"cm","unitsWH":{"east":90,"west":126},"velEast":[0.17,0.35,0.5,0.6,0.92,0.61,0.47,0.56,1.11,0.65,0.43,0.33],"velWest":[0.17,0.35,0.5,0.6,0.92,0.61,0.47,0.56,1.11,0.65,0.43,0.33],"whRatio":{"east":50,"west":50},"prodDays":61,"shipDays":35,"sellPrice":"19.95","unitWidth":0,"unitHeight":0,"unitLength":0,"cartonWidth":0,"cartonHeight":0,"cartonLength":0,"pricePerUnit":"2.86","qtyPerCarton":90,"cartonNetWeight":0,"cartonGrossWeight":0},{"moq":0,"sku":"V4-02-NECK-POUCH-GRAY","upc":2,"vel":[0.39,0.79,1.39,1.17,1.52,1.3,1.26,1.19,0.77,0.9,0.9,0.55],"asin":"","name":"New Design Neck Pouch - Gray","fnsku":"","notes":"","maxDOS":120,"minDOS":90,"dimUnit":"cm","unitsWH":{"east":0,"west":133},"velEast":[0.2,0.4,0.69,0.58,0.76,0.65,0.63,0.59,0.39,0.45,0.45,0.28],"velWest":[0.2,0.4,0.69,0.58,0.76,0.65,0.63,0.59,0.39,0.45,0.45,0.28],"whRatio":{"east":50,"west":50},"prodDays":61,"shipDays":35,"sellPrice":"18.95","unitWidth":0,"unitHeight":0,"unitLength":0,"cartonWidth":0,"cartonHeight":0,"cartonLength":0,"pricePerUnit":"2.86","qtyPerCarton":150,"cartonNetWeight":0,"cartonGrossWeight":0},{"moq":0,"sku":"4O-L6LH-F8FH","upc":2,"vel":[1.0,0.79,1.03,1.1,1.68,1.13,0.87,1.03,1.6,1.13,1.2,1.26],"asin":"","name":"Money Belt + Sleeves - Silver","fnsku":"","notes":"China WH stock: 180","maxDOS":120,"minDOS":90,"dimUnit":"cm","unitsWH":{"east":90,"west":88},"velEast":[0.5,0.4,0.52,0.55,0.84,0.56,0.43,0.52,0.8,0.56,0.6,0.63],"velWest":[0.5,0.4,0.52,0.55,0.84,0.56,0.43,0.52,0.8,0.56,0.6,0.63],"whRatio":{"east":50,"west":50},"prodDays":61,"shipDays":35,"sellPrice":"19.95","unitWidth":0,"unitHeight":0,"unitLength":0,"cartonWidth":0,"cartonHeight":0,"cartonLength":0,"pricePerUnit":"2.86","qtyPerCarton":90,"cartonNetWeight":0,"cartonGrossWeight":0},{"moq":0,"sku":"V4-02-NECK-POUCH-BLUE","upc":2,"vel":[1.19,0.71,0.77,0.43,0.9,1.17,1.13,1.03,0.7,0.81,0.77,1.48],"asin":"","name":"New Design Neck Pouch - Blue","fnsku":"","notes":"China WH stock: 150","maxDOS":120,"minDOS":90,"dimUnit":"cm","unitsWH":{"east":150,"west":13},"velEast":[0.59,0.35,0.39,0.21,0.45,0.58,0.56,0.52,0.35,0.41,0.39,0.74],"velWest":[0.59,0.35,0.39,0.21,0.45,0.58,0.56,0.52,0.35,0.41,0.39,0.74],"whRatio":{"east":50,"west":50},"prodDays":61,"shipDays":35,"sellPrice":"18.95","unitWidth":0,"unitHeight":0,"unitLength":0,"cartonWidth":0,"cartonHeight":0,"cartonLength":0,"pricePerUnit":"2.86","qtyPerCarton":150,"cartonNetWeight":0,"cartonGrossWeight":0},{"moq":0,"sku":"V4-03-NECK-POUCH-PURPLE","upc":2,"vel":[0.97,1.11,0.9,1.0,1.32,1.13,1.06,1.03,0.67,0.77,0.77,1.29],"asin":"","name":"Simplified Neck Pouch - Purple","fnsku":"","notes":"","maxDOS":120,"minDOS":90,"dimUnit":"cm","unitsWH":{"east":150,"west":48},"velEast":[0.48,0.56,0.45,0.5,0.66,0.56,0.53,0.52,0.34,0.39,0.39,0.65],"velWest":[0.48,0.56,0.45,0.5,0.66,0.56,0.53,0.52,0.34,0.39,0.39,0.65],"whRatio":{"east":50,"west":50},"prodDays":61,"shipDays":35,"sellPrice":"23.95","unitWidth":0,"unitHeight":0,"unitLength":0,"cartonWidth":0,"cartonHeight":0,"cartonLength":0,"pricePerUnit":"3.31","qtyPerCarton":150,"cartonNetWeight":0,"cartonGrossWeight":0},{"moq":0,"sku":"D7-PPK1-HYZR","upc":2,"vel":[0.87,0.71,0.65,0.93,1.23,1.0,1.0,0.97,0.6,0.71,0.7,1.23],"asin":"","name":"Neck Pouch Original - Brown","fnsku":"","notes":"","maxDOS":120,"minDOS":90,"dimUnit":"cm","unitsWH":{"east":0,"west":125},"velEast":[0.43,0.35,0.33,0.47,0.61,0.5,0.5,0.48,0.3,0.35,0.35,0.61],"velWest":[0.43,0.35,0.33,0.47,0.61,0.5,0.5,0.48,0.3,0.35,0.35,0.61],"whRatio":{"east":50,"west":50},"prodDays":61,"shipDays":35,"sellPrice":"23.95","unitWidth":0,"unitHeight":0,"unitLength":0,"cartonWidth":0,"cartonHeight":0,"cartonLength":0,"pricePerUnit":"2.86","qtyPerCarton":150,"cartonNetWeight":0,"cartonGrossWeight":0},{"moq":0,"sku":"V4-02-MONEY-BELT-BLUE","upc":2,"vel":[0.58,0.71,1.1,0.9,1.35,0.93,0.32,0.65,0.9,0.87,0.67,0.84],"asin":"","name":"Simplified Money Belt - Blue","fnsku":"","notes":"China WH stock: 60","maxDOS":120,"minDOS":90,"dimUnit":"cm","unitsWH":{"east":0,"west":107},"velEast":[0.29,0.35,0.55,0.45,0.68,0.47,0.16,0.33,0.45,0.43,0.34,0.42],"velWest":[0.29,0.35,0.55,0.45,0.68,0.47,0.16,0.33,0.45,0.43,0.34,0.42],"whRatio":{"east":50,"west":50},"prodDays":61,"shipDays":35,"sellPrice":"24.95","unitWidth":0,"unitHeight":0,"unitLength":0,"cartonWidth":0,"cartonHeight":0,"cartonLength":0,"pricePerUnit":"3.34","qtyPerCarton":90,"cartonNetWeight":0,"cartonGrossWeight":0},{"moq":0,"sku":"V4-02-NECK-POUCH-GREEN","upc":2,"vel":[0.81,0.43,0.71,0.77,1.0,0.87,0.84,0.77,0.5,0.61,0.6,1.23],"asin":"","name":"New Design Neck Pouch - Green","fnsku":"","notes":"","maxDOS":120,"minDOS":90,"dimUnit":"cm","unitsWH":{"east":0,"west":169},"velEast":[0.41,0.21,0.35,0.39,0.5,0.43,0.42,0.39,0.25,0.3,0.3,0.61],"velWest":[0.41,0.21,0.35,0.39,0.5,0.43,0.42,0.39,0.25,0.3,0.3,0.61],"whRatio":{"east":50,"west":50},"prodDays":61,"shipDays":35,"sellPrice":"18.95","unitWidth":0,"unitHeight":0,"unitLength":0,"cartonWidth":0,"cartonHeight":0,"cartonLength":0,"pricePerUnit":"2.86","qtyPerCarton":150,"cartonNetWeight":0,"cartonGrossWeight":0},{"moq":0,"sku":"V4-03-NECK-POUCH-ARMY","upc":2,"vel":[0.68,0.5,0.77,0.7,0.97,0.8,0.77,0.74,0.47,0.55,0.53,1.13],"asin":"","name":"Simplified Neck Pouch - Army","fnsku":"","notes":"China WH stock: 300","maxDOS":120,"minDOS":90,"dimUnit":"cm","unitsWH":{"east":150,"west":40},"velEast":[0.34,0.25,0.39,0.35,0.48,0.4,0.39,0.37,0.23,0.28,0.27,0.56],"velWest":[0.34,0.25,0.39,0.35,0.48,0.4,0.39,0.37,0.23,0.28,0.27,0.56],"whRatio":{"east":50,"west":50},"prodDays":61,"shipDays":35,"sellPrice":"23.95","unitWidth":0,"unitHeight":0,"unitLength":0,"cartonWidth":0,"cartonHeight":0,"cartonLength":0,"pricePerUnit":"3.31","qtyPerCarton":150,"cartonNetWeight":0,"cartonGrossWeight":0},{"moq":0,"sku":"V4-03-NECK-POUCH-BLUE","upc":2,"vel":[0.32,0.39,0.65,0.6,0.77,0.67,0.65,0.61,0.4,0.48,0.47,0.65],"asin":"","name":"Simplified Neck Pouch - Blue","fnsku":"","notes":"China WH stock: 750","maxDOS":120,"minDOS":90,"dimUnit":"cm","unitsWH":{"east":0,"west":132},"velEast":[0.16,0.2,0.33,0.3,0.39,0.34,0.33,0.3,0.2,0.24,0.23,0.33],"velWest":[0.16,0.2,0.33,0.3,0.39,0.34,0.33,0.3,0.2,0.24,0.23,0.33],"whRatio":{"east":50,"west":50},"prodDays":61,"shipDays":35,"sellPrice":"23.95","unitWidth":0,"unitHeight":0,"unitLength":0,"cartonWidth":0,"cartonHeight":0,"cartonLength":0,"pricePerUnit":"3.31","qtyPerCarton":150,"cartonNetWeight":0,"cartonGrossWeight":0},{"moq":0,"sku":"V4-02-NECK-POUCH-RED","upc":2,"vel":[0.45,0.29,0.19,0.43,0.55,0.5,0.45,0.45,0.3,0.32,0.33,0.74],"asin":"","name":"New Design Neck Pouch - Red","fnsku":"","notes":"China WH stock: 150","maxDOS":120,"minDOS":90,"dimUnit":"cm","unitsWH":{"east":0,"west":136},"velEast":[0.23,0.14,0.1,0.21,0.28,0.25,0.23,0.23,0.15,0.16,0.17,0.37],"velWest":[0.23,0.14,0.1,0.21,0.28,0.25,0.23,0.23,0.15,0.16,0.17,0.37],"whRatio":{"east":50,"west":50},"prodDays":61,"shipDays":35,"sellPrice":"18.95","unitWidth":0,"unitHeight":0,"unitLength":0,"cartonWidth":0,"cartonHeight":0,"cartonLength":0,"pricePerUnit":"2.86","qtyPerCarton":150,"cartonNetWeight":0,"cartonGrossWeight":0},{"moq":0,"sku":"CG-O1P1-U95R","upc":2,"vel":[0.26,0.18,0.32,0.33,0.52,0.33,0.26,0.32,0.43,0.42,0.43,0.55],"asin":"","name":"Money Belt + Sleeves - Brown","fnsku":"","notes":"","maxDOS":120,"minDOS":90,"dimUnit":"cm","unitsWH":{"east":0,"west":152},"velEast":[0.13,0.09,0.16,0.17,0.26,0.17,0.13,0.16,0.21,0.21,0.21,0.28],"velWest":[0.13,0.09,0.16,0.17,0.26,0.17,0.13,0.16,0.21,0.21,0.21,0.28],"whRatio":{"east":50,"west":50},"prodDays":61,"shipDays":35,"sellPrice":"19.95","unitWidth":0,"unitHeight":0,"unitLength":0,"cartonWidth":0,"cartonHeight":0,"cartonLength":0,"pricePerUnit":"2.86","qtyPerCarton":90,"cartonNetWeight":0,"cartonGrossWeight":0}],"suggested":[],"shipments":[],"vendors":[{"id":1,"businessName":"Shenzhen Charming Luggage Co.","pointOfContact":"Betty","last4Account":"","address":"Floor 2,Yinliantong Industrial zone\nZhangbei Road, Ailian,Longgang District\nShenzhen\nGuangdong\n518172\nCN"},{"id":2,"businessName":"JIANGSU NEW FEELING OUTDOORS MANUFACTURING CO.,LTD","pointOfContact":"Sherry Yin","last4Account":"","address":"312\nDaoshu Town\nDanyang City\nJiangsu\n212300\nCN"},{"id":3,"businessName":"CHANGZHOU NEW LIFE TEXTILE CO., LTD","pointOfContact":"","last4Account":"","address":"Chengxi Industrial Park, Hutang Town\nWujin District, Changzhou\nJiangsu\n213164\nCN"},{"id":4,"businessName":"Ningbo Golden Fox Outdoor Products Co., Ltd.","pointOfContact":"David Shui","last4Account":"","address":"No.7 Xiulian Rd, Gaoqiao Zhen Haishu District\nNingbo\nZhejiang\n315016\nCN"},{"id":5,"businessName":"Shaoxing City Haiyuan Knitting and Textile Co.,Ltd","pointOfContact":"Lizzy","last4Account":"","address":"No. 1, Qianfan Road\nAnchang Industrial Zone\nShaoxing City, Keqiao District\nZhejiang\n312000\nCN"},{"id":6,"businessName":"Guangzhou Tuomashi Bags Technology Co., Ltd.","pointOfContact":"","last4Account":"","address":"No.15, 1 Lane, Xinzhuang, 8 Team\nYishan Village, Shiling Town, Huadu District\nGuangzhou\nGuangdong\n510860\nCN"},{"id":7,"businessName":"THAIBINH GROUP","pointOfContact":"Than Thi Thanh Thuy","last4Account":"","address":"5A XUYEN A HIGHWAY\nAN BINH WARD\nDI AN CITY\nB\u00ecnh D\u01b0\u01a1ng\n720000\nVN"}],"poPayments":[],"warehouseSettings":{"east":{"name":"AWD","ratio":60},"west":{"name":"FBA","ratio":40}},"locations":[{"id":1,"name":"China Warehouse","type":"storage","notes":"Factory/supplier stock in China"}],"versionNotes":[]}};

// ─── Helpers};

// ─── Helpers ──────────────────────────────────────────────────────────────────
const fmtDate = s => { if(!s) return "—"; const d = new Date(s+"T00:00:00"); return d.toLocaleDateString("en-US",{month:"short",day:"numeric",year:"numeric"}); };
const fmtNum  = n => (n==null||n==="") ? "—" : Number(n).toLocaleString("en-US",{maximumFractionDigits:1});
const fmtCur  = n => (n==null||n==="") ? "—" : "$"+Number(n).toLocaleString("en-US",{minimumFractionDigits:2,maximumFractionDigits:2});
const parseD  = s => s ? new Date(s+"T00:00:00") : null;
const getVel  = (vel,ds) => { const d=parseD(ds); return d ? (vel[d.getMonth()]??vel[2]) : vel[2]; };

// ── Warehouse helpers ─────────────────────────────────────────────────────────
const getTotalWH = prod => { const u=prod?.unitsWH; if(u==null)return 0; if(typeof u==="number")return u; return (parseFloat(u.east)||0)+(parseFloat(u.west)||0); };
const getWH = (prod,side) => { const u=prod?.unitsWH; if(u==null)return 0; if(typeof u==="number")return u; return parseFloat(u[side])||0; };
const WH_DEFAULTS = { east:{name:"A2BE",ratio:60}, west:{name:"A2BW",ratio:40} };
// Get effective east/west ratio for a product (per-product overrides global)
const getProdRatio = (prod, warehouseSettings) => {
  const r = prod?.whRatio;
  if(r && typeof r.east==="number" && typeof r.west==="number") return r;
  return { east: warehouseSettings?.east?.ratio??60, west: warehouseSettings?.west?.ratio??40 };
};
// Get per-WH velocity for a product on a given date string
// Falls back to combined vel * ratio if no per-WH arrays set
const getVelForWH = (prod, side, ds, warehouseSettings) => {
  const arr = side==="east" ? prod?.velEast : prod?.velWest;
  if(arr && Array.isArray(arr) && arr.some(v=>parseFloat(v)>0)) {
    const d = parseD(ds); const mi = d ? d.getMonth() : 2;
    return parseFloat(arr[mi])||0;
  }
  // Fallback: combined vel × ratio
  const ratio = getProdRatio(prod, warehouseSettings);
  const r = side==="east" ? (ratio.east||0)/100 : (ratio.west||0)/100;
  return getVel(prod.vel, ds) * r;
};

function buildReceiptMap(allPos, shipments, productName, products, destNames, locations, prodSide) {
  const map = {};
  const todayStr = TODAY.toISOString().split("T")[0];

  // ── Helper: calculate ETA for a PO line (no stored eta) ──────────────────
  const calcPoEta = (po) => {
    const prod = products?.find(p=>p.name===po.product);
    const shipDays = parseFloat(prod?.shipDays)||0;
    // Priority 1: inspectionDate + 3 + shipDays
    if(po.inspectionDate && shipDays) {
      const d = new Date(po.inspectionDate+"T00:00:00");
      d.setDate(d.getDate() + 3 + shipDays);
      return d.toISOString().split("T")[0];
    }
    // Priority 2: orderDate + full lead time
    if(prod && po.orderDate) {
      const lt = (parseFloat(prod.prodDays)||0) + shipDays;
      if(lt) {
        const d = new Date(po.orderDate+"T00:00:00");
        d.setDate(d.getDate() + lt);
        return d.toISOString().split("T")[0];
      }
    }
    return null;
  };

  // ── PASS 1: scan every shipment that contains this product ────────────────
  // Track (poNumber → units allocated via shipments) to avoid double-counting.
  // We count ALL shipments here (including already-arrived ones) so Pass 2
  // doesn't re-forecast units that are already shipped/received.
  const shippedByPo = {}; // poNumber → total qty covered by shipments

  shipments.forEach(ship => {
    const item = ship.items.find(i => i.product === productName);
    if(!item) return;
    const qty = parseFloat(item.qty)||0;
    if(!qty) return;
    // Filter by destination if specified
    if(destNames && destNames.length && !destNames.includes(ship.destination)) return;
    // Skip shipments going to storage-only locations (excluded from forecasting inventory)
    if(isStorageLoc(ship.destination, locations)) return;

    // Always count this shipment as "covered" regardless of ETA date,
    // so Pass 2 won't re-forecast units already on the water or received.
    shippedByPo[ship.poNumber] = (shippedByPo[ship.poNumber]||0) + qty;

    if(ship.etaWarehouse && ship.etaWarehouse >= todayStr) {
      // Future confirmed port arrival — add to receipt map
      if(!map[ship.etaWarehouse]) map[ship.etaWarehouse] = {units:0, label:ship.shipmentId};
      map[ship.etaWarehouse].units += qty;
    } else if(!ship.etaWarehouse) {
      // Booked but no ETA yet — use the parent PO's calculated ETA as placeholder
      const po = allPos.find(p=>p.poNumber===ship.poNumber && p.product===productName);
      const fallbackEta = po?.eta || (po ? calcPoEta(po) : null);
      if(fallbackEta && fallbackEta >= todayStr) {
        const lbl = ship.shipmentId + " (pending ETA)";
        if(!map[fallbackEta]) map[fallbackEta] = {units:0, label:lbl};
        map[fallbackEta].units += qty;
      }
    }
    // Past ETAs (already received) → already in WH balance, don't add to map
  });

  // ── PASS 2: PO lines with no (or partial) shipment coverage ──────────────
  // Only handle qty not already covered by Pass 1
  allPos.filter(p => p.product === productName).forEach(po => {
    const poQty = parseFloat(po.qty)||0;
    const coveredQty = shippedByPo[po.poNumber]||0;
    const uncoveredQty = poQty - coveredQty;

    if(uncoveredQty <= 0) return; // fully covered by shipments

    // If filtering by destination:
    // - Lines with an explicit matching destination → use full uncovered qty
    // - Lines with NO destination → allocate by product whRatio for predicted split
    // - Lines destined for a different WH → skip entirely
    let qtyForThisWH = uncoveredQty;
    if(destNames && destNames.length) {
      if(po.destination && destNames.includes(po.destination)) {
        qtyForThisWH = uncoveredQty; // explicit match
      } else if(!po.destination) {
        // No destination yet — predict using product's east/west ratio
        const prod = products?.find(p=>p.name===po.product);
        const ratio = getProdRatio(prod, null);
        // side hint: if we're building the east map, destNames will equal [eastName]
        // which is passed as the 5th arg; we infer east vs west by checking prodSide
        const pct = (prodSide==="east" ? (ratio.east||50) : (ratio.west||50)) / 100;
        qtyForThisWH = Math.round(uncoveredQty * pct);
      } else {
        return; // different explicit destination — skip
      }
    }

    if(qtyForThisWH <= 0) return;

    // Check if any shipments at all exist for this PO+product
    const hasAnyShipment = shipments.some(s=>s.poNumber===po.poNumber && s.items.some(i=>i.product===productName));

    // Use stored eta first, then calculated
    const eta = po.eta || calcPoEta(po);
    if(!eta || eta < todayStr) return;

    if(!hasAnyShipment) {
      // No shipments at all — use qtyForThisWH (full qty for combined, ratio-split for per-WH)
      if(!map[eta]) map[eta] = {units:0, label:po.poNumber};
      map[eta].units += qtyForThisWH;
    } else {
      // Partially covered — slot remaining qty (already ratio-adjusted in qtyForThisWH)
      if(!map[eta]) map[eta] = {units:0, label:po.poNumber+" (partial)"};
      map[eta].units += qtyForThisWH;
    }
  });

  return map;
}

function computeGroups(rawPos) {
  const map = {};
  [...rawPos].sort((a,b)=>a.orderDate<b.orderDate?-1:1).forEach(po => {
    if(!map[po.poNumber]) map[po.poNumber] = {poNumber:po.poNumber,orderDate:po.orderDate,lines:[]};
    map[po.poNumber].lines.push({
      ...po,
      totalValue:(parseFloat(po.qty)||0)*(parseFloat(po.unitPrice)||0),
      include: po.eta ? parseD(po.eta) >= TODAY : false,
    });
  });
  return Object.values(map);
}

function forecastProduct(prod, allPos, shipments, products, suggested, warehouseSettings, locations) {
  const lt = prod.prodDays + prod.shipDays;
  const ws = warehouseSettings || WH_DEFAULTS;
  const eastName = ws.east?.name || "A2BE";
  const westName = ws.west?.name || "A2BW";

  // ── Combined receipt map (all shipments) ─────────────────────────────────
  const receiptMapAll  = buildReceiptMap(allPos, shipments, prod.name, products, null, locations, null);
  const receiptMapEast = buildReceiptMap(allPos, shipments, prod.name, products, [eastName], locations, "east");
  const receiptMapWest = buildReceiptMap(allPos, shipments, prod.name, products, [westName], locations, "west");

  // Helper: clone a receipt map into allReceipts tracker
  const cloneMap = m => { const r={}; Object.keys(m).forEach(k=>{r[k]={units:m[k].units,label:m[k].label};}); return r; };
  const allReceipts = cloneMap(receiptMapAll);
  const allReceiptsE = cloneMap(receiptMapEast);
  const allReceiptsW = cloneMap(receiptMapWest);

  // ── Manual suggested orders ───────────────────────────────────────────────
  const suggestedArrivals = {};
  (suggested||[]).filter(sg=>sg.product===prod.name && sg.orderDate && parseFloat(sg.units)>0).forEach(sg=>{
    const d = new Date(sg.orderDate+"T00:00:00"); d.setDate(d.getDate()+lt);
    const arrDs = d.toISOString().split("T")[0];
    const qty = parseFloat(sg.units)||0;
    [allReceipts,allReceiptsE,allReceiptsW].forEach(m=>{if(!m[arrDs])m[arrDs]={units:0,label:"Suggested"};m[arrDs].units+=qty/2;}); // split evenly as placeholder
    if(!suggestedArrivals[arrDs]) suggestedArrivals[arrDs]={units:0,orderDate:sg.orderDate};
    suggestedArrivals[arrDs].units+=qty;
  });

  // ── Per-WH sim state ──────────────────────────────────────────────────────
  const autoByArrivalE = {}; // east only
  const autoByArrivalW = {}; // west only

  let invEast  = getWH(prod,"east");
  let invWest  = getWH(prod,"west");
  const rows = [];

  for(let i=0; i<365; i++) {
    const d = new Date(TODAY); d.setDate(d.getDate()+i);
    const ds = d.toISOString().split("T")[0];
    const dow = d.getDay();

    // Per-WH velocity (falls back to combined*ratio if no per-WH arrays set)
    const velE = getVelForWH(prod,"east",ds,warehouseSettings);
    const velW = getVelForWH(prod,"west",ds,warehouseSettings);
    const vel  = velE + velW;

    const arrD = new Date(d); arrD.setDate(arrD.getDate()+lt);
    const arrDs = arrD.toISOString().split("T")[0];
    const velEArr = getVelForWH(prod,"east",arrDs,warehouseSettings);
    const velWArr = getVelForWH(prod,"west",arrDs,warehouseSettings);
    const velArr  = velEArr + velWArr;

    let orderUnits=null,orderArrival=null,orderDate=null;
    let orderUnitsEast=null,orderArrivalEast=null,orderDateEast=null;
    let orderUnitsWest=null,orderArrivalWest=null,orderDateWest=null;

    // ── Tuesday reorder logic — per-WH only ─────────────────────────────────
    // Combined simulation intentionally removed — orders are always East or West specific.
    if(dow===2) {
      // East WH sim
      if(velEArr>0){
        let simE=invEast;
        for(let j=1;j<=lt;j++){
          const sd=new Date(d);sd.setDate(sd.getDate()+j);const sds=sd.toISOString().split("T")[0];
          simE=Math.max(0,simE+(allReceiptsE[sds]?.units||0)+(autoByArrivalE[sds]||0)-getVelForWH(prod,"east",sds,warehouseSettings));
        }
        const dosEArr=simE/velEArr;
        if(dosEArr<prod.minDOS){
          const needed=prod.maxDOS*velEArr-simE;
          if(needed>0){
            const upc=parseFloat(prod.upc)||1;const moq=parseFloat(prod.moq)||0;
            orderUnitsEast=Math.ceil(Math.max(moq,upc,needed)/upc)*upc;
            orderArrivalEast=arrDs;orderDateEast=ds;
            autoByArrivalE[arrDs]=(autoByArrivalE[arrDs]||0)+orderUnitsEast;
          }
        }
      }

      // West WH sim
      if(velWArr>0){
        let simW=invWest;
        for(let j=1;j<=lt;j++){
          const sd=new Date(d);sd.setDate(sd.getDate()+j);const sds=sd.toISOString().split("T")[0];
          simW=Math.max(0,simW+(allReceiptsW[sds]?.units||0)+(autoByArrivalW[sds]||0)-getVelForWH(prod,"west",sds,warehouseSettings));
        }
        const dosWArr=simW/velWArr;
        if(dosWArr<prod.minDOS){
          const needed=prod.maxDOS*velWArr-simW;
          if(needed>0){
            const upc=parseFloat(prod.upc)||1;const moq=parseFloat(prod.moq)||0;
            orderUnitsWest=Math.ceil(Math.max(moq,upc,needed)/upc)*upc;
            orderArrivalWest=arrDs;orderDateWest=ds;
            autoByArrivalW[arrDs]=(autoByArrivalW[arrDs]||0)+orderUnitsWest;
          }
        }
      }
    }

    // ── Day summary ──────────────────────────────────────────────────────────
    const recAll   = receiptMapAll[ds]?.units||0;
    const recE     = receiptMapEast[ds]?.units||0;
    const recW     = receiptMapWest[ds]?.units||0;
    const recLabel = receiptMapAll[ds]?.label||"";
    const allTodayE= (allReceiptsE[ds]?.units||0) + (autoByArrivalE[ds]||0);
    const allTodayW= (allReceiptsW[ds]?.units||0) + (autoByArrivalW[ds]||0);
    // allToday used only for suggestedToday display (receipt column annotation)
    const allToday = (allReceipts[ds]?.units||0);
    const sugArrToday = suggestedArrivals[ds];
    const suggestedToday = Math.max(0, allToday - recAll - (sugArrToday?.units||0));

    const beginInv = Math.max(0, invEast + invWest);
    invEast  = Math.max(0, invEast  + allTodayE - velE);
    invWest  = Math.max(0, invWest  + allTodayW - velW);
    const combinedInv = invEast + invWest;
    const dos      = vel >0 ? Math.floor(combinedInv/vel) : 999;
    const dosEast  = velE>0 ? Math.min(Math.floor(invEast/velE),999) : 999;
    const dosWest  = velW>0 ? Math.min(Math.floor(invWest/velW),999) : 999;

    rows.push({
      date:ds,
      vel:vel.toFixed(1), velEast:velE.toFixed(2), velWest:velW.toFixed(2),
      receipt:recAll, receiptEast:recE, receiptWest:recW, receiptLabel:recLabel,
      suggestedArrival: sugArrToday?{units:sugArrToday.units,orderDate:sugArrToday.orderDate}:null,
      autoSuggestedReceipt: suggestedToday>0?suggestedToday:0,
      beginInv:beginInv.toFixed(0), endInv:combinedInv.toFixed(0), dos,
      invEast:invEast.toFixed(0), invWest:invWest.toFixed(0), dosEast, dosWest,
      orderUnits, orderArrival, orderDate,
      orderUnitsEast, orderArrivalEast, orderDateEast,
      orderUnitsWest, orderArrivalWest, orderDateWest,
    });
  }
  return rows;
}

// ─── Styles ───────────────────────────────────────────────────────────────────
const S = {
  inp:{background:"#1a2035",border:"1px solid #2d3748",borderRadius:6,color:"#e5e7eb",padding:"7px 10px",fontSize:13,width:"100%",boxSizing:"border-box",outline:"none"},
  th:{padding:"9px 10px",fontSize:11,fontWeight:700,color:"#9ca3af",textTransform:"uppercase",letterSpacing:.5,whiteSpace:"nowrap",borderBottom:"1px solid #2d3748",background:"#111827",position:"sticky",top:0,zIndex:2},
  td:{padding:"8px 10px",fontSize:12.5,color:"#d1d5db",whiteSpace:"nowrap",borderBottom:"1px solid #1a2035"},
  card:{background:"#1a2035",border:"1px solid #2d3748",borderRadius:10,padding:"18px 22px"},
};

// ─── Sort / Filter Helpers ────────────────────────────────────────────────────
function SortableHeader({label, field, sort, setSort, style={}, title=""}) {
  const active = sort.field === field;
  const dir    = active ? sort.dir : null;
  return (
    <th title={title} onClick={()=>setSort(s=>({field, dir: s.field===field&&s.dir==="asc"?"desc":"asc"}))}
        style={{...S.th,...style,cursor:"pointer",userSelect:"none",
                color: active?"#f9fafb":"#9ca3af",
                paddingRight:18, position:"relative"}}>
      {label}
      <span style={{position:"absolute",right:4,top:"50%",transform:"translateY(-50%)",fontSize:9,opacity:active?1:0.3}}>
        {dir==="asc"?"▲":dir==="desc"?"▼":"⇅"}
      </span>
    </th>
  );
}

function useSortFilter(data, sort, filterFn) {
  return useMemo(()=>{
    let out = filterFn ? data.filter(filterFn) : [...data];
    if(sort.field) {
      out.sort((a,b)=>{
        let va = a[sort.field], vb = b[sort.field];
        if(va==null) va = ""; if(vb==null) vb = "";
        const cmp = typeof va==="number"&&typeof vb==="number" ? va-vb : String(va).localeCompare(String(vb));
        return sort.dir==="desc" ? -cmp : cmp;
      });
    }
    return out;
  },[data, sort, filterFn]);
}

function Field({label,children}) {
  return (
    <div style={{display:"flex",flexDirection:"column",gap:4}}>
      <label style={{fontSize:11,fontWeight:600,color:"#6b7280",textTransform:"uppercase",letterSpacing:.5}}>{label}</label>
      {children}
    </div>
  );
}

// ─── PO Modal ─────────────────────────────────────────────────────────────────
const EMPTY_PO = {orderDate:"",poNumber:"",product:"",sku:"",asin:"",qty:"",unitPrice:"",cartons:"",inspectionDate:"",pickupDate:"",eta:"",destination:"",notes:""};

function POModal({form,setForm,onSave,onClose,isEdit,products,warehouseSettings,locations}) {
  const set = (k,v) => setForm(p=>({...p,[k]:v}));

  // Central ETA calculator — mirrors getPoEta priority
  const calcEta = (orderDate, inspectionDate, prod) => {
    const shipDays = parseFloat(prod?.shipDays)||0;
    if(inspectionDate && shipDays) {
      const d = new Date(inspectionDate+"T00:00:00");
      d.setDate(d.getDate() + 3 + shipDays);
      return d.toISOString().split("T")[0];
    }
    if(orderDate && prod) {
      const lt = (parseFloat(prod.prodDays)||0) + shipDays;
      if(lt) { const d=new Date(orderDate+"T00:00:00"); d.setDate(d.getDate()+lt); return d.toISOString().split("T")[0]; }
    }
    return "";
  };

  const selectProduct = name => {
    const prod = products.find(p=>p.name===name);
    const eta = calcEta(form.orderDate, form.inspectionDate, prod);
    const upc = parseFloat(prod?.qtyPerCarton||prod?.upc)||1;
    const qty = parseFloat(form.qty)||0;
    const cartons = qty>0 && upc>0 ? Math.ceil(qty/upc) : form.cartons;
    // Auto-fill unit price from product catalog if not already set on this line
    const unitPrice = form.unitPrice || prod?.pricePerUnit || "";
    setForm(f=>({...f,product:name,sku:prod?.sku||f.sku,asin:prod?.asin||f.asin,unitPrice,eta,cartons}));
  };
  const handleOrderDate = date => {
    const prod = products.find(p=>p.name===form.product);
    const eta = calcEta(date, form.inspectionDate, prod);
    setForm(f=>({...f,orderDate:date,eta}));
  };
  const handleInspectionDate = date => {
    const prod = products.find(p=>p.name===form.product);
    const eta = calcEta(form.orderDate, date, prod);
    setForm(f=>({...f,inspectionDate:date,eta}));
  };

  const prod = products.find(p=>p.name===form.product);
  const shipDays = parseFloat(prod?.shipDays)||0;
  const etaSource = prod && form.inspectionDate && shipDays
    ? `insp + 3d + ${shipDays}d ship`
    : prod && form.orderDate
      ? `order + ${(parseFloat(prod.prodDays)||0)+shipDays}d lead`
      : null;
  return (
    <div style={{position:"fixed",inset:0,background:"rgba(0,0,0,.7)",display:"flex",alignItems:"center",justifyContent:"center",zIndex:1000}}>
      <div style={{background:"#1a2035",border:"1px solid #2d3748",borderRadius:12,padding:28,width:720,maxHeight:"90vh",overflowY:"auto"}}>
        <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:20}}>
          <h2 style={{color:"#f9fafb",fontSize:17,fontWeight:700,margin:0}}>{isEdit?"Edit SKU Line":"Add SKU Line"}</h2>
          <button onClick={onClose} style={{background:"none",border:"none",color:"#9ca3af",fontSize:20,cursor:"pointer"}}>✕</button>
        </div>
        <div style={{display:"grid",gridTemplateColumns:"1fr 1fr 1fr",gap:13}}>
          <Field label="Order Date"><input type="date" value={form.orderDate} onChange={e=>handleOrderDate(e.target.value)} style={S.inp}/></Field>
          <Field label="PO Number"><input value={form.poNumber} onChange={e=>set("poNumber",e.target.value)} style={S.inp}/></Field>
          <Field label="Product">
            <select value={form.product} onChange={e=>selectProduct(e.target.value)} style={S.inp}>
              <option value="">-- Select --</option>
              {products.map(p=><option key={p.name}>{p.name}</option>)}
            </select>
          </Field>
          <Field label="Full SKU">
            <input value={form.sku} onChange={e=>set("sku",e.target.value)} style={{...S.inp,fontFamily:"monospace",fontSize:12}} placeholder="Auto-fills from product"/>
          </Field>
          <Field label="ASIN"><input value={form.asin} onChange={e=>set("asin",e.target.value)} style={S.inp}/></Field>
          <Field label="QTY"><input type="number" value={form.qty} onChange={e=>{
            const qty=parseFloat(e.target.value)||0;
            const prod=products.find(p=>p.name===form.product);
            const upc=parseFloat(prod?.qtyPerCarton||prod?.upc)||1;
            const cartons=qty>0&&upc>0?Math.ceil(qty/upc):form.cartons;
            setForm(f=>({...f,qty:e.target.value,cartons}));
          }} style={S.inp}/></Field>
          <Field label="Unit Price ($)"><input type="number" step="0.01" value={form.unitPrice} onChange={e=>set("unitPrice",e.target.value)} style={S.inp}/></Field>
          <Field label="Cartons (auto)">
            <div style={{position:"relative"}}>
              <input type="number" value={form.cartons} onChange={e=>set("cartons",e.target.value)} style={{...S.inp,background:"#131929"}}/>
              <div style={{fontSize:9,color:"#4b5563",marginTop:2}}>Auto from QTY ÷ units/carton · editable</div>
            </div>
          </Field>
          <Field label="ETA to WH">
            <div>
              <input type="date" value={form.eta} onChange={e=>set("eta",e.target.value)} style={S.inp}/>
              {etaSource&&<div style={{fontSize:10,color:"#6b7280",marginTop:3}}>
                Auto: <span style={{color:"#60a5fa"}}>{etaSource}</span>
                {form.inspectionDate&&shipDays
                  ? <span style={{color:"#4b5563"}}> · override by editing date above</span>
                  : null}
              </div>}
            </div>
          </Field>
          <Field label="Inspection Date">
            <input type="date" value={form.inspectionDate} onChange={e=>handleInspectionDate(e.target.value)} style={S.inp}/>
          </Field>
          <Field label="From Location">
            <select value={form.fromLocation||""} onChange={e=>set("fromLocation",e.target.value)} style={S.inp}>
              <option value="">— Select Source —</option>
              <LocationOptions locations={locations} warehouseSettings={warehouseSettings} mode="from" includeFactory={true}/>
            </select>
          </Field>
          <Field label="To Location *">
            <select value={form.destination||""} onChange={e=>set("destination",e.target.value)}
              style={{...S.inp,borderColor:!form.destination?"#ef4444":"#2d3748"}}>
              <option value="">— Select Destination —</option>
              <LocationOptions locations={locations} warehouseSettings={warehouseSettings} mode="to"/>
            </select>
          </Field>
          <Field label="Notes"><input value={form.notes} onChange={e=>set("notes",e.target.value)} style={S.inp}/></Field>
        </div>
        <div style={{display:"flex",gap:10,marginTop:20,justifyContent:"flex-end"}}>
          <button onClick={onClose} style={{padding:"9px 20px",borderRadius:7,border:"1px solid #374151",background:"transparent",color:"#9ca3af",cursor:"pointer"}}>Cancel</button>
          <button onClick={onSave} style={{padding:"9px 24px",borderRadius:7,border:"none",background:"#3b82f6",color:"#fff",fontWeight:700,cursor:"pointer"}}>{isEdit?"Save":"Add Line"}</button>
        </div>
      </div>
    </div>
  );
}

// ─── SKU Manager Modal ────────────────────────────────────────────────────────
function SkuModal({form,setForm,onSave,onClose,isEdit}) {
  const set = (k,v) => setForm(p=>({...p,[k]:v}));
  const Section = ({title,children}) => (
    <div style={{marginBottom:18}}>
      <div style={{fontSize:11,fontWeight:700,color:"#3b82f6",textTransform:"uppercase",letterSpacing:.8,marginBottom:10,paddingBottom:6,borderBottom:"1px solid #2d3748"}}>{title}</div>
      <div style={{display:"grid",gridTemplateColumns:"1fr 1fr 1fr",gap:12}}>{children}</div>
    </div>
  );
  return (
    <div style={{position:"fixed",inset:0,background:"rgba(0,0,0,.75)",display:"flex",alignItems:"center",justifyContent:"center",zIndex:1000,padding:20}}>
      <div style={{background:"#1a2035",border:"1px solid #2d3748",borderRadius:12,padding:28,width:780,maxHeight:"92vh",overflowY:"auto"}}>
        <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:20}}>
          <h2 style={{color:"#f9fafb",fontSize:17,fontWeight:700,margin:0}}>{isEdit?"Edit SKU":"Add New SKU"}</h2>
          <button onClick={onClose} style={{background:"none",border:"none",color:"#9ca3af",fontSize:20,cursor:"pointer"}}>✕</button>
        </div>

        <Section title="Identity">
          <Field label="Product Name"><input value={form.name} onChange={e=>set("name",e.target.value)} placeholder="e.g. XL Black" style={S.inp} disabled={isEdit}/></Field>
          <Field label="Manufacturer SKU"><input value={form.sku} onChange={e=>set("sku",e.target.value)} placeholder="e.g. RL-FCXLCS-BK3.3" style={S.inp}/></Field>
          <Field label="East WH Units">
            <input type="number" value={typeof form.unitsWH==="object"?form.unitsWH.east:0}
              onChange={e=>setForm(p=>({...p,unitsWH:{...(typeof p.unitsWH==="object"?p.unitsWH:{east:0,west:0}),east:parseFloat(e.target.value)||0}}))}
              style={S.inp}/>
          </Field>
          <Field label="West WH Units">
            <input type="number" value={typeof form.unitsWH==="object"?form.unitsWH.west:0}
              onChange={e=>setForm(p=>({...p,unitsWH:{...(typeof p.unitsWH==="object"?p.unitsWH:{east:0,west:0}),west:parseFloat(e.target.value)||0}}))}
              style={S.inp}/>
          </Field>
        </Section>

        <Section title="Amazon Identifiers">
          <Field label="ASIN"><input value={form.asin||""} onChange={e=>set("asin",e.target.value)} placeholder="e.g. B0XXXXXXXXX" style={{...S.inp,fontFamily:"monospace",letterSpacing:1}}/></Field>
          <Field label="FNSKU"><input value={form.fnsku||""} onChange={e=>set("fnsku",e.target.value)} placeholder="e.g. X001XXXXXXX" style={{...S.inp,fontFamily:"monospace",letterSpacing:1}}/></Field>
          <Field label="Sell Price ($)">
            <div style={{position:"relative"}}>
              <span style={{position:"absolute",left:9,top:"50%",transform:"translateY(-50%)",color:"#6b7280",fontSize:13}}>$</span>
              <input type="number" step="0.01" value={form.sellPrice||""} onChange={e=>set("sellPrice",e.target.value)} placeholder="0.00" style={{...S.inp,paddingLeft:22}}/>
            </div>
          </Field>
        </Section>

        <Section title="Order Parameters">
          <Field label="Prod Lead Time (days)"><input type="number" value={form.prodDays} onChange={e=>set("prodDays",e.target.value)} style={S.inp}/></Field>
          <Field label="Ship Lead Time (days)"><input type="number" value={form.shipDays} onChange={e=>set("shipDays",e.target.value)} style={S.inp}/></Field>
          <Field label="Max DOS"><input type="number" value={form.maxDOS} onChange={e=>set("maxDOS",e.target.value)} style={S.inp}/></Field>
          <Field label="Min DOS"><input type="number" value={form.minDOS} onChange={e=>set("minDOS",e.target.value)} style={S.inp}/></Field>
          <Field label="MOQ (units)"><input type="number" value={form.moq} onChange={e=>set("moq",e.target.value)} style={S.inp}/></Field>
          <Field label="Units / Carton (UPC)"><input type="number" value={form.upc} onChange={e=>set("upc",e.target.value)} style={S.inp}/></Field>
        </Section>

        <Section title="Pricing & Packaging">
          <Field label="Price / Unit ($)"><input type="number" step="0.01" value={form.pricePerUnit} onChange={e=>set("pricePerUnit",e.target.value)} style={S.inp}/></Field>
          <Field label="QTY / Carton"><input type="number" value={form.qtyPerCarton} onChange={e=>set("qtyPerCarton",e.target.value)} style={S.inp}/></Field>
          <Field label="Carton Net Weight (kg)"><input type="number" step="0.01" value={form.cartonNetWeight} onChange={e=>set("cartonNetWeight",e.target.value)} style={S.inp}/></Field>
          <Field label="Carton Gross Weight (kg)"><input type="number" step="0.01" value={form.cartonGrossWeight} onChange={e=>set("cartonGrossWeight",e.target.value)} style={S.inp}/></Field>
        </Section>

        <Section title="Unit Dimensions (cm)">
          <Field label="Unit Length"><input type="number" step="0.1" value={form.unitLength} onChange={e=>set("unitLength",e.target.value)} style={S.inp}/></Field>
          <Field label="Unit Width"><input type="number" step="0.1" value={form.unitWidth} onChange={e=>set("unitWidth",e.target.value)} style={S.inp}/></Field>
          <Field label="Unit Height"><input type="number" step="0.1" value={form.unitHeight} onChange={e=>set("unitHeight",e.target.value)} style={S.inp}/></Field>
        </Section>

        {/* Carton Dimensions — always in cm */}
        <div style={{marginBottom:18}}>
          <div style={{display:"flex",alignItems:"center",gap:10,marginBottom:10,paddingBottom:6,borderBottom:"1px solid #2d3748"}}>
            <div style={{fontSize:11,fontWeight:700,color:"#3b82f6",textTransform:"uppercase",letterSpacing:.8}}>Carton Dimensions (cm)</div>
          </div>
          <div style={{display:"grid",gridTemplateColumns:"1fr 1fr 1fr",gap:12}}>
            <Field label="Carton Length (cm)"><input type="number" step="0.1" value={form.cartonLength} onChange={e=>set("cartonLength",e.target.value)} style={S.inp}/></Field>
            <Field label="Carton Width (cm)"><input type="number" step="0.1" value={form.cartonWidth} onChange={e=>set("cartonWidth",e.target.value)} style={S.inp}/></Field>
            <Field label="Carton Height (cm)"><input type="number" step="0.1" value={form.cartonHeight} onChange={e=>set("cartonHeight",e.target.value)} style={S.inp}/></Field>
          </div>
          {(parseFloat(form.cartonLength)>0&&parseFloat(form.cartonWidth)>0&&parseFloat(form.cartonHeight)>0)&&(()=>{
            const l=parseFloat(form.cartonLength), w=parseFloat(form.cartonWidth), h=parseFloat(form.cartonHeight);
            const cbm = l*w*h*0.000001;
            return <div style={{fontSize:11,color:"#6b7280",marginTop:6}}>Volume: <strong style={{color:"#a78bfa"}}>{cbm.toFixed(4)} m³</strong> per carton</div>;
          })()}
        </div>

        <div style={{marginBottom:18}}>
          <div style={{fontSize:11,fontWeight:700,color:"#3b82f6",textTransform:"uppercase",letterSpacing:.8,marginBottom:10,paddingBottom:6,borderBottom:"1px solid #2d3748"}}>Warehouse Split</div>
          <div style={{fontSize:12,color:"#6b7280",marginBottom:10}}>Set the % of sales fulfilled from each warehouse. Used for per-WH days of supply calculations.</div>
          <div style={{display:"flex",alignItems:"center",gap:16,flexWrap:"wrap"}}>
            <div style={{display:"flex",alignItems:"center",gap:8}}>
              <div style={{width:10,height:10,borderRadius:"50%",background:"#3b82f6"}}/>
              <label style={{fontSize:11,fontWeight:600,color:"#6b7280",textTransform:"uppercase"}}>East %</label>
              <input type="number" min={0} max={100} value={typeof form.whRatio==="object"?(form.whRatio.east??60):60}
                onChange={e=>{const v=Math.max(0,Math.min(100,parseFloat(e.target.value)||0));setForm(p=>({...p,whRatio:{east:v,west:100-v}}));}}
                style={{...S.inp,width:70,padding:"5px 8px",fontSize:13,textAlign:"center",fontWeight:700}}/>
            </div>
            <div style={{flex:1,maxWidth:200}}>
              {(()=>{const eP=typeof form.whRatio==="object"?(form.whRatio.east??60):60;const wP=100-eP;return(
                <div>
                  <div style={{height:8,borderRadius:4,background:`linear-gradient(to right,${WH_COLOR.east} ${eP}%,${WH_COLOR.west} ${eP}%)`,marginBottom:4}}/>
                  <input type="range" min={0} max={100} value={wP}
                    onChange={e=>{const w=parseInt(e.target.value);setForm(p=>({...p,whRatio:{east:100-w,west:w}}));}}
                    style={{width:"100%",accentColor:WH_COLOR.west,cursor:"pointer"}}/>
                </div>
              );})()}
            </div>
            <div style={{display:"flex",alignItems:"center",gap:8}}>
              <label style={{fontSize:11,fontWeight:600,color:"#6b7280",textTransform:"uppercase"}}>West %</label>
              <input type="number" min={0} max={100} value={typeof form.whRatio==="object"?(form.whRatio.west??40):40}
                onChange={e=>{const v=Math.max(0,Math.min(100,parseFloat(e.target.value)||0));setForm(p=>({...p,whRatio:{east:100-v,west:v}}));}}
                style={{...S.inp,width:70,padding:"5px 8px",fontSize:13,textAlign:"center",fontWeight:700}}/>
              <div style={{width:10,height:10,borderRadius:"50%",background:WH_COLOR.west}}/>
            </div>
          </div>
          {(()=>{const eP=typeof form.whRatio==="object"?(form.whRatio.east??60):60;const wP=100-eP;
            return eP+wP!==100?<div style={{fontSize:11,color:"#ef4444",marginTop:6}}>⚠ East + West must equal 100%</div>:null;})()}
        </div>

        <div style={{marginBottom:18}}>
          <div style={{fontSize:11,fontWeight:700,color:"#3b82f6",textTransform:"uppercase",letterSpacing:.8,marginBottom:10,paddingBottom:6,borderBottom:"1px solid #2d3748"}}>Notes</div>
          <textarea value={form.notes||""} onChange={e=>set("notes",e.target.value)} rows={2} placeholder="Internal notes, sourcing details, product description…" style={{...S.inp,resize:"vertical",lineHeight:1.6,width:"100%",boxSizing:"border-box"}}/>
        </div>

        <div style={{display:"flex",gap:10,justifyContent:"flex-end"}}>
          <button onClick={onClose} style={{padding:"9px 20px",borderRadius:7,border:"1px solid #374151",background:"transparent",color:"#9ca3af",cursor:"pointer"}}>Cancel</button>
          <button onClick={onSave} style={{padding:"9px 24px",borderRadius:7,border:"none",background:"#3b82f6",color:"#fff",fontWeight:700,cursor:"pointer"}}>{isEdit?"Save Changes":"Add SKU"}</button>
        </div>
      </div>
    </div>
  );
}

// ─── Inline Forecast Chart (for health panel expand rows) ────────────────────
function InlineForecastChart({productName,days,pos,shipments,products,suggested,warehouseSettings,locations}) {
  const canvasRef = useRef(null);
  const chartRef  = useRef(null);
  const prod = products.find(p=>p.name===productName);
  const rows = useMemo(()=>prod?forecastProduct(prod,pos,shipments,products,suggested,warehouseSettings,locations).slice(0,days):[], [productName,days,pos,shipments,products,suggested,warehouseSettings,locations]);
  const eName = warehouseSettings?.east?.name||"A2BE";
  const wName = warehouseSettings?.west?.name||"A2BW";
  useEffect(()=>{
    if(!rows.length||!canvasRef.current) return;
    const step = days<=90?3:7;
    const labels = rows.map((r,i)=>i%step!==0?"":parseD(r.date).toLocaleDateString("en-US",{month:"short",day:"numeric"}));
    const dosEData = rows.map(r=>Math.min(r.dosEast??parseInt(r.dos),500));
    const dosWData = rows.map(r=>Math.min(r.dosWest??parseInt(r.dos),500));
    const n = rows.length;
    if(chartRef.current){chartRef.current.destroy();chartRef.current=null;}
    const ctx = canvasRef.current.getContext("2d");
    chartRef.current = new Chart(ctx,{
      type:"line",
      data:{labels,datasets:[
        {label:eName,data:dosEData,borderColor:WH_COLOR.east,borderWidth:2,pointRadius:0,fill:false,tension:0.2,yAxisID:"y"},
        {label:wName,data:dosWData,borderColor:WH_COLOR.west,borderWidth:2,pointRadius:0,fill:false,tension:0.2,yAxisID:"y"},
        {label:"Min",data:Array(n).fill(90),borderColor:"rgba(148,163,184,0.5)",borderWidth:1,borderDash:[6,4],pointRadius:0,fill:false,yAxisID:"y"},
        {label:"Critical",data:Array(n).fill(45),borderColor:"rgba(239,68,68,0.5)",borderWidth:1,borderDash:[4,3],pointRadius:0,fill:false,yAxisID:"y"},
      ]},
      options:{responsive:true,maintainAspectRatio:false,
        plugins:{
          legend:{position:"top",align:"end",labels:{color:"#9ca3af",boxWidth:10,font:{size:10}}},
          tooltip:{backgroundColor:"#1a2035",borderColor:"#374151",borderWidth:1,titleColor:"#e5e7eb",bodyColor:"#9ca3af",
            callbacks:{title:items=>fmtDate(rows[items[0]?.dataIndex]?.date)}}
        },
        scales:{
          x:{ticks:{color:"#6b7280",font:{size:9},autoSkip:true,maxTicksLimit:16},grid:{color:"#1e2433"}},
          y:{position:"left",ticks:{color:"#6b7280",font:{size:9}},grid:{color:"#1e2433"},min:0,
            title:{display:true,text:"Days of Supply",color:"#9ca3af",font:{size:9}}},
        }
      }
    });
    return ()=>{if(chartRef.current){chartRef.current.destroy();chartRef.current=null;}};
  },[rows]);
  if(!prod) return null;
  return <div style={{position:"relative",height:200}}><canvas ref={canvasRef}/></div>;
}

// ─── Dashboard Forecast (embedded) ───────────────────────────────────────────
function DashboardForecast({products, pos, shipments, suggested, warehouseSettings, locations}) {
  const [selected, setSelected] = useState(products[0]?.name||"");
  const [days, setDays] = useState(90);
  const prod = products.find(p=>p.name===selected);
  const allRows = useMemo(()=>prod?forecastProduct(prod,pos,shipments,products,suggested,warehouseSettings,locations):[], [prod,pos,shipments,products,suggested,warehouseSettings,locations]);
  const visible = allRows.slice(0,days);
  const btn = active => ({padding:"4px 12px",borderRadius:6,border:"none",cursor:"pointer",fontSize:11,fontWeight:600,background:active?"#3b82f6":"#1a2035",color:active?"#fff":"#6b7280"});
  return (
    <div style={S.card}>
      <div style={{display:"flex",alignItems:"center",gap:12,marginBottom:12,flexWrap:"wrap"}}>
        <h3 style={{color:"#f9fafb",fontSize:15,fontWeight:700,margin:0}}>Forecasting</h3>
        <select value={selected} onChange={e=>setSelected(e.target.value)} style={{...S.inp,width:150,padding:"5px 10px",fontSize:12}}>
          {products.map(p=><option key={p.name}>{p.name}</option>)}
        </select>
        {prod && (
          <>
            <span style={{color:"#60a5fa",fontSize:11,fontFamily:"monospace",background:"#0d1117",padding:"2px 7px",borderRadius:5,border:"1px solid #2d3748"}}>{prod.sku||"—"}</span>
            <span style={{color:"#4b5563",fontSize:12}}>LT: <strong style={{color:"#93c5fd"}}>{prod.prodDays+prod.shipDays}d</strong></span>
            <span style={{color:"#4b5563",fontSize:12}}>Min: <strong style={{color:"#f59e0b"}}>{prod.minDOS}d</strong></span>
            <span style={{color:"#4b5563",fontSize:12}}>Max: <strong style={{color:"#10b981"}}>{prod.maxDOS}d</strong></span>
          </>
        )}
        <div style={{flex:1}}/>
        <div style={{display:"flex",gap:3,background:"#0d1117",padding:3,borderRadius:7,border:"1px solid #2d3748"}}>
          {[{l:"90d",v:90},{l:"180d",v:180},{l:"1yr",v:365}].map(({l,v})=>(
            <button key={v} onClick={()=>setDays(v)} style={btn(days===v)}>{l}</button>
          ))}
        </div>
      </div>
      {prod && (
        <>
          <div style={{fontSize:12,fontWeight:600,color:"#9ca3af",marginBottom:4}}>
            {selected} — {days===365?"1-Year":days+"-Day"} Forecast
          </div>
          <ForecastChart rows={visible} days={days} warehouseSettings={warehouseSettings} prod={prod} visibleDOS={visibleDOS}/>
          <div style={{display:"flex",gap:10,marginTop:6,fontSize:10,color:"#6b7280",flexWrap:"wrap",alignItems:"center"}}>
            <span>🟢 Receipt · 🔺 Order</span>
            <span style={{color:"#ef4444",fontWeight:600}}>━ Critical 45d</span>
            <span style={{color:"#94a3b8",fontWeight:600}}>━ Min DOS</span>
            <span style={{color:"#94a3b8",fontWeight:600}}>━ Max DOS</span>
            <span style={{color:WH_COLOR.east,fontWeight:600}}>━ {(warehouseSettings?.east?.name||"East")} DOS</span>
            <span style={{color:WH_COLOR.west,fontWeight:600}}>━ {(warehouseSettings?.west?.name||"West")} DOS</span>
          </div>
        </>
      )}
    </div>
  );
}

// ─── Dashboard ────────────────────────────────────────────────────────────────
function Dashboard({products,setProducts,pos,shipments,suggested,warehouseSettings,setWarehouseSettings,locations}) {
  const [skuModal,setSkuModal] = useState(false);
  const [editSkuName,setEditSkuName] = useState(null);
  const [skuForm,setSkuForm] = useState(EMPTY_PRODUCT);
  const [dashSearch,setDashSearch] = useState("");
  const [dashStatus,setDashStatus] = useState("all");
  const [dashSort,setDashSort]   = useState({field:"name",dir:"asc"});
  const [expandedForecast,setExpandedForecast] = useState(new Set());
  const [forecastDays,setForecastDays] = useState({});
  const [healthSort,setHealthSort] = useState({field:"vel",dir:"desc"});
  const toggleForecast = name => setExpandedForecast(prev=>{const n=new Set(prev);n.has(name)?n.delete(name):n.add(name);return n;});
  const getForecastDays = name => forecastDays[name]||90;
  const activePOs = useMemo(()=>pos.filter(p=>{
    if(p.eta && parseD(p.eta)>=TODAY) return true;
    const prod=products?.find(pr=>pr.name===p.product);
    const shipDays=parseFloat(prod?.shipDays)||0;
    if(p.inspectionDate && shipDays) {
      const d=new Date(p.inspectionDate+"T00:00:00"); d.setDate(d.getDate()+3+shipDays); if(d>=TODAY) return true;
    }
    if(prod && p.orderDate) {
      const lt=(parseFloat(prod.prodDays)||0)+shipDays;
      if(lt){ const d=new Date(p.orderDate+"T00:00:00"); d.setDate(d.getDate()+lt); if(d>=TODAY) return true; }
    }
    return false;
  }),[pos,products]);

  const openAddSku = () => { setEditSkuName(null); setSkuForm({...EMPTY_PRODUCT,vel:[...EMPTY_PRODUCT.vel],unitsWH:{east:0,west:0},whRatio:{east:60,west:40}}); setSkuModal(true); };
  const openEditSku = prod => {
    const original = products.find(p=>p.name===prod.name)||prod;
    const vel = Array.isArray(original.vel) ? [...original.vel] : [...EMPTY_PRODUCT.vel];
    setEditSkuName(original.name);
    const origWH=original.unitsWH;
    const unitsWH=(typeof origWH==="object"&&origWH!==null)?origWH:{east:0,west:typeof origWH==="number"?origWH:0};
    const origRatio=original.whRatio;
    const whRatio=(typeof origRatio==="object"&&origRatio!==null)?origRatio:{east:60,west:40};
    setSkuForm({...EMPTY_PRODUCT,...original,vel,unitsWH,whRatio});
    setSkuModal(true);
  };
  const saveSku = () => {
    if(editSkuName) {
      setProducts(ps=>ps.map(p=>{
        if(p.name!==editSkuName) return p;
        // Recompute velEast/velWest from existing combined vel × new whRatio
        const vel = p.vel||[];
        const ratio = getProdRatio({...skuForm,name:editSkuName}, null);
        const eR=(ratio.east||0)/100, wR=(ratio.west||0)/100;
        return {...skuForm, name:editSkuName,
          vel,
          velEast: vel.map(v=>parseFloat((v*eR).toFixed(2))),
          velWest: vel.map(v=>parseFloat((v*wR).toFixed(2))),
        };
      }));
    } else {
      if(!skuForm.name.trim()) return alert("Product name is required.");
      setProducts(ps=>[...ps,{...skuForm,
        vel:skuForm.vel.map(v=>parseFloat(v)||0),
        velEast:[0,0,0,0,0,0,0,0,0,0,0,0],
        velWest:[0,0,0,0,0,0,0,0,0,0,0,0],
      }]);
    }
    setSkuModal(false);
  };
  const deleteSku = name => { if(window.confirm("Delete SKU "+name+"? This cannot be undone.")) setProducts(ps=>ps.filter(p=>p.name!==name)); };

  const byProduct = useMemo(()=>products.map(prod=>{
    const poProd = pos.filter(p=>p.product===prod.name);
    const rm = buildReceiptMap(poProd, shipments, prod.name, products, null, locations, null);

    // ── In Production: PO qty not yet on any shipment ─────────────────────────
    // For each active PO line, subtract units that appear on any shipment for that PO+product
    const todayStr = TODAY.toISOString().split("T")[0];
    let inProduction = 0;
    poProd.forEach(po => {
      const poQty = parseFloat(po.qty)||0;
      if(!poQty) return;
      // Only count future POs
      if(po.eta && po.eta < todayStr) return;
      // Units on shipments linked to this PO for this product
      const shippedQty = shipments
        .filter(s => s.poNumber === po.poNumber && s.status !== "Arrived")
        .reduce((sum, s) => {
          const item = s.items.find(i => i.product === prod.name);
          return sum + (parseFloat(item?.qty)||0);
        }, 0);
      inProduction += Math.max(0, poQty - shippedQty);
    });

    // ── In Transit: on a shipment, picked up, not yet arrived at WH ──────────
    // Status is Booked or In Transit (not Arrived), and has a pickupDate <= today
    const inTransit = shipments
      .filter(s => s.status !== "Arrived" && s.status !== "Pending" && s.pickupDate && s.pickupDate <= todayStr)
      .reduce((sum, s) => {
        const item = s.items.find(i => i.product === prod.name);
        return sum + (parseFloat(item?.qty)||0);
      }, 0);
    const incoming = Object.values(rm).reduce((s,v)=>s+(v.units||0),0); // used internally for simDOS only
    const velNum = getVel(prod.vel, TODAY.toISOString().split("T")[0]);
    const wh = getTotalWH(prod);
    const whEast = getWH(prod,"east"); const whWest = getWH(prod,"west");
    const effRatio = getProdRatio(prod, warehouseSettings);
    const eR=effRatio.east/100, wR=effRatio.west/100;
    const dos = velNum>0?Math.floor(wh/velNum):null;
    const dosEast = velNum>0&&eR>0?Math.floor(whEast/(velNum*eR)):null;
    const dosWest = velNum>0&&wR>0?Math.floor(whWest/(velNum*wR)):null;
    // Total Stock = three mutually exclusive buckets
    const totalStock = wh + inProduction + inTransit;
    const nextPO = [...poProd].filter(p=>{
      const eta = p.eta || (()=>{
        const pr=products?.find(pr=>pr.name===p.product);
        const sd=parseFloat(pr?.shipDays)||0;
        if(p.inspectionDate&&sd){const d=new Date(p.inspectionDate+"T00:00:00");d.setDate(d.getDate()+3+sd);return d.toISOString().split("T")[0];}
        if(pr&&p.orderDate){const lt=(parseFloat(pr.prodDays)||0)+sd;if(lt){const d=new Date(p.orderDate+"T00:00:00");d.setDate(d.getDate()+lt);return d.toISOString().split("T")[0];}}
        return null;
      })();
      return eta && parseD(eta)>=TODAY;
    }).sort((a,b)=>(a.eta||"z")<(b.eta||"z")?-1:1)[0];
    const margin = prod.sellPrice>0&&prod.pricePerUnit>0 ? (prod.sellPrice-prod.pricePerUnit)/prod.sellPrice*100 : null;
    const statusStr = dos==null?"—":dos<45?"Critical":dos<90?"Low":"OK";

    // ── 90-day lookahead DOS simulation at base / +10% / +20% velocity ──────
    const receiptMap90 = buildReceiptMap(poProd, shipments, prod.name, products, null, locations, null);
    const simDOS = (velMult) => {
      let simInv = wh;
      let minD = dos ?? 999;
      for(let i=0;i<90;i++){
        const d=new Date(TODAY); d.setDate(d.getDate()+i);
        const ds=d.toISOString().split("T")[0];
        const rec=(receiptMap90[ds]?.units||0);
        const v=getVel(prod.vel,ds)*velMult;
        simInv=Math.max(0,simInv+rec-v);
        const d90=v>0?Math.floor(simInv/v):999;
        if(d90<minD) minD=d90;
      }
      return minD;
    };
    const minDos90    = simDOS(1.0);
    const minDos90g10 = simDOS(1.1);
    const minDos90g20 = simDOS(1.2);

    return {...prod, vel:velNum, totalStock, dos, dosEast, dosWest, whEast, whWest, nextPO, margin, statusStr, minDos90, minDos90g10, minDos90g20, inProduction, inTransit};
  }),[products,activePOs,shipments,locations]);

  const filteredProducts = useMemo(()=>{
    let out = byProduct.filter(p=>{
      const q = dashSearch.toLowerCase();
      const matchSearch = !q || p.name.toLowerCase().includes(q) || (p.sku||"").toLowerCase().includes(q) || (p.asin||"").toLowerCase().includes(q);
      const matchStatus = dashStatus==="all" || p.statusStr===dashStatus;
      return matchSearch && matchStatus;
    });
    if(dashSort.field) {
      out = [...out].sort((a,b)=>{
        let va = a[dashSort.field], vb = b[dashSort.field];
        if(va==null) va = dashSort.dir==="asc" ? Infinity : -Infinity;
        if(vb==null) vb = dashSort.dir==="asc" ? Infinity : -Infinity;
        const cmp = typeof va==="number"&&typeof vb==="number" ? va-vb : String(va).localeCompare(String(vb));
        return dashSort.dir==="desc" ? -cmp : cmp;
      });
    }
    return out;
  },[byProduct, dashSearch, dashStatus, dashSort]);

  const totalVal = pos.reduce((s,p)=>s+(parseFloat(p.qty)||0)*(parseFloat(p.unitPrice)||0),0);
  const totalUnits = pos.reduce((s,p)=>s+(parseFloat(p.qty)||0),0);
  const critical = byProduct.filter(p=>p.dos!=null&&p.dos<45);
  const dc = d => d==null?"#6b7280":d<45?"#ef4444":d<90?"#f59e0b":"#10b981";
  const upd = (name,field,val) => setProducts(ps=>ps.map(p=>p.name===name?{...p,[field]:val}:p));
  const updWH = (name,side,val) => setProducts(ps=>ps.map(p=>{
    if(p.name!==name) return p;
    const u=typeof p.unitsWH==="object"&&p.unitsWH!==null?p.unitsWH:{east:0,west:0};
    return {...p,unitsWH:{...u,[side]:parseFloat(val)||0}};
  }));
  const ni = (prod,field,w=52) => (
    <input type="number" value={prod[field]??""} onChange={e=>upd(prod.name,field,e.target.value)}
      style={{...S.inp,width:w,padding:"4px 6px",fontSize:11,textAlign:"center"}}/>
  );

  const StatCard = ({label,value,sub,color="#3b82f6"}) => (
    <div style={S.card}>
      <div style={{fontSize:11,color:"#6b7280",fontWeight:600,textTransform:"uppercase",letterSpacing:.6}}>{label}</div>
      <div style={{fontSize:26,fontWeight:800,color,marginTop:6}}>{value}</div>
      {sub&&<div style={{fontSize:12,color:"#9ca3af",marginTop:3}}>{sub}</div>}
    </div>
  );

  return (
    <>
    <div style={{padding:"20px 24px",display:"flex",flexDirection:"column",gap:20}}>
      <div style={{display:"grid",gridTemplateColumns:"repeat(4,1fr)",gap:12}}>
        <StatCard label="Active PO Lines" value={activePOs.length} sub={pos.length+" total"}/>
        <StatCard label="Total PO Value" value={fmtCur(totalVal)} sub="all open POs" color="#10b981"/>
        <StatCard label="Units on Order" value={fmtNum(totalUnits)} sub={products.length+" SKUs"} color="#f59e0b"/>
        <StatCard label="Critical SKUs" value={critical.length} sub="below 45 days WH stock" color={critical.length>0?"#ef4444":"#10b981"}/>
      </div>

      {/* ── Inventory Health Panel ─────────────────────────────────────── */}
      <div style={{...S.card,padding:0,overflow:"hidden"}}>
        <div style={{padding:"12px 18px",borderBottom:"1px solid #2d3748",display:"flex",alignItems:"center",justifyContent:"space-between",flexWrap:"wrap",gap:8}}>
          <div>
            <h3 style={{color:"#f9fafb",fontSize:15,fontWeight:700,margin:0}}>📊 90-Day Inventory Health</h3>
            <div style={{fontSize:11,color:"#6b7280",marginTop:3}}>Current DOS · lowest point over next 90 days at base, +10%, and +20% velocity growth</div>
          </div>
          <div style={{display:"flex",gap:16,fontSize:11,flexWrap:"wrap"}}>
            <span style={{display:"flex",alignItems:"center",gap:5}}><span style={{width:10,height:10,borderRadius:2,background:"#1e2433",display:"inline-block",border:"1px solid #374151"}}/> Current</span>
            <span style={{display:"flex",alignItems:"center",gap:5}}><span style={{width:10,height:10,borderRadius:2,background:"#1e2d1e",display:"inline-block",border:"1px solid #374151"}}/> Base</span>
            <span style={{display:"flex",alignItems:"center",gap:5}}><span style={{width:10,height:10,borderRadius:2,background:"#2d2000",display:"inline-block",border:"1px solid #374151"}}/> +10%</span>
            <span style={{display:"flex",alignItems:"center",gap:5}}><span style={{width:10,height:10,borderRadius:2,background:"#2d0f00",display:"inline-block",border:"1px solid #374151"}}/> +20%</span>
          </div>
        </div>
        <div style={{overflowX:"auto"}}>
          <table style={{borderCollapse:"collapse",width:"100%",fontSize:12}}>
            <thead><tr style={{background:"#0d1117"}}>
              {[
                {label:"Product",field:"name",align:"left",minW:140,sticky:true},
                {label:"Velocity",field:"vel",align:"center",minW:80},
                {label:"Current DOS",field:"dos",align:"center",minW:90},
                {label:"Base — Low",field:"minDos90",align:"center",minW:90},
                {label:"+10% — Low",field:"minDos90g10",align:"center",minW:90},
                {label:"+20% — Low",field:"minDos90g20",align:"center",minW:90},
                {label:"Risk",field:"_risk",align:"left",minW:160},
              ].map(({label,field,align,minW,sticky})=>(
                <th key={label} onClick={()=>setHealthSort(s=>({field,dir:s.field===field&&s.dir==="desc"?"asc":"desc"}))}
                  style={{...S.th,textAlign:align,minWidth:minW,cursor:"pointer",userSelect:"none",
                    ...(sticky?{position:"sticky",left:0,zIndex:3}:{position:"relative"}),
                    background:"#0d1117",
                    color:healthSort.field===field?"#f9fafb":"#9ca3af",paddingRight:18}}>
                  {label}
                  <span style={{position:"absolute",right:4,top:"50%",transform:"translateY(-50%)",fontSize:9,opacity:healthSort.field===field?1:0.3}}>
                    {healthSort.field===field?(healthSort.dir==="asc"?"▲":"▼"):"⇅"}
                  </span>
                </th>
              ))}
            </tr></thead>
            <tbody>
              {(()=>{
                const sorted=[...byProduct].sort((a,b)=>{
                  const f = healthSort.field==="vel"?"vel":healthSort.field==="name"?"name":
                            healthSort.field==="dos"?"dos":healthSort.field==="minDos90"?"minDos90":
                            healthSort.field==="minDos90g10"?"minDos90g10":healthSort.field==="minDos90g20"?"minDos90g20":"minDos90g20";
                  let va=a[f]??0, vb=b[f]??0;
                  if(typeof va==="string") return healthSort.dir==="asc"?va.localeCompare(vb):vb.localeCompare(va);
                  return healthSort.dir==="asc"?va-vb:vb-va;
                });
                return sorted.map((prod,i)=>{
                const dosCell = (val, bg) => (
                  <td style={{...S.td,textAlign:"center",background:bg,fontWeight:700,
                    color:val>=999?"#4b5563":val<45?"#ef4444":val<90?"#f59e0b":"#10b981"}}>
                    {val>=999?"∞":val+"d"}
                  </td>
                );
                const rowBg = i%2===0?"#0d1117":"#111827";
                const worst = prod.minDos90g20??999;
                const risk = worst>=90?"OK":worst>=45?"Low":worst>=0?"Critical":"—";
                const riskColor = worst>=90?"#10b981":worst>=45?"#f59e0b":"#ef4444";
                return [
                  <tr key={prod.name} style={{background:rowBg,cursor:"pointer"}}
                      onClick={()=>toggleForecast(prod.name)}
                      onMouseEnter={e=>e.currentTarget.style.background="#1a2035"}
                      onMouseLeave={e=>e.currentTarget.style.background=rowBg}>
                    <td style={{...S.td,fontWeight:700,color:"#e5e7eb",position:"sticky",left:0,background:rowBg,zIndex:1,minWidth:140}}>
                      <div style={{display:"flex",alignItems:"center",gap:6}}>
                        <span style={{color:"#4b5563",fontSize:11,transition:"transform .2s",display:"inline-block",
                          transform:expandedForecast.has(prod.name)?"rotate(90deg)":"rotate(0deg)"}}>▶</span>
                        <div>
                          <div>{prod.name}</div>
                          <div style={{fontSize:10,color:"#4b5563",fontWeight:400}}>{prod.sku||""}</div>
                        </div>
                      </div>
                    </td>
                    <td style={{...S.td,textAlign:"center"}}>
                      <span style={{fontWeight:700,color:"#93c5fd",fontSize:12}}>{(parseFloat(prod.vel)||0).toFixed(1)}</span>
                      <div style={{fontSize:9,color:"#4b5563"}}>/day</div>
                    </td>
                    {dosCell(prod.dos??999, rowBg)}
                    {dosCell(prod.minDos90??999, "#0a1a0a")}
                    {dosCell(prod.minDos90g10??999, "#1a1200")}
                    {dosCell(prod.minDos90g20??999, "#1a0800")}
                    <td style={S.td}>
                      <div style={{display:"flex",alignItems:"center",gap:8}}>
                        <div style={{flex:1,height:6,background:"#1e2433",borderRadius:3,overflow:"hidden",minWidth:80}}>
                          <div style={{height:"100%",width:Math.min(100,Math.max(0,(worst/90)*100))+"%",
                            background:riskColor,borderRadius:3,transition:"width .3s"}}/>
                        </div>
                        <span style={{padding:"2px 8px",borderRadius:10,fontSize:10,fontWeight:700,
                          background:riskColor+"22",color:riskColor,whiteSpace:"nowrap"}}>{risk}</span>
                      </div>
                    </td>
                  </tr>,
                  expandedForecast.has(prod.name)&&(
                    <tr key={prod.name+"_chart"} style={{background:"#080d17"}}>
                      <td colSpan={7} style={{padding:0,borderBottom:"2px solid #2d3748"}}>
                        <div style={{padding:"12px 16px"}}>
                          <div style={{display:"flex",alignItems:"center",gap:10,marginBottom:8}}>
                            <span style={{fontSize:12,color:"#9ca3af",fontWeight:600}}>{prod.name} — Inventory Forecast</span>
                            <div style={{display:"flex",gap:3,background:"#0d1117",padding:3,borderRadius:6,border:"1px solid #2d3748",marginLeft:"auto"}}>
                              {[{l:"90d",v:90},{l:"180d",v:180}].map(({l,v})=>(
                                <button key={v} onClick={e=>{e.stopPropagation();setForecastDays(p=>({...p,[prod.name]:v}));}}
                                  style={{padding:"3px 10px",borderRadius:5,border:"none",cursor:"pointer",fontSize:11,fontWeight:600,
                                    background:getForecastDays(prod.name)===v?"#3b82f6":"transparent",color:getForecastDays(prod.name)===v?"#fff":"#6b7280"}}>
                                  {l}
                                </button>
                              ))}
                            </div>
                            <button onClick={e=>{e.stopPropagation();toggleForecast(prod.name);}}
                              style={{background:"none",border:"none",color:"#4b5563",cursor:"pointer",fontSize:14,padding:"2px 6px"}}>✕</button>
                          </div>
                          <InlineForecastChart productName={prod.name} days={getForecastDays(prod.name)}
                            pos={pos} shipments={shipments} products={products} suggested={suggested} warehouseSettings={warehouseSettings} locations={locations}/>
                        </div>
                      </td>
                    </tr>
                  ),
                ];
              });})()}
            </tbody>
          </table>
        </div>
      </div>


      <div style={S.card}>
        <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:12,flexWrap:"wrap",gap:10}}>
          <h3 style={{color:"#f9fafb",fontSize:15,fontWeight:700,margin:0}}>SKU Inventory Status</h3>
          <div style={{display:"flex",gap:8,alignItems:"center",flexWrap:"wrap"}}>
            <input value={dashSearch} onChange={e=>setDashSearch(e.target.value)} placeholder="Search product, SKU, ASIN…" style={{...S.inp,width:220,padding:"5px 10px",fontSize:12}}/>
            <select value={dashStatus} onChange={e=>setDashStatus(e.target.value)} style={{...S.inp,width:120,padding:"5px 10px",fontSize:12}}>
              <option value="all">All Status</option>
              <option value="Critical">Critical</option>
              <option value="Low">Low</option>
              <option value="OK">OK</option>
            </select>
            {(dashSearch||dashStatus!=="all")&&<button onClick={()=>{setDashSearch("");setDashStatus("all");}} style={{padding:"5px 10px",borderRadius:6,border:"1px solid #374151",background:"transparent",color:"#9ca3af",cursor:"pointer",fontSize:11}}>Clear</button>}
            <span style={{fontSize:11,color:"#4b5563"}}>{filteredProducts.length}/{byProduct.length}</span>
            <span style={{fontSize:11,color:"#4b5563"}}>|</span>
            <span style={{fontSize:11,color:"#4b5563"}}>Daily Vel reads from Monthly Velocity tab</span>
            <button onClick={()=>{
              const en = warehouseSettings?.east?.name||"A2BE";
              const wn = warehouseSettings?.west?.name||"A2BW";
              const MONTHS = ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];
              const hdr = [
                "Product","SKU","ASIN","FNSKU","Sell Price","Cost/Unit","Margin %","Notes",
                en+" Units",wn+" Units","Total WH",
                "Daily Velocity","Prod LT (days)","Ship LT (days)","Max DOS","Min DOS","MOQ","Qty/Carton",
                en+" Ratio %",wn+" Ratio %",
                "In Production","In Transit","Total Stock",
                en+" DOS",wn+" DOS","Total DOS",
                "Status","Next ETA",
                "Carton L (cm)","Carton W (cm)","Carton H (cm)","Carton Net Wt (kg)","Carton Gross Wt (kg)",
                "Unit L","Unit W","Unit H",
                ...MONTHS.map(m=>m+" Vel (combined)"),
                ...MONTHS.map(m=>m+" Vel ("+en+")"),
                ...MONTHS.map(m=>m+" Vel ("+wn+")"),
              ];
              const rows = filteredProducts.map(p=>{
                const margin = p.margin!=null ? p.margin.toFixed(1)+"%" : "—";
                const nextEta = p.nextPO?.eta || "—";
                const velArr  = Array.isArray(p.velEast) ? p.velEast : Array(12).fill(0); // already has vel in byProduct memo
                // Raw product vel arrays (not the scalar from byProduct)
                const rawProd = products.find(pr=>pr.name===p.name)||p;
                const velCombined = Array.isArray(rawProd.vel) ? rawProd.vel : Array(12).fill(0);
                const velEast    = Array.isArray(rawProd.velEast) ? rawProd.velEast : Array(12).fill(0);
                const velWest    = Array.isArray(rawProd.velWest) ? rawProd.velWest : Array(12).fill(0);
                const ratio = getProdRatio(rawProd, warehouseSettings);
                return [
                  p.name, p.sku||"", p.asin||"", p.fnsku||"",
                  p.sellPrice||0, p.pricePerUnit||0, margin, p.notes||"",
                  p.whEast||0, p.whWest||0, (p.whEast||0)+(p.whWest||0),
                  p.vel||0, p.prodDays||0, p.shipDays||0, p.maxDOS||0, p.minDOS||0, p.moq||0, p.qtyPerCarton||p.upc||0,
                  ratio.east||0, ratio.west||0,
                  p.inProduction||0, p.inTransit||0, p.totalStock||0,
                  p.dosEast!=null?p.dosEast:"—", p.dosWest!=null?p.dosWest:"—", p.dos!=null?p.dos:"—",
                  p.statusStr||"—", nextEta,
                  rawProd.cartonLength||0, rawProd.cartonWidth||0, rawProd.cartonHeight||0,
                  rawProd.cartonNetWeight||0, rawProd.cartonGrossWeight||0,
                  rawProd.unitLength||0, rawProd.unitWidth||0, rawProd.unitHeight||0,
                  ...velCombined.map(v=>parseFloat(v)||0),
                  ...velEast.map(v=>parseFloat(v)||0),
                  ...velWest.map(v=>parseFloat(v)||0),
                ];
              });
              const csv = [hdr,...rows].map(r=>r.map(v=>`"${String(v).replace(/"/g,'""')}"`).join(",")).join("\n");
              const a = document.createElement("a");
              a.href = "data:text/csv," + encodeURIComponent(csv);
              a.download = `sku-inventory-${TODAY.toISOString().split("T")[0]}.csv`;
              a.click();
            }} style={{padding:"6px 14px",borderRadius:7,border:"1px solid #374151",background:"transparent",color:"#9ca3af",cursor:"pointer",fontSize:12,fontWeight:600}}>
              ⬇ Export CSV
            </button>
            <button onClick={openAddSku} style={{padding:"6px 14px",borderRadius:7,border:"none",background:"#3b82f6",color:"#fff",fontWeight:700,cursor:"pointer",fontSize:12}}>+ Add SKU</button>
          </div>
        </div>
        <div style={{overflowX:"auto"}}>
          <table style={{borderCollapse:"collapse",width:"100%",fontSize:12}}>
            <thead><tr>
              <SortableHeader label="Product"     field="name"       sort={dashSort} setSort={setDashSort} style={{minWidth:120}}/>
              <SortableHeader label="SKU"         field="sku"        sort={dashSort} setSort={setDashSort} title="Manufacturer SKU"/>
              <SortableHeader label="ASIN"        field="asin"       sort={dashSort} setSort={setDashSort} title="Amazon ASIN"/>
              <SortableHeader label={(warehouseSettings?.east?.name||"East")+" Units"} field="whEast" sort={dashSort} setSort={setDashSort}/>
              <SortableHeader label={(warehouseSettings?.west?.name||"West")+" Units"} field="whWest" sort={dashSort} setSort={setDashSort}/>
              <SortableHeader label="Total WH" field="unitsWH" sort={dashSort} setSort={setDashSort}/>
              <SortableHeader label="Daily Vel"   field="vel"        sort={dashSort} setSort={setDashSort}/>
              <SortableHeader label="Prod LT"     field="prodDays"   sort={dashSort} setSort={setDashSort}/>
              <SortableHeader label="Ship LT"     field="shipDays"   sort={dashSort} setSort={setDashSort}/>
              <SortableHeader label="Max DOS"     field="maxDOS"     sort={dashSort} setSort={setDashSort}/>
              <SortableHeader label="Min DOS"     field="minDOS"     sort={dashSort} setSort={setDashSort}/>
              <SortableHeader label="MOQ"         field="moq"        sort={dashSort} setSort={setDashSort}/>
              <SortableHeader label="In Production" field="inProduction" sort={dashSort} setSort={setDashSort} title="PO qty not yet picked up on any shipment"/>
              <SortableHeader label="In Transit"  field="inTransit"     sort={dashSort} setSort={setDashSort} title="Picked up, not yet arrived at warehouse"/>
              <SortableHeader label="Total Stock" field="totalStock"    sort={dashSort} setSort={setDashSort} title="Total WH + In Production + In Transit"/>
              <SortableHeader label={(warehouseSettings?.east?.name||"East")+" DOS"} field="dosEast" sort={dashSort} setSort={setDashSort}/>
              <SortableHeader label={(warehouseSettings?.west?.name||"West")+" DOS"} field="dosWest" sort={dashSort} setSort={setDashSort}/>
              <SortableHeader label="Total DOS" field="dos" sort={dashSort} setSort={setDashSort}/>
              <SortableHeader label="Next ETA"    field="nextPO"     sort={dashSort} setSort={setDashSort}/>
              <SortableHeader label="Status"      field="statusStr"  sort={dashSort} setSort={setDashSort}/>
              <th style={S.th}></th>
            </tr></thead>
            <tbody>
              {filteredProducts.map((prod,i)=>{
                const color = dc(prod.dos);
                const status = prod.statusStr;
                return (
                  <tr key={prod.name} style={{background:i%2===0?"#0d1117":"#111827"}}
                      onMouseEnter={e=>e.currentTarget.style.background="#1a2035"}
                      onMouseLeave={e=>e.currentTarget.style.background=i%2===0?"#0d1117":"#111827"}>
                    <td style={{...S.td,fontWeight:700,color:"#e5e7eb"}}>{prod.name}</td>
                    <td style={{...S.td,color:"#60a5fa",fontSize:11,fontFamily:"monospace"}}>{prod.sku||"—"}</td>
                    <td style={{...S.td,color:"#a78bfa",fontSize:11,fontFamily:"monospace"}}>{prod.asin||"—"}</td>
                    <td style={{...S.td,padding:"4px 6px"}}>
                      <input type="number" value={prod.whEast??""} onChange={e=>updWH(prod.name,"east",e.target.value)} style={{...S.inp,width:68,padding:"4px 6px",fontSize:11,textAlign:"center"}}/>
                    </td>
                    <td style={{...S.td,padding:"4px 6px"}}>
                      <input type="number" value={prod.whWest??""} onChange={e=>updWH(prod.name,"west",e.target.value)} style={{...S.inp,width:68,padding:"4px 6px",fontSize:11,textAlign:"center"}}/>
                    </td>
                    <td style={{...S.td,color:"#a78bfa",fontWeight:700,textAlign:"center",fontSize:12}}>
                      {((prod.whEast||0)+(prod.whWest||0))||"—"}
                    </td>
                    <td style={{...S.td,textAlign:"center"}}>
                      <span style={{display:"inline-block",padding:"3px 10px",background:"#0d1117",border:"1px solid #2d3748",borderRadius:6,fontSize:12,color:"#93c5fd",fontWeight:600}}>
                        {(parseFloat(prod.vel)||0).toFixed(1)}
                      </span>
                      <div style={{fontSize:10,color:"#4b5563",marginTop:2}}>{MONTHS[currentMonth]}</div>
                    </td>
                    <td style={S.td}>{ni(prod,"prodDays")}</td>
                    <td style={S.td}>{ni(prod,"shipDays")}</td>
                    <td style={S.td}>{ni(prod,"maxDOS")}</td>
                    <td style={S.td}>{ni(prod,"minDOS")}</td>
                    <td style={S.td}>{ni(prod,"moq",58)}</td>
                    <td style={{...S.td,color:"#f59e0b",textAlign:"center"}}>
                      {prod.inProduction>0
                        ? <span title="Units ordered but not yet picked up">{fmtNum(prod.inProduction)}</span>
                        : <span style={{color:"#374151"}}>—</span>}
                    </td>
                    <td style={{...S.td,color:"#10b981",textAlign:"center"}}>
                      {prod.inTransit>0
                        ? <span title="Units picked up, not yet at warehouse">{fmtNum(prod.inTransit)}</span>
                        : <span style={{color:"#374151"}}>—</span>}
                    </td>
                    <td style={{...S.td,color:"#93c5fd",fontWeight:600}} title={`WH: ${(prod.whEast||0)+(prod.whWest||0)} + Production: ${prod.inProduction||0} + Transit: ${prod.inTransit||0}`}>{fmtNum(prod.totalStock)}</td>
                    <td style={{...S.td,fontWeight:700,color:prod.dosEast!=null?(prod.dosEast<45?"#ef4444":prod.dosEast<90?"#f59e0b":WH_COLOR.east):"#4b5563"}}>
                      {prod.dosEast!=null?prod.dosEast+"d":"—"}
                    </td>
                    <td style={{...S.td,fontWeight:700,color:prod.dosWest!=null?(prod.dosWest<45?"#ef4444":prod.dosWest<90?"#f59e0b":WH_COLOR.west):"#4b5563"}}>
                      {prod.dosWest!=null?prod.dosWest+"d":"—"}
                    </td>
                    <td style={{...S.td,fontWeight:700,color}}>{prod.dos!=null?prod.dos+"d":"—"}</td>
                    <td style={{...S.td,color:"#60a5fa"}}>{prod.nextPO?fmtDate(prod.nextPO.eta):"—"}</td>
                    <td style={S.td}>
                      <span style={{padding:"2px 8px",borderRadius:12,fontSize:11,fontWeight:700,background:color+"22",color}}>{status}</span>
                    </td>
                    <td style={S.td}>
                      <div style={{display:"flex",gap:4}}>
                        <button onClick={()=>openEditSku(prod)} style={{background:"none",border:"1px solid #374151",borderRadius:5,color:"#60a5fa",cursor:"pointer",padding:"2px 7px",fontSize:11}}>Edit</button>
                        <button onClick={()=>deleteSku(prod.name)} style={{background:"none",border:"1px solid #374151",borderRadius:5,color:"#f87171",cursor:"pointer",padding:"2px 7px",fontSize:11}}>✕</button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

    </div>
    {skuModal && <SkuModal form={skuForm} setForm={setSkuForm} onSave={saveSku} onClose={()=>setSkuModal(false)} isEdit={!!editSkuName}/>}
  </>
  );
}
function useReconcile(shipments) {
  return useMemo(()=>{
    const map = {};
    shipments.forEach(s=>s.items.forEach(item=>{
      const k = s.poNumber+"||"+item.product;
      map[k] = (map[k]||0)+(parseFloat(item.qty)||0);
    }));
    return map;
  },[shipments]);
}

// ─── Add PO Modal (full PO creation — header + multi-SKU + vendor payments) ───
function AddPOModal({onSave, onClose, products, vendors, warehouseSettings, locations}) {

  // ── PO Header ─────────────────────────────────────────────────────────────────
  const [poNumber,     setPoNumber]     = useState("");
  const [orderDate,    setOrderDate]    = useState("");
  const [inspDate,     setInspDate]     = useState("");
  const [destination,  setDestination]  = useState("");

  // ── SKU Lines ─────────────────────────────────────────────────────────────────
  const mkLine = () => ({ _id: Date.now() + Math.random(), product:"", sku:"", asin:"", unitPrice:"", qty:"" });
  const [lines, setLines] = useState([mkLine()]);

  const calcEta = (prodObj, iDate, oDate) => {
    const sd = parseFloat(prodObj?.shipDays)||0;
    if(iDate && sd) {
      const d = new Date(iDate+"T00:00:00"); d.setDate(d.getDate()+3+sd); return d.toISOString().split("T")[0];
    }
    if(oDate && prodObj) {
      const lt = (parseFloat(prodObj.prodDays)||0)+sd;
      if(lt) { const d=new Date(oDate+"T00:00:00"); d.setDate(d.getDate()+lt); return d.toISOString().split("T")[0]; }
    }
    return "";
  };

  const setLine = (_id, field, val) => setLines(ls => ls.map(l => {
    if(l._id !== _id) return l;
    const upd = {...l, [field]: val};
    if(field==="product") {
      const p = products.find(p=>p.name===val);
      upd.sku       = p?.sku        ?? l.sku;
      upd.asin      = p?.asin       ?? l.asin;
      upd.unitPrice = p?.pricePerUnit?? l.unitPrice;
    }
    return upd;
  }));

  const addLine   = ()  => setLines(ls => [...ls, mkLine()]);
  const removeLine= (_id) => setLines(ls => ls.length > 1 ? ls.filter(l=>l._id!==_id) : ls);

  // ── Vendor / Payments ─────────────────────────────────────────────────────────
  const mkSlot = (n) => ({
    slotId: "v"+Date.now()+n,
    vendorId: vendors?.[n]?.id || null,
    invoiceUrl: "",
    payments: [
      {id:"a"+n, amount:"", dueDate:"", paid:false, paidDate:"", notes:"Deposit"},
      {id:"b"+n, amount:"", dueDate:"", paid:false, paidDate:"", notes:"Balance"},
    ]
  });
  const [vendorSlots, setVendorSlots] = useState([mkSlot(0)]);

  const updSlot   = (sId, upd)     => setVendorSlots(vs=>vs.map(v=>v.slotId===sId?{...v,...upd}:v));
  const setPayFld = (sId,pid,f,v)  => setVendorSlots(vs=>vs.map(vs2=>vs2.slotId!==sId?vs2:{...vs2,payments:vs2.payments.map(p=>p.id===pid?{...p,[f]:v}:p)}));
  const addPay    = (sId)          => setVendorSlots(vs=>vs.map(v=>v.slotId===sId?{...v,payments:[...v.payments,{id:Date.now().toString(),amount:"",dueDate:"",paid:false,paidDate:"",notes:""}]}:v));
  const remPay    = (sId,pid)      => setVendorSlots(vs=>vs.map(v=>v.slotId===sId?{...v,payments:v.payments.filter(p=>p.id!==pid)}:v));
  const addSlot   = ()             => setVendorSlots(vs=>[...vs, mkSlot(vs.length)]);

  // ── Validation + Save ─────────────────────────────────────────────────────────
  const errors = {
    poNumber:    !poNumber.trim(),
    orderDate:   !orderDate,
    inspDate:    !inspDate,
    destination: !destination,
    lines:       lines.every(l=>!l.product||!parseFloat(l.qty)),
  };
  const hasErrors = Object.values(errors).some(Boolean);

  const handleSave = () => {
    if(errors.poNumber)    { alert("PO Number is required.");    return; }
    if(errors.orderDate)   { alert("Order Date is required.");   return; }
    if(errors.inspDate)    { alert("Inspection Date is required."); return; }
    if(errors.destination) { alert("To Location is required.");  return; }
    const validLines = lines.filter(l=>l.product && parseFloat(l.qty)>0);
    if(!validLines.length) { alert("Add at least one SKU line with a product and quantity."); return; }

    const poLines = validLines.map(l=>{
      const prod = products.find(p=>p.name===l.product);
      const upc  = parseFloat(prod?.qtyPerCarton||prod?.upc)||1;
      const qty  = parseFloat(l.qty)||0;
      const eta  = calcEta(prod, inspDate, orderDate);
      return {
        id: Date.now()+Math.random(), poNumber, orderDate, inspectionDate: inspDate,
        product: l.product, sku: l.sku||prod?.sku||"", asin: l.asin||prod?.asin||"",
        unitPrice: l.unitPrice, qty, cartons: Math.ceil(qty/upc),
        destination, eta, pickupDate:"", notes:""
      };
    });
    const payRec = {
      id: "pay_"+poNumber, poNumber, orderDate,
      vendorSlots: vendorSlots
    };
    onSave(poLines, payRec);
  };

  // ── Derived totals ────────────────────────────────────────────────────────────
  const totUnits  = lines.reduce((s,l)=>s+(parseFloat(l.qty)||0),0);
  const totCartons= lines.reduce((s,l)=>{
    const prod=products.find(p=>p.name===l.product);
    const upc=parseFloat(prod?.qtyPerCarton||prod?.upc)||1;
    return s+Math.ceil((parseFloat(l.qty)||0)/upc);
  },0);
  const totCOGS   = lines.reduce((s,l)=>{
    const prod=products.find(p=>p.name===l.product);
    return s+(parseFloat(prod?.pricePerUnit)||0)*(parseFloat(l.qty)||0);
  },0);

  const SH = {fontSize:10,fontWeight:700,color:"#6b7280",textTransform:"uppercase" as const,letterSpacing:.4,padding:"6px 8px",background:"#0d1117",borderBottom:"1px solid #1e2433",whiteSpace:"nowrap" as const};
  const inpSm = {...S.inp, padding:"5px 8px", fontSize:12, background:"#0d1117"};

  return (
    <div style={{position:"fixed",inset:0,background:"rgba(0,0,0,.85)",display:"flex",alignItems:"center",justifyContent:"center",zIndex:1000,padding:16}}>
      <div style={{background:"#1a2035",border:"1px solid #2d3748",borderRadius:14,width:"min(1060px,98vw)",maxHeight:"95vh",display:"flex",flexDirection:"column",overflow:"hidden"}}>

        {/* Header */}
        <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",padding:"16px 24px",borderBottom:"1px solid #2d3748",flexShrink:0,background:"#111827"}}>
          <div>
            <h2 style={{color:"#f9fafb",fontSize:17,fontWeight:800,margin:0}}>Create New PO</h2>
            <div style={{fontSize:11,color:"#6b7280",marginTop:2}}>Fill in PO details, add SKUs, then attach vendor payment info</div>
          </div>
          <button onClick={onClose} style={{background:"none",border:"none",color:"#6b7280",fontSize:22,cursor:"pointer",lineHeight:1}}>✕</button>
        </div>

        <div style={{overflowY:"auto",flex:1,padding:"20px 24px",display:"flex",flexDirection:"column",gap:24}}>

          {/* ── Section 1: PO Header ─────────────────────────────────────────── */}
          <div>
            <div style={{fontSize:11,fontWeight:700,color:"#3b82f6",textTransform:"uppercase",letterSpacing:.8,marginBottom:12,paddingBottom:6,borderBottom:"1px solid #2d3748"}}>
              PO Information
            </div>
            <div style={{display:"grid",gridTemplateColumns:"1fr 1fr 1fr 1fr",gap:14}}>
              <Field label="PO Number *">
                <input value={poNumber} onChange={e=>setPoNumber(e.target.value)}
                  placeholder="e.g. 20260322-001"
                  style={{...inpSm, borderColor: errors.poNumber && poNumber!==""?"#ef4444":"#2d3748"}}/>
              </Field>
              <Field label="Order Date *">
                <input type="date" value={orderDate} onChange={e=>setOrderDate(e.target.value)}
                  style={{...inpSm, borderColor: errors.orderDate && orderDate!==""?"#ef4444":"#2d3748"}}/>
              </Field>
              <Field label="Inspection Date *">
                <input type="date" value={inspDate} onChange={e=>setInspDate(e.target.value)}
                  style={{...inpSm, borderColor: errors.inspDate && inspDate!==""?"#ef4444":"#2d3748"}}/>
                {inspDate && <div style={{fontSize:10,color:"#6b7280",marginTop:2}}>ETA auto-calculated per SKU</div>}
              </Field>
              <Field label="To Location *">
                <select value={destination} onChange={e=>setDestination(e.target.value)}
                  style={{...inpSm, borderColor: errors.destination && destination!==""?"#ef4444":"#2d3748"}}>
                  <option value="">— Select —</option>
                  <LocationOptions locations={locations} warehouseSettings={warehouseSettings} mode="to"/>
                </select>
              </Field>
            </div>
          </div>

          {/* ── Section 2: SKU Lines ─────────────────────────────────────────── */}
          <div>
            <div style={{display:"flex",alignItems:"center",gap:12,marginBottom:12,paddingBottom:6,borderBottom:"1px solid #2d3748"}}>
              <div style={{fontSize:11,fontWeight:700,color:"#3b82f6",textTransform:"uppercase",letterSpacing:.8}}>
                SKU Lines
              </div>
              <div style={{flex:1}}/>
              {totUnits>0 && <>
                <span style={{fontSize:11,color:"#6b7280"}}>
                  <span style={{color:"#f59e0b",fontWeight:700}}>{totUnits.toLocaleString()}</span> units ·&nbsp;
                  <span style={{color:"#a78bfa",fontWeight:700}}>{totCartons}</span> cartons ·&nbsp;
                  <span style={{color:"#10b981",fontWeight:700}}>{fmtCur(totCOGS)}</span> COGS
                </span>
              </>}
            </div>
            <div style={{overflowX:"auto"}}>
              <table style={{borderCollapse:"collapse",width:"100%",fontSize:12,tableLayout:"fixed"}}>
                <colgroup>
                  <col style={{width:160}}/><col style={{width:150}}/><col style={{width:120}}/><col style={{width:90}}/><col style={{width:85}}/><col style={{width:90}}/><col style={{width:90}}/><col style={{width:36}}/>
                </colgroup>
                <thead><tr>
                  {["Product","Full SKU","ASIN","Unit Price","QTY","Cartons","COGS",""].map(h=>(
                    <th key={h} style={SH}>{h}</th>
                  ))}
                </tr></thead>
                <tbody>
                  {lines.map((l,li)=>{
                    const prod   = products.find(p=>p.name===l.product);
                    const upc    = parseFloat(prod?.qtyPerCarton||prod?.upc)||1;
                    const qty    = parseFloat(l.qty)||0;
                    const cartons= qty>0 ? Math.ceil(qty/upc) : 0;
                    const cogs   = (parseFloat(prod?.pricePerUnit)||0)*qty;
                    const eta    = prod && (inspDate||orderDate) ? calcEta(prod,inspDate,orderDate) : "";
                    return (
                      <tr key={l._id} style={{background:li%2===0?"#0d1117":"#111827"}}>
                        {/* Product */}
                        <td style={{padding:"6px 8px",verticalAlign:"middle"}}>
                          <select value={l.product} onChange={e=>setLine(l._id,"product",e.target.value)}
                            style={{...inpSm,width:"100%",padding:"5px 6px"}}>
                            <option value="">— Select —</option>
                            {products.map(p=><option key={p.name}>{p.name}</option>)}
                          </select>
                          {eta&&<div style={{fontSize:9,color:"#6b7280",marginTop:2}}>ETA: {fmtDate(eta)}</div>}
                        </td>
                        {/* Full SKU */}
                        <td style={{padding:"6px 8px",verticalAlign:"middle"}}>
                          <input value={l.sku} onChange={e=>setLine(l._id,"sku",e.target.value)}
                            placeholder={prod?.sku||"Auto-fill"}
                            style={{...inpSm,width:"100%",fontFamily:"monospace",fontSize:11}}/>
                        </td>
                        {/* ASIN */}
                        <td style={{padding:"6px 8px",verticalAlign:"middle"}}>
                          <input value={l.asin} onChange={e=>setLine(l._id,"asin",e.target.value)}
                            placeholder={prod?.asin||"Auto-fill"}
                            style={{...inpSm,width:"100%",fontFamily:"monospace",fontSize:11}}/>
                        </td>
                        {/* Unit Price */}
                        <td style={{padding:"6px 8px",verticalAlign:"middle"}}>
                          <div style={{position:"relative"}}>
                            <span style={{position:"absolute",left:7,top:"50%",transform:"translateY(-50%)",color:"#6b7280",fontSize:11,pointerEvents:"none"}}>$</span>
                            <input type="number" step="0.01" value={l.unitPrice}
                              onChange={e=>setLine(l._id,"unitPrice",e.target.value)}
                              placeholder={prod?.pricePerUnit||"0.00"}
                              style={{...inpSm,width:"100%",paddingLeft:18,color:"#f59e0b"}}/>
                          </div>
                        </td>
                        {/* QTY */}
                        <td style={{padding:"6px 8px",verticalAlign:"middle"}}>
                          <input type="number" min="0" value={l.qty}
                            onChange={e=>setLine(l._id,"qty",e.target.value)}
                            style={{...inpSm,width:"100%",textAlign:"center",fontWeight:700}}/>
                        </td>
                        {/* Cartons (auto) */}
                        <td style={{padding:"6px 8px",verticalAlign:"middle",textAlign:"center"}}>
                          {cartons>0
                            ? <span style={{color:"#a78bfa",fontWeight:700}}>{cartons}</span>
                            : <span style={{color:"#374151"}}>—</span>}
                          {prod && <div style={{fontSize:9,color:"#374151"}}>÷{upc}/ctn</div>}
                        </td>
                        {/* COGS (auto) */}
                        <td style={{padding:"6px 8px",verticalAlign:"middle",textAlign:"right"}}>
                          {cogs>0
                            ? <span style={{color:"#10b981",fontWeight:600,fontSize:11}}>{fmtCur(cogs)}</span>
                            : <span style={{color:"#374151"}}>—</span>}
                          {prod?.pricePerUnit && <div style={{fontSize:9,color:"#374151"}}>{fmtCur(prod.pricePerUnit)}/u</div>}
                        </td>
                        {/* Remove */}
                        <td style={{padding:"6px 4px",verticalAlign:"middle",textAlign:"center"}}>
                          <button onClick={()=>removeLine(l._id)}
                            style={{background:"none",border:"none",color:lines.length>1?"#4b5563":"#1e2433",cursor:lines.length>1?"pointer":"default",fontSize:16,lineHeight:1,padding:2}}>
                            ✕
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
            <button onClick={addLine}
              style={{marginTop:10,padding:"6px 14px",borderRadius:7,border:"1px dashed #374151",background:"transparent",color:"#6b7280",cursor:"pointer",fontSize:12}}>
              + Add SKU
            </button>
          </div>

          {/* ── Section 3: Vendor & Payments ─────────────────────────────────── */}
          <div>
            <div style={{fontSize:11,fontWeight:700,color:"#3b82f6",textTransform:"uppercase",letterSpacing:.8,marginBottom:12,paddingBottom:6,borderBottom:"1px solid #2d3748"}}>
              Vendor &amp; Payments
              <span style={{fontSize:10,color:"#4b5563",fontWeight:400,textTransform:"none",marginLeft:8}}>optional — can be filled in later on PO Payments tab</span>
            </div>
            {vendorSlots.map((vs,si)=>{
              const vendor = vendors?.find(v=>v.id===vs.vendorId);
              const slotTotal = vs.payments.reduce((s,p)=>s+(parseFloat(p.amount)||0),0);
              return (
                <div key={vs.slotId} style={{background:"#0d1117",border:"1px solid #1e2433",borderRadius:10,padding:"14px 16px",marginBottom:12}}>
                  <div style={{display:"flex",alignItems:"center",gap:10,marginBottom:10,flexWrap:"wrap"}}>
                    <span style={{fontSize:11,fontWeight:700,color:"#3b82f6",textTransform:"uppercase"}}>Vendor {si+1}</span>
                    <select value={vs.vendorId||""} onChange={e=>updSlot(vs.slotId,{vendorId:e.target.value?Number(e.target.value):null})}
                      style={{...inpSm,width:220}}>
                      <option value="">— Select Vendor —</option>
                      {vendors?.map(v=><option key={v.id} value={v.id}>{v.businessName}</option>)}
                    </select>
                    {vendor?.pointOfContact&&<span style={{fontSize:11,color:"#6b7280"}}>/ {vendor.pointOfContact}</span>}
                    <div style={{flex:1}}/>
                    {slotTotal>0&&<span style={{fontSize:13,color:"#f59e0b",fontWeight:700}}>{fmtCur(slotTotal)}</span>}
                  </div>
                  {/* Invoice URL */}
                  <div style={{display:"flex",gap:8,alignItems:"center",marginBottom:10,padding:"7px 10px",background:"#080c14",borderRadius:7,border:"1px solid #1e2433"}}>
                    <span style={{fontSize:11,color:"#6b7280",fontWeight:600,whiteSpace:"nowrap"}}>📎 Invoice:</span>
                    <input value={vs.invoiceUrl||""} onChange={e=>updSlot(vs.slotId,{invoiceUrl:e.target.value})}
                      placeholder="https://drive.google.com/…"
                      style={{...inpSm,flex:1,background:"#0d1117"}}/>
                    {vs.invoiceUrl&&<a href={vs.invoiceUrl} target="_blank" rel="noopener noreferrer"
                      style={{padding:"5px 12px",borderRadius:6,background:"#1e3a5f",color:"#60a5fa",fontSize:12,fontWeight:700,textDecoration:"none",whiteSpace:"nowrap"}}>Open ↗</a>}
                  </div>
                  {/* Payment rows */}
                  <div style={{display:"grid",gridTemplateColumns:"1fr 110px 130px 130px 36px",gap:5,padding:"4px 0",marginBottom:4}}>
                    {["Description","Amount","Due Date","Paid Date",""].map(h=><div key={h} style={{fontSize:10,fontWeight:700,color:"#4b5563",textTransform:"uppercase"}}>{h}</div>)}
                  </div>
                  {vs.payments.map((p,pi)=>(
                    <div key={p.id} style={{display:"grid",gridTemplateColumns:"1fr 110px 130px 130px 36px",gap:5,alignItems:"center",padding:"5px 4px",background:pi%2===0?"#111827":"transparent",borderRadius:5,marginBottom:2}}>
                      <input value={p.notes} onChange={e=>setPayFld(vs.slotId,p.id,"notes",e.target.value)}
                        placeholder="e.g. 30% deposit" style={{...inpSm,background:"#0d1117"}}/>
                      <div style={{position:"relative"}}>
                        <span style={{position:"absolute",left:7,top:"50%",transform:"translateY(-50%)",color:"#6b7280",fontSize:11,pointerEvents:"none"}}>$</span>
                        <input type="number" step="0.01" value={p.amount} onChange={e=>setPayFld(vs.slotId,p.id,"amount",e.target.value)}
                          placeholder="0.00" style={{...inpSm,paddingLeft:18,background:"#0d1117",color:"#f59e0b",fontWeight:700}}/>
                      </div>
                      <input type="date" value={p.dueDate} onChange={e=>setPayFld(vs.slotId,p.id,"dueDate",e.target.value)}
                        style={{...inpSm,background:"#0d1117"}}/>
                      <input type="date" value={p.paidDate} onChange={e=>setPayFld(vs.slotId,p.id,"paidDate",e.target.value)}
                        style={{...inpSm,background:"#0d1117",opacity:.5}} placeholder="—"/>
                      {vs.payments.length>1
                        ? <button onClick={()=>remPay(vs.slotId,p.id)} style={{background:"none",border:"none",color:"#4b5563",cursor:"pointer",fontSize:14,padding:2}}>✕</button>
                        : <div/>}
                    </div>
                  ))}
                  <button onClick={()=>addPay(vs.slotId)}
                    style={{marginTop:6,padding:"4px 12px",borderRadius:6,border:"1px dashed #374151",background:"transparent",color:"#6b7280",cursor:"pointer",fontSize:11}}>
                    + Add Payment
                  </button>
                </div>
              );
            })}
            <button onClick={addSlot}
              style={{padding:"7px 14px",borderRadius:7,border:"1px dashed #374151",background:"transparent",color:"#6b7280",cursor:"pointer",fontSize:12}}>
              + Add Vendor
            </button>
          </div>

        </div>{/* /scroll area */}

        {/* Footer */}
        <div style={{padding:"14px 24px",borderTop:"1px solid #2d3748",background:"#111827",flexShrink:0,display:"flex",gap:10,justifyContent:"flex-end",alignItems:"center"}}>
          {hasErrors && <span style={{fontSize:11,color:"#ef4444",marginRight:"auto"}}>
            {errors.poNumber?"PO Number required":errors.orderDate?"Order Date required":errors.inspDate?"Inspection Date required":errors.destination?"To Location required":"Add at least one SKU with a quantity"}
          </span>}
          <button onClick={onClose} style={{padding:"9px 20px",borderRadius:7,border:"1px solid #374151",background:"transparent",color:"#9ca3af",cursor:"pointer"}}>Cancel</button>
          <button onClick={handleSave} style={{padding:"9px 28px",borderRadius:7,border:"none",background:"#3b82f6",color:"#fff",fontWeight:700,cursor:"pointer",fontSize:13}}>
            Create PO
          </button>
        </div>
      </div>
    </div>
  );
}

function POList({pos,setPos,products,shipments,poPayments,setPoPayments,vendors,warehouseSettings,locations}) {
  const [expanded,setExpanded] = useState({});
  const [modal,setModal] = useState(false);
  const [editId,setEditId] = useState(null);
  const [form,setForm] = useState(EMPTY_PO);
  const [filter,setFilter] = useState("");
  const [poStatus,setPoStatus] = useState("all");
  const [poSort,setPoSort] = useState({field:"eta",dir:"asc"});
  const [poGroupEdit,setPoGroupEdit] = useState(null); // {poNumber, orderDate}
  const [addPoModal,setAddPoModal] = useState(false);
  const reconcile = useReconcile(shipments);

  const groups = useMemo(()=>{
    let g = computeGroups(pos);
    // text search
    if(filter) {
      const q = filter.toLowerCase();
      g = g.map(gr=>({...gr,lines:gr.lines.filter(l=>Object.values(l).some(v=>String(v||"").toLowerCase().includes(q)))})).filter(gr=>gr.lines.length>0||gr.poNumber.toLowerCase().includes(q));
    }
    // status filter
    if(poStatus!=="all") {
      g = g.filter(gr=>{
        const active = gr.lines.some(l=>l.include);
        return poStatus==="active" ? active : !active;
      });
    }
    // sort
    g = [...g].sort((a,b)=>{
      let va, vb;
      if(poSort.field==="totUnits") { va=a.lines.reduce((s,l)=>s+(parseFloat(l.qty)||0),0); vb=b.lines.reduce((s,l)=>s+(parseFloat(l.qty)||0),0); }
      else if(poSort.field==="totVal") { va=a.lines.reduce((s,l)=>s+(parseFloat(l.qty)||0)*(parseFloat(l.unitPrice)||0),0); vb=b.lines.reduce((s,l)=>s+(parseFloat(l.qty)||0)*(parseFloat(l.unitPrice)||0),0); }
      else if(poSort.field==="eta") { va=a.lines.map(l=>l.eta).filter(Boolean).sort()[0]||""; vb=b.lines.map(l=>l.eta).filter(Boolean).sort()[0]||""; }
      else { va=a[poSort.field]||""; vb=b[poSort.field]||""; }
      const cmp = typeof va==="number"&&typeof vb==="number" ? va-vb : String(va).localeCompare(String(vb));
      return poSort.dir==="desc" ? -cmp : cmp;
    });
    return g;
  },[pos,filter,poStatus,poSort]);

  const toggle = po => setExpanded(e=>({...e,[po]:!e[po]}));
  const openAdd = (poNumber,orderDate) => { setEditId(null); setForm({...EMPTY_PO,poNumber:poNumber||"",orderDate:orderDate||""}); setModal(true); };
  const openEdit = line => {
    const prod = products.find(p=>p.name===line.product);
    setEditId(line.id);
    setForm({orderDate:line.orderDate||"",poNumber:line.poNumber||"",product:line.product||"",sku:line.sku||prod?.sku||"",asin:line.asin||prod?.asin||"",qty:line.qty||"",unitPrice:line.unitPrice||prod?.pricePerUnit||"",cartons:line.cartons||"",inspectionDate:line.inspectionDate||"",pickupDate:line.pickupDate||"",eta:line.eta||"",destination:line.destination||"",notes:line.notes||""});
    setModal(true);
  };
  const savePO = () => { if(!form.destination){alert("Please select a destination warehouse (A2BE or A2BW).");return;} if(editId) setPos(p=>p.map(x=>x.id===editId?{...x,...form}:x)); else setPos(p=>[...p,{...form,id:Date.now()}]); setModal(false); };
  const delLine = id => { if(window.confirm("Remove this SKU line?")) setPos(p=>p.filter(x=>x.id!==id)); };
  const delGroup = poNum => { if(window.confirm("Delete entire PO "+poNum+"?")) setPos(p=>p.filter(x=>x.poNumber!==poNum)); };
  const ships = poNum => shipments.filter(s=>s.poNumber===poNum).length;
  const [shipmentPopup, setShipmentPopup] = useState(null); // poNumber string
  // PO group-level edit (PO Number rename + Order Date)
  const savePoGroup = () => {
    if(!poGroupEdit) return;
    const {origPoNumber, poNumber, orderDate} = poGroupEdit;
    setPos(p=>p.map(x=>x.poNumber===origPoNumber?{...x,poNumber,orderDate}:x));
    setPoGroupEdit(null);
  };

  return (
    <div style={{display:"flex",flexDirection:"column",height:"100%"}}>
      <div style={{display:"flex",gap:10,padding:"12px 18px",alignItems:"center",background:"#111827",borderBottom:"1px solid #1e2433",flexShrink:0,flexWrap:"wrap"}}>
        <input value={filter} onChange={e=>setFilter(e.target.value)} placeholder="Search POs, products, SKUs…" style={{...S.inp,width:220,background:"#1a2035",padding:"5px 10px",fontSize:12}}/>
        <select value={poStatus} onChange={e=>setPoStatus(e.target.value)} style={{...S.inp,width:130,padding:"5px 10px",fontSize:12}}>
          <option value="all">All POs</option>
          <option value="active">Active</option>
          <option value="expired">Expired</option>
        </select>
        <select value={poSort.field+":"+poSort.dir} onChange={e=>{const[f,d]=e.target.value.split(":");setPoSort({field:f,dir:d});}} style={{...S.inp,width:180,padding:"5px 10px",fontSize:12}}>
          <option value="orderDate:desc">Order Date (newest)</option>
          <option value="orderDate:asc">Order Date (oldest)</option>
          <option value="poNumber:asc">PO Number A→Z</option>
          <option value="poNumber:desc">PO Number Z→A</option>
          <option value="totUnits:desc">Units (high→low)</option>
          <option value="totUnits:asc">Units (low→high)</option>
          <option value="totVal:desc">Value (high→low)</option>
          <option value="totVal:asc">Value (low→high)</option>
          <option value="eta:asc">ETA (soonest)</option>
          <option value="eta:desc">ETA (latest)</option>
        </select>
        {(filter||poStatus!=="all")&&<button onClick={()=>{setFilter("");setPoStatus("all");}} style={{padding:"5px 10px",borderRadius:6,border:"1px solid #374151",background:"transparent",color:"#9ca3af",cursor:"pointer",fontSize:11}}>Clear</button>}
        <span style={{color:"#6b7280",fontSize:13}}>{groups.length} POs · {pos.length} lines</span>
        <div style={{flex:1}}/>
        <button onClick={()=>{
          // Build reconcile map inline (same as useReconcile)
          const recMap = {};
          shipments.forEach(s=>s.items.forEach(item=>{
            const k = s.poNumber+"||"+item.product;
            recMap[k] = (recMap[k]||0)+(parseFloat(item.qty)||0);
          }));
          const hdr = ["PO Number","Product","SKU","ASIN","QTY","Unit Price","COGS","Cartons","PO Value","Dest","Order Date","Inspection Date","ETA to WH","Shipment %","Notes"];
          const rows = [];
          groups.forEach(grp=>{
            grp.lines.forEach(line=>{
              const prod = products?.find(p=>p.name===line.product);
              const asin = line.asin||prod?.asin||"";
              const sku  = line.sku||prod?.sku||"";
              const cost = parseFloat(line.unitPrice)||parseFloat(prod?.pricePerUnit)||0;
              const qty  = parseFloat(line.qty)||0;
              const cogs = cost * qty;
              const poVal = qty * (parseFloat(line.unitPrice)||0);
              const allocated = recMap[line.poNumber+"||"+line.product]||0;
              const shipPct = qty>0 ? Math.round(allocated/qty*100)+"%" : "—";
              rows.push([
                grp.poNumber,
                line.product,
                sku,
                asin,
                qty,
                cost||"",
                cogs||"",
                line.cartons||"",
                poVal||"",
                line.destination||"",
                line.orderDate||"",
                line.inspectionDate||"",
                line.eta||"",
                shipPct,
                line.notes||"",
              ]);
            });
          });
          const csv = [hdr,...rows].map(r=>r.map(v=>`"${String(v).replace(/"/g,'""')}"`).join(",")).join("\n");
          const a = document.createElement("a");
          a.href = "data:text/csv,"+encodeURIComponent(csv);
          a.download = `po-list-${TODAY.toISOString().split("T")[0]}.csv`;
          a.click();
        }} style={{padding:"6px 14px",borderRadius:7,border:"1px solid #374151",background:"transparent",color:"#9ca3af",cursor:"pointer",fontSize:12,fontWeight:600}}>
          ⬇ Export CSV
        </button>
        <button onClick={()=>setAddPoModal(true)} style={{padding:"8px 18px",borderRadius:7,border:"none",background:"#3b82f6",color:"#fff",fontWeight:700,cursor:"pointer",fontSize:13}}>+ Add PO</button>
      </div>
      <div style={{overflowY:"auto",flex:1}}>
        {groups.map(grp=>{
          const totUnits = grp.lines.reduce((s,l)=>s+(parseFloat(l.qty)||0),0);
          const totVal   = grp.lines.reduce((s,l)=>s+(parseFloat(l.qty)||0)*(parseFloat(l.unitPrice)||0),0);
          const etas     = grp.lines.map(l=>l.eta).filter(Boolean).sort();
          const active   = grp.lines.some(l=>l.include);
          const isOpen   = expanded[grp.poNumber];
          const shpCount = ships(grp.poNumber);
          return (
            <div key={grp.poNumber} style={{borderBottom:"1px solid #1e2433"}}>
              <div onClick={()=>toggle(grp.poNumber)}
                   style={{display:"flex",alignItems:"center",gap:12,padding:"12px 18px",background:"#111827",cursor:"pointer",userSelect:"none"}}
                   onMouseEnter={e=>e.currentTarget.style.background="#1a2035"}
                   onMouseLeave={e=>e.currentTarget.style.background="#111827"}>
                <span style={{color:"#4b5563",fontSize:14,display:"inline-block",transform:isOpen?"rotate(90deg)":"rotate(0deg)",transition:"transform .2s"}}>▶</span>
                <div style={{flex:"0 0 160px"}}>
                  <div style={{color:"#f9fafb",fontWeight:700,fontSize:14}}>{grp.poNumber}</div>
                  <div style={{color:"#6b7280",fontSize:11}}>{fmtDate(grp.orderDate)}</div>
                </div>
                <div style={{flex:"0 0 70px",textAlign:"center"}}>
                  <div style={{color:"#9ca3af",fontSize:11}}>SKUs</div>
                  <div style={{color:"#e5e7eb",fontWeight:700}}>{grp.lines.length}</div>
                </div>
                {/* SKU list — sorted by velocity */}
                <div style={{flex:"0 0 300px"}}>
                  <div style={{color:"#9ca3af",fontSize:11,marginBottom:3}}>Products</div>
                  <div style={{display:"flex",flexWrap:"wrap",gap:3}}>
                    {[...grp.lines].sort((a,b)=>{
                      const va = products?.find(p=>p.name===a.product);
                      const vb = products?.find(p=>p.name===b.product);
                      const va2 = va&&Array.isArray(va.vel)?getVel(va.vel,TODAY.toISOString().split("T")[0]):0;
                      const vb2 = vb&&Array.isArray(vb.vel)?getVel(vb.vel,TODAY.toISOString().split("T")[0]):0;
                      return vb2-va2;
                    }).map((line,li)=>(
                      <span key={li} style={{fontSize:10,padding:"1px 7px",borderRadius:10,background:"#1e293b",color:"#93c5fd",whiteSpace:"nowrap",maxWidth:120,overflow:"hidden",textOverflow:"ellipsis"}} title={line.product}>
                        {line.product}
                      </span>
                    ))}
                  </div>
                </div>
                <div style={{flex:"0 0 110px",textAlign:"center"}}>
                  <div style={{color:"#9ca3af",fontSize:11}}>Total Units</div>
                  <div style={{color:"#f59e0b",fontWeight:700}}>{fmtNum(totUnits)}</div>
                </div>
                <div style={{flex:"0 0 120px",textAlign:"center"}}>
                  <div style={{color:"#9ca3af",fontSize:11}}>Total Value</div>
                  <div style={{color:"#10b981",fontWeight:700}}>{totVal>0?fmtCur(totVal):"—"}</div>
                </div>
                <div style={{flex:"0 0 100px",textAlign:"center"}}>
                  <div style={{color:"#9ca3af",fontSize:11}}>Destination</div>
                  {(()=>{
                    const dests=[...new Set(grp.lines.map(l=>l.destination).filter(Boolean))];
                    return dests.length?dests.map(d=>(
                      <span key={d} style={{display:"inline-block",margin:"2px 2px",padding:"2px 8px",borderRadius:10,fontSize:11,fontWeight:700,
                        background:d===(warehouseSettings?.east?.name||"A2BE")?WH_COLOR_BG.east:WH_COLOR_BG.west,
                        color:d===(warehouseSettings?.east?.name||"A2BE")?WH_COLOR.east:WH_COLOR.west}}>
                        {d}
                      </span>
                    )):<span style={{color:"#4b5563",fontSize:11}}>—</span>;
                  })()}
                </div>
                <div style={{flex:"0 0 200px",textAlign:"center"}}>
                  <div style={{color:"#9ca3af",fontSize:11}}>ETA Range</div>
                  <div style={{color:"#93c5fd",fontWeight:600,fontSize:12}}>{etas.length?(fmtDate(etas[0])+(etas.length>1?" → "+fmtDate(etas[etas.length-1]):"")):"—"}</div>
                </div>
                <div style={{flex:"0 0 90px",textAlign:"center"}}>
                  <div style={{color:"#9ca3af",fontSize:11}}>Lead Time</div>
                  {(()=>{
                    const inspDates = grp.lines.map(l=>l.inspectionDate).filter(Boolean).sort();
                    const latestInsp = inspDates[inspDates.length-1];
                    if(latestInsp && grp.orderDate) {
                      const days = Math.round((parseD(latestInsp)-parseD(grp.orderDate))/86400000);
                      const color = days<=60?"#10b981":days<=90?"#f59e0b":"#ef4444";
                      return <div><div style={{color,fontWeight:700,fontSize:13}}>{days}d</div><div style={{fontSize:9,color:"#4b5563"}}>order→insp</div></div>;
                    }
                    // No inspection date — show standard lead time from product settings
                    const firstProd = products?.find(p=>p.name===grp.lines[0]?.product);
                    const stdLt = firstProd ? (parseFloat(firstProd.prodDays)||0)+(parseFloat(firstProd.shipDays)||0) : null;
                    if(!stdLt) return <div style={{color:"#4b5563",fontWeight:700}}>—</div>;
                    return <div><div style={{color:"#4b5563",fontWeight:700,fontSize:13}}>{stdLt}d</div><div style={{fontSize:9,color:"#374151"}}>std LT est</div></div>;
                  })()}
                </div>
                <div style={{flex:"0 0 100px",textAlign:"center"}}>
                  <div style={{color:"#9ca3af",fontSize:11}}>Shipments</div>
                  {shpCount>0 ? (
                    <button onClick={e=>{e.stopPropagation();setShipmentPopup(grp.poNumber);}}
                      style={{background:"none",border:"none",cursor:"pointer",color:"#a78bfa",fontWeight:700,fontSize:13,padding:"2px 6px",borderRadius:5,textDecoration:"underline",textDecorationStyle:"dotted"}}>
                      {shpCount} linked
                    </button>
                  ) : (
                    <div style={{color:"#4b5563",fontWeight:700}}>None</div>
                  )}
                </div>
                <div style={{flex:"0 0 120px",textAlign:"center"}}>
                  <div style={{color:"#9ca3af",fontSize:11}}>Vendors</div>
                  {(()=>{
                    const payRec=poPayments?.find(r=>r.poNumber===grp.poNumber);
                    // If a real record exists with vendor IDs, use it
                    if(payRec&&payRec.vendorSlots.some(vs=>vs.vendorId)) {
                      return payRec.vendorSlots.filter(vs=>vs.vendorId).map(vs=>{
                        const v=vendors?.find(vv=>vv.id===vs.vendorId);
                        if(!v) return null;
                        const paid=vs.payments.reduce((s,p)=>s+(p.paid?parseFloat(p.amount)||0:0),0);
                        const total=vs.payments.reduce((s,p)=>s+(parseFloat(p.amount)||0),0);
                        return (
                          <div key={vs.slotId} style={{fontSize:10,color:"#a78bfa",fontWeight:600}}>
                            {v.businessName}
                            {total>0&&<span style={{color:paid>=total?"#10b981":"#6b7280",fontWeight:400,marginLeft:4}}>
                              {fmtCur(paid)}/{fmtCur(total)}
                            </span>}
                          </div>
                        );
                      });
                    }
                    // Fallback — show default vendors from vendor list (record not yet saved)
                    if(!vendors||vendors.length===0) return <span style={{color:"#4b5563",fontSize:11}}>—</span>;
                    return vendors.slice(0,2).map(v=>(
                      <div key={v.id} style={{fontSize:10,color:"#a78bfa",fontWeight:600,opacity:.7}}>
                        {v.businessName}
                      </div>
                    ));
                  })()}
                </div>
                <div style={{flex:"0 0 70px",textAlign:"center"}}>
                  <span style={{padding:"3px 10px",borderRadius:12,fontSize:11,fontWeight:700,background:active?"#064e3b":"#1f2937",color:active?"#6ee7b7":"#4b5563"}}>{active?"Active":"Expired"}</span>
                </div>
                <div style={{marginLeft:"auto",display:"flex",gap:8}} onClick={e=>e.stopPropagation()}>
                  <button onClick={()=>setPoGroupEdit({origPoNumber:grp.poNumber,poNumber:grp.poNumber,orderDate:grp.orderDate})} style={{background:"none",border:"1px solid #374151",borderRadius:5,color:"#a78bfa",cursor:"pointer",padding:"4px 10px",fontSize:11}}>Edit PO</button>
                  <button onClick={()=>openAdd(grp.poNumber,grp.orderDate)} style={{background:"none",border:"1px solid #374151",borderRadius:5,color:"#60a5fa",cursor:"pointer",padding:"4px 10px",fontSize:11}}>+ SKU</button>
                  <button onClick={()=>delGroup(grp.poNumber)} style={{background:"none",border:"1px solid #374151",borderRadius:5,color:"#f87171",cursor:"pointer",padding:"4px 10px",fontSize:11}}>Delete PO</button>
                </div>
              </div>

              {isOpen && (
                <div style={{background:"#0a0f1a",borderTop:"1px solid #1e2433"}}>
                  <table style={{borderCollapse:"collapse",width:"100%",fontSize:12}}>
                    <thead><tr style={{background:"#0d1117"}}>
                      {["Product","SKU","ASIN","QTY","Unit Price","COGS","Cartons","PO Value","Dest","Order Date","Inspection","ETA to WH","Include?","Shipment %","Notes",""].map(h=>(
                        <th key={h} style={{...S.th,background:"#0d1117",fontSize:10,minWidth:90}}>{h}</th>
                      ))}
                    </tr></thead>
                    <tbody>
                      {grp.lines.map((line,li)=>(
                        <tr key={line.id} style={{background:li%2===0?"#0a0f1a":"#0d1117"}}
                            onMouseEnter={e=>e.currentTarget.style.background="#111827"}
                            onMouseLeave={e=>e.currentTarget.style.background=li%2===0?"#0a0f1a":"#0d1117"}>
                          <td style={{...S.td,fontWeight:600,color:"#e5e7eb",paddingLeft:28}}>↳ {line.product}</td>
                          <td style={{...S.td,color:"#9ca3af"}}>{line.sku||"—"}</td>
                          <td style={{...S.td,color:"#6b7280"}}>{(()=>{ const prod=products?.find(p=>p.name===line.product); return line.asin||prod?.asin||"—"; })()}</td>
                          <td style={{...S.td,color:"#f59e0b",fontWeight:700}}>{fmtNum(line.qty)}</td>
                          <td style={S.td}>{line.unitPrice>0?fmtCur(line.unitPrice):"—"}</td>
                          <td style={{...S.td}}>
                            {(()=>{
                              const prod = products?.find(p=>p.name===line.product);
                              // Use PO unit price if set; fall back to product catalog price
                              const cost = parseFloat(line.unitPrice)||parseFloat(prod?.pricePerUnit)||0;
                              const qty  = parseFloat(line.qty)||0;
                              if(!cost) return <span style={{color:"#4b5563",fontSize:11}}>no cost set</span>;
                              const cogs = cost * qty;
                              const usingDefault = !parseFloat(line.unitPrice) && parseFloat(prod?.pricePerUnit)>0;
                              return (
                                <div>
                                  <div style={{color:"#a78bfa",fontWeight:700,fontSize:12}}>{fmtCur(cogs)}</div>
                                  <div style={{fontSize:10,color:"#4b5563"}}>{fmtCur(cost)}/unit{usingDefault?" (catalog)":""}</div>
                                </div>
                              );
                            })()}
                          </td>
                          <td style={S.td}>{fmtNum(line.cartons)}</td>
                          <td style={{...S.td,color:"#10b981"}}>{line.totalValue>0?fmtCur(line.totalValue):"—"}</td>
                          <td style={S.td}>
                            {line.destination
                              ? <span style={{padding:"2px 7px",borderRadius:8,fontSize:10,fontWeight:700,
                                  background:line.destination==="A2BE"||line.destination===(warehouseSettings?.east?.name||"A2BE")?WH_COLOR_BG.east:WH_COLOR_BG.west,
                                  color:line.destination==="A2BE"||line.destination===(warehouseSettings?.east?.name||"A2BE")?WH_COLOR.east:WH_COLOR.west}}>
                                  {line.destination}
                                </span>
                              : <span style={{color:"#ef4444",fontSize:10,fontWeight:700}}>⚠ None</span>}
                          </td>
                          <td style={S.td}>{fmtDate(line.orderDate)}</td>
                          <td style={{...S.td,color:"#a78bfa"}}>{fmtDate(line.inspectionDate)}</td>
                          <td style={{...S.td,color:"#93c5fd",fontWeight:600}}>{(()=>{
                            if(line.eta) return fmtDate(line.eta);
                            const prod = products?.find(p=>p.name===line.product);
                            const shipDays = parseFloat(prod?.shipDays)||0;
                            // Priority 1: inspectionDate + 3 + shipDays
                            if(line.inspectionDate && shipDays) {
                              const d=new Date(line.inspectionDate+"T00:00:00"); d.setDate(d.getDate()+3+shipDays);
                              return <span title={"Insp + 3d + "+shipDays+"d ship"}>{fmtDate(d.toISOString().split("T")[0])} <span style={{fontSize:9,color:"#06b6d4"}}>insp+ship</span></span>;
                            }
                            // Fallback: orderDate + full LT
                            if(prod && line.orderDate) {
                              const lt=(parseFloat(prod.prodDays)||0)+shipDays;
                              if(lt) {
                                const d=new Date(line.orderDate+"T00:00:00"); d.setDate(d.getDate()+lt);
                                return <span title={"Order + "+lt+"d lead time"}>{fmtDate(d.toISOString().split("T")[0])} <span style={{fontSize:9,color:"#4b5563"}}>est</span></span>;
                              }
                            }
                            return "—";
                          })()}</td>
                          <td style={S.td}>
                            <span style={{padding:"2px 8px",borderRadius:12,fontSize:11,fontWeight:700,background:line.include?"#064e3b":"#1f2937",color:line.include?"#6ee7b7":"#4b5563"}}>{line.include?"YES":"NO"}</span>
                          </td>
                          <td style={S.td}>{(()=>{
                            const ordered = parseFloat(line.qty)||0;
                            const allocated = reconcile[line.poNumber+"||"+line.product]||0;
                            if(ordered===0) return <span style={{color:"#4b5563"}}>—</span>;
                            const pct = Math.round(allocated/ordered*100);
                            const clr = pct>100?"#ef4444":pct===100?"#10b981":"#f59e0b";
                            return (
                              <div style={{display:"flex",alignItems:"center",gap:6}}>
                                <div style={{width:48,height:6,background:"#1e2433",borderRadius:3,overflow:"hidden"}}>
                                  <div style={{height:"100%",width:Math.min(pct,100)+"%",background:clr,borderRadius:3}}/>
                                </div>
                                <span style={{color:clr,fontWeight:700,fontSize:12}}>{pct}%</span>
                              </div>
                            );
                          })()}</td>
                          <td style={{...S.td,color:"#6b7280",maxWidth:140,overflow:"hidden",textOverflow:"ellipsis"}}>{line.notes||""}</td>
                          <td style={S.td}>
                            <button onClick={()=>openEdit(line)} style={{background:"none",border:"1px solid #374151",borderRadius:5,color:"#60a5fa",cursor:"pointer",padding:"3px 8px",fontSize:11,marginRight:4}}>Edit</button>
                            <button onClick={()=>delLine(line.id)} style={{background:"none",border:"1px solid #374151",borderRadius:5,color:"#f87171",cursor:"pointer",padding:"3px 8px",fontSize:11}}>x</button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                    <tfoot>
                      {/* PO Total vs COGS Reconciliation */}
                      {(()=>{
                        const poPayRec = poPayments?.find(r=>r.poNumber===grp.poNumber);
                        const payTotal = poPayRec ? poPayRec.vendorSlots.reduce((s,vs)=>s+vs.payments.reduce((t,p)=>t+(parseFloat(p.amount)||0),0),0) : 0;
                        const cogsTotal = grp.lines.reduce((s,l)=>{const pr=products?.find(p=>p.name===l.product);const cost=parseFloat(l.unitPrice)||parseFloat(pr?.pricePerUnit)||0;return s+cost*(parseFloat(l.qty)||0);},0);
                        const diff = payTotal>0 && cogsTotal>0 ? payTotal - cogsTotal : null;
                        if(diff===null) return null;
                        const ok = Math.abs(diff)<1;
                        return (
                          <tr style={{background:ok?"#051a0a":"#1a0808",borderTop:"1px solid "+(ok?"#064e3b":"#7f1d1d")}}>
                            <td colSpan={7} style={{...S.td,paddingLeft:28,fontSize:11}}>
                              <span style={{color:"#6b7280",fontWeight:600}}>Payment Terms Total: </span>
                              <span style={{color:"#f59e0b",fontWeight:700}}>{fmtCur(payTotal)}</span>
                              <span style={{color:"#4b5563",margin:"0 8px"}}>vs</span>
                              <span style={{color:"#6b7280",fontWeight:600}}>COGS: </span>
                              <span style={{color:"#a78bfa",fontWeight:700}}>{fmtCur(cogsTotal)}</span>
                              <span style={{marginLeft:12,padding:"1px 8px",borderRadius:8,fontSize:11,fontWeight:700,
                                background:ok?"#064e3b":"#7f1d1d",color:ok?"#6ee7b7":"#fca5a5"}}>
                                {ok?"✓ Match":`⚠ Off by ${fmtCur(Math.abs(diff))} — check PO or COGS`}
                              </span>
                            </td>
                            <td colSpan={8} style={S.td}/>
                          </tr>
                        );
                      })()}
                      <tr style={{background:"#080d17",borderTop:"2px solid #2d3748"}}>
                        <td colSpan={3} style={{...S.td,paddingLeft:28,fontWeight:700,color:"#6b7280",fontSize:11,textTransform:"uppercase",letterSpacing:.4}}>PO Totals</td>
                        <td style={{...S.td,color:"#f59e0b",fontWeight:700}}>{fmtNum(grp.lines.reduce((s,l)=>s+(parseFloat(l.qty)||0),0))}</td>
                        <td style={S.td}/>
                        <td style={S.td}>{(()=>{
                          const totalCogs = grp.lines.reduce((s,l)=>{
                            const prod = products?.find(p=>p.name===l.product);
                            return s+(parseFloat(prod?.pricePerUnit)||0)*(parseFloat(l.qty)||0);
                          },0);
                          const poVal = grp.lines.reduce((s,l)=>(s+(parseFloat(l.qty)||0)*(parseFloat(l.unitPrice)||0)),0);
                          const diff = poVal>0 ? poVal-totalCogs : null;
                          const allHaveCost = grp.lines.every(l=>{const p=products?.find(pr=>pr.name===l.product);return parseFloat(p?.pricePerUnit)>0;});
                          return (
                            <div>
                              <div style={{color:"#a78bfa",fontWeight:700,fontSize:12}}>{totalCogs>0?fmtCur(totalCogs):"—"}</div>
                              {!allHaveCost&&<div style={{fontSize:9,color:"#ef4444",marginTop:1}}>⚠ missing costs</div>}
                              {diff!==null&&totalCogs>0&&<div style={{fontSize:10,color:Math.abs(diff)<0.01?"#10b981":diff>0?"#f59e0b":"#ef4444",marginTop:1}}>
                                {diff>=0?"+":""}{fmtCur(diff)} vs PO
                              </div>}
                            </div>
                          );
                        })()}</td>
                        <td style={S.td}>{fmtNum(grp.lines.reduce((s,l)=>s+(parseFloat(l.cartons)||0),0))}</td>
                        <td style={{...S.td,color:"#10b981",fontWeight:700}}>{(()=>{const v=grp.lines.reduce((s,l)=>s+(parseFloat(l.qty)||0)*(parseFloat(l.unitPrice)||0),0);return v>0?fmtCur(v):"—";})()}</td>
                        <td colSpan={8} style={S.td}/>
                      </tr>
                    </tfoot>
                  </table>
                </div>
              )}
            </div>
          );
        })}
      </div>
      {addPoModal && (
        <AddPOModal
          onClose={()=>setAddPoModal(false)}
          onSave={(poLines, payRec)=>{
            setPos(p=>[...p,...poLines]);
            setPoPayments(prev=>{
              const exists = prev.find(r=>r.poNumber===payRec.poNumber);
              if(exists) return prev;
              return [...prev, payRec];
            });
            setAddPoModal(false);
          }}
          products={products}
          vendors={vendors}
          warehouseSettings={warehouseSettings}
          locations={locations}
        />
      )}
      {modal && <POModal form={form} setForm={setForm} onSave={savePO} onClose={()=>setModal(false)} isEdit={!!editId} products={products} warehouseSettings={warehouseSettings} locations={locations}/>}
      {shipmentPopup && (()=>{
        const linked = shipments.filter(s=>s.poNumber===shipmentPopup).sort((a,b)=>a.etaWarehouse<b.etaWarehouse?-1:1);
        return (
          <div style={{position:"fixed",inset:0,background:"rgba(0,0,0,.75)",display:"flex",alignItems:"center",justifyContent:"center",zIndex:1000,padding:20}}
               onClick={()=>setShipmentPopup(null)}>
            <div style={{background:"#1a2035",border:"1px solid #2d3748",borderRadius:12,padding:0,width:820,maxHeight:"85vh",display:"flex",flexDirection:"column",overflow:"hidden"}}
                 onClick={e=>e.stopPropagation()}>
              {/* header */}
              <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",padding:"18px 24px",borderBottom:"1px solid #2d3748",flexShrink:0}}>
                <div>
                  <h2 style={{color:"#f9fafb",fontSize:16,fontWeight:700,margin:0}}>Linked Shipments</h2>
                  <div style={{color:"#6b7280",fontSize:12,marginTop:3}}>
                    PO <span style={{color:"#93c5fd",fontWeight:600}}>{shipmentPopup}</span>
                    &nbsp;·&nbsp;
                    <span style={{color:"#a78bfa"}}>{linked.length} shipment{linked.length!==1?"s":""}</span>
                  </div>
                </div>
                <button onClick={()=>setShipmentPopup(null)} style={{background:"none",border:"none",color:"#6b7280",fontSize:22,cursor:"pointer",lineHeight:1}}>✕</button>
              </div>

              {/* body */}
              <div style={{overflowY:"auto",flex:1,padding:"16px 24px",display:"flex",flexDirection:"column",gap:14}}>
                {linked.length===0 && (
                  <div style={{textAlign:"center",padding:40,color:"#4b5563"}}>No shipments linked to this PO.</div>
                )}
                {linked.map(ship=>{
                  const etaDays = ship.etaWarehouse ? Math.ceil((parseD(ship.etaWarehouse)-TODAY)/86400000) : null;
                  const etaColor = etaDays==null?"#6b7280":etaDays<0?"#ef4444":etaDays<=14?"#f59e0b":"#10b981";
                  const totalUnits = ship.items.reduce((s,it)=>s+(parseFloat(it.qty)||0),0);
                  return (
                    <div key={ship.id} style={{background:"#0d1117",border:"1px solid #1e2433",borderRadius:10,overflow:"hidden"}}>
                      {/* shipment header bar */}
                      <div style={{display:"flex",alignItems:"center",gap:14,padding:"12px 16px",background:"#111827",flexWrap:"wrap"}}>
                        <div>
                          <div style={{color:"#f9fafb",fontWeight:700,fontSize:13}}>{ship.shipmentId||"—"}</div>
                          {ship.containerRef&&<div style={{color:"#6b7280",fontSize:11,fontFamily:"monospace",marginTop:1}}>{ship.containerRef}</div>}
                        </div>
                        {/* status badge */}
                        <span style={{display:"inline-flex",alignItems:"center",gap:5,padding:"3px 10px",borderRadius:12,fontSize:11,fontWeight:700,
                          background:(STATUS_COLOR[ship.status]||"#6b7280")+"22",color:STATUS_COLOR[ship.status]||"#6b7280"}}>
                          <span style={{width:6,height:6,borderRadius:"50%",background:STATUS_COLOR[ship.status]||"#6b7280",display:"inline-block"}}/>
                          {ship.status}
                        </span>
                        <div style={{flex:1}}/>
                        {/* ETA */}
                        <div style={{textAlign:"right"}}>
                          <div style={{fontSize:10,color:"#6b7280",textTransform:"uppercase",letterSpacing:.4}}>WH Arrival (APPT)</div>
                          <div style={{color:etaColor,fontWeight:700,fontSize:13}}>
                            {ship.etaWarehouse ? fmtDate(ship.etaWarehouse) : "—"}
                          </div>
                          {etaDays!=null&&<div style={{fontSize:10,color:etaColor}}>
                            {etaDays<0 ? `${Math.abs(etaDays)}d overdue` : etaDays===0 ? "today" : `in ${etaDays}d`}
                          </div>}
                        </div>
                        {/* destination */}
                        {ship.destination&&<div style={{textAlign:"center"}}>
                          <div style={{fontSize:10,color:"#6b7280",textTransform:"uppercase",letterSpacing:.4}}>Dest</div>
                          <div style={{color:"#a78bfa",fontWeight:700,fontSize:13}}>{ship.destination}</div>
                        </div>}
                        {/* total units */}
                        <div style={{textAlign:"center"}}>
                          <div style={{fontSize:10,color:"#6b7280",textTransform:"uppercase",letterSpacing:.4}}>Total Units</div>
                          <div style={{color:"#f59e0b",fontWeight:700,fontSize:13}}>{fmtNum(totalUnits)}</div>
                        </div>
                      </div>

                      {/* SKU rows */}
                      <div style={{padding:"8px 0"}}>
                        {/* column labels */}
                        <div style={{display:"grid",gridTemplateColumns:"180px 170px 90px 130px",gap:"0 12px",padding:"4px 16px 6px",borderBottom:"1px solid #1e2433"}}>
                          {["Product","Full SKU","Units","ETA Appt"].map(h=>(
                            <div key={h} style={{fontSize:10,fontWeight:700,color:"#4b5563",textTransform:"uppercase",letterSpacing:.4}}>{h}</div>
                          ))}
                        </div>
                        {ship.items.map((it,ii)=>{
                          const prod = shipments && it; // item already has sku field from seed
                          return (
                            <div key={ii} style={{display:"grid",gridTemplateColumns:"180px 170px 90px 130px",gap:"0 12px",
                              padding:"8px 16px",background:ii%2===0?"#0d1117":"#0a0e1a",alignItems:"center"}}>
                              <div style={{color:"#e5e7eb",fontWeight:600,fontSize:12,overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap"}}>{it.product}</div>
                              <div style={{color:"#60a5fa",fontSize:11,fontFamily:"monospace",overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap"}}>{it.sku||"—"}</div>
                              <div style={{color:"#f59e0b",fontWeight:700,fontSize:12}}>{fmtNum(it.qty)}</div>
                              <div style={{color:"#9ca3af",fontSize:12}}>{ship.etaAppointment?fmtDate(ship.etaAppointment):"—"}</div>
                            </div>
                          );
                        })}
                      </div>

                      {/* pickup / ETD footer */}
                      {(ship.pickupDate||ship.etd||ship.notes)&&(
                        <div style={{display:"flex",gap:20,padding:"8px 16px",borderTop:"1px solid #1e2433",background:"#080c14",flexWrap:"wrap"}}>
                          {ship.pickupDate&&<div style={{fontSize:11,color:"#6b7280"}}>Pickup: <span style={{color:"#9ca3af"}}>{fmtDate(ship.pickupDate)}</span></div>}
                          {ship.etd&&<div style={{fontSize:11,color:"#6b7280"}}>ETD: <span style={{color:"#9ca3af"}}>{fmtDate(ship.etd)}</span></div>}
                          {ship.notes&&<div style={{fontSize:11,color:"#4b5563",fontStyle:"italic"}}>{ship.notes}</div>}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>

              {/* footer */}
              <div style={{padding:"14px 24px",borderTop:"1px solid #2d3748",background:"#111827",flexShrink:0,display:"flex",justifyContent:"flex-end"}}>
                <button onClick={()=>setShipmentPopup(null)} style={{padding:"8px 22px",borderRadius:7,border:"none",background:"#3b82f6",color:"#fff",fontWeight:700,cursor:"pointer",fontSize:13}}>Close</button>
              </div>
            </div>
          </div>
        );
      })()}
      {poGroupEdit && (()=>{
        const poNum = poGroupEdit.origPoNumber;
        const poLines = pos.filter(p=>p.poNumber===poNum);

        // ── SKU line editing ──────────────────────────────────────────────────
        const updateLine = (id, field, val) => {
          setPos(prev=>prev.map(p=>{
            if(p.id!==id) return p;
            const updated = {...p,[field]:val};
            // Auto-calc cartons when qty changes
            if(field==='qty'){
              const prod=products?.find(pr=>pr.name===p.product);
              const upc=parseFloat(prod?.qtyPerCarton||prod?.upc)||1;
              const qty=parseFloat(val)||0;
              updated.cartons=qty>0?Math.ceil(qty/upc):p.cartons;
            }
            // Auto-calc ETA when inspectionDate changes
            if(field==='inspectionDate'){
              const prod=products?.find(pr=>pr.name===p.product);
              const sd=parseFloat(prod?.shipDays)||0;
              if(val&&sd){const d=new Date(val+"T00:00:00");d.setDate(d.getDate()+3+sd);updated.eta=d.toISOString().split("T")[0];}
            }
            // Auto-fill SKU, ASIN, unit price and recalc cartons when product changes
            if(field==='product'){
              const newProd=products?.find(pr=>pr.name===val);
              if(newProd?.sku) updated.sku=newProd.sku;
              if(newProd?.asin) updated.asin=newProd.asin;
              // Only set unit price from catalog if the line doesn't already have one
              if(!parseFloat(p.unitPrice) && newProd?.pricePerUnit) updated.unitPrice=newProd.pricePerUnit;
              const upc=parseFloat(newProd?.qtyPerCarton||newProd?.upc)||1;
              const qty=parseFloat(p.qty)||0;
              if(qty>0) updated.cartons=Math.ceil(qty/upc);
            }
            return updated;
          }));
        };

        // ── Payment record ─────────────────────────────────────────────────────
        const payRec = poPayments?.find(r=>r.poNumber===poNum) || {
          id:"pay_"+poNum, poNumber:poNum, orderDate:poGroupEdit.orderDate,
          vendorSlots:[
            {slotId:"v1",vendorId:vendors?.[0]?.id||null,invoiceUrl:"",payments:[
              {id:"a",amount:"",dueDate:"",paid:false,paidDate:"",notes:"Deposit"},
              {id:"b",amount:"",dueDate:"",paid:false,paidDate:"",notes:"Balance"},
            ]},
            {slotId:"v2",vendorId:vendors?.[1]?.id||null,invoiceUrl:"",payments:[
              {id:"c",amount:"",dueDate:"",paid:false,paidDate:"",notes:"Deposit"},
              {id:"d",amount:"",dueDate:"",paid:false,paidDate:"",notes:"Balance"},
            ]},
          ]
        };
        const upsertPayRec = (updater) => {
          setPoPayments(prev=>{
            const existing=prev.find(r=>r.poNumber===poNum);
            if(existing) return prev.map(r=>r.poNumber===poNum?updater(r):r);
            return [...prev, updater({...payRec})];
          });
        };
        const setVendorSlot=(slotId,vendorId)=>upsertPayRec(r=>({...r,vendorSlots:r.vendorSlots.map(vs=>vs.slotId===slotId?{...vs,vendorId}:vs)}));
        const setInvoiceUrl=(slotId,url)=>upsertPayRec(r=>({...r,vendorSlots:r.vendorSlots.map(vs=>vs.slotId===slotId?{...vs,invoiceUrl:url}:vs)}));
        const setPayField=(slotId,pid,field,val)=>upsertPayRec(r=>({...r,vendorSlots:r.vendorSlots.map(vs=>vs.slotId!==slotId?vs:{...vs,payments:vs.payments.map(p=>p.id===pid?{...p,[field]:val}:p)})}));
        const togglePaid=(slotId,pid)=>upsertPayRec(r=>({...r,vendorSlots:r.vendorSlots.map(vs=>vs.slotId!==slotId?vs:{...vs,payments:vs.payments.map(p=>p.id!==pid?p:{...p,paid:!p.paid,paidDate:!p.paid?TODAY.toISOString().split("T")[0]:""})})}));
        const addPayment=(slotId)=>upsertPayRec(r=>({...r,vendorSlots:r.vendorSlots.map(vs=>vs.slotId!==slotId?vs:{...vs,payments:[...vs.payments,{id:Date.now().toString(),amount:"",dueDate:"",paid:false,paidDate:"",notes:""}]})}));
        const removePayment=(slotId,pid)=>upsertPayRec(r=>({...r,vendorSlots:r.vendorSlots.map(vs=>vs.slotId!==slotId?vs:{...vs,payments:vs.payments.filter(p=>p.id!==pid)})}));
        const addVendorSlot=()=>upsertPayRec(r=>({...r,vendorSlots:[...r.vendorSlots,{slotId:"v"+Date.now(),vendorId:null,invoiceUrl:"",payments:[{id:"a",amount:"",dueDate:"",paid:false,paidDate:"",notes:"Deposit"},{id:"b",amount:"",dueDate:"",paid:false,paidDate:"",notes:"Balance"}]}]}));

        const cogsTotal=poLines.reduce((s,l)=>{
          const pr=products?.find(p=>p.name===l.product);
          // Use PO unit price if set, otherwise fall back to product's default price
          const cost=parseFloat(l.unitPrice)||parseFloat(pr?.pricePerUnit)||0;
          return s+cost*(parseFloat(l.qty)||0);
        },0);
        const payTotal=payRec.vendorSlots.reduce((s,vs)=>s+vs.payments.reduce((t,p)=>t+(parseFloat(p.amount)||0),0),0);

        const SH = {fontSize:11,fontWeight:700,color:"#6b7280",textTransform:"uppercase" as const,letterSpacing:.4,padding:"6px 8px",background:"#0d1117",borderBottom:"1px solid #1e2433"};
        const TD = {padding:"6px 8px",borderBottom:"1px solid #1a2035",verticalAlign:"middle" as const};

        return (
        <div style={{position:"fixed",inset:0,background:"rgba(0,0,0,.85)",display:"flex",alignItems:"center",justifyContent:"center",zIndex:1000,padding:16}}>
          <div style={{background:"#1a2035",border:"1px solid #2d3748",borderRadius:12,width:"min(1000px,98vw)",maxHeight:"95vh",display:"flex",flexDirection:"column",overflow:"hidden"}}>

            {/* ── Header ── */}
            <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",padding:"16px 24px",borderBottom:"1px solid #2d3748",flexShrink:0,background:"#111827"}}>
              <div>
                <h2 style={{color:"#f9fafb",fontSize:17,fontWeight:700,margin:0}}>Edit PO: {poNum}</h2>
                <div style={{fontSize:11,color:"#6b7280",marginTop:2}}>{poLines.length} SKU lines · ordered {fmtDate(poGroupEdit.orderDate)}</div>
              </div>
              <button onClick={()=>setPoGroupEdit(null)} style={{background:"none",border:"none",color:"#9ca3af",fontSize:22,cursor:"pointer",lineHeight:1}}>✕</button>
            </div>

            <div style={{overflowY:"auto",flex:1,padding:"20px 24px",display:"flex",flexDirection:"column",gap:24}}>

              {/* ── Section 1: PO Info ── */}
              <div>
                <div style={{fontSize:11,fontWeight:700,color:"#3b82f6",textTransform:"uppercase",letterSpacing:.8,marginBottom:10,paddingBottom:6,borderBottom:"1px solid #2d3748"}}>PO Information</div>
                <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:12}}>
                  <Field label="PO Number">
                    <input value={poGroupEdit.poNumber} onChange={e=>setPoGroupEdit(g=>({...g,poNumber:e.target.value}))} style={S.inp}/>
                  </Field>
                  <Field label="Order Date">
                    <input type="date" value={poGroupEdit.orderDate} onChange={e=>setPoGroupEdit(g=>({...g,orderDate:e.target.value}))} style={S.inp}/>
                  </Field>
                </div>
                {poGroupEdit.poNumber!==poGroupEdit.origPoNumber&&(
                  <div style={{fontSize:11,color:"#f59e0b",padding:"7px 10px",background:"#1a1200",borderRadius:6,border:"1px solid #78350f",marginTop:8}}>
                    ⚠️ Renaming will update all {pos.filter(p=>p.poNumber===poGroupEdit.origPoNumber).length} SKU lines.
                  </div>
                )}
              </div>

              {/* ── Section 2: SKU Lines ── */}
              <div>
                <div style={{fontSize:11,fontWeight:700,color:"#3b82f6",textTransform:"uppercase",letterSpacing:.8,marginBottom:10,paddingBottom:6,borderBottom:"1px solid #2d3748"}}>
                  SKU Lines
                  <span style={{color:"#4b5563",fontWeight:400,marginLeft:8,fontSize:10,textTransform:"none"}}>Edit qty, price, dates and notes inline</span>
                </div>
                <div style={{overflowX:"auto"}}>
                  <table style={{borderCollapse:"collapse",width:"100%",fontSize:12}}>
                    <thead><tr>
                      {["Product","SKU","ASIN","QTY","Cartons","Unit Price","COGS","Destination","Pickup Date","Inspection Date","ETA to WH","Notes",""].map(h=>(
                        <th key={h} style={{...SH,minWidth:h==="Product"?150:h==="SKU"?165:h==="Notes"?140:h==="Destination"?110:h===""?50:h==="COGS"?100:90}}>{h}</th>
                      ))}
                    </tr></thead>
                    <tbody>
                      {poLines.map((line,li)=>{
                        const prod=products?.find(p=>p.name===line.product);
                        const upc=parseFloat(prod?.qtyPerCarton||prod?.upc)||1;
                        // COGS uses PO unit price if set, else falls back to product default
                        const costPrice=parseFloat(line.unitPrice)||parseFloat(prod?.pricePerUnit)||0;
                        const cogs=costPrice*(parseFloat(line.qty)||0);
                        const usingDefault=!parseFloat(line.unitPrice)&&parseFloat(prod?.pricePerUnit)>0;
                        return (
                          <tr key={line.id} style={{background:li%2===0?"#0d1117":"#111827"}}>
                            <td style={{...TD,paddingLeft:8}}>
                              <select value={line.product||""} onChange={e=>updateLine(line.id,"product",e.target.value)}
                                style={{...S.inp,padding:"4px 6px",fontSize:12,width:148,background:"#1a2035"}}>
                                <option value="">— Select —</option>
                                {products?.map(p=><option key={p.name}>{p.name}</option>)}
                              </select>
                            </td>
                            <td style={TD}>
                              <input value={line.sku||""} onChange={e=>updateLine(line.id,"sku",e.target.value)}
                                style={{...S.inp,padding:"4px 6px",fontSize:11,width:163,background:"#1a2035",fontFamily:"monospace"}}/>
                            </td>
                            <td style={TD}>
                              <input value={line.asin||prod?.asin||""} onChange={e=>updateLine(line.id,"asin",e.target.value)}
                                placeholder={prod?.asin||"—"}
                                style={{...S.inp,padding:"4px 6px",fontSize:11,width:108,background:"#1a2035",fontFamily:"monospace"}}/>
                            </td>
                            <td style={TD}>
                              <input type="number" value={line.qty||""} onChange={e=>updateLine(line.id,"qty",e.target.value)}
                                style={{...S.inp,width:72,padding:"4px 6px",fontSize:12,textAlign:"center",background:"#1a2035"}}/>
                            </td>
                            <td style={{...TD,color:"#a78bfa",textAlign:"center"}}>
                              <div style={{fontWeight:600}}>{line.cartons||Math.ceil((parseFloat(line.qty)||0)/upc)||"—"}</div>
                              <div style={{fontSize:9,color:"#4b5563"}}>auto</div>
                            </td>
                            <td style={TD}>
                              <div style={{position:"relative",width:90}}>
                                <span style={{position:"absolute",left:6,top:"50%",transform:"translateY(-50%)",color:"#6b7280",fontSize:11}}>$</span>
                                <input type="number" step="0.01" value={line.unitPrice||""}
                                  onChange={e=>updateLine(line.id,"unitPrice",e.target.value)}
                                  placeholder={prod?.pricePerUnit||"0.00"}
                                  style={{...S.inp,paddingLeft:16,padding:"4px 4px 4px 16px",fontSize:12,width:"100%",background:"#1a2035"}}/>
                              </div>
                              {usingDefault&&<div style={{fontSize:9,color:"#4b5563",marginTop:2}}>using catalog default</div>}
                            </td>
                            <td style={TD}>
                              {cogs>0
                                ? <div>
                                    <div style={{color:"#a78bfa",fontWeight:700,fontSize:12}}>{fmtCur(cogs)}</div>
                                    <div style={{fontSize:9,color:"#4b5563"}}>{fmtCur(costPrice)}/u</div>
                                  </div>
                                : <span style={{color:"#374151",fontSize:11}}>—</span>}
                            </td>
                            <td style={TD}>
                              <select value={line.destination||""} onChange={e=>updateLine(line.id,"destination",e.target.value)}
                                style={{...S.inp,padding:"4px 6px",fontSize:12,width:106,background:"#1a2035",
                                  borderColor:!line.destination?"#ef4444":"#2d3748"}}>
                                <option value="">— Select —</option>
                                <option value={warehouseSettings?.east?.name||"A2BE"}>{warehouseSettings?.east?.name||"A2BE"}</option>
                                <option value={warehouseSettings?.west?.name||"A2BW"}>{warehouseSettings?.west?.name||"A2BW"}</option>
                              </select>
                            </td>
                            <td style={TD}>
                              <input type="date" value={line.pickupDate||""} onChange={e=>updateLine(line.id,"pickupDate",e.target.value)}
                                style={{...S.inp,padding:"4px 6px",fontSize:12,width:130,background:"#1a2035"}}/>
                            </td>
                            <td style={TD}>
                              <input type="date" value={line.inspectionDate||""} onChange={e=>updateLine(line.id,"inspectionDate",e.target.value)}
                                style={{...S.inp,padding:"4px 6px",fontSize:12,width:130,background:"#1a2035"}}/>
                            </td>
                            <td style={TD}>
                              <input type="date" value={line.eta||""} onChange={e=>updateLine(line.id,"eta",e.target.value)}
                                style={{...S.inp,padding:"4px 6px",fontSize:12,width:130,background:"#1a2035"}}/>
                              {line.inspectionDate&&prod&&!line.eta&&(()=>{
                                const d=new Date(line.inspectionDate+"T00:00:00");
                                d.setDate(d.getDate()+3+(parseFloat(prod.shipDays)||0));
                                return <div style={{fontSize:9,color:"#06b6d4",marginTop:2}}>auto: {fmtDate(d.toISOString().split("T")[0])}</div>;
                              })()}
                            </td>
                            <td style={TD}>
                              <input value={line.notes||""} onChange={e=>updateLine(line.id,"notes",e.target.value)}
                                style={{...S.inp,padding:"4px 6px",fontSize:12,width:140,background:"#1a2035"}} placeholder="notes…"/>
                            </td>
                            <td style={{...TD,textAlign:"center"}}>
                              <button onClick={()=>delLine(line.id)} title="Remove this line"
                                style={{background:"none",border:"1px solid #374151",borderRadius:5,color:"#f87171",cursor:"pointer",padding:"3px 8px",fontSize:12,lineHeight:1}}>✕</button>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                    <tfoot>
                      <tr style={{background:"#080d17",borderTop:"2px solid #2d3748"}}>
                        <td style={{...TD,fontWeight:700,color:"#6b7280",fontSize:11}}>Totals</td>
                        <td style={TD}/><td style={TD}/>
                        <td style={{...TD,color:"#f59e0b",fontWeight:700}}>{fmtNum(poLines.reduce((s,l)=>s+(parseFloat(l.qty)||0),0))}</td>
                        <td style={{...TD,color:"#a78bfa",fontWeight:700,textAlign:"center"}}>{fmtNum(poLines.reduce((s,l)=>{const pr=products?.find(p=>p.name===l.product);const upc=parseFloat(pr?.qtyPerCarton||pr?.upc)||1;return s+(l.cartons||Math.ceil((parseFloat(l.qty)||0)/upc)||0);},0))}</td>
                        <td colSpan={8} style={{...TD,color:"#a78bfa",fontWeight:700}}>COGS: {fmtCur(cogsTotal)}</td>
                      </tr>
                    </tfoot>
                  </table>
                </div>
              </div>

              {/* ── Section 3: Payment Details ── */}
              <div>
                <div style={{fontSize:11,fontWeight:700,color:"#3b82f6",textTransform:"uppercase",letterSpacing:.8,marginBottom:10,paddingBottom:6,borderBottom:"1px solid #2d3748"}}>
                  Payment Details
                  <span style={{fontSize:10,color:"#4b5563",fontWeight:400,textTransform:"none",marginLeft:8}}>synced with PO Payments tab</span>
                  {cogsTotal>0&&payTotal>0&&(
                    <span style={{marginLeft:12,padding:"2px 8px",borderRadius:6,fontSize:10,fontWeight:700,
                      background:Math.abs(payTotal-cogsTotal)<1?"#064e3b":"#7f1d1d",
                      color:Math.abs(payTotal-cogsTotal)<1?"#6ee7b7":"#fca5a5"}}>
                      {Math.abs(payTotal-cogsTotal)<1?`✓ ${fmtCur(payTotal)} matches COGS`:`⚠ ${fmtCur(payTotal)} vs COGS ${fmtCur(cogsTotal)} — off by ${fmtCur(Math.abs(payTotal-cogsTotal))}`}
                    </span>
                  )}
                </div>
                {payRec.vendorSlots.map((vs,si)=>{
                  const vendor=vendors?.find(v=>v.id===vs.vendorId);
                  const slotTotal=vs.payments.reduce((s,p)=>s+(parseFloat(p.amount)||0),0);
                  return (
                    <div key={vs.slotId} style={{background:"#0d1117",border:"1px solid #1e2433",borderRadius:10,padding:"14px 16px",marginBottom:12}}>
                      <div style={{display:"flex",alignItems:"center",gap:10,marginBottom:10,flexWrap:"wrap"}}>
                        <span style={{fontSize:11,fontWeight:700,color:"#3b82f6",textTransform:"uppercase"}}>Vendor {si+1}</span>
                        <select value={vs.vendorId||""} onChange={e=>setVendorSlot(vs.slotId,e.target.value?Number(e.target.value):null)} style={{...S.inp,width:200,padding:"5px 8px",fontSize:12}}>
                          <option value="">— Select Vendor —</option>
                          {vendors?.map(v=><option key={v.id} value={v.id}>{v.businessName}</option>)}
                        </select>
                        {vendor?.pointOfContact&&<span style={{fontSize:11,color:"#6b7280"}}>/ {vendor.pointOfContact}</span>}
                        <div style={{flex:1}}/>
                        {slotTotal>0&&<span style={{fontSize:13,color:"#f59e0b",fontWeight:700}}>{fmtCur(slotTotal)}</span>}
                      </div>
                      {/* Invoice URL */}
                      <div style={{display:"flex",gap:8,alignItems:"center",marginBottom:10,padding:"7px 10px",background:"#080c14",borderRadius:7,border:"1px solid #1e2433"}}>
                        <span style={{fontSize:11,color:"#6b7280",fontWeight:600,whiteSpace:"nowrap"}}>📎 Invoice:</span>
                        <input value={vs.invoiceUrl||""} onChange={e=>setInvoiceUrl(vs.slotId,e.target.value)} placeholder="https://drive.google.com/…"
                          style={{...S.inp,flex:1,padding:"5px 8px",fontSize:12,background:"#0d1117"}}/>
                        {vs.invoiceUrl&&<a href={vs.invoiceUrl} target="_blank" rel="noopener noreferrer"
                          style={{padding:"5px 12px",borderRadius:6,background:"#1e3a5f",color:"#60a5fa",fontSize:12,fontWeight:700,textDecoration:"none",whiteSpace:"nowrap"}}>Open ↗</a>}
                      </div>
                      {/* Payment rows */}
                      <div style={{display:"grid",gridTemplateColumns:"1fr 100px 120px 120px 90px 28px",gap:5,padding:"4px 0",marginBottom:4}}>
                        {["Description","Amount","Due Date","Paid Date","Status",""].map(h=><div key={h} style={{fontSize:10,fontWeight:700,color:"#4b5563",textTransform:"uppercase"}}>{h}</div>)}
                      </div>
                      {vs.payments.map((p,pi)=>{
                        const daysUntil=p.dueDate&&!p.paid?Math.ceil((parseD(p.dueDate)-TODAY)/86400000):null;
                        const stColor=p.paid?"#10b981":!p.dueDate||!parseFloat(p.amount)?"#4b5563":daysUntil<0?"#ef4444":daysUntil<=14?"#f59e0b":"#6b7280";
                        return (
                          <div key={p.id} style={{display:"grid",gridTemplateColumns:"1fr 100px 120px 120px 90px 28px",gap:5,alignItems:"center",padding:"5px 4px",background:pi%2===0?"#111827":"transparent",borderRadius:5,marginBottom:2}}>
                            <input value={p.notes} onChange={e=>setPayField(vs.slotId,p.id,"notes",e.target.value)} placeholder="e.g. 30% deposit"
                              style={{...S.inp,padding:"4px 7px",fontSize:12,background:"#0d1117"}}/>
                            <div style={{position:"relative"}}>
                              <span style={{position:"absolute",left:6,top:"50%",transform:"translateY(-50%)",color:"#6b7280",fontSize:11}}>$</span>
                              <input type="number" step="0.01" value={p.amount} onChange={e=>setPayField(vs.slotId,p.id,"amount",e.target.value)}
                                placeholder="0.00" style={{...S.inp,paddingLeft:16,padding:"4px 4px 4px 16px",fontSize:12,background:"#0d1117",color:"#f59e0b",fontWeight:700}}/>
                            </div>
                            <input type="date" value={p.dueDate} onChange={e=>setPayField(vs.slotId,p.id,"dueDate",e.target.value)}
                              style={{...S.inp,padding:"4px 6px",fontSize:12,background:"#0d1117"}}/>
                            <input type="date" value={p.paidDate} onChange={e=>setPayField(vs.slotId,p.id,"paidDate",e.target.value)}
                              disabled={!p.paid} style={{...S.inp,padding:"4px 6px",fontSize:12,background:"#0d1117",opacity:p.paid?1:0.4}}/>
                            <button onClick={()=>togglePaid(vs.slotId,p.id)} disabled={!parseFloat(p.amount)}
                              style={{padding:"4px 0",borderRadius:5,border:"none",cursor:parseFloat(p.amount)?"pointer":"not-allowed",fontWeight:700,fontSize:10,
                                background:p.paid?"#064e3b":stColor==="#ef4444"?"#7f1d1d":"#1e2433",
                                color:p.paid?"#6ee7b7":stColor==="#ef4444"?"#fca5a5":stColor==="#f59e0b"?"#f59e0b":"#6b7280"}}>
                              {p.paid?"✓ Paid":parseFloat(p.amount)?(daysUntil!=null?(daysUntil<0?"OVERDUE":daysUntil===0?"Today":"In "+daysUntil+"d"):"Unpaid"):"—"}
                            </button>
                            {vs.payments.length>1&&<button onClick={()=>removePayment(vs.slotId,p.id)}
                              style={{background:"none",border:"none",color:"#4b5563",cursor:"pointer",fontSize:14}}>✕</button>}
                          </div>
                        );
                      })}
                      <button onClick={()=>addPayment(vs.slotId)} style={{marginTop:6,padding:"4px 12px",borderRadius:6,border:"1px dashed #374151",background:"transparent",color:"#6b7280",cursor:"pointer",fontSize:11}}>+ Add Payment</button>
                    </div>
                  );
                })}
                <button onClick={addVendorSlot} style={{padding:"7px 14px",borderRadius:7,border:"1px dashed #374151",background:"transparent",color:"#6b7280",cursor:"pointer",fontSize:12}}>+ Add Vendor</button>
              </div>
            </div>

            {/* ── Footer ── */}
            <div style={{padding:"14px 24px",borderTop:"1px solid #2d3748",background:"#111827",flexShrink:0,display:"flex",gap:10,justifyContent:"flex-end"}}>
              <button onClick={()=>setPoGroupEdit(null)} style={{padding:"9px 20px",borderRadius:7,border:"1px solid #374151",background:"transparent",color:"#9ca3af",cursor:"pointer"}}>Cancel</button>
              <button onClick={savePoGroup} style={{padding:"9px 28px",borderRadius:7,border:"none",background:"#3b82f6",color:"#fff",fontWeight:700,cursor:"pointer",fontSize:13}}>Save PO</button>
            </div>
          </div>
        </div>
        );
      })()}
    </div>
  );
}

// ─── Shipping Board ───────────────────────────────────────────────────────────
const EMPTY_SHIP = {shipmentId:"",poNumber:"",containerRef:"",shipmentType:"supplier-to-wh",fromLocation:"",destination:"",pickupDate:"",etd:"",etaWarehouse:"",etaAppointment:"",status:"Pending",notes:"",items:[],freightCost:"",freightDueDate:"",freightPaid:false,freightPaidDate:"",freightInvoiceUrl:""};

function ShipModal({form,setForm,onSave,onClose,isEdit,pos,poNumbers,products,warehouseSettings,locations}) {
  const set = (k,v) => setForm(p=>({...p,[k]:v}));
  const poLines = useMemo(()=>form.poNumber?pos.filter(p=>p.poNumber===form.poNumber):[], [form.poNumber,pos]);
  const setItem = (product,qty) => {
    setForm(f=>{
      const items = f.items.filter(i=>i.product!==product);
      if(parseFloat(qty)>0) items.push({product,qty:parseFloat(qty)});
      return {...f,items};
    });
  };
  const getQty = prod => form.items.find(i=>i.product===prod)?.qty||"";

  const sType = form.shipmentType || "supplier-to-wh";
  const isTransfer = sType === "wh-to-storage" || sType === "storage-to-wh";
  const en = warehouseSettings?.east?.name||"A2BE";
  const wn = warehouseSettings?.west?.name||"A2BW";
  const storageLocs = (locations||[]).filter(l=>l.type==="storage");
  const fulfillLocs = (locations||[]).filter(l=>l.type==="fulfillment");

  // For transfers: from/to determined by type
  const transferFromOptions = sType==="wh-to-storage"
    ? [{val:en,label:en+" (East)"},{val:wn,label:wn+" (West)"},...fulfillLocs.map(l=>({val:l.name,label:l.name}))]
    : storageLocs.map(l=>({val:l.name,label:l.name}));
  const transferToOptions = sType==="wh-to-storage"
    ? storageLocs.map(l=>({val:l.name,label:l.name}))
    : [{val:en,label:en+" (East)"},{val:wn,label:wn+" (West)"},...fulfillLocs.map(l=>({val:l.name,label:l.name}))];

  return (
    <div style={{position:"fixed",inset:0,background:"rgba(0,0,0,.75)",display:"flex",alignItems:"center",justifyContent:"center",zIndex:1000}}>
      <div style={{background:"#1a2035",border:"1px solid #2d3748",borderRadius:12,padding:28,width:700,maxHeight:"92vh",overflowY:"auto"}}>
        <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:16}}>
          <h2 style={{color:"#f9fafb",fontSize:17,fontWeight:700,margin:0}}>{isEdit?"Edit Shipment":"New Shipment"}</h2>
          <button onClick={onClose} style={{background:"none",border:"none",color:"#9ca3af",fontSize:20,cursor:"pointer"}}>✕</button>
        </div>

        {/* ── Shipment Type Selector ── */}
        <div style={{display:"flex",gap:6,marginBottom:18,padding:4,background:"#0d1117",borderRadius:8,border:"1px solid #2d3748"}}>
          {[
            {v:"supplier-to-wh",   label:"🏭 Supplier → Warehouse",   desc:"Inbound from factory"},
            {v:"wh-to-storage",    label:"📦 Warehouse → Storage",     desc:"Move to storage"},
            {v:"storage-to-wh",    label:"🔄 Storage → Warehouse",     desc:"Pull from storage"},
          ].map(({v,label,desc})=>(
            <button key={v} onClick={()=>set("shipmentType",v)}
              style={{flex:1,padding:"7px 6px",borderRadius:6,border:"none",cursor:"pointer",textAlign:"center",
                background:sType===v?"#3b82f6":"transparent",
                color:sType===v?"#fff":"#6b7280",transition:"all .15s"}}>
              <div style={{fontSize:11,fontWeight:700}}>{label}</div>
              <div style={{fontSize:9,opacity:.7,marginTop:1}}>{desc}</div>
            </button>
          ))}
        </div>

        {sType==="storage-to-wh" && (
          <div style={{marginBottom:14,padding:"8px 12px",background:"#431407",border:"1px solid #78350f",borderRadius:7,fontSize:11,color:"#fbbf24"}}>
            ⚠ Storage → Warehouse transfers are tracked only. These units are <strong>not auto-forecasted</strong> — update WH inventory manually after arrival.
          </div>
        )}

        <div style={{display:"grid",gridTemplateColumns:"1fr 1fr 1fr",gap:13,marginBottom:18}}>
          <Field label="Shipment ID"><input value={form.shipmentId} onChange={e=>set("shipmentId",e.target.value)} placeholder="SHP-001" style={S.inp}/></Field>
          <Field label="Container Ref"><input value={form.containerRef} onChange={e=>set("containerRef",e.target.value)} style={S.inp}/></Field>

          {/* PO Number — only relevant for supplier shipments */}
          {!isTransfer && (
            <Field label="PO Number">
              <select value={form.poNumber} onChange={e=>set("poNumber",e.target.value)} style={S.inp}>
                <option value="">-- Link to PO --</option>
                {poNumbers.map(p=><option key={p}>{p}</option>)}
              </select>
            </Field>
          )}
          {isTransfer && (
            <Field label="Reference / Notes"><input value={form.notes} onChange={e=>set("notes",e.target.value)} placeholder="e.g. transfer ref" style={S.inp}/></Field>
          )}

          <Field label="Pick Up Date"><input type="date" value={form.pickupDate} onChange={e=>set("pickupDate",e.target.value)} style={S.inp}/></Field>
          <Field label="ETD (Est. Departure)"><input type="date" value={form.etd} onChange={e=>set("etd",e.target.value)} style={S.inp}/></Field>
          <Field label="WH Arrival (ETA)"><input type="date" value={form.etaWarehouse} onChange={e=>set("etaWarehouse",e.target.value)} style={S.inp}/></Field>
          <Field label="Arrival Appointment"><input type="date" value={form.etaAppointment} onChange={e=>set("etaAppointment",e.target.value)} style={S.inp}/></Field>

          {/* From location */}
          {isTransfer ? (
            <Field label="From *">
              <select value={form.fromLocation||""} onChange={e=>set("fromLocation",e.target.value)}
                style={{...S.inp,borderColor:!form.fromLocation?"#ef4444":"#2d3748"}}>
                <option value="">— Select —</option>
                {transferFromOptions.map(o=><option key={o.val} value={o.val}>{o.label}</option>)}
              </select>
            </Field>
          ) : (
            <Field label="From Location">
              <select value={form.fromLocation||""} onChange={e=>set("fromLocation",e.target.value)} style={S.inp}>
                <option value="">— Select Source —</option>
                <LocationOptions locations={locations} warehouseSettings={warehouseSettings} mode="from" includeFactory={true}/>
              </select>
            </Field>
          )}

          {/* To / Destination */}
          {isTransfer ? (
            <Field label="To *">
              <select value={form.destination||""} onChange={e=>set("destination",e.target.value)}
                style={{...S.inp,borderColor:!form.destination?"#ef4444":"#2d3748"}}>
                <option value="">— Select —</option>
                {transferToOptions.map(o=><option key={o.val} value={o.val}>{o.label}</option>)}
              </select>
            </Field>
          ) : (
            <Field label="Destination *">
              <select value={form.destination||""} onChange={e=>set("destination",e.target.value)}
                style={{...S.inp,borderColor:!form.destination?"#ef4444":"#2d3748"}}>
                <option value="">— Select Destination —</option>
                <LocationOptions locations={locations} warehouseSettings={warehouseSettings} mode="to"/>
              </select>
            </Field>
          )}

          <Field label="Status">
            <select value={form.status} onChange={e=>set("status",e.target.value)} style={S.inp}>
              {SHIP_STATUSES.map(st=><option key={st}>{st}</option>)}
            </select>
          </Field>
          {!isTransfer && <Field label="Notes"><input value={form.notes} onChange={e=>set("notes",e.target.value)} style={S.inp}/></Field>}
        </div>

        {/* ── Freight Payment ── */}
        <div style={{marginBottom:18,padding:"14px 16px",background:"#0d1117",borderRadius:8,border:"1px solid #1e3a5f"}}>
          <div style={{fontSize:11,fontWeight:700,color:"#3b82f6",textTransform:"uppercase",letterSpacing:.7,marginBottom:12}}>Freight / Shipping Cost</div>
          <div style={{display:"grid",gridTemplateColumns:"1fr 1fr 1fr 1fr",gap:12,alignItems:"end"}}>
            <Field label="Freight Cost ($)">
              <div style={{position:"relative"}}>
                <span style={{position:"absolute",left:9,top:"50%",transform:"translateY(-50%)",color:"#6b7280",fontSize:13}}>$</span>
                <input type="number" step="0.01" value={form.freightCost||""} onChange={e=>set("freightCost",e.target.value)} placeholder="0.00"
                  style={{...S.inp,paddingLeft:22,color:"#f59e0b"}}/>
              </div>
            </Field>
            <Field label="Due Date"><input type="date" value={form.freightDueDate||""} onChange={e=>set("freightDueDate",e.target.value)} style={S.inp}/></Field>
            <Field label="Paid Date"><input type="date" value={form.freightPaidDate||""} onChange={e=>set("freightPaidDate",e.target.value)} disabled={!form.freightPaid} style={{...S.inp,opacity:form.freightPaid?1:0.4}}/></Field>
            <div style={{display:"flex",alignItems:"flex-end",paddingBottom:2}}>
              <button onClick={()=>{const nowPaid=!form.freightPaid;set("freightPaid",nowPaid);if(nowPaid&&!form.freightPaidDate)set("freightPaidDate",TODAY.toISOString().split("T")[0]);if(!nowPaid)set("freightPaidDate","");}}
                style={{width:"100%",padding:"9px 0",borderRadius:7,border:"none",cursor:"pointer",fontWeight:700,fontSize:12,
                  background:form.freightPaid?"#064e3b":"#1e2433",color:form.freightPaid?"#6ee7b7":"#6b7280"}}>
                {form.freightPaid?"✓ Paid":"Mark Paid"}
              </button>
            </div>
          </div>
          <div style={{marginTop:10,display:"flex",alignItems:"center",gap:8}}>
            <span style={{fontSize:11,color:"#6b7280",fontWeight:600,whiteSpace:"nowrap"}}>📎 Invoice URL:</span>
            <input value={form.freightInvoiceUrl||""} onChange={e=>set("freightInvoiceUrl",e.target.value)}
              placeholder="https://drive.google.com/… or any invoice link"
              style={{...S.inp,flex:1,padding:"5px 10px",fontSize:12}}/>
            {form.freightInvoiceUrl&&(
              <a href={form.freightInvoiceUrl} target="_blank" rel="noopener noreferrer"
                style={{display:"inline-flex",alignItems:"center",gap:5,padding:"7px 14px",borderRadius:6,background:"#1e3a5f",color:"#06b6d4",fontSize:12,fontWeight:700,textDecoration:"none",whiteSpace:"nowrap",flexShrink:0}}>
                Open ↗
              </a>
            )}
          </div>
        </div>

        {/* ── Unit allocation — supplier shipments link to PO lines; transfers use free-form product list ── */}
        {!isTransfer && poLines.length>0 && (
          <div>
            <div style={{fontSize:12,fontWeight:700,color:"#9ca3af",textTransform:"uppercase",letterSpacing:.5,marginBottom:10}}>Unit Allocation — {form.poNumber}</div>
            <div style={{display:"flex",flexDirection:"column",gap:8}}>
              {poLines.map(line=>(
                <div key={line.id} style={{display:"flex",alignItems:"center",gap:12,padding:"8px 12px",background:"#0d1117",borderRadius:7}}>
                  <div style={{flex:1}}>
                    <span style={{color:"#e5e7eb",fontSize:13,fontWeight:600}}>{line.product}</span>
                    {line.sku && <div style={{color:"#60a5fa",fontSize:10,fontFamily:"monospace",marginTop:1}}>{line.sku}</div>}
                  </div>
                  <span style={{color:"#6b7280",fontSize:12}}>PO: {fmtNum(line.qty)}</span>
                  <input type="number" value={getQty(line.product)} onChange={e=>setItem(line.product,e.target.value)}
                    placeholder="0" style={{...S.inp,width:90,padding:"5px 8px",fontSize:12,textAlign:"center"}}/>
                  <span style={{color:"#4b5563",fontSize:11}}>units</span>
                  {(()=>{
                    const prod=products?.find(p=>p.name===line.product);
                    const upc=parseFloat(prod?.qtyPerCarton||prod?.upc)||1;
                    const qty=parseFloat(getQty(line.product))||0;
                    const cartons=qty>0?Math.ceil(qty/upc):0;
                    return cartons>0?<span style={{fontSize:11,color:"#a78bfa",minWidth:60}}>{cartons} ctns</span>:<span style={{minWidth:60}}/>;
                  })()}
                </div>
              ))}
            </div>
            <div style={{marginTop:10,fontSize:12,color:"#6b7280"}}>
              Total: <strong style={{color:"#f59e0b"}}>{fmtNum(form.items.reduce((s,i)=>s+(parseFloat(i.qty)||0),0))} units</strong>
            </div>
          </div>
        )}

        {/* Transfer — free-form product list */}
        {isTransfer && (
          <div>
            <div style={{fontSize:12,fontWeight:700,color:"#9ca3af",textTransform:"uppercase",letterSpacing:.5,marginBottom:10}}>Products Being Transferred</div>
            <div style={{display:"flex",flexDirection:"column",gap:6}}>
              {(form.items.length===0?[{product:"",qty:""}]:form.items).map((item,ii)=>(
                <div key={ii} style={{display:"flex",gap:8,alignItems:"center"}}>
                  <select value={item.product||""} onChange={e=>{
                    const newItems=[...form.items];
                    if(ii<newItems.length) newItems[ii]={...newItems[ii],product:e.target.value};
                    else newItems.push({product:e.target.value,qty:""});
                    setForm(f=>({...f,items:newItems.filter(x=>x.product||parseFloat(x.qty)>0)}));
                  }} style={{...S.inp,flex:1,padding:"5px 8px",fontSize:12}}>
                    <option value="">— Select Product —</option>
                    {products.map(p=><option key={p.name}>{p.name}</option>)}
                  </select>
                  <input type="number" value={item.qty||""} onChange={e=>{
                    const newItems=[...form.items];
                    if(ii<newItems.length) newItems[ii]={...newItems[ii],qty:e.target.value};
                    else newItems.push({product:"",qty:e.target.value});
                    setForm(f=>({...f,items:newItems.filter(x=>x.product||parseFloat(x.qty)>0)}));
                  }} placeholder="QTY" style={{...S.inp,width:100,padding:"5px 8px",fontSize:12,textAlign:"center"}}/>
                  {form.items.length>1&&<button onClick={()=>setForm(f=>({...f,items:f.items.filter((_,i)=>i!==ii)}))}
                    style={{background:"none",border:"none",color:"#4b5563",cursor:"pointer",fontSize:16}}>✕</button>}
                </div>
              ))}
            </div>
            <button onClick={()=>setForm(f=>({...f,items:[...f.items,{product:"",qty:""}]}))}
              style={{marginTop:8,padding:"4px 12px",borderRadius:6,border:"1px dashed #374151",background:"transparent",color:"#6b7280",cursor:"pointer",fontSize:11}}>
              + Add Product
            </button>
            <div style={{marginTop:8,fontSize:12,color:"#6b7280"}}>
              Total: <strong style={{color:"#f59e0b"}}>{fmtNum(form.items.reduce((s,i)=>s+(parseFloat(i.qty)||0),0))} units</strong>
            </div>
          </div>
        )}

        <div style={{display:"flex",gap:10,marginTop:22,justifyContent:"flex-end"}}>
          <button onClick={onClose} style={{padding:"9px 20px",borderRadius:7,border:"1px solid #374151",background:"transparent",color:"#9ca3af",cursor:"pointer"}}>Cancel</button>
          <button onClick={onSave} style={{padding:"9px 24px",borderRadius:7,border:"none",background:"#3b82f6",color:"#fff",fontWeight:700,cursor:"pointer"}}>{isEdit?"Save":"Create"}</button>
        </div>
      </div>
    </div>
  );
}

function ShippingBoard({shipments,setShipments,pos,products,warehouseSettings,locations,setLocations}) {
  const [modal,setModal]           = useState(false);
  const [editId,setEditId]         = useState(null);
  const [form,setForm]             = useState(EMPTY_SHIP);
  const [filterPO,setFilterPO]     = useState("");
  const [shipSearch,setShipSearch] = useState("");
  const [shipStatus,setShipStatus] = useState("all");
  const [shipSort,setShipSort]     = useState({field:"etaWarehouse",dir:"asc"});
  const [expandedShip,setExpandedShip] = useState({});
  const [showLocMgr,setShowLocMgr] = useState(false);
  const poNumbers = [...new Set(pos.map(p=>p.poNumber))].sort();

  const openAdd = () => { setEditId(null); setForm(EMPTY_SHIP); setModal(true); };
  const openEdit = sh => { setEditId(sh.id); setForm({...sh}); setModal(true); };
  const save = () => { if(!form.shipmentId?.trim()){alert('Shipment ID is required.');return;} if(!form.destination){alert('Please select a destination warehouse.');return;} if(editId) setShipments(p=>p.map(x=>x.id===editId?{...x,...form}:x)); else setShipments(p=>[...p,{...form,id:Date.now()}]); setModal(false); };
  const del = id => { if(window.confirm("Delete this shipment?")) setShipments(s=>s.filter(x=>x.id!==id)); };

  // ── 60-day critical forecast ──────────────────────────────────────────────
  const criticalIn60 = useMemo(()=>{
    const activePOs = pos.filter(p=>{
      if(p.eta && parseD(p.eta)>=TODAY) return true;
      const prod=products?.find(pr=>pr.name===p.product);
      const shipDays=parseFloat(prod?.shipDays)||0;
      if(p.inspectionDate && shipDays) {
        const d=new Date(p.inspectionDate+"T00:00:00"); d.setDate(d.getDate()+3+shipDays); if(d>=TODAY) return true;
      }
      if(prod && p.orderDate) {
        const lt=(parseFloat(prod.prodDays)||0)+shipDays;
        if(lt){ const d=new Date(p.orderDate+"T00:00:00"); d.setDate(d.getDate()+lt); if(d>=TODAY) return true; }
      }
      return false;
    });
    const critSet = new Set();
    (products||[]).forEach(prod=>{
      try {
        const rows = forecastProduct(prod, pos, shipments, products, [], null, locations);
        if(rows.slice(0,60).some(r=>parseInt(r.dos)<45)) critSet.add(prod.name);
      } catch(e) {}
    });
    return critSet;
  },[products, pos, shipments, locations]);

  const reconcile = useMemo(()=>{
    const map = {};
    shipments.forEach(s=>s.items.forEach(item=>{
      const k = s.poNumber+"||"+item.product;
      map[k] = (map[k]||0)+(parseFloat(item.qty)||0);
    }));
    return map;
  },[shipments]);

  const visible = useMemo(()=>{
    let out = shipments.filter(s=>{
      const matchPO     = !filterPO || s.poNumber===filterPO;
      const matchStatus = shipStatus==="all" || s.status===shipStatus;
      const matchSearch = !shipSearch || [s.shipmentId,s.containerRef,s.poNumber,s.destination,s.notes,...s.items.map(i=>i.product)].some(v=>String(v||"").toLowerCase().includes(shipSearch.toLowerCase()));
      return matchPO && matchStatus && matchSearch;
    });
    if(shipSort.field) {
      out = [...out].sort((a,b)=>{
        let va=a[shipSort.field]||"", vb=b[shipSort.field]||"";
        const cmp = String(va).localeCompare(String(vb));
        return shipSort.dir==="desc" ? -cmp : cmp;
      });
    }
    return out;
  },[shipments,filterPO,shipStatus,shipSearch,shipSort]);

  const statBadge = st => (
    <span style={{display:"inline-flex",alignItems:"center",gap:5,padding:"3px 10px",borderRadius:12,fontSize:11,fontWeight:700,background:(STATUS_COLOR[st]||"#6b7280")+"22",color:STATUS_COLOR[st]||"#6b7280"}}>
      <span style={{width:6,height:6,borderRadius:"50%",background:STATUS_COLOR[st]||"#6b7280",display:"inline-block"}}/>
      {st}
    </span>
  );

  return (
    <div style={{display:"flex",flexDirection:"column",height:"100%"}}>

      {/* ── Locations Manager ── */}
      <div style={{background:"#0d1117",borderBottom:"1px solid #1e2433",flexShrink:0}}>
            <div style={{display:"flex",alignItems:"center",gap:10,padding:"8px 18px",cursor:"pointer"}}
                 onClick={()=>setShowLocMgr(v=>!v)}>
              <span style={{color:"#4b5563",fontSize:12,transform:showLocMgr?"rotate(90deg)":"none",transition:"transform .2s",display:"inline-block"}}>▶</span>
              <span style={{color:"#9ca3af",fontSize:12,fontWeight:600}}>📍 Manage Locations</span>
              <span style={{fontSize:11,color:"#4b5563"}}>{(locations||[]).length} custom location{(locations||[]).length!==1?"s":""}</span>
              <div style={{flex:1}}/>
              {showLocMgr&&<button
                onClick={e=>{e.stopPropagation();setLocations(prev=>[...prev,{id:"loc_"+Date.now(),name:"New Location",type:"fulfillment",notes:""}]);}}
                style={{padding:"4px 12px",borderRadius:6,border:"none",background:"#3b82f6",color:"#fff",fontWeight:700,cursor:"pointer",fontSize:12}}>
                + Add Location
              </button>}
            </div>
            {showLocMgr&&(
              <div style={{padding:"0 18px 16px"}}>
                {(locations||[]).length===0
                  ? <div style={{color:"#4b5563",fontSize:12,padding:"8px 0"}}>
                      No custom locations yet. Add <strong style={{color:"#9ca3af"}}>Supplier Locations</strong> (factories/origins),{" "}
                      <strong style={{color:"#9ca3af"}}>Fulfillment Warehouses</strong> (counted in forecasting), or{" "}
                      <strong style={{color:"#f59e0b"}}>Storage Warehouses</strong> (tracked but excluded from forecasting).
                    </div>
                  : (()=>{
                      const groups = [
                        {type:"supplier",    label:"Supplier Locations",   color:"#6b7280", desc:"Origin / factory — appears in From dropdowns"},
                        {type:"fulfillment", label:"Fulfillment Warehouses",color:"#3b82f6", desc:"Counts toward available inventory in forecasting"},
                        {type:"storage",     label:"Storage Warehouses",   color:"#f59e0b", desc:"Tracked but excluded from forecasting inventory"},
                      ];
                      return groups.map(({type,label,color,desc})=>{
                        const locs = (locations||[]).filter(l=>l.type===type);
                        if(!locs.length) return null;
                        return (
                          <div key={type} style={{marginBottom:12}}>
                            <div style={{display:"flex",alignItems:"center",gap:8,marginBottom:6}}>
                              <span style={{width:8,height:8,borderRadius:"50%",background:color,display:"inline-block",flexShrink:0}}/>
                              <span style={{fontSize:11,fontWeight:700,color,textTransform:"uppercase",letterSpacing:.5}}>{label}</span>
                              <span style={{fontSize:10,color:"#4b5563"}}>{desc}</span>
                            </div>
                            <div style={{display:"flex",flexWrap:"wrap",gap:8,paddingLeft:16}}>
                              {locs.map(loc=>(
                                <div key={loc.id} style={{display:"flex",gap:8,alignItems:"center",padding:"8px 12px",background:"#111827",borderRadius:8,border:`1px solid ${color}33`,minWidth:300}}>
                                  <div style={{flex:1,display:"grid",gridTemplateColumns:"1fr 150px",gap:8}}>
                                    <div>
                                      <div style={{fontSize:10,color:"#6b7280",textTransform:"uppercase",letterSpacing:.4,marginBottom:3}}>Name</div>
                                      <input value={loc.name}
                                        onChange={e=>setLocations(prev=>prev.map(l=>l.id===loc.id?{...l,name:e.target.value}:l))}
                                        style={{...S.inp,padding:"4px 8px",fontSize:12}}/>
                                    </div>
                                    <div>
                                      <div style={{fontSize:10,color:"#6b7280",textTransform:"uppercase",letterSpacing:.4,marginBottom:3}}>Type</div>
                                      <select value={loc.type||"fulfillment"}
                                        onChange={e=>setLocations(prev=>prev.map(l=>l.id===loc.id?{...l,type:e.target.value}:l))}
                                        style={{...S.inp,padding:"4px 8px",fontSize:12}}>
                                        <option value="supplier">Supplier Location</option>
                                        <option value="fulfillment">Fulfillment Warehouse</option>
                                        <option value="storage">Storage Warehouse</option>
                                      </select>
                                    </div>
                                  </div>
                                  {loc.type==="storage"&&(
                                    <div style={{fontSize:9,color:"#f59e0b",background:"#431407",border:"1px solid #78350f",borderRadius:4,padding:"2px 6px",whiteSpace:"nowrap",flexShrink:0}}>
                                      ⚠ Excl. forecast
                                    </div>
                                  )}
                                  <button onClick={()=>{if(window.confirm("Remove "+loc.name+"?"))setLocations(prev=>prev.filter(l=>l.id!==loc.id));}}
                                    style={{background:"none",border:"1px solid #374151",borderRadius:5,color:"#f87171",cursor:"pointer",padding:"4px 8px",fontSize:13,flexShrink:0}}>✕</button>
                                </div>
                              ))}
                            </div>
                          </div>
                        );
                      });
                    })()
                }
              </div>
            )}
          </div>

      <div style={{display:"flex",gap:8,padding:"12px 18px",alignItems:"center",background:"#111827",borderBottom:"1px solid #1e2433",flexShrink:0,flexWrap:"wrap"}}>
        <span style={{color:"#f9fafb",fontWeight:700,fontSize:14}}>Shipping Board</span>
        <input value={shipSearch} onChange={e=>setShipSearch(e.target.value)} placeholder="Search ID, container, product…" style={{...S.inp,width:220,padding:"5px 10px",fontSize:12}}/>
        <select value={filterPO} onChange={e=>setFilterPO(e.target.value)} style={{...S.inp,width:170,padding:"5px 10px",fontSize:12}}>
          <option value="">All POs</option>
          {poNumbers.map(p=><option key={p}>{p}</option>)}
        </select>
        <select value={shipStatus} onChange={e=>setShipStatus(e.target.value)} style={{...S.inp,width:140,padding:"5px 10px",fontSize:12}}>
          <option value="all">All Statuses</option>
          {SHIP_STATUSES.map(st=><option key={st}>{st}</option>)}
        </select>
        <select value={shipSort.field+":"+shipSort.dir} onChange={e=>{const[f,d]=e.target.value.split(":");setShipSort({field:f,dir:d});}} style={{...S.inp,width:180,padding:"5px 10px",fontSize:12}}>
          <option value="etaWarehouse:asc">ETA (soonest first)</option>
          <option value="etaWarehouse:desc">ETA (latest first)</option>
          <option value="pickupDate:asc">Pickup (soonest first)</option>
          <option value="pickupDate:desc">Pickup (latest first)</option>
          <option value="shipmentId:asc">Shipment ID A→Z</option>
          <option value="shipmentId:desc">Shipment ID Z→A</option>
          <option value="poNumber:asc">PO Number A→Z</option>
          <option value="status:asc">Status A→Z</option>
        </select>
        {(shipSearch||filterPO||shipStatus!=="all")&&<button onClick={()=>{setShipSearch("");setFilterPO("");setShipStatus("all");}} style={{padding:"5px 10px",borderRadius:6,border:"1px solid #374151",background:"transparent",color:"#9ca3af",cursor:"pointer",fontSize:11}}>Clear</button>}
        <span style={{color:"#6b7280",fontSize:13}}>{visible.length} shipment{visible.length!==1?"s":""}</span>
        {SHIP_STATUSES.map(st=>{
          const n = visible.filter(s=>s.status===st).length;
          return <span key={st} style={{fontSize:12,color:STATUS_COLOR[st]}}>{st}: <strong>{n}</strong></span>;
        })}
        <div style={{flex:1}}/>
        <button onClick={()=>{
          const en = warehouseSettings?.east?.name||"A2BE";
          const wn = warehouseSettings?.west?.name||"A2BW";
          const typeLabel = t => t==="supplier-to-wh"?"Supplier → WH":t==="wh-to-storage"?"WH → Storage":t==="storage-to-wh"?"Storage → WH":"—";
          const hdr = [
            "Shipment ID","PO Number","Container Ref","Shipment Type",
            "Product","SKU","ASIN","Units",
            "Pickup Date","ETD","ETA to Port","WH Arrival","Lead Time (days)",
            "From","To","Status","Notes",
          ];
          const rows = [];
          visible.forEach(s=>{
            const pickup = s.pickupDate||"";
            const eta    = s.etaWarehouse||"";
            const lt     = pickup && eta
              ? Math.ceil((parseD(eta)-parseD(pickup))/86400000)
              : "";
            const from = s.fromLocation||(s.shipmentType==="storage-to-wh"?"(Storage)":en);
            const to   = s.destination||"";
            (s.items||[]).forEach(item=>{
              const prod = products?.find(p=>p.name===item.product);
              rows.push([
                s.shipmentId||"",
                s.poNumber||"",
                s.containerRef||"",
                typeLabel(s.shipmentType),
                item.product||"",
                item.sku||prod?.sku||"",
                item.asin||prod?.asin||"",
                parseFloat(item.qty)||0,
                pickup,
                s.etd||"",
                eta,
                s.etaAppointment||"",
                lt,
                from,
                to,
                s.status||"",
                s.notes||"",
              ]);
            });
            // Shipments with no items still get a row
            if(!s.items||s.items.length===0) {
              rows.push([
                s.shipmentId||"",s.poNumber||"",s.containerRef||"",typeLabel(s.shipmentType),
                "","","","",pickup,s.etd||"",eta,s.etaAppointment||"",lt,from,to,s.status||"",s.notes||"",
              ]);
            }
          });
          const csv = [hdr,...rows].map(r=>r.map(v=>`"${String(v).replace(/"/g,'""')}"`).join(",")).join("\n");
          const a = document.createElement("a");
          a.href = "data:text/csv,"+encodeURIComponent(csv);
          a.download = `shipping-board-${TODAY.toISOString().split("T")[0]}.csv`;
          a.click();
        }} style={{padding:"6px 14px",borderRadius:7,border:"1px solid #374151",background:"transparent",color:"#9ca3af",cursor:"pointer",fontSize:12,fontWeight:600}}>
          ⬇ Export CSV
        </button>
        <button onClick={openAdd} style={{padding:"8px 18px",borderRadius:7,border:"none",background:"#3b82f6",color:"#fff",fontWeight:700,cursor:"pointer",fontSize:13}}>+ Add Shipment</button>
      </div>

      <div style={{overflowY:"auto",flex:1}}>
        {visible.length===0 ? (
          <div style={{padding:60,textAlign:"center",color:"#4b5563"}}>
            <div style={{fontSize:32,marginBottom:12}}>🚢</div>
            <div style={{fontSize:15,fontWeight:600,color:"#6b7280"}}>No shipments yet</div>
          </div>
        ) : (
          <table style={{borderCollapse:"collapse",width:"100%",fontSize:12}}>
            <thead><tr>
              {["","Shipment ID","Container","PO","SKUs","Units","Total CBM","Freight","Pickup","ETD","ETA to Port","WH Arrival","Lead Time","From","To","Status","Notes",""].map(h=>(
                <th key={h||"exp"} style={{...S.th,textAlign:"left",minWidth:h==="Shipment ID"?140:h==="SKUs"?160:h==="Freight"?110:h==="Lead Time"?82:h==="Notes"?120:80}}>{h}</th>
              ))}
            </tr></thead>
            <tbody>
              {visible.map((ship,i)=>{
                const isOpen = expandedShip[ship.id];
                const rowBg  = i%2===0?"#0d1117":"#111827";

                // ── per-item CBM + velocity calc ──────────────────────────
                const CM3_TO_M3 = 0.000001;
                const todayStr = TODAY.toISOString().split("T")[0];
                const itemsRaw = ship.items.map(it=>{
                  const prod = products?.find(pr=>pr.name===it.product);
                  const qty  = parseFloat(it.qty)||0;
                  const upc  = parseFloat(prod?.qtyPerCarton||prod?.upc)||1;
                  const cartons = qty / upc;
                  const l = parseFloat(prod?.cartonLength)||0;
                  const w = parseFloat(prod?.cartonWidth)||0;
                  const h = parseFloat(prod?.cartonHeight)||0;
                  const hasDims = l>0 && w>0 && h>0;
                  const cbm = hasDims ? cartons * l * w * h * CM3_TO_M3 : null;
                  const vel = prod && Array.isArray(prod.vel) ? getVel(prod.vel, todayStr) : 0;
                  const isCrit = criticalIn60.has(it.product);
                  return {...it, prod, qty, cartons, cbm, hasDims, sku: it.sku||prod?.sku||"", vel, isCrit};
                });
                // sort by velocity descending
                const itemsWithCbm = [...itemsRaw].sort((a,b)=>b.vel-a.vel);

                const totalCbm   = itemsWithCbm.reduce((s,it)=>s+(it.cbm||0),0);
                const totalUnits = itemsWithCbm.reduce((s,it)=>s+it.qty,0);
                const missingDims = itemsWithCbm.some(it=>!it.hasDims);
                const skuCount   = ship.items.length;
                const etaDays    = ship.etaWarehouse ? Math.ceil((parseD(ship.etaWarehouse)-TODAY)/86400000) : null;
                const hasCritical = itemsWithCbm.some(it=>it.isCrit);

                // colour ramp for CBM bars
                const BAR_COLORS = ["#3b82f6","#8b5cf6","#10b981","#f59e0b","#ec4899","#06b6d4","#f97316","#84cc16"];

                // critical highlight styling
                const critBorder = hasCritical ? "3px solid #ef4444" : "3px solid transparent";
                const critBg     = hasCritical ? (i%2===0?"#150a0a":"#1a0a0a") : rowBg;

                return (
                  <>
                  <tr key={ship.id} style={{background:critBg,cursor:"pointer",borderLeft:critBorder}}
                      onClick={()=>setExpandedShip(e=>({...e,[ship.id]:!e[ship.id]}))}
                      onMouseEnter={e=>{e.currentTarget.style.background="#1a2035";}}
                      onMouseLeave={e=>{e.currentTarget.style.background=critBg;}}>
                    {/* expand toggle */}
                    <td style={{...S.td,width:28,textAlign:"center",color:"#4b5563",fontSize:13,paddingRight:0}}>
                      <span style={{display:"inline-block",transition:"transform .2s",transform:isOpen?"rotate(90deg)":"rotate(0deg)"}}>▶</span>
                    </td>
                    <td style={{...S.td,fontWeight:700,color:"#f9fafb"}}>
                      {ship.shipmentId||"—"}
                      {hasCritical&&<div style={{fontSize:9,color:"#ef4444",fontWeight:700,marginTop:2}}>⚠ CRITICAL SKU</div>}
                    </td>
                    <td style={{...S.td,color:"#9ca3af",fontSize:11}}>{ship.containerRef||"—"}</td>
                    <td style={{...S.td,color:"#93c5fd"}}>{ship.poNumber}</td>
                    {/* SKU summary pills — sorted by velocity */}
                    <td style={{...S.td,maxWidth:200}}>
                      <div style={{display:"flex",flexWrap:"wrap",gap:3}}>
                        {itemsWithCbm.slice(0,4).map((it,ii)=>(
                          <span key={ii} style={{fontSize:10,padding:"1px 6px",borderRadius:10,
                            background:it.isCrit?"#450a0a":"#1e293b",
                            color:it.isCrit?"#fca5a5":"#93c5fd",
                            whiteSpace:"nowrap",maxWidth:130,overflow:"hidden",textOverflow:"ellipsis",
                            border:it.isCrit?"1px solid #ef444444":"none"}} title={it.product}>
                            {it.isCrit?"⚠ ":""}{it.product}
                          </span>
                        ))}
                        {skuCount>4&&<span style={{fontSize:10,color:"#4b5563"}}>+{skuCount-4}</span>}
                      </div>
                    </td>
                    <td style={{...S.td,color:"#f59e0b",fontWeight:700}}>{fmtNum(totalUnits)}</td>
                    <td style={{...S.td,color:"#a78bfa",fontWeight:600}}>
                      {totalCbm>0 ? totalCbm.toFixed(3)+" m³" : <span style={{color:"#374151"}}>—</span>}
                      {missingDims&&<div style={{fontSize:9,color:"#6b7280"}}>partial</div>}
                    </td>
                    {/* Freight */}
                    <td style={S.td}>{(()=>{
                      const fc = parseFloat(ship.freightCost);
                      if(!fc) return <span style={{color:"#374151"}}>—</span>;
                      const freightDays = ship.freightDueDate ? Math.ceil((parseD(ship.freightDueDate)-TODAY)/86400000) : null;
                      const freightColor = ship.freightPaid?"#10b981":freightDays!=null&&freightDays<0?"#ef4444":freightDays!=null&&freightDays<=14?"#f59e0b":"#f59e0b";
                      return (
                        <div>
                          <div style={{color:freightColor,fontWeight:800,fontSize:13}}>{fmtCur(fc)}</div>
                          {ship.freightPaid
                            ? <div style={{fontSize:10,color:"#10b981",fontWeight:600}}>✓ Paid {ship.freightPaidDate?fmtDate(ship.freightPaidDate):""}</div>
                            : ship.freightDueDate
                              ? <div style={{fontSize:11,color:freightDays!=null&&freightDays<0?"#ef4444":"#f59e0b",fontWeight:600}}>
                                  Due {fmtDate(ship.freightDueDate)}
                                  {freightDays!=null&&<span style={{fontSize:10,color:freightDays<0?"#ef4444":"#6b7280",marginLeft:4}}>
                                    {freightDays<0?`(${Math.abs(freightDays)}d overdue)`:freightDays===0?"(today)":`(in ${freightDays}d)`}
                                  </span>}
                                </div>
                              : <div style={{fontSize:10,color:"#6b7280"}}>⚠ No due date set</div>
                          }
                          {ship.freightInvoiceUrl&&<a href={ship.freightInvoiceUrl} target="_blank" rel="noopener noreferrer" style={{fontSize:10,color:"#60a5fa",textDecoration:"none"}}>📎 Invoice ↗</a>}
                        </div>
                      );
                    })()}</td>
                    <td style={S.td}>{fmtDate(ship.pickupDate)}</td>
                    <td style={S.td}>{fmtDate(ship.etd)}</td>
                    <td style={S.td}>
                      <span style={{color:"#6ee7b7",fontWeight:600}}>{fmtDate(ship.etaWarehouse)}</span>
                      {etaDays!=null&&<div style={{fontSize:10,color:"#6b7280"}}>{etaDays>0?"in "+etaDays+"d":etaDays===0?"today":"arrived"}</div>}
                    </td>
                    <td style={S.td}>{fmtDate(ship.etaAppointment)}</td>
                    {/* Lead Time: Pickup → WH Arrival (APPT) */}
                    <td style={S.td}>{(()=>{
                      if(!ship.pickupDate || !ship.etaAppointment) return <span style={{color:"#374151"}}>—</span>;
                      const days = Math.round((parseD(ship.etaAppointment)-parseD(ship.pickupDate))/86400000);
                      const color = days<=35?"#10b981":days<=50?"#f59e0b":"#ef4444";
                      return <span style={{color,fontWeight:700,fontSize:12}}>{days}d</span>;
                    })()}</td>
                    <td style={{...S.td,color:"#6b7280",fontSize:11}}>{ship.fromLocation||"—"}</td>
                    <td style={S.td}>
                      {ship.destination
                        ? (()=>{
                            const isEast = ship.destination===(warehouseSettings?.east?.name||"A2BE");
                            const isWest = ship.destination===(warehouseSettings?.west?.name||"A2BW");
                            const color = isEast?WH_COLOR.east:isWest?WH_COLOR.west:"#a78bfa";
                            return <span style={{color,fontWeight:600,fontSize:11}}>{ship.destination}</span>;
                          })()
                        : <span style={{color:"#4b5563"}}>—</span>}
                    </td>
                    <td style={S.td} onClick={e=>e.stopPropagation()}>{statBadge(ship.status)}</td>
                    <td style={{...S.td,color:"#6b7280",maxWidth:120,overflow:"hidden",textOverflow:"ellipsis"}}>{ship.notes||""}</td>
                    <td style={S.td} onClick={e=>e.stopPropagation()}>
                      <button onClick={()=>openEdit(ship)} style={{background:"none",border:"1px solid #374151",borderRadius:5,color:"#60a5fa",cursor:"pointer",padding:"3px 8px",fontSize:11,marginRight:4}}>Edit</button>
                      <button onClick={()=>del(ship.id)} style={{background:"none",border:"1px solid #374151",borderRadius:5,color:"#f87171",cursor:"pointer",padding:"3px 8px",fontSize:11}}>✕</button>
                    </td>
                  </tr>

                  {/* ── expanded SKU detail row ── */}
                  {isOpen && (
                    <tr key={ship.id+"-detail"} style={{background:"#080d17"}}>
                        <td colSpan={16} style={{padding:"0 0 0 28px",borderBottom:"2px solid #1e3a5f",borderLeft:critBorder}}>
                        <div style={{padding:"14px 16px 14px 0"}}>
                          <div style={{display:"flex",alignItems:"center",gap:16,marginBottom:10}}>
                            <div style={{fontSize:11,fontWeight:700,color:"#3b82f6",textTransform:"uppercase",letterSpacing:.7}}>
                              SKU Breakdown — {ship.shipmentId}
                              {totalCbm>0&&<span style={{marginLeft:10,color:"#6b7280",fontWeight:400,fontSize:10}}>Total: {totalCbm.toFixed(3)} m³</span>}
                            </div>
                            {hasCritical&&<span style={{fontSize:10,fontWeight:700,color:"#ef4444",background:"#450a0a",padding:"2px 8px",borderRadius:8,border:"1px solid #ef444444"}}>⚠ Contains critical SKU(s) in next 60 days</span>}
                            <div style={{flex:1,fontSize:10,color:"#4b5563",textAlign:"right"}}>Sorted by velocity ↓</div>
                          </div>

                          {/* header row */}
                          <div style={{display:"grid",gridTemplateColumns:"150px 140px 60px 65px 65px 70px 80px 90px",gap:"0 8px",padding:"4px 10px",background:"#0d1117",borderRadius:"6px 6px 0 0",marginBottom:1}}>
                            {["Product","Full SKU","Vel/day","Units","Cartons","CBM (m³)","% of Vol","Landed COGS"].map(h=>(
                              <div key={h} style={{fontSize:10,fontWeight:700,color:"#6b7280",textTransform:"uppercase",letterSpacing:.4}}>{h}</div>
                            ))}
                          </div>

                          {itemsWithCbm.map((it,ii)=>{
                            const pct   = totalCbm>0 && it.cbm!=null ? (it.cbm/totalCbm*100) : null;
                            const color = BAR_COLORS[ii % BAR_COLORS.length];
                            const fc = parseFloat(ship.freightCost)||0;
                            const costPerUnit = parseFloat(it.prod?.pricePerUnit)||0;
                            const freightPerUnit = (fc>0 && pct!=null && it.qty>0) ? (fc * (pct/100)) / it.qty : null;
                            const landedCogs = costPerUnit>0 ? costPerUnit + (freightPerUnit||0) : null;
                            return (
                              <div key={ii} style={{display:"grid",gridTemplateColumns:"150px 140px 60px 65px 65px 70px 80px 90px",gap:"0 8px",padding:"8px 10px",
                                background:it.isCrit?"#150808":(ii%2===0?"#0a0e1a":"#0d1117"),
                                alignItems:"center",
                                borderRadius:ii===itemsWithCbm.length-1?"0 0 6px 6px":0,
                                borderLeft:it.isCrit?"2px solid #ef4444":"2px solid transparent"}}>
                                <div style={{display:"flex",alignItems:"center",gap:5}}>
                                  {it.isCrit&&<span style={{color:"#ef4444",fontSize:11}}>⚠</span>}
                                  <div style={{color:it.isCrit?"#fca5a5":"#e5e7eb",fontWeight:600,fontSize:12,overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap"}}>{it.product}</div>
                                </div>
                                <div style={{color:"#60a5fa",fontSize:11,fontFamily:"monospace",overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap"}}>{it.sku||"—"}</div>
                                <div style={{color:"#93c5fd",fontSize:12,fontWeight:600}}>{it.vel>0?it.vel.toFixed(1):"—"}</div>
                                <div style={{color:"#f59e0b",fontWeight:700,fontSize:12}}>{fmtNum(it.qty)}</div>
                                <div style={{color:"#9ca3af",fontSize:12}}>{it.cartons.toFixed(1)}</div>
                                <div style={{color:"#a78bfa",fontSize:12}}>
                                  {it.cbm!=null ? it.cbm.toFixed(3) : <span style={{color:"#374151",fontSize:10}}>no dims</span>}
                                </div>
                                {/* CBM % bar */}
                                <div style={{display:"flex",alignItems:"center",gap:4}}>
                                  {pct!=null ? (
                                    <>
                                      <div style={{flex:1,height:7,background:"#1e2433",borderRadius:3,overflow:"hidden",minWidth:36}}>
                                        <div style={{height:"100%",width:pct.toFixed(1)+"%",background:color,borderRadius:3}}/>
                                      </div>
                                      <span style={{fontSize:11,fontWeight:700,color,minWidth:32,textAlign:"right"}}>{pct.toFixed(0)}%</span>
                                    </>
                                  ) : <span style={{color:"#374151",fontSize:10}}>—</span>}
                                </div>
                                {/* Landed COGS */}
                                <div>
                                  {landedCogs!=null ? (
                                    <div>
                                      <div style={{color:"#10b981",fontWeight:700,fontSize:12}}>{fmtCur(landedCogs)}</div>
                                      {freightPerUnit!=null&&<div style={{fontSize:9,color:"#4b5563",marginTop:1}}>+{fmtCur(freightPerUnit)} freight</div>}
                                    </div>
                                  ) : (
                                    <span style={{color:"#374151",fontSize:10}}>{!costPerUnit?"no cost":"—"}</span>
                                  )}
                                </div>
                              </div>
                            );
                          })}

                          {/* totals footer */}
                          <div style={{display:"grid",gridTemplateColumns:"150px 140px 60px 65px 65px 70px 80px 90px",gap:"0 8px",padding:"8px 10px",background:"#111827",borderTop:"1px solid #1e3a5f",borderRadius:"0 0 6px 6px",marginTop:1}}>
                            <div style={{color:"#9ca3af",fontWeight:700,fontSize:11,gridColumn:"1/3"}}>Totals</div>
                            <div/>
                            <div style={{color:"#f59e0b",fontWeight:700,fontSize:12}}>{fmtNum(totalUnits)}</div>
                            <div style={{color:"#9ca3af",fontSize:12}}>{itemsWithCbm.reduce((s,it)=>s+it.cartons,0).toFixed(1)}</div>
                            <div style={{color:"#a78bfa",fontWeight:700,fontSize:12}}>{totalCbm>0?totalCbm.toFixed(3)+" m³":"—"}</div>
                            <div style={{display:"flex",alignItems:"center",gap:4}}>
                              {totalCbm>0&&(
                                <div style={{flex:1,height:5,background:"#1e2433",borderRadius:3,overflow:"hidden",display:"flex"}}>
                                  {itemsWithCbm.filter(it=>it.cbm!=null).map((it,ii)=>(
                                    <div key={ii} style={{height:"100%",width:(it.cbm/totalCbm*100)+"%",background:BAR_COLORS[ii%BAR_COLORS.length]}}/>
                                  ))}
                                </div>
                              )}
                            </div>
                            {(()=>{
                              const fc = parseFloat(ship.freightCost)||0;
                              const totalLanded = itemsWithCbm.reduce((s,it)=>{
                                const cost=parseFloat(it.prod?.pricePerUnit)||0;
                                const pct=totalCbm>0&&it.cbm!=null?(it.cbm/totalCbm*100):null;
                                const fpu=fc>0&&pct!=null&&it.qty>0?(fc*(pct/100))/it.qty:0;
                                return cost>0?s+(cost+fpu)*it.qty:s;
                              },0);
                              return totalLanded>0
                                ? <div style={{color:"#10b981",fontWeight:700,fontSize:12}}>{fmtCur(totalLanded)}</div>
                                : <div style={{color:"#374151",fontSize:11}}>—</div>;
                            })()}
                          </div>

                        </div>
                      </td>
                    </tr>
                  )}
                  </>
                );
              })}
            </tbody>
          </table>
        )}

      </div>
      {modal && <ShipModal form={form} setForm={setForm} onSave={save} onClose={()=>setModal(false)} isEdit={!!editId} pos={pos} poNumbers={poNumbers} products={products} warehouseSettings={warehouseSettings} locations={locations}/>}
    </div>
  );
}

// ─── Forecast Chart ───────────────────────────────────────────────────────────
function ForecastChart({rows,days,warehouseSettings,prod,visibleDOS}) {
  const canvasRef = useRef(null);
  const chartRef  = useRef(null);
  useEffect(()=>{
    if(!rows.length||!canvasRef.current) return;
    const step = days<=90?3:days<=180?7:14;
    const labels = rows.map((r,i)=>i%step!==0?"":parseD(r.date).toLocaleDateString("en-US",{month:"short",day:"numeric"}));
    const dosData  = rows.map(r=>Math.min(parseInt(r.dos),500));
    const dosEData = rows.map(r=>Math.min(r.dosEast??parseInt(r.dos),500));
    const dosWData = rows.map(r=>Math.min(r.dosWest??parseInt(r.dos),500));
    const velData  = rows.map(r=>parseFloat(r.vel));
    const velEData = rows.map(r=>parseFloat(r.velEast||0));
    const velWData = rows.map(r=>parseFloat(r.velWest||0));
    const recIdxs  = rows.map((r,i)=>r.receipt>0?i:null).filter(i=>i!==null);
    const recEIdxs = rows.map((r,i)=>r.receiptEast>0?i:null).filter(i=>i!==null);
    const recWIdxs = rows.map((r,i)=>r.receiptWest>0?i:null).filter(i=>i!==null);
    const ordEIdxs = rows.map((r,i)=>r.orderUnitsEast?i:null).filter(i=>i!==null);
    const ordWIdxs = rows.map((r,i)=>r.orderUnitsWest?i:null).filter(i=>i!==null);
    const sugIdxs  = rows.map((r,i)=>(r.suggestedArrival||r.autoSuggestedReceipt>0)?i:null).filter(i=>i!==null);
    const eName = warehouseSettings?.east?.name||"East";
    const wName = warehouseSettings?.west?.name||"West";
    const n = rows.length;
    if(chartRef.current){chartRef.current.destroy();chartRef.current=null;}
    const ctx = canvasRef.current.getContext("2d");
    const zonePlugin = {id:"dosZones",beforeDraw(chart){
      const {ctx:c,chartArea:{left,right,top,bottom},scales:{yDOS}} = chart;
      if(!yDOS) return;
      const toY = v => yDOS.getPixelForValue(v);
      [{from:0,to:45,color:"rgba(239,68,68,0.10)"},{from:45,to:90,color:"rgba(245,158,11,0.09)"},
       {from:90,to:120,color:"rgba(16,185,129,0.08)"},{from:120,to:500,color:"rgba(59,130,246,0.05)"}
      ].forEach(({from,to,color})=>{
        const y1=Math.min(toY(from),bottom), y2=Math.max(toY(to),top);
        if(y2<bottom&&y1>top){c.fillStyle=color;c.fillRect(left,y2,right-left,y1-y2);}
      });
    }};
    chartRef.current = new Chart(ctx,{
      type:"line", plugins:[zonePlugin],
      data:{labels,datasets:[
        {label:eName+" DOS",data:dosEData,borderColor:WH_COLOR.east,backgroundColor:"transparent",borderWidth:2.5,hidden:visibleDOS&&!visibleDOS.east,
         pointRadius:rows.map((_,i)=>recEIdxs.includes(i)?5:ordEIdxs.includes(i)?7:0),
         pointStyle:rows.map((_,i)=>ordEIdxs.includes(i)?"triangle":"circle"),
         pointBackgroundColor:rows.map((_,i)=>ordEIdxs.includes(i)?WH_COLOR.east:recEIdxs.includes(i)?"#fff":WH_COLOR.east),
         pointBorderColor:WH_COLOR.east,pointBorderWidth:2,fill:false,tension:0.2,yAxisID:"yDOS"},
        {label:wName+" DOS",data:dosWData,borderColor:WH_COLOR.west,backgroundColor:"transparent",borderWidth:2.5,hidden:visibleDOS&&!visibleDOS.west,
         pointRadius:rows.map((_,i)=>recWIdxs.includes(i)?5:ordWIdxs.includes(i)?7:0),
         pointStyle:rows.map((_,i)=>ordWIdxs.includes(i)?"triangle":"circle"),
         pointBackgroundColor:rows.map((_,i)=>ordWIdxs.includes(i)?WH_COLOR.west:recWIdxs.includes(i)?"#fff":WH_COLOR.west),
         pointBorderColor:WH_COLOR.west,pointBorderWidth:2,fill:false,tension:0.2,yAxisID:"yDOS"},
        {label:"Combined DOS",data:dosData,borderColor:"#94a3b8",backgroundColor:"transparent",borderWidth:1.5,
         pointRadius:0,fill:false,tension:0.1,yAxisID:"yDOS",borderDash:[3,2],hidden:visibleDOS?!visibleDOS.combined:true},
        {label:"Max DOS",data:Array(n).fill(120),borderColor:"rgba(16,185,129,0.7)",borderWidth:1.5,borderDash:[8,4],pointRadius:0,fill:false,yAxisID:"yDOS"},
        {label:"Min DOS", data:Array(n).fill(90), borderColor:"rgba(245,158,11,0.7)", borderWidth:1.5,borderDash:[8,4],pointRadius:0,fill:false,yAxisID:"yDOS"},
        {label:"Critical", data:Array(n).fill(45), borderColor:"rgba(239,68,68,0.85)",borderWidth:1.5,borderDash:[5,3],pointRadius:0,fill:false,yAxisID:"yDOS"},
        {label:"Combined Vel",data:velData,borderColor:"#a78bfa",backgroundColor:"transparent",borderWidth:1.5,pointRadius:0,fill:false,tension:0.3,yAxisID:"yVel",hidden:false},
        {label:eName+" Vel",data:velEData,borderColor:"#60a5fa",backgroundColor:"transparent",borderWidth:1,pointRadius:0,fill:false,tension:0.3,yAxisID:"yVel",borderDash:[3,2],hidden:true},
        {label:wName+" Vel",data:velWData,borderColor:"#34d399",backgroundColor:"transparent",borderWidth:1,pointRadius:0,fill:false,tension:0.3,yAxisID:"yVel",borderDash:[3,2],hidden:true},
      ]},
      options:{responsive:true,maintainAspectRatio:false,interaction:{mode:"index",intersect:false},
        plugins:{
          legend:{position:"top",align:"end",labels:{color:"#9ca3af",boxWidth:12,font:{size:11},
            filter:(item)=>{
              if(!item.text) return false;
              if(item.text==="Combined Vel"||item.text.endsWith(" Vel")) return false;
              return true;
            }
          }},
          tooltip:{backgroundColor:"#1a2035",borderColor:"#374151",borderWidth:1,titleColor:"#e5e7eb",bodyColor:"#9ca3af",
            callbacks:{
              title:items=>fmtDate(rows[items[0]?.dataIndex]?.date),
              afterBody:items=>{
                const r = rows[items[0]?.dataIndex];
                const l = [];
                const en=warehouseSettings?.east?.name||"East"; const wn=warehouseSettings?.west?.name||"West";
                if(r?.receiptEast>0) l.push("📦 "+en+" receipt: +"+fmtNum(r.receiptEast));
                if(r?.receiptWest>0) l.push("📦 "+wn+" receipt: +"+fmtNum(r.receiptWest));
                if(r?.receipt>0&&!r.receiptEast&&!r.receiptWest) l.push("✅ Receipt: +"+fmtNum(r.receipt)+" ("+r.receiptLabel+")");
                if(r?.invEast!=null) l.push(en+": "+fmtNum(r.invEast)+" units → "+(r.dosEast<999?r.dosEast+"d DOS":"∞"));
                if(r?.invWest!=null) l.push(wn+": "+fmtNum(r.invWest)+" units → "+(r.dosWest<999?r.dosWest+"d DOS":"∞"));
                if(r?.orderUnitsEast) l.push("🔵 Order "+en+": "+fmtNum(r.orderUnitsEast)+" → arrives "+fmtDate(r.orderArrivalEast));
                if(r?.orderUnitsWest) l.push("🟠 Order "+wn+": "+fmtNum(r.orderUnitsWest)+" → arrives "+fmtDate(r.orderArrivalWest));
                if(r?.suggestedArrival) l.push("🟡 Order Date Arrival: +"+fmtNum(r.suggestedArrival.units)+" (ordered "+fmtDate(r.suggestedArrival.orderDate)+")");
                if(r?.autoSuggestedReceipt>0) l.push("🟡 Order Date Arrival: +"+fmtNum(r.autoSuggestedReceipt));
                return l;
              }
            }
          }
        },
        scales:{
          x:{ticks:{color:"#6b7280",maxRotation:45,font:{size:10},autoSkip:true,maxTicksLimit:days<=90?20:18},grid:{color:"#1e2433"}},
          yDOS:{position:"left",title:{display:true,text:"Days of Supply",color:"#9ca3af",font:{size:11}},ticks:{color:"#6b7280",font:{size:10}},grid:{color:"#1e2433"},min:0},
          yVel:{position:"right",title:{display:true,text:"Daily Velocity",color:"#9ca3af",font:{size:11}},ticks:{color:"#6b7280",font:{size:10}},grid:{drawOnChartArea:false},min:0},
        }
      }
    });
    return ()=>{if(chartRef.current){chartRef.current.destroy();chartRef.current=null;}};
  },[rows,days,visibleDOS]);
  return <div style={{position:"relative",height:260,padding:"4px 0"}}><canvas ref={canvasRef}/></div>;
}

// ─── Forecasting Tab ──────────────────────────────────────────────────────────
function Forecasting({products,pos,shipments,suggested,warehouseSettings,locations}) {
  const [selected,setSelected] = useState(products[0]?.name||"");
  const [days,setDays] = useState(90);
  const [visibleDOS,setVisibleDOS] = useState({east:true,west:true,combined:false});
  const toggleDOS = key => setVisibleDOS(p=>({...p,[key]:!p[key]}));
  const activePOs = useMemo(()=>pos.filter(p=>{
    if(p.eta && parseD(p.eta)>=TODAY) return true;
    const prod=products?.find(pr=>pr.name===p.product);
    const shipDays=parseFloat(prod?.shipDays)||0;
    if(p.inspectionDate && shipDays) {
      const d=new Date(p.inspectionDate+"T00:00:00"); d.setDate(d.getDate()+3+shipDays); if(d>=TODAY) return true;
    }
    if(prod && p.orderDate) {
      const lt=(parseFloat(prod.prodDays)||0)+shipDays;
      if(lt){ const d=new Date(p.orderDate+"T00:00:00"); d.setDate(d.getDate()+lt); if(d>=TODAY) return true; }
    }
    return false;
  }),[pos,products]);
  const prod = products.find(p=>p.name===selected);
  const allRows = useMemo(()=>prod?forecastProduct(prod,pos,shipments,products,suggested,warehouseSettings,locations):[], [prod,pos,shipments,products,suggested,warehouseSettings,locations]);
  const visible = allRows.slice(0,days);
  const dosClr = d => d>=90?"#10b981":d>=45?"#f59e0b":"#ef4444";
  const btn = active => ({padding:"5px 14px",borderRadius:6,border:"none",cursor:"pointer",fontSize:12,fontWeight:600,background:active?"#3b82f6":"#1a2035",color:active?"#fff":"#6b7280"});

  return (
    <div style={{display:"flex",flexDirection:"column",height:"100%"}}>
      <div style={{display:"flex",gap:12,padding:"12px 18px",alignItems:"center",background:"#111827",borderBottom:"1px solid #1e2433",flexShrink:0,flexWrap:"wrap"}}>
        <span style={{color:"#9ca3af",fontSize:13,fontWeight:600}}>SKU:</span>
        <select value={selected} onChange={e=>setSelected(e.target.value)} style={{...S.inp,width:160}}>
          {products.map(p=><option key={p.name}>{p.name}</option>)}
        </select>
        {prod && (
          <>
            <span style={{color:"#60a5fa",fontSize:11,fontFamily:"monospace",background:"#0d1117",padding:"3px 8px",borderRadius:5,border:"1px solid #2d3748"}}>{prod.sku||"—"}</span>
            <span style={{color:"#4b5563",fontSize:12}}>LT: <strong style={{color:"#93c5fd"}}>{prod.prodDays+prod.shipDays}d</strong></span>
            <span style={{color:"#4b5563",fontSize:12}}>Min: <strong style={{color:"#f59e0b"}}>{prod.minDOS}d</strong></span>
            <span style={{color:"#4b5563",fontSize:12}}>Max: <strong style={{color:"#10b981"}}>{prod.maxDOS}d</strong></span>
          </>
        )}
        <div style={{flex:1}}/>
        <div style={{display:"flex",gap:4,background:"#0d1117",padding:4,borderRadius:8,border:"1px solid #2d3748"}}>
          {[{l:"90 Days",v:90},{l:"180 Days",v:180},{l:"1 Year",v:365}].map(({l,v})=>(
            <button key={v} onClick={()=>setDays(v)} style={btn(days===v)}>{l}</button>
          ))}
        </div>
      </div>

      <div style={{background:"#111827",borderBottom:"1px solid #1e2433",padding:"8px 20px 12px",flexShrink:0}}>
        {/* Chart title row + reference line legend top-right */}
        <div style={{display:"flex",alignItems:"center",justifyContent:"space-between",marginBottom:4,flexWrap:"wrap",gap:8}}>
          <div style={{fontSize:13,fontWeight:700,color:"#e5e7eb",display:"flex",gap:10,alignItems:"center"}}>
            {selected}
            {prod?.sku && <span style={{fontSize:11,color:"#60a5fa",fontFamily:"monospace",fontWeight:500,background:"#0d1117",padding:"2px 7px",borderRadius:5,border:"1px solid #2d3748"}}>{prod.sku}</span>}
            — {days===365?"1-Year":days+"-Day"} Forecast
          </div>
          {/* Reference lines — top right */}
          <div style={{display:"flex",gap:8,alignItems:"center",flexWrap:"wrap"}}>
            {[
              {label:"Max DOS",  color:"#10b981"},
              {label:"Min DOS",  color:"#f59e0b"},
              {label:"Critical", color:"#ef4444"},
            ].map(({label,color})=>(
              <span key={label} style={{display:"flex",alignItems:"center",gap:5,fontSize:11,fontWeight:600,color}}>
                <span style={{width:16,height:2,borderRadius:1,background:color,display:"inline-block",opacity:.8,
                  borderTop:"2px dashed "+color,background:"none"}}/>
                {label}
              </span>
            ))}
            <span style={{fontSize:11,color:"#4b5563",marginLeft:4}}>🟢 Receipt · 🔺 Order</span>
          </div>
        </div>

        <ForecastChart rows={visible} days={days} warehouseSettings={warehouseSettings} prod={prod} visibleDOS={visibleDOS}/>

        {/* DOS toggle buttons — bottom right */}
        <div style={{display:"flex",justifyContent:"flex-end",gap:8,marginTop:8,flexWrap:"wrap",alignItems:"center"}}>
          <span style={{fontSize:11,color:"#6b7280",marginRight:4}}>Show DOS:</span>
          {[
            {key:"east",    label:warehouseSettings?.east?.name||"A2BE", color:WH_COLOR.east},
            {key:"west",    label:warehouseSettings?.west?.name||"A2BW", color:WH_COLOR.west},
            {key:"combined",label:"Combined",                             color:"#94a3b8"},
          ].map(({key,label,color})=>(
            <button key={key} onClick={()=>toggleDOS(key)}
              style={{padding:"4px 14px",borderRadius:6,
                border:"1px solid "+(visibleDOS[key]?color:"#374151"),
                background:visibleDOS[key]?color+"22":"transparent",
                color:visibleDOS[key]?color:"#4b5563",
                cursor:"pointer",fontSize:11,fontWeight:600,
                display:"flex",alignItems:"center",gap:5,transition:"all .15s"}}>
              <span style={{width:12,height:3,borderRadius:2,
                background:visibleDOS[key]?color:"#374151",
                display:"inline-block"}}/>
              {label}
            </button>
          ))}
        </div>
      </div>

      <div style={{overflowX:"auto",overflowY:"auto",flex:1}}>
        <table style={{borderCollapse:"collapse",minWidth:"100%",fontSize:12}}>
          <thead><tr>
            <th style={{...S.th,textAlign:"left",minWidth:90}}>Date</th>
            <th style={{...S.th,textAlign:"left",minWidth:80}}>Daily Vel</th>
            <th style={{...S.th,textAlign:"left",minWidth:200}}>Order to WH</th>
            <th style={{...S.th,textAlign:"left",minWidth:220}}>Receipts</th>
            <th style={{...S.th,textAlign:"center",minWidth:90}}>Begin Inv</th>
            <th style={{...S.th,textAlign:"center",minWidth:90,color:WH_COLOR.east}}>Beg {(warehouseSettings?.east?.name||"E")}</th>
            <th style={{...S.th,textAlign:"center",minWidth:90,color:WH_COLOR.west}}>Beg {(warehouseSettings?.west?.name||"W")}</th>
            <th style={{...S.th,textAlign:"center",minWidth:90}}>End Inv</th>
            <th style={{...S.th,textAlign:"center",minWidth:90,color:WH_COLOR.east}}>End {(warehouseSettings?.east?.name||"E")}</th>
            <th style={{...S.th,textAlign:"center",minWidth:90,color:WH_COLOR.west}}>End {(warehouseSettings?.west?.name||"W")}</th>
            <th style={{...S.th,textAlign:"center",minWidth:70}}>DOS</th>
            <th style={{...S.th,textAlign:"center",minWidth:70,color:WH_COLOR.east}}>DOS {(warehouseSettings?.east?.name||"E")}</th>
            <th style={{...S.th,textAlign:"center",minWidth:70,color:WH_COLOR.west}}>DOS {(warehouseSettings?.west?.name||"W")}</th>
            <th style={{...S.th,textAlign:"left",minWidth:80}}>Status</th>
          </tr></thead>
          <tbody>
            {visible.map((row,i)=>{
              const isToday = row.date===TODAY.toISOString().split("T")[0];
              const hasRec     = row.receipt>0||row.receiptEast>0||row.receiptWest>0;
              const hasOrd     = !!(row.orderUnitsEast||row.orderUnitsWest);
              const hasSugArr  = !!row.suggestedArrival;
              const hasAutoSug = row.autoSuggestedReceipt>0;
              const dos        = parseInt(row.dos);
              const rowBg  = isToday?"#1a2d1a":hasOrd?"#1f1a00":hasSugArr||hasAutoSug?"#1f1a00":hasRec?"#0d1f12":i%2===0?"#0d1117":"#111827";
              const rowBdr = isToday?"3px solid #10b981":hasOrd?"3px solid #f59e0b":hasSugArr||hasAutoSug?"3px solid #f59e0b":hasRec?"3px solid #10b981":"3px solid transparent";
              return (
                <tr key={row.date} style={{background:rowBg,borderLeft:rowBdr}}>
                  <td style={{...S.td,color:isToday?"#6ee7b7":hasOrd?"#fbbf24":hasSugArr||hasAutoSug?"#6ee7b7":hasRec?"#93c5fd":"#d1d5db",fontWeight:isToday||hasRec||hasOrd||hasSugArr||hasAutoSug?700:400}}>{fmtDate(row.date)}</td>
                  <td style={{...S.td,color:"#9ca3af",fontSize:11}}>
                    <div>{row.vel}</div>
                    {parseFloat(row.velEast)>0&&<div style={{color:WH_COLOR.east,fontSize:10}}>{parseFloat(row.velEast).toFixed(1)} {warehouseSettings?.east?.name||"E"}</div>}
                    {parseFloat(row.velWest)>0&&<div style={{color:WH_COLOR.west,fontSize:10}}>{parseFloat(row.velWest).toFixed(1)} {warehouseSettings?.west?.name||"W"}</div>}
                  </td>
                  <td style={S.td}>
                    {row.orderUnitsEast&&<div style={{color:WH_COLOR.east,fontWeight:700,fontSize:11}}>
                      🔵 {warehouseSettings?.east?.name||"A2BE"}: Order {fmtNum(row.orderUnitsEast)}
                      <div style={{color:"#6b7280",fontSize:10}}>arrives {fmtDate(row.orderArrivalEast)}</div>
                    </div>}
                    {row.orderUnitsWest&&<div style={{color:WH_COLOR.west,fontWeight:700,fontSize:11,marginTop:row.orderUnitsEast?4:0}}>
                      🟠 {warehouseSettings?.west?.name||"A2BW"}: Order {fmtNum(row.orderUnitsWest)}
                      <div style={{color:"#6b7280",fontSize:10}}>arrives {fmtDate(row.orderArrivalWest)}</div>
                    </div>}
                    {!hasOrd&&!row.orderUnitsEast&&!row.orderUnitsWest&&<span style={{color:"#2d3748"}}>—</span>}
                  </td>
                  <td style={{...S.td,fontWeight:hasRec||hasSugArr||hasAutoSug?700:400,fontSize:11}}>
                    {row.receiptEast>0&&<div style={{color:WH_COLOR.east}}>+{fmtNum(row.receiptEast)} · {warehouseSettings?.east?.name||"A2BE"}</div>}
                    {row.receiptWest>0&&<div style={{color:WH_COLOR.west,marginTop:row.receiptEast>0?3:0}}>+{fmtNum(row.receiptWest)} · {warehouseSettings?.west?.name||"A2BW"}</div>}
                    {hasRec&&!row.receiptEast&&!row.receiptWest&&<div style={{color:"#10b981"}}>+{fmtNum(row.receipt)} · {row.receiptLabel}</div>}
                    {hasSugArr&&<div style={{color:"#f59e0b",marginTop:4}}>
                      +{fmtNum(row.suggestedArrival.units)} · Arrival
                      <div style={{fontSize:10,color:"#6b7280",fontWeight:400}}>ordered {fmtDate(row.suggestedArrival.orderDate)}</div>
                    </div>}
                    {hasAutoSug&&<div style={{color:"#f59e0b",marginTop:4}}>+{fmtNum(row.autoSuggestedReceipt)} · Arrival</div>}
                    {!hasRec&&!row.receiptEast&&!row.receiptWest&&!hasSugArr&&!hasAutoSug&&<span style={{color:"#4b5563"}}>—</span>}
                  </td>
                  <td style={{...S.td,textAlign:"center"}}>{fmtNum(row.beginInv)}</td>
                  <td style={{...S.td,textAlign:"center",color:WH_COLOR.east,fontSize:11}}>{row.invEast!=null?fmtNum(row.invEast):"—"}</td>
                  <td style={{...S.td,textAlign:"center",color:WH_COLOR.west,fontSize:11}}>{row.invWest!=null?fmtNum(row.invWest):"—"}</td>
                  <td style={{...S.td,fontWeight:600,textAlign:"center"}}>{fmtNum(row.endInv)}</td>
                  <td style={{...S.td,textAlign:"center",color:WH_COLOR.east,fontSize:11,fontWeight:600}}>{row.invEast!=null?fmtNum(Math.max(0,parseFloat(row.invEast))):"—"}</td>
                  <td style={{...S.td,textAlign:"center",color:WH_COLOR.west,fontSize:11,fontWeight:600}}>{row.invWest!=null?fmtNum(Math.max(0,parseFloat(row.invWest))):"—"}</td>
                  <td style={{...S.td,fontWeight:700,textAlign:"center",color:dosClr(dos)}}>{dos<999?dos+"d":"inf"}</td>
                  <td style={{...S.td,fontWeight:700,textAlign:"center",color:row.dosEast!=null&&row.dosEast<999?(row.dosEast<45?"#ef4444":row.dosEast<90?"#f59e0b":WH_COLOR.east):WH_COLOR.east,fontSize:11}}>
                    {row.dosEast!=null&&row.dosEast<999?row.dosEast+"d":"—"}
                  </td>
                  <td style={{...S.td,fontWeight:700,textAlign:"center",color:row.dosWest!=null&&row.dosWest<999?(row.dosWest<45?"#ef4444":row.dosWest<90?"#f59e0b":WH_COLOR.west):WH_COLOR.west,fontSize:11}}>
                    {row.dosWest!=null&&row.dosWest<999?row.dosWest+"d":"—"}
                  </td>
                  <td style={S.td}>
                    {dos<45?<span style={{color:"#ef4444",fontSize:11}}>Critical</span>
                           :dos<90?<span style={{color:"#f59e0b",fontSize:11}}>Low</span>
                                  :<span style={{color:"#10b981",fontSize:11}}>OK</span>}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}

// ─── Suggested Orders ─────────────────────────────────────────────────────────
function SuggestedOrders({suggested,setSuggested,products,pos,setPos,shipments,locations,warehouseSettings}) {
  const [adding,setAdding] = useState(false);
  const [form,setForm] = useState({product:"",orderDate:"",units:""});
  const [sgSearch,setSgSearch] = useState("");
  const [sgSort,setSgSort] = useState({field:"orderDate",dir:"asc"});
  const [window90,setWindow90] = useState(180);
  const set = (k,v) => setForm(p=>({...p,[k]:v}));

  // ── Selection + PO creation state ────────────────────────────────────────────
  const [selIds, setSelIds] = useState(new Set());
  const [createPoModal, setCreatePoModal] = useState(null);

  // ── Auto-generate orders from forecasting engine for each SKU ──────────────
  const autoOrders = useMemo(()=>{
    const results = [];
    // Accumulate per-product per-orderDate so E+W on same day collapse into one row
    const buckets = {}; // key → {product,sku,orderDate,arrivalDate,units,unitsEast,unitsWest}

    (products||[]).forEach(prod=>{
      try {
        const rows = forecastProduct(prod, pos, shipments, products, suggested, null, locations);
        const seenDates = new Set();
        rows.slice(0, window90).forEach(row=>{
          // East WH order
          if(row.orderUnitsEast>0 && row.orderDateEast) {
            const key=prod.name+"||"+row.orderDateEast;
            if(!seenDates.has("E_"+key)){
              seenDates.add("E_"+key);
              if(!buckets[key]) buckets[key]={product:prod.name,sku:prod.sku||"",orderDate:row.orderDateEast,arrivalDate:row.orderArrivalEast||"",units:0,unitsEast:0,unitsWest:0};
              buckets[key].unitsEast=(buckets[key].unitsEast||0)+row.orderUnitsEast;
              buckets[key].units=(buckets[key].units||0)+row.orderUnitsEast;
              if(!buckets[key].arrivalDate || (row.orderArrivalEast && row.orderArrivalEast>buckets[key].arrivalDate))
                buckets[key].arrivalDate=row.orderArrivalEast||"";
            }
          }
          // West WH order
          if(row.orderUnitsWest>0 && row.orderDateWest) {
            const key=prod.name+"||"+row.orderDateWest;
            if(!seenDates.has("W_"+key)){
              seenDates.add("W_"+key);
              if(!buckets[key]) buckets[key]={product:prod.name,sku:prod.sku||"",orderDate:row.orderDateWest,arrivalDate:row.orderArrivalWest||"",units:0,unitsEast:0,unitsWest:0};
              buckets[key].unitsWest=(buckets[key].unitsWest||0)+row.orderUnitsWest;
              buckets[key].units=(buckets[key].units||0)+row.orderUnitsWest;
              if(!buckets[key].arrivalDate || (row.orderArrivalWest && row.orderArrivalWest>buckets[key].arrivalDate))
                buckets[key].arrivalDate=row.orderArrivalWest||"";
            }
          }
          // Combined fallback intentionally removed — orders are always per fulfillment WH
        });
      } catch(e) {}
    });

    // Flatten buckets → emit one row per WH that has units (never "both")
    Object.values(buckets).forEach((b,i)=>{
      // If only east has units
      if(b.unitsEast>0 && !b.unitsWest) {
        results.push({
          id:"auto_"+b.product+"_"+b.orderDate+"_E_"+i,
          product:b.product, sku:b.sku,
          orderDate:b.orderDate, arrivalDate:b.arrivalDate,
          units:b.unitsEast, unitsEast:b.unitsEast, unitsWest:0,
          auto:true, wh:"east",
        });
      }
      // If only west has units
      else if(b.unitsWest>0 && !b.unitsEast) {
        results.push({
          id:"auto_"+b.product+"_"+b.orderDate+"_W_"+i,
          product:b.product, sku:b.sku,
          orderDate:b.orderDate, arrivalDate:b.arrivalDate,
          units:b.unitsWest, unitsEast:0, unitsWest:b.unitsWest,
          auto:true, wh:"west",
        });
      }
      // If both have units on the same order date, emit two separate rows
      else if(b.unitsEast>0 && b.unitsWest>0) {
        results.push({
          id:"auto_"+b.product+"_"+b.orderDate+"_E_"+i,
          product:b.product, sku:b.sku,
          orderDate:b.orderDate, arrivalDate:b.arrivalDate,
          units:b.unitsEast, unitsEast:b.unitsEast, unitsWest:0,
          auto:true, wh:"east",
        });
        results.push({
          id:"auto_"+b.product+"_"+b.orderDate+"_W_"+i,
          product:b.product, sku:b.sku,
          orderDate:b.orderDate, arrivalDate:b.arrivalDate,
          units:b.unitsWest, unitsEast:0, unitsWest:b.unitsWest,
          auto:true, wh:"west",
        });
      }
    });

    // Sort by orderDate then product
    return results.sort((a,b)=>a.orderDate<b.orderDate?-1:a.orderDate>b.orderDate?1:a.product.localeCompare(b.product));
  },[products,pos,shipments,suggested,window90]);

  // ── Combine auto + manual, deduplicate by product+orderDate ───────────────
  const allOrders = useMemo(()=>{
    const manualKeys = new Set(suggested.map(s=>s.product+"||"+s.orderDate));
    // Filter out auto orders that overlap with manual ones
    const filteredAuto = autoOrders.filter(a=>!manualKeys.has(a.product+"||"+a.orderDate));
    return [...filteredAuto, ...suggested.map(s=>({...s,auto:false}))];
  },[autoOrders,suggested]);

  const displayed = useMemo(()=>{
    let out = allOrders.filter(sg=>{
      if(!sgSearch) return true;
      const q = sgSearch.toLowerCase();
      return sg.product.toLowerCase().includes(q) || (sg.sku||"").toLowerCase().includes(q);
    });
    if(sgSort.field) {
      out = [...out].sort((a,b)=>{
        let va = sgSort.field==="units" ? parseFloat(a.units)||0 : a[sgSort.field]||"";
        let vb = sgSort.field==="units" ? parseFloat(b.units)||0 : b[sgSort.field]||"";
        const cmp = typeof va==="number"&&typeof vb==="number" ? va-vb : String(va).localeCompare(String(vb));
        return sgSort.dir==="desc" ? -cmp : cmp;
      });
    }
    return out;
  },[allOrders,sgSearch,sgSort]);

  const autoCount = displayed.filter(d=>d.auto).length;
  const manualCount = displayed.filter(d=>!d.auto).length;

  const toggleSel = (id) => setSelIds(prev => { const n=new Set(prev); n.has(id)?n.delete(id):n.add(id); return n; });
  const selectAllWH = (wh) => setSelIds(prev => {
    const n=new Set(prev);
    displayed.filter(d=>d.wh===wh||(wh==="both"&&d.wh==="both")).forEach(d=>n.add(d.id));
    return n;
  });
  const clearSelWH = (wh) => setSelIds(prev => {
    const n=new Set(prev);
    displayed.filter(d=>d.wh===wh||(wh==="both"&&d.wh==="both")).forEach(d=>n.delete(d.id));
    return n;
  });
  const selectAll = () => setSelIds(new Set(displayed.map(d=>d.id)));
  const clearSel  = () => setSelIds(new Set());
  const selCount  = selIds.size;
  const selEast   = displayed.filter(d=>selIds.has(d.id)&&(d.wh==="east"||d.wh==="both"));
  const selWest   = displayed.filter(d=>selIds.has(d.id)&&(d.wh==="west"||d.wh==="both"));

  const suggestPoNumber = (dateStr, suffix) => {
    if(!dateStr) return "";
    const base = dateStr.replace(/-/g,"");
    const seq = String(pos.filter(p=>p.poNumber.startsWith(base)).length+1).padStart(3,"0");
    return suffix ? `${base}-${seq}-${suffix}` : `${base}-${seq}`;
  };

  // Build PO lines for a specific WH side from a list of suggested orders
  const buildPoLinesForWH = (orders, side) => {
    const result = [];
    orders.forEach(sg => {
      const prod = products.find(p=>p.name===sg.product);
      const upc  = parseFloat(prod?.qtyPerCarton||prod?.upc)||1;
      let qty = 0;

      if(sg.wh==="both") {
        // Use stored per-WH units if available (from per-WH velocity simulation),
        // otherwise fall back to ratio split
        if(side==="east" && sg.unitsEast>0) {
          qty = Math.ceil(sg.unitsEast/upc)*upc;
        } else if(side==="west" && sg.unitsWest>0) {
          qty = Math.ceil(sg.unitsWest/upc)*upc;
        } else {
          const ratio = getProdRatio(prod, null);
          const pct = side==="east" ? (ratio.east||0)/100 : (ratio.west||0)/100;
          qty = Math.ceil((parseFloat(sg.units)||0) * pct / upc) * upc;
        }
      } else {
        qty = parseFloat(sg.units)||0;
      }

      if(qty<=0) return;
      result.push({
        _tempId: sg.id+"_"+side,
        product: sg.product, sku: sg.sku||prod?.sku||"", asin: prod?.asin||"",
        qty, unitPrice: parseFloat(prod?.pricePerUnit)||0,
        cartons: Math.ceil(qty/upc),
        orderDate: sg.orderDate||"", inspectionDate:"", pickupDate:"",
        eta: sg.arrivalDate||"", destination: side==="east"?"A2BE":"A2BW", notes:"",
        wh: side,
      });
    });
    return result;
  };

  // Build combined (single) PO lines — merges E+W orders for same product, sums qty
  const buildCombinedPoLines = (orders) => {
    const merged = {};
    orders.forEach(sg => {
      const prod = products.find(p=>p.name===sg.product);
      const upc  = parseFloat(prod?.qtyPerCarton||prod?.upc)||1;
      let qty = parseFloat(sg.units)||0;
      // For "both" orders, use full qty; for E or W, use as-is (they're WH-specific)
      if(!merged[sg.product]) {
        merged[sg.product] = { product:sg.product, sku:sg.sku||prod?.sku||"", asin:prod?.asin||"",
          qty:0, unitPrice:parseFloat(prod?.pricePerUnit)||0, orderDate:sg.orderDate||"",
          inspectionDate:"", pickupDate:"", eta:sg.arrivalDate||"", destination:"", notes:"", upc };
      }
      merged[sg.product].qty += qty;
    });
    return Object.values(merged).map(l=>({
      ...l,
      qty: Math.ceil(l.qty/l.upc)*l.upc, // round up to carton multiple
      cartons: Math.ceil(Math.ceil(l.qty/l.upc)),
    }));
  };

  const openCreatePo = (orders) => {
    if(!orders.length) return;
    const earliest = [...orders].sort((a,b)=>a.orderDate<b.orderDate?-1:1)[0].orderDate;
    // Split orders by WH
    const eastOrders = orders.filter(sg=>sg.wh==="east"||sg.wh==="both");
    const westOrders = orders.filter(sg=>sg.wh==="west"||sg.wh==="both");
    const eastLines  = buildPoLinesForWH(eastOrders, "east");
    const westLines  = buildPoLinesForWH(westOrders, "west");
    // Combined mode: merge all orders per product, no WH destination
    const combinedLines = buildCombinedPoLines(orders);
    setCreatePoModal({
      mode: "split", // "split" | "combined" — user can toggle
      orderDate: earliest,
      eastPO: { poNumber: suggestPoNumber(earliest,"E"), poLines: eastLines },
      westPO: { poNumber: suggestPoNumber(earliest,"W"), poLines: westLines },
      combinedPO: { poNumber: suggestPoNumber(earliest), poLines: combinedLines },
    });
  };

  const commitPo = () => {
    if(!createPoModal) return;
    const { mode, eastPO, westPO, combinedPO } = createPoModal;
    const created = [];
    if(mode==="combined") {
      if(!combinedPO.poNumber.trim()) { alert("PO number is required."); return; }
      if(!combinedPO.poLines.length) { alert("No lines to create."); return; }
      combinedPO.poLines.forEach(l=>created.push({
        id:Date.now()+Math.random(), orderDate:l.orderDate, poNumber:combinedPO.poNumber.trim(),
        product:l.product, sku:l.sku, asin:l.asin,
        qty:parseFloat(l.qty)||0, unitPrice:parseFloat(l.unitPrice)||0, cartons:parseFloat(l.cartons)||0,
        inspectionDate:l.inspectionDate||"", pickupDate:l.pickupDate||"",
        eta:l.eta||"", destination:"", notes:l.notes||"",
      }));
    } else {
      if(eastPO.poLines.length>0) {
        if(!eastPO.poNumber.trim()) { alert("East PO number is required."); return; }
        eastPO.poLines.forEach(l=>created.push({
          id:Date.now()+Math.random(), orderDate:l.orderDate, poNumber:eastPO.poNumber.trim(),
          product:l.product, sku:l.sku, asin:l.asin,
          qty:parseFloat(l.qty)||0, unitPrice:parseFloat(l.unitPrice)||0, cartons:parseFloat(l.cartons)||0,
          inspectionDate:l.inspectionDate||"", pickupDate:l.pickupDate||"",
          eta:l.eta||"", destination:"A2BE", notes:l.notes||"",
        }));
      }
      if(westPO.poLines.length>0) {
        if(!westPO.poNumber.trim()) { alert("West PO number is required."); return; }
        westPO.poLines.forEach(l=>created.push({
          id:Date.now()+Math.random(), orderDate:l.orderDate, poNumber:westPO.poNumber.trim(),
          product:l.product, sku:l.sku, asin:l.asin,
          qty:parseFloat(l.qty)||0, unitPrice:parseFloat(l.unitPrice)||0, cartons:parseFloat(l.cartons)||0,
          inspectionDate:l.inspectionDate||"", pickupDate:l.pickupDate||"",
          eta:l.eta||"", destination:"A2BW", notes:l.notes||"",
        }));
      }
    }
    if(!created.length) { alert("No lines to create."); return; }
    setPos(prev=>[...prev,...created]);
    setCreatePoModal(null); setSelIds(new Set());
    if(mode==="combined") {
      alert(`✅ Created PO ${combinedPO.poNumber} (${combinedPO.poLines.length} SKU lines · no destination — assign via Shipping Board)`);
    } else {
      const msg=[
        eastPO.poLines.length>0?`A2BE: ${eastPO.poNumber} (${eastPO.poLines.length} lines)`:null,
        westPO.poLines.length>0?`A2BW: ${westPO.poNumber} (${westPO.poLines.length} lines)`:null,
      ].filter(Boolean).join("  ·  ");
      alert(`✅ Created POs — ${msg}`);
    }
  };

  // ── Monthly supplier summary — next 6 months ──────────────────────────────
  const monthlySummary = useMemo(()=>{
    const now = TODAY;
    const months = [0,1,2,3,4,5].map(offset=>{
      const d = new Date(now.getFullYear(), now.getMonth()+offset, 1);
      return { year:d.getFullYear(), month:d.getMonth(), label:MONTHS[d.getMonth()]+" "+d.getFullYear() };
    });
    // For each month bucket, sum auto-order units per product
    return months.map(({year,month,label})=>{
      const entries = {};
      allOrders.filter(sg=>sg.auto).forEach(sg=>{
        if(!sg.orderDate) return;
        const d = new Date(sg.orderDate+"T00:00:00");
        if(d.getFullYear()===year && d.getMonth()===month) {
          entries[sg.product] = (entries[sg.product]||0) + (parseFloat(sg.units)||0);
        }
      });
      const total = Object.values(entries).reduce((s,v)=>s+v,0);
      return {label, entries, total};
    });
  },[allOrders]);

  return (
    <div style={{padding:"20px 24px",display:"flex",flexDirection:"column",gap:20}}>
      <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",flexWrap:"wrap",gap:10}}>
        <div>
          <h2 style={{color:"#f9fafb",fontSize:18,fontWeight:700,margin:0}}>Suggested Orders</h2>
          <p style={{color:"#6b7280",fontSize:13,margin:"4px 0 0"}}>Auto-generated from forecasting engine + manual entries. Orders split by warehouse.</p>
        </div>
        <div style={{display:"flex",gap:8,alignItems:"center",flexWrap:"wrap"}}>
          <div style={{display:"flex",gap:4}}>
            {[90,180,365].map(d=>(
              <button key={d} onClick={()=>setWindow90(d)}
                style={{padding:"4px 10px",borderRadius:6,border:"none",cursor:"pointer",fontSize:11,fontWeight:600,
                  background:window90===d?"#3b82f6":"#1a2035",color:window90===d?"#fff":"#6b7280"}}>
                {d===365?"1yr":d+"d"}
              </button>
            ))}
          </div>
          <input value={sgSearch} onChange={e=>setSgSearch(e.target.value)} placeholder="Search product or SKU…" style={{...S.inp,width:200,padding:"5px 10px",fontSize:12}}/>
          <select value={sgSort.field+":"+sgSort.dir} onChange={e=>{const[f,d]=e.target.value.split(":");setSgSort({field:f,dir:d});}} style={{...S.inp,width:180,padding:"5px 10px",fontSize:12}}>
            <option value="orderDate:asc">Order Date (soonest)</option>
            <option value="orderDate:desc">Order Date (latest)</option>
            <option value="product:asc">Product A→Z</option>
            <option value="product:desc">Product Z→A</option>
            <option value="units:desc">Units (high→low)</option>
            <option value="units:asc">Units (low→high)</option>
          </select>
          {sgSearch&&<button onClick={()=>setSgSearch("")} style={{padding:"5px 10px",borderRadius:6,border:"1px solid #374151",background:"transparent",color:"#9ca3af",cursor:"pointer",fontSize:11}}>Clear</button>}
          <button onClick={()=>setAdding(true)} style={{padding:"8px 18px",borderRadius:7,border:"none",background:"#3b82f6",color:"#fff",fontWeight:700,cursor:"pointer",fontSize:13}}>+ Add Manual</button>
        </div>
      </div>

      {/* ── Monthly Supplier Summary ────────────────────────────────────────── */}
      <div style={{...S.card,padding:0,overflow:"hidden"}}>
        <div style={{padding:"12px 18px",borderBottom:"1px solid #2d3748",display:"flex",alignItems:"center",gap:10}}>
          <h3 style={{color:"#f9fafb",fontSize:14,fontWeight:700,margin:0}}>📦 6-Month Order Forecast — Supplier Summary</h3>
          <span style={{fontSize:11,color:"#4b5563"}}>Auto-generated orders only · use to plan with your supplier</span>
        </div>
        <div style={{overflowX:"auto"}}>
          <table style={{borderCollapse:"collapse",width:"100%",fontSize:12}}>
            <thead><tr style={{background:"#0d1117"}}>
              <th style={{...S.th,textAlign:"left",minWidth:130,position:"sticky",left:0,zIndex:2,background:"#0d1117"}}>Product</th>
              {monthlySummary.map(m=>(
                <th key={m.label} style={{...S.th,textAlign:"center",minWidth:110,color:"#e5e7eb"}}>{m.label}</th>
              ))}
              <th style={{...S.th,textAlign:"center",minWidth:90,color:"#a78bfa"}}>6-Mo Total</th>
            </tr></thead>
            <tbody>
              {products.filter(p=>monthlySummary.some(m=>m.entries[p.name])).map((prod,pi)=>{
                const rowBg=pi%2===0?"#0d1117":"#111827";
                const total6=monthlySummary.reduce((s,m)=>s+(m.entries[prod.name]||0),0);
                return (
                  <tr key={prod.name} style={{background:rowBg}}>
                    <td style={{...S.td,fontWeight:700,color:"#e5e7eb",position:"sticky",left:0,background:rowBg,zIndex:1}}>
                      {prod.name}
                    </td>
                    {monthlySummary.map(m=>(
                      <td key={m.label} style={{...S.td,textAlign:"center",color:m.entries[prod.name]?"#f59e0b":"#374151",fontWeight:m.entries[prod.name]?700:400}}>
                        {m.entries[prod.name]?fmtNum(m.entries[prod.name]):"—"}
                      </td>
                    ))}
                    <td style={{...S.td,textAlign:"center",color:"#a78bfa",fontWeight:700}}>{fmtNum(total6)}</td>
                  </tr>
                );
              })}
              {/* Totals row */}
              <tr style={{background:"#111827",borderTop:"2px solid #2d3748"}}>
                <td style={{...S.td,fontWeight:700,color:"#9ca3af",position:"sticky",left:0,background:"#111827",zIndex:1}}>All SKUs Total</td>
                {monthlySummary.map(m=>(
                  <td key={m.label} style={{...S.td,textAlign:"center",color:"#f59e0b",fontWeight:700}}>{fmtNum(m.total)||"—"}</td>
                ))}
                <td style={{...S.td,textAlign:"center",color:"#a78bfa",fontWeight:700}}>
                  {fmtNum(monthlySummary.reduce((s,m)=>s+m.total,0))}
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      {adding&&(
        <div style={{...S.card,display:"grid",gridTemplateColumns:"1fr 1fr 1fr auto",gap:12,alignItems:"end"}}>
          <div><label style={{fontSize:11,fontWeight:600,color:"#6b7280",textTransform:"uppercase",display:"block",marginBottom:4}}>Product</label>
            <select value={form.product} onChange={e=>set("product",e.target.value)} style={S.inp}><option value="">--</option>{products.map(p=><option key={p.name}>{p.name}</option>)}</select></div>
          <div><label style={{fontSize:11,fontWeight:600,color:"#6b7280",textTransform:"uppercase",display:"block",marginBottom:4}}>Order Date</label><input type="date" value={form.orderDate} onChange={e=>set("orderDate",e.target.value)} style={S.inp}/></div>
          <div><label style={{fontSize:11,fontWeight:600,color:"#6b7280",textTransform:"uppercase",display:"block",marginBottom:4}}>Units</label><input type="number" value={form.units} onChange={e=>set("units",e.target.value)} style={S.inp}/></div>
          <div style={{display:"flex",gap:8}}>
            <button onClick={()=>{setSuggested(p=>[...p,{...form,id:Date.now()}]);setForm({product:"",orderDate:"",units:""});setAdding(false);}} style={{padding:"9px 16px",borderRadius:7,border:"none",background:"#3b82f6",color:"#fff",fontWeight:700,cursor:"pointer"}}>Add</button>
            <button onClick={()=>setAdding(false)} style={{padding:"9px 14px",borderRadius:7,border:"1px solid #374151",background:"transparent",color:"#9ca3af",cursor:"pointer"}}>Cancel</button>
          </div>
        </div>
      )}

      {/* ── Unified Orders Table ─────────────────────────────────────────────── */}
      <div style={{...S.card,padding:0,overflow:"hidden"}}>
        {/* Table toolbar */}
        <div style={{padding:"10px 16px",background:"#111827",borderBottom:"1px solid #2d3748",display:"flex",alignItems:"center",gap:12,flexWrap:"wrap"}}>
          <span style={{fontSize:13,fontWeight:700,color:"#e5e7eb"}}>
            {displayed.length} order{displayed.length!==1?"s":""} · {fmtNum(displayed.reduce((s,d)=>s+(parseFloat(d.units)||0),0))} units
          </span>
          <button onClick={()=>selCount===displayed.length&&displayed.length>0?clearSel():selectAll()}
            style={{padding:"4px 12px",borderRadius:6,border:"1px solid #374151",background:"transparent",
              color:"#9ca3af",cursor:"pointer",fontSize:11,fontWeight:600}}>
            {selCount===displayed.length&&displayed.length>0?"Deselect All":"Select All"}
          </button>
          {selCount>0&&(
            <button onClick={()=>openCreatePo(displayed.filter(d=>selIds.has(d.id)))}
              style={{padding:"5px 16px",borderRadius:6,border:"none",background:"#10b981",color:"#fff",
                fontWeight:700,cursor:"pointer",fontSize:12,display:"flex",alignItems:"center",gap:6}}>
              📋 Create PO ({selCount})
            </button>
          )}
          {selCount>0&&<span style={{fontSize:11,color:"#6b7280"}}>{selCount} selected</span>}
        </div>
        <table style={{borderCollapse:"collapse",width:"100%",fontSize:12}}>
          <thead><tr>
            <th style={{...S.th,width:36,textAlign:"center",paddingLeft:12}}>
              <input type="checkbox"
                checked={selCount===displayed.length&&displayed.length>0}
                onChange={e=>e.target.checked?selectAll():clearSel()}
                style={{cursor:"pointer",accentColor:"#3b82f6"}}/>
            </th>
            <SortableHeader label="Product"      field="product"     sort={sgSort} setSort={setSgSort}/>
            <SortableHeader label="SKU"          field="sku"         sort={sgSort} setSort={setSgSort}/>
            <SortableHeader label="Order Date"   field="orderDate"   sort={sgSort} setSort={setSgSort}/>
            <SortableHeader label="Est. Arrival" field="arrivalDate" sort={sgSort} setSort={setSgSort}/>
            <SortableHeader label="Units"        field="units"       sort={sgSort} setSort={setSgSort}/>
            <th style={S.th}>Warehouse</th>
            <th style={S.th}>Type</th>
            <th style={S.th}>Actions</th>
          </tr></thead>
          <tbody>
            {displayed.length===0
              ? <tr><td colSpan={9} style={{textAlign:"center",padding:32,color:"#4b5563"}}>
                  {sgSearch?`No orders matching "${sgSearch}".`:"No suggested orders in this window."}
                </td></tr>
              : displayed.map((sg,i)=>{
                  const prod=products.find(p=>p.name===sg.product);
                  const whColor=sg.wh==="east"?WH_COLOR.east:sg.wh==="west"?WH_COLOR.west:"#9ca3af";
                  return (
                    <tr key={sg.id||i}
                      style={{background:selIds.has(sg.id)?"#0f2040":i%2===0?"#0d1117":"#111827",transition:"background .15s"}}
                      onMouseEnter={e=>{if(!selIds.has(sg.id))e.currentTarget.style.background="#1a2035";}}
                      onMouseLeave={e=>{if(!selIds.has(sg.id))e.currentTarget.style.background=i%2===0?"#0d1117":"#111827";}}>
                      <td style={{...S.td,textAlign:"center",paddingLeft:12}}>
                        <input type="checkbox" checked={selIds.has(sg.id)} onChange={()=>toggleSel(sg.id)}
                          style={{cursor:"pointer",accentColor:"#3b82f6"}}/>
                      </td>
                      <td style={{...S.td,fontWeight:600,color:"#e5e7eb"}}>{sg.product}</td>
                      <td style={{...S.td,color:"#60a5fa",fontSize:11,fontFamily:"monospace"}}>{sg.sku||prod?.sku||"—"}</td>
                      <td style={{...S.td,color:"#93c5fd",fontWeight:600}}>{fmtDate(sg.orderDate)}</td>
                      <td style={{...S.td,color:"#6b7280"}}>{sg.arrivalDate?fmtDate(sg.arrivalDate):"—"}</td>
                      <td style={{...S.td,color:"#f59e0b",fontWeight:700}}>{fmtNum(sg.units)}</td>
                      <td style={S.td}>
                        {sg.wh==="east"
                          ?<span style={{background:WH_COLOR_BG.east,border:"1px solid "+WH_COLOR.east+"44",color:WH_COLOR.east,borderRadius:5,padding:"2px 8px",fontSize:10,fontWeight:600}}>🔵 {warehouseSettings?.east?.name||"A2BE"}</span>
                          :sg.wh==="west"
                          ?<span style={{background:WH_COLOR_BG.west,border:"1px solid "+WH_COLOR.west+"44",color:WH_COLOR.west,borderRadius:5,padding:"2px 8px",fontSize:10,fontWeight:600}}>🟠 {warehouseSettings?.west?.name||"A2BW"}</span>
                          :<span style={{color:"#4b5563",fontSize:11}}>—</span>}
                      </td>
                      <td style={S.td}>
                        {sg.auto
                          ?<span style={{background:"#1a2035",border:"1px solid #f59e0b44",color:"#f59e0b",borderRadius:5,padding:"2px 8px",fontSize:10,fontWeight:600}}>🤖 Auto</span>
                          :<span style={{background:"#1a2035",border:"1px solid #3b82f644",color:"#60a5fa",borderRadius:5,padding:"2px 8px",fontSize:10,fontWeight:600}}>✏️ Manual</span>}
                      </td>
                      <td style={{...S.td,display:"flex",gap:5,alignItems:"center"}}>
                        <button onClick={()=>openCreatePo([sg])}
                          style={{background:"none",border:"1px solid "+whColor,borderRadius:5,color:whColor,
                            cursor:"pointer",padding:"3px 8px",fontSize:11,fontWeight:700,whiteSpace:"nowrap"}}>→ PO</button>
                        {!sg.auto&&<button onClick={()=>setSuggested(p=>p.filter(x=>x.id!==sg.id))}
                          style={{background:"none",border:"1px solid #374151",borderRadius:5,color:"#f87171",
                            cursor:"pointer",padding:"3px 8px",fontSize:11}}>Remove</button>}
                      </td>
                    </tr>
                  );
              })}
          </tbody>
        </table>
      </div>

      {createPoModal && (()=>{
        const { eastPO, westPO, orderDate } = createPoModal;

        const updPLSide = (side, idx, field, val) => setCreatePoModal(prev=>{
          const key = side==="east"?"eastPO":"westPO";
          const lines = prev[key].poLines.map((l,i)=>{
            if(i!==idx) return l;
            const u={...l,[field]:val};
            if(field==="qty"){const prod=products.find(p=>p.name===l.product);const upc=parseFloat(prod?.qtyPerCarton||prod?.upc)||1;u.cartons=parseFloat(val)>0?Math.ceil(parseFloat(val)/upc):0;}
            return u;
          });
          return {...prev,[key]:{...prev[key],poLines:lines}};
        });
        const remPLSide = (side, idx) => setCreatePoModal(prev=>{
          const key=side==="east"?"eastPO":"westPO";
          return {...prev,[key]:{...prev[key],poLines:prev[key].poLines.filter((_,i)=>i!==idx)}};
        });
        const setPONum = (side, val) => setCreatePoModal(prev=>{
          const key=side==="east"?"eastPO":"westPO";
          return {...prev,[key]:{...prev[key],poNumber:val}};
        });
        const setAllDates = (dateVal) => setCreatePoModal(prev=>({
          ...prev, orderDate:dateVal,
          eastPO:{...prev.eastPO,poNumber:suggestPoNumber(dateVal,"E"),poLines:prev.eastPO.poLines.map(l=>({...l,orderDate:dateVal}))},
          westPO:{...prev.westPO,poNumber:suggestPoNumber(dateVal,"W"),poLines:prev.westPO.poLines.map(l=>({...l,orderDate:dateVal}))},
        }));

        const SH={fontSize:10,fontWeight:700,color:"#6b7280",textTransform:"uppercase",letterSpacing:.4,padding:"6px 8px",background:"#0d1117",borderBottom:"1px solid #1e2433"};
        const TD={padding:"6px 8px",borderBottom:"1px solid #1a2035",verticalAlign:"middle"};

        const POPanel = ({side, po, color, dest}) => {
          const lines = po.poLines;
          const totU = lines.reduce((s,l)=>s+(parseFloat(l.qty)||0),0);
          const totV = lines.reduce((s,l)=>s+(parseFloat(l.qty)||0)*(parseFloat(l.unitPrice)||0),0);
          return (
            <div style={{flex:1,display:"flex",flexDirection:"column",gap:12,minWidth:0}}>
              <div style={{display:"flex",alignItems:"center",gap:8,padding:"10px 14px",borderRadius:8,
                background:color+"11",border:"1px solid "+color+"44"}}>
                <div style={{width:10,height:10,borderRadius:"50%",background:color,flexShrink:0}}/>
                <div style={{fontWeight:700,color,fontSize:13}}>{dest}</div>
                <div style={{fontSize:11,color:"#6b7280",marginLeft:4}}>{lines.length} SKU{lines.length!==1?"s":""} · {fmtNum(totU)} units</div>
              </div>
              <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:8}}>
                <Field label="PO Number">
                  <input value={po.poNumber} onChange={e=>setPONum(side,e.target.value)}
                    style={{...S.inp,borderColor:!po.poNumber?"#ef4444":color+"66"}} placeholder="e.g. 20260324-E-001"/>
                </Field>
                <Field label="Total Value">
                  <div style={{...S.inp,color:totV>0?"#10b981":"#4b5563",fontWeight:700,cursor:"default"}}>
                    {totV>0?fmtCur(totV):"—"}
                  </div>
                </Field>
              </div>
              {lines.length===0
                ? <div style={{padding:"20px 14px",textAlign:"center",color:"#4b5563",fontSize:12,
                    background:"#0d1117",borderRadius:8,border:"1px dashed #2d3748"}}>
                    No orders for this warehouse
                  </div>
                : <div style={{overflowX:"auto",borderRadius:8,overflow:"hidden",border:"1px solid #2d3748"}}>
                    <table style={{borderCollapse:"collapse",width:"100%",fontSize:11}}>
                      <thead><tr>
                        {["Product","QTY","Cartons","Unit Price","ETA","Notes",""].map(h=>(
                          <th key={h} style={{...SH,minWidth:h==="Product"?120:h==="Notes"?100:h===""?30:70}}>{h}</th>
                        ))}
                      </tr></thead>
                      <tbody>
                        {lines.map((line,li)=>{
                          const prod=products.find(p=>p.name===line.product);
                          const upc=parseFloat(prod?.qtyPerCarton||prod?.upc)||1;
                          return (
                            <tr key={li} style={{background:li%2===0?"#0d1117":"#111827"}}>
                              <td style={{...TD,fontWeight:600,color:"#e5e7eb",paddingLeft:8}}>
                                {line.product}
                                <div style={{fontSize:9,color:"#4b5563"}}>{prod?.upc||"?"} u/ctn</div>
                              </td>
                              <td style={TD}>
                                <input type="number" value={line.qty||""} onChange={e=>updPLSide(side,li,"qty",e.target.value)}
                                  style={{...S.inp,width:62,padding:"3px 4px",fontSize:11,textAlign:"center",background:"#1a2035"}}/>
                              </td>
                              <td style={{...TD,color:"#a78bfa",textAlign:"center",fontWeight:600,fontSize:11}}>
                                {line.cartons||Math.ceil((parseFloat(line.qty)||0)/upc)||"—"}
                              </td>
                              <td style={TD}>
                                <div style={{position:"relative",width:78}}>
                                  <span style={{position:"absolute",left:5,top:"50%",transform:"translateY(-50%)",color:"#6b7280",fontSize:10}}>$</span>
                                  <input type="number" step="0.01" value={line.unitPrice||""} onChange={e=>updPLSide(side,li,"unitPrice",e.target.value)}
                                    style={{...S.inp,paddingLeft:14,padding:"3px 3px 3px 14px",fontSize:11,width:"100%",background:"#1a2035"}}/>
                                </div>
                              </td>
                              <td style={TD}>
                                <input type="date" value={line.eta||""} onChange={e=>updPLSide(side,li,"eta",e.target.value)}
                                  style={{...S.inp,padding:"3px 5px",fontSize:11,width:116,background:"#1a2035"}}/>
                              </td>
                              <td style={TD}>
                                <input value={line.notes||""} onChange={e=>updPLSide(side,li,"notes",e.target.value)}
                                  style={{...S.inp,padding:"3px 5px",fontSize:11,width:96,background:"#1a2035"}} placeholder="notes…"/>
                              </td>
                              <td style={{...TD,textAlign:"center"}}>
                                {lines.length>1&&<button onClick={()=>remPLSide(side,li)}
                                  style={{background:"none",border:"none",color:"#f87171",cursor:"pointer",fontSize:13,padding:"2px 4px"}}>✕</button>}
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                      <tfoot><tr style={{background:"#080d17",borderTop:"2px solid #1e2433"}}>
                        <td style={{...TD,color:"#6b7280",fontSize:10,fontWeight:700}}>Totals</td>
                        <td style={{...TD,color:"#f59e0b",fontWeight:700,fontSize:11}}>{fmtNum(totU)}</td>
                        <td style={{...TD,color:"#a78bfa",fontWeight:700,fontSize:11,textAlign:"center"}}>
                          {fmtNum(lines.reduce((s,l)=>{const pr=products?.find(p=>p.name===l.product);const upc=parseFloat(pr?.qtyPerCarton||pr?.upc)||1;return s+(l.cartons||Math.ceil((parseFloat(l.qty)||0)/upc)||0);},0))}
                        </td>
                        <td colSpan={4} style={{...TD,color:"#10b981",fontWeight:700,fontSize:11}}>{totV>0?fmtCur(totV):"—"}</td>
                      </tr></tfoot>
                    </table>
                  </div>
              }
            </div>
          );
        };

        const { mode, combinedPO } = createPoModal;
        const isCombined = mode==="combined";
        const canCommit = isCombined ? combinedPO.poNumber.trim()&&combinedPO.poLines.length>0
                                     : eastPO.poNumber.trim()||westPO.poNumber.trim();
        const totalLines = isCombined ? combinedPO.poLines.length : eastPO.poLines.length+westPO.poLines.length;

        // Combined PO panel
        const CombinedPanel = () => {
          const lines = combinedPO.poLines;
          const totU=lines.reduce((s,l)=>s+(parseFloat(l.qty)||0),0);
          const totV=lines.reduce((s,l)=>s+(parseFloat(l.qty)||0)*(parseFloat(l.unitPrice)||0),0);
          const SH2={fontSize:10,fontWeight:700,color:"#6b7280",textTransform:"uppercase",letterSpacing:.4,padding:"6px 8px",background:"#0d1117",borderBottom:"1px solid #1e2433"};
          const TD2={padding:"6px 8px",borderBottom:"1px solid #1a2035",verticalAlign:"middle"};
          const updCL=(idx,field,val)=>setCreatePoModal(prev=>{
            const lines=prev.combinedPO.poLines.map((l,i)=>{
              if(i!==idx) return l;
              const u={...l,[field]:val};
              if(field==="qty"){const prod=products.find(p=>p.name===l.product);const upc=parseFloat(prod?.qtyPerCarton||prod?.upc)||1;u.cartons=parseFloat(val)>0?Math.ceil(parseFloat(val)/upc):0;}
              return u;
            });
            return {...prev,combinedPO:{...prev.combinedPO,poLines:lines}};
          });
          return (
            <div style={{display:"flex",flexDirection:"column",gap:14}}>
              <div style={{padding:"12px 16px",background:"#0a1628",borderRadius:8,border:"1px solid #1e3a5f"}}>
                <div style={{fontSize:12,color:"#93c5fd",fontWeight:600,marginBottom:8}}>
                  💡 Single factory PO — split into shipments on the Shipping Board to route units to A2BE and A2BW separately
                </div>
                <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:10,maxWidth:480}}>
                  <Field label="PO Number">
                    <input value={combinedPO.poNumber} onChange={e=>setCreatePoModal(p=>({...p,combinedPO:{...p.combinedPO,poNumber:e.target.value}}))}
                      style={{...S.inp,borderColor:!combinedPO.poNumber?"#ef4444":"#2d3748"}} placeholder="e.g. 20260324-001"/>
                  </Field>
                  <Field label="Total Value">
                    <div style={{...S.inp,color:totV>0?"#10b981":"#4b5563",fontWeight:700,cursor:"default"}}>{totV>0?fmtCur(totV):"—"}</div>
                  </Field>
                </div>
              </div>
              <div style={{overflowX:"auto",borderRadius:8,overflow:"hidden",border:"1px solid #2d3748"}}>
                <table style={{borderCollapse:"collapse",width:"100%",fontSize:12}}>
                  <thead><tr>
                    {["Product","SKU","Total QTY","Cartons","Unit Price","COGS","ETA",""].map(h=>(
                      <th key={h} style={{...SH2,minWidth:h==="Product"?130:h==="SKU"?150:h===""?30:80}}>{h}</th>
                    ))}
                  </tr></thead>
                  <tbody>
                    {lines.map((line,li)=>{
                      const prod=products.find(p=>p.name===line.product);
                      const upc=parseFloat(prod?.qtyPerCarton||prod?.upc)||1;
                      const cogs=(parseFloat(prod?.pricePerUnit)||0)*(parseFloat(line.qty)||0);
                      return (
                        <tr key={li} style={{background:li%2===0?"#0d1117":"#111827"}}>
                          <td style={{...TD2,fontWeight:600,color:"#e5e7eb"}}>{line.product}</td>
                          <td style={{...TD2,color:"#60a5fa",fontSize:11,fontFamily:"monospace"}}>{line.sku||"—"}</td>
                          <td style={TD2}><input type="number" value={line.qty||""} onChange={e=>updCL(li,"qty",e.target.value)}
                            style={{...S.inp,width:70,padding:"3px 5px",fontSize:12,textAlign:"center",background:"#1a2035"}}/></td>
                          <td style={{...TD2,color:"#a78bfa",textAlign:"center",fontWeight:600}}>{line.cartons||Math.ceil((parseFloat(line.qty)||0)/upc)||"—"}</td>
                          <td style={TD2}><div style={{position:"relative",width:80}}><span style={{position:"absolute",left:5,top:"50%",transform:"translateY(-50%)",color:"#6b7280",fontSize:11}}>$</span>
                            <input type="number" step="0.01" value={line.unitPrice||""} onChange={e=>updCL(li,"unitPrice",e.target.value)}
                              style={{...S.inp,paddingLeft:14,padding:"3px 3px 3px 14px",fontSize:11,width:"100%",background:"#1a2035"}}/></div></td>
                          <td style={{...TD2,color:"#a78bfa",fontSize:11}}>{cogs>0?fmtCur(cogs):"—"}</td>
                          <td style={TD2}><input type="date" value={line.eta||""} onChange={e=>updCL(li,"eta",e.target.value)}
                            style={{...S.inp,padding:"3px 5px",fontSize:11,width:116,background:"#1a2035"}}/></td>
                          <td style={{...TD2,textAlign:"center"}}>
                            {lines.length>1&&<button onClick={()=>setCreatePoModal(p=>({...p,combinedPO:{...p.combinedPO,poLines:p.combinedPO.poLines.filter((_,i)=>i!==li)}}))}
                              style={{background:"none",border:"none",color:"#f87171",cursor:"pointer",fontSize:13}}>✕</button>}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                  <tfoot><tr style={{background:"#080d17",borderTop:"2px solid #1e2433"}}>
                    <td style={{...TD2,color:"#6b7280",fontSize:10,fontWeight:700}}>Totals</td><td style={TD2}/>
                    <td style={{...TD2,color:"#f59e0b",fontWeight:700}}>{fmtNum(totU)}</td>
                    <td style={{...TD2,color:"#a78bfa",fontWeight:700,textAlign:"center"}}>{fmtNum(lines.reduce((s,l)=>{const pr=products?.find(p=>p.name===l.product);const u=parseFloat(pr?.qtyPerCarton||pr?.upc)||1;return s+(l.cartons||Math.ceil((parseFloat(l.qty)||0)/u)||0);},0))}</td>
                    <td colSpan={4} style={{...TD2,color:"#10b981",fontWeight:700}}>{totV>0?fmtCur(totV):"—"}</td>
                  </tr></tfoot>
                </table>
              </div>
            </div>
          );
        };

        return (
          <div style={{position:"fixed",inset:0,background:"rgba(0,0,0,.85)",display:"flex",alignItems:"center",justifyContent:"center",zIndex:1100,padding:16}}>
            <div style={{background:"#1a2035",border:"1px solid #2d3748",borderRadius:12,width:"min(1200px,98vw)",maxHeight:"95vh",display:"flex",flexDirection:"column",overflow:"hidden"}}>

              {/* Header */}
              <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",padding:"16px 24px",borderBottom:"1px solid #2d3748",flexShrink:0,background:"#111827"}}>
                <div>
                  <h2 style={{color:"#f9fafb",fontSize:17,fontWeight:700,margin:0}}>Create PO{isCombined?"":"s"} from Suggested Orders</h2>
                  <div style={{fontSize:11,color:"#6b7280",marginTop:3}}>
                    {isCombined?"Single combined PO — split by shipments":"Orders split by warehouse destination"} · {totalLines} SKU line{totalLines!==1?"s":""}
                  </div>
                </div>
                {/* Mode toggle */}
                <div style={{display:"flex",alignItems:"center",gap:10}}>
                  <div style={{display:"flex",background:"#0d1117",padding:3,borderRadius:8,border:"1px solid #2d3748"}}>
                    <button onClick={()=>setCreatePoModal(p=>({...p,mode:"split"}))}
                      style={{padding:"5px 14px",borderRadius:6,border:"none",cursor:"pointer",fontSize:11,fontWeight:600,
                        background:!isCombined?"#1d4ed8":"transparent",color:!isCombined?"#fff":"#6b7280"}}>
                      🔀 Split by WH
                    </button>
                    <button onClick={()=>setCreatePoModal(p=>({...p,mode:"combined"}))}
                      style={{padding:"5px 14px",borderRadius:6,border:"none",cursor:"pointer",fontSize:11,fontWeight:600,
                        background:isCombined?"#10b981":"transparent",color:isCombined?"#fff":"#6b7280"}}>
                      📦 Combined PO
                    </button>
                  </div>
                  <button onClick={()=>setCreatePoModal(null)} style={{background:"none",border:"none",color:"#9ca3af",fontSize:22,cursor:"pointer"}}>✕</button>
                </div>
              </div>

              <div style={{overflowY:"auto",flex:1,padding:"20px 24px",display:"flex",flexDirection:"column",gap:16}}>
                {/* Shared order date */}
                <div style={{display:"flex",alignItems:"center",gap:12}}>
                  <Field label={isCombined?"Order Date":"Order Date (applies to both POs)"}>
                    <input type="date" value={orderDate||""} onChange={e=>setAllDates(e.target.value)}
                      style={{...S.inp,width:180}}/>
                  </Field>
                </div>

                {isCombined
                  ? <CombinedPanel/>
                  : <div style={{display:"flex",gap:16,flexWrap:"wrap"}}>
                      <POPanel side="east" po={eastPO} color={WH_COLOR.east} dest="A2BE (East)"/>
                      <POPanel side="west" po={westPO} color={WH_COLOR.west} dest="A2BW (West)"/>
                    </div>
                }
              </div>

              {/* Footer */}
              <div style={{padding:"14px 24px",borderTop:"1px solid #2d3748",background:"#111827",flexShrink:0,display:"flex",gap:10,justifyContent:"flex-end",alignItems:"center"}}>
                <div style={{marginRight:"auto",fontSize:12,color:"#6b7280",display:"flex",gap:16}}>
                  {isCombined
                    ? <span style={{color:"#10b981",fontWeight:600}}>📦 {fmtNum(combinedPO.poLines.reduce((s,l)=>s+(parseFloat(l.qty)||0),0))} total units — no WH destination, split via Shipments</span>
                    : <>
                        {eastPO.poLines.length>0&&<span><span style={{color:WH_COLOR.east,fontWeight:700}}>A2BE</span> — {fmtNum(eastPO.poLines.reduce((s,l)=>s+(parseFloat(l.qty)||0),0))} units</span>}
                        {westPO.poLines.length>0&&<span><span style={{color:WH_COLOR.west,fontWeight:700}}>A2BW</span> — {fmtNum(westPO.poLines.reduce((s,l)=>s+(parseFloat(l.qty)||0),0))} units</span>}
                      </>
                  }
                </div>
                <button onClick={()=>setCreatePoModal(null)} style={{padding:"9px 20px",borderRadius:7,border:"1px solid #374151",background:"transparent",color:"#9ca3af",cursor:"pointer"}}>Cancel</button>
                <button onClick={commitPo} disabled={!canCommit||totalLines===0}
                  style={{padding:"9px 28px",borderRadius:7,border:"none",
                    background:canCommit&&totalLines>0?"#10b981":"#1e3a2f",
                    color:canCommit&&totalLines>0?"#fff":"#4b5563",
                    fontWeight:700,cursor:canCommit&&totalLines>0?"pointer":"not-allowed",fontSize:13}}>
                  {isCombined?"✅ Create Combined PO":"✅ Create Both POs"}
                </button>
              </div>
            </div>
          </div>
        );
      })()}
    </div>
  );
}

// ─── Monthly Velocity ─────────────────────────────────────────────────────────
function MonthlyVelocity({products,setProducts}) {
  // draft keyed: "combined:NAME" → 12-val array (east/west derived on save)
  const [draft, setDraft] = useState(null);
  const [highlight, setHighlight] = useState(null);
  const [expandedWH, setExpandedWH] = useState(new Set()); // set of product names with WH rows visible
  const toggleWH = name => setExpandedWH(prev => { const n=new Set(prev); n.has(name)?n.delete(name):n.add(name); return n; });

  const initDraft = () => {
    const d = {};
    products.forEach(p=>{
      d["combined:"+p.name] = [...(p.vel||[0,0,0,0,0,0,0,0,0,0,0,0])];
    });
    return d;
  };
  const activeDraft = draft || initDraft();
  const isDirty = draft !== null;

  const updateDraft = (key, mi, val) => {
    setDraft(prev=>{
      const base = prev || initDraft();
      return {...base, [key]: (base[key]||[0,0,0,0,0,0,0,0,0,0,0,0]).map((v,i)=>i===mi?(parseFloat(val)||0):v)};
    });
  };

  // Compute derived East/West velocity for a product given its combined draft values
  const getDerivedVel = (prod, side) => {
    const combined = activeDraft["combined:"+prod.name] || prod.vel || [];
    const ratio = getProdRatio(prod, null); // uses prod.whRatio
    const pct = side==="east" ? (ratio.east||0)/100 : (ratio.west||0)/100;
    return combined.map(v=>(parseFloat(v)||0)*pct);
  };

  const save = () => {
    setProducts(ps=>ps.map(p=>{
      const vc = activeDraft["combined:"+p.name];
      const vel = vc ? vc.map(v=>parseFloat(v)||0) : p.vel;
      const ratio = getProdRatio(p, null);
      const eR = (ratio.east||0)/100, wR = (ratio.west||0)/100;
      return {...p,
        vel,
        velEast: vel.map(v=>parseFloat((v*eR).toFixed(2))),
        velWest: vel.map(v=>parseFloat((v*wR).toFixed(2))),
      };
    }));
    setDraft(null);
  };

  const discard = () => setDraft(null);

  const monthTotals = MONTHS.map((_,mi)=>products.reduce((s,p)=>{
    const dv = activeDraft["combined:"+p.name]||(p.vel||[]);
    return s+(parseFloat(dv[mi])||0);
  },0));

  const getCellBg = (key, val) => {
    const vals = (activeDraft[key]||[]).map(v=>parseFloat(v)||0);
    const mn=Math.min(...vals), mx=Math.max(...vals);
    if(mx===mn) return "transparent";
    const t=(val-mn)/(mx-mn);
    return "rgba(59,130,246,"+(0.05+t*0.3).toFixed(2)+")";
  };
  const isChanged = (key, mi) => {
    if(!draft) return false;
    const prod = products.find(p=>"combined:"+p.name===key);
    if(!prod) return false;
    const orig = prod.vel||[];
    return Math.abs((parseFloat((draft[key]||[])[mi])||0)-(parseFloat(orig[mi])||0))>0.001;
  };

  return (
    <div style={{padding:"20px 24px",display:"flex",flexDirection:"column",gap:20}}>
      <div style={{display:"flex",justifyContent:"space-between",alignItems:"flex-start",flexWrap:"wrap",gap:12}}>
        <div>
          <h2 style={{color:"#f9fafb",fontSize:18,fontWeight:700,margin:0}}>Monthly Sales Velocity</h2>
          <p style={{color:"#6b7280",fontSize:13,margin:"6px 0 0"}}>Edit the <strong style={{color:"#e5e7eb"}}>Combined</strong> velocity per SKU. A2BE and A2BW are calculated automatically from the warehouse split % set in each SKU's settings.</p>
        </div>
        <div style={{display:"flex",alignItems:"center",gap:10}}>
          {isDirty && (
            <span style={{fontSize:12,color:"#f59e0b",fontWeight:600,display:"flex",alignItems:"center",gap:5}}>
              <span style={{width:7,height:7,borderRadius:"50%",background:"#f59e0b",display:"inline-block"}}/>
              Unsaved changes
            </span>
          )}
          <button onClick={discard} disabled={!isDirty}
            style={{padding:"8px 18px",borderRadius:7,border:"1px solid #374151",background:"transparent",
              color:isDirty?"#9ca3af":"#374151",cursor:isDirty?"pointer":"not-allowed",fontWeight:600,fontSize:13}}>
            Discard
          </button>
          <button onClick={save} disabled={!isDirty}
            style={{padding:"8px 22px",borderRadius:7,border:"none",
              background:isDirty?"#3b82f6":"#1e2d40",
              color:isDirty?"#fff":"#374151",
              cursor:isDirty?"pointer":"not-allowed",fontWeight:700,fontSize:13}}>
            {isDirty?"Save Changes":"No Changes"}
          </button>
        </div>
      </div>

      <div style={{...S.card,padding:0,overflow:"hidden",border:isDirty?"1px solid #374151":"1px solid #2d3748"}}>
        <div style={{overflowX:"auto"}}>
          <table style={{borderCollapse:"collapse",minWidth:"100%",fontSize:12}}>
            <thead><tr>
              <th style={{...S.th,minWidth:130,textAlign:"left",padding:"12px 16px",position:"sticky",left:0,zIndex:3,background:"#111827"}}>Product</th>
              {MONTHS.map((m,mi)=>(
                <th key={m} style={{...S.th,minWidth:70,textAlign:"center",padding:"12px 4px",color:mi===currentMonth?"#f59e0b":"#9ca3af",borderBottom:mi===currentMonth?"2px solid #f59e0b":"1px solid #2d3748"}}>
                  {m}
                  {mi===currentMonth&&<div style={{fontSize:9,color:"#f59e0b",fontWeight:400}}>NOW</div>}
                </th>
              ))}
              <th style={{...S.th,minWidth:80,textAlign:"center",padding:"12px 8px",color:"#a78bfa"}}>Avg/day</th>
            </tr></thead>
            <tbody>
              {products.map((prod,pi)=>{
                const rowBg = pi%2===0?"#0d1117":"#111827";
                const renderRow = (label, key, color, borderTop, rowKey, extraContent) => {
                  const vals = activeDraft[key]||(key.includes("east")?prod.velEast:key.includes("west")?prod.velWest:prod.vel)||[];
                  const avg = vals.reduce((s,v)=>s+(parseFloat(v)||0),0)/12;
                  return (
                    <tr key={rowKey||key} style={{background:rowBg,borderTop:borderTop?"2px solid #1e2433":undefined}}>
                      <td style={{...S.td,background:rowBg,position:"sticky",left:0,zIndex:1,padding:"5px 16px",borderRight:"1px solid #2d3748",verticalAlign:"middle"}}>
                        {borderTop&&<div style={{fontWeight:700,color:"#e5e7eb",fontSize:12}}>{prod.name}</div>}
                        {borderTop&&<div style={{fontSize:10,color:"#60a5fa",fontFamily:"monospace"}}>{prod.sku||"—"}</div>}
                        <div style={{fontSize:10,color,fontWeight:600,marginTop:borderTop?3:0}}>{label}</div>
                        {extraContent}
                      </td>
                      {MONTHS.map((m,mi)=>{
                        const val = parseFloat(vals[mi])||0;
                        const isCur = mi===currentMonth;
                        const hot = highlight?.key===key&&highlight?.col===mi;
                        const chg = isChanged(key,mi);
                        return (
                          <td key={m} style={{...S.td,padding:"4px 2px",background:hot?"#1e3a5f":getCellBg(key,val),
                            border:isCur?"1px solid rgba(245,158,11,0.2)":undefined,textAlign:"center",
                            outline:chg?"1px solid #f59e0b44":undefined,position:"relative"}}>
                            {chg&&<span style={{position:"absolute",top:1,right:2,width:4,height:4,borderRadius:"50%",background:"#f59e0b",display:"block"}}/>}
                            <input type="number" step="0.1" value={val}
                              onChange={e=>updateDraft(key,mi,e.target.value)}
                              onFocus={()=>setHighlight({key,col:mi})}
                              onBlur={()=>setHighlight(null)}
                              style={{...S.inp,width:58,padding:"4px 2px",fontSize:11,textAlign:"center",
                                background:"transparent",
                                border:hot?"1px solid "+color:chg?"1px solid #f59e0b44":"1px solid transparent",
                                color:chg?"#fbbf24":color=="#e5e7eb"?"inherit":color}}/>
                          </td>
                        );
                      })}
                      <td style={{...S.td,textAlign:"center",color,fontWeight:700,fontSize:11}}>{avg.toFixed(1)}</td>
                    </tr>
                  );
                };
                const ratio = getProdRatio(prod, null);
                const eastPct = ratio.east||0, westPct = ratio.west||0;
                const combinedVals = activeDraft["combined:"+prod.name]||(prod.vel||[]);
                const derivedEast = combinedVals.map(v=>(parseFloat(v)||0)*eastPct/100);
                const derivedWest = combinedVals.map(v=>(parseFloat(v)||0)*westPct/100);

                const renderDerivedRow = (label, vals, color, rowKey, pct) => (
                  <tr key={rowKey} style={{background:rowBg}}>
                    <td style={{...S.td,background:rowBg,position:"sticky",left:0,zIndex:1,padding:"5px 16px",borderRight:"1px solid #2d3748",verticalAlign:"middle"}}>
                      <div style={{fontSize:10,color,fontWeight:600,display:"flex",alignItems:"center",gap:5}}>
                        <span style={{width:7,height:7,borderRadius:"50%",background:color,display:"inline-block",flexShrink:0}}/>
                        {label}
                        <span style={{fontSize:9,color:"#4b5563",fontWeight:400,marginLeft:2}}>({pct}% of combined)</span>
                      </div>
                    </td>
                    {MONTHS.map((m,mi)=>{
                      const val = vals[mi]||0;
                      return (
                        <td key={m} style={{...S.td,padding:"4px 2px",textAlign:"center",
                          border:mi===currentMonth?"1px solid rgba(245,158,11,0.15)":undefined}}>
                          <div style={{...S.inp,textAlign:"center",padding:"4px 2px",fontSize:11,
                            background:"#0a0f1a",color:val>0?color:"#374151",
                            border:val>0?"1px solid "+color+"33":"1px solid #1a2035",
                            borderRadius:5,display:"flex",alignItems:"center",justifyContent:"center",
                            cursor:"default",userSelect:"none",minHeight:28}}>
                            {val>0?val.toFixed(2):"—"}
                          </div>
                        </td>
                      );
                    })}
                    <td style={{...S.td,textAlign:"center",color,fontWeight:700,fontSize:11}}>
                      {(vals.reduce((s,v)=>s+(parseFloat(v)||0),0)/12).toFixed(2)}
                    </td>
                  </tr>
                );

                const whExpanded = expandedWH.has(prod.name);
                const combinedRow = renderRow("Combined","combined:"+prod.name,"#e5e7eb",true,prod.name,
                  // pass a toggle button as extra content in the label cell
                  <button onClick={()=>toggleWH(prod.name)}
                    style={{marginTop:4,padding:"2px 8px",borderRadius:5,border:"1px solid #2d3748",
                      background:whExpanded?"#1e2d4a":"transparent",
                      color:whExpanded?WH_COLOR.east:"#4b5563",
                      cursor:"pointer",fontSize:9,fontWeight:600,display:"flex",alignItems:"center",gap:3,whiteSpace:"nowrap"}}>
                    <span style={{width:6,height:6,borderRadius:"50%",background:WH_COLOR.east,display:"inline-block"}}/>
                    A2BE
                    <span style={{width:6,height:6,borderRadius:"50%",background:WH_COLOR.west,display:"inline-block",marginLeft:1}}/>
                    A2BW
                    <span style={{marginLeft:2}}>{whExpanded?"▲":"▼"}</span>
                  </button>
                );
                return [
                  combinedRow,
                  ...(whExpanded ? [
                    renderDerivedRow("A2BE",derivedEast,WH_COLOR.east,prod.name+"_e",eastPct),
                    renderDerivedRow("A2BW",derivedWest,WH_COLOR.west,prod.name+"_w",westPct),
                  ] : []),
                ];
              })}
            </tbody>
            <tfoot>
              <tr style={{background:"#111827",borderTop:"2px solid #2d3748"}}>
                <td style={{...S.td,fontWeight:700,color:"#9ca3af",position:"sticky",left:0,background:"#111827",padding:"10px 16px",borderRight:"1px solid #2d3748"}}>All SKUs Total</td>
                {MONTHS.map((m,mi)=>(
                  <td key={m} style={{...S.td,textAlign:"center",fontWeight:700,color:mi===currentMonth?"#f59e0b":"#6b7280",fontSize:12}}>{monthTotals[mi].toFixed(1)}</td>
                ))}
                <td style={{...S.td,textAlign:"center",color:"#a78bfa",fontWeight:700}}>{(monthTotals.reduce((s,v)=>s+v,0)/12).toFixed(1)}</td>
              </tr>
              <tr style={{background:"#0d1117"}}>
                <td style={{...S.td,fontWeight:600,color:"#6b7280",fontSize:11,position:"sticky",left:0,background:"#0d1117",padding:"8px 16px",borderRight:"1px solid #2d3748"}}>Est. Monthly Units</td>
                {MONTHS.map((m,mi)=>{
                  const daysInMo = new Date(2026,mi+1,0).getDate();
                  return <td key={m} style={{...S.td,textAlign:"center",color:"#4b5563",fontSize:11}}>{Math.round(monthTotals[mi]*daysInMo).toLocaleString()}</td>;
                })}
                <td style={{...S.td,textAlign:"center",color:"#4b5563",fontSize:11}}>{Math.round(monthTotals.reduce((s,v,mi)=>s+v*new Date(2026,mi+1,0).getDate(),0)).toLocaleString()}</td>
              </tr>
            </tfoot>
          </table>
        </div>
      </div>

      <div style={{display:"grid",gridTemplateColumns:"repeat(3,1fr)",gap:14}}>
        {[
          {label:"Peak Month",value:MONTHS[monthTotals.indexOf(Math.max(...monthTotals))],sub:Math.max(...monthTotals).toFixed(1)+" units/day",color:"#f59e0b"},
          {label:"Slowest Month",value:MONTHS[monthTotals.indexOf(Math.min(...monthTotals))],sub:Math.min(...monthTotals).toFixed(1)+" units/day",color:"#3b82f6"},
          {label:"Annual Forecast",value:Math.round(monthTotals.reduce((s,v,mi)=>s+v*new Date(2026,mi+1,0).getDate(),0)).toLocaleString(),sub:"total units all SKUs",color:"#10b981"},
        ].map(({label,value,sub,color})=>(
          <div key={label} style={S.card}>
            <div style={{fontSize:11,color:"#6b7280",fontWeight:600,textTransform:"uppercase"}}>{label}</div>
            <div style={{fontSize:22,fontWeight:800,color,marginTop:6}}>{value}</div>
            <div style={{fontSize:12,color:"#9ca3af",marginTop:3}}>{sub}</div>
          </div>
        ))}
      </div>
    </div>
  );
}

// ─── Vendor Modal ─────────────────────────────────────────────────────────────
function VendorModal({form, setForm, onSave, onClose, isEdit}) {
  const set = (k,v) => setForm(p=>({...p,[k]:v}));
  return (
    <div style={{position:"fixed",inset:0,background:"rgba(0,0,0,.75)",display:"flex",alignItems:"center",justifyContent:"center",zIndex:1000}}>
      <div style={{background:"#1a2035",border:"1px solid #2d3748",borderRadius:12,padding:28,width:520,maxHeight:"90vh",overflowY:"auto"}}>
        <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:20}}>
          <h2 style={{color:"#f9fafb",fontSize:17,fontWeight:700,margin:0}}>{isEdit?"Edit Vendor":"Add Vendor"}</h2>
          <button onClick={onClose} style={{background:"none",border:"none",color:"#9ca3af",fontSize:20,cursor:"pointer"}}>✕</button>
        </div>
        <div style={{display:"flex",flexDirection:"column",gap:13}}>
          <Field label="Business Name"><input value={form.businessName} onChange={e=>set("businessName",e.target.value)} placeholder="e.g. Acme Manufacturing Co." style={S.inp}/></Field>
          <Field label="Point of Contact"><input value={form.pointOfContact} onChange={e=>set("pointOfContact",e.target.value)} placeholder="Name, title, email…" style={S.inp}/></Field>
          <Field label="Last 4 of Account Number"><input value={form.last4Account} onChange={e=>set("last4Account",e.target.value.slice(0,4))} placeholder="e.g. 4821" maxLength={4} style={{...S.inp,letterSpacing:4,fontFamily:"monospace"}}/></Field>
          <Field label="Address"><textarea value={form.address} onChange={e=>set("address",e.target.value)} rows={3} placeholder="Street, City, Country, Postal Code" style={{...S.inp,resize:"vertical",lineHeight:1.5}}/></Field>
        </div>
        <div style={{display:"flex",gap:10,marginTop:22,justifyContent:"flex-end"}}>
          <button onClick={onClose} style={{padding:"9px 20px",borderRadius:7,border:"1px solid #374151",background:"transparent",color:"#9ca3af",cursor:"pointer"}}>Cancel</button>
          <button onClick={onSave} style={{padding:"9px 24px",borderRadius:7,border:"none",background:"#3b82f6",color:"#fff",fontWeight:700,cursor:"pointer"}}>{isEdit?"Save Changes":"Add Vendor"}</button>
        </div>
      </div>
    </div>
  );
}

// ─── PO Payments Tab ──────────────────────────────────────────────────────────
function emptyPaymentSlots() {
  return [
    {id:Date.now()+"a",amount:"",dueDate:"",paid:false,paidDate:"",notes:""},
    {id:Date.now()+"b",amount:"",dueDate:"",paid:false,paidDate:"",notes:""},
    {id:Date.now()+"c",amount:"",dueDate:"",paid:false,paidDate:"",notes:""},
  ];
}

function POPayments({pos, poPayments, setPoPayments, vendors, setVendors, shipments, setShipments}) {
  const [vendorModal, setVendorModal] = useState(false);
  const [editVendorId, setEditVendorId] = useState(null);
  const [vendorForm, setVendorForm] = useState({...EMPTY_VENDOR});
  const [showVendors, setShowVendors] = useState(false);
  const [expandedPO, setExpandedPO] = useState({});
  const [paymentCart, setPaymentCart] = useState([]); // [{cartId, poNumber, vendorName, vendorId, description, amount, type, slotId, payIdx, shipId}]
  const [makePayModal, setMakePayModal] = useState(false);

  const addToCart = (item) => {
    // item must have a stable cartId to dedupe
    setPaymentCart(prev => prev.find(c=>c.cartId===item.cartId) ? prev.filter(c=>c.cartId!==item.cartId) : [...prev, item]);
  };
  const isInCart = (cartId) => paymentCart.some(c=>c.cartId===cartId);
  const cartTotal = paymentCart.reduce((s,c)=>s+(parseFloat(c.amount)||0),0);
  const clearCart = () => setPaymentCart([]);

  // derive unique PO numbers from pos
  const poNumbers = useMemo(()=>[...new Set(pos.map(p=>p.poNumber))].sort(),[pos]);

  // ensure every PO has a payment record; if not, create a blank one
  const records = useMemo(()=>{
    return poNumbers.map(poNum=>{
      const existing = poPayments.find(r=>r.poNumber===poNum);
      if(existing) return existing;
      return {
        id: "pay_"+poNum,
        poNumber: poNum,
        orderDate: pos.find(p=>p.poNumber===poNum)?.orderDate||"",
        vendorSlots:[
          {slotId:"v1",vendorId:vendors[0]?.id||null, payments:emptyPaymentSlots()},
          {slotId:"v2",vendorId:vendors[1]?.id||null, payments:emptyPaymentSlots()},
        ]
      };
    });
  },[poNumbers, poPayments, vendors, pos]);

  // ── vendor CRUD ──
  const openAddVendor = () => { setEditVendorId(null); setVendorForm({...EMPTY_VENDOR}); setVendorModal(true); };
  const openEditVendor = v => { setEditVendorId(v.id); setVendorForm({...v}); setVendorModal(true); };
  const saveVendor = () => {
    if(!vendorForm.businessName.trim()) return alert("Business name is required.");
    if(editVendorId) {
      setVendors(vs=>vs.map(v=>v.id===editVendorId?{...vendorForm,id:editVendorId}:v));
    } else {
      setVendors(vs=>[...vs,{...vendorForm,id:Date.now()}]);
    }
    setVendorModal(false);
  };
  const deleteVendor = id => { if(window.confirm("Delete this vendor?")) setVendors(vs=>vs.filter(v=>v.id!==id)); };

  // ── payment record helpers ──
  const upsertRecord = (poNum, updaterFn) => {
    setPoPayments(prev=>{
      const existing = prev.find(r=>r.poNumber===poNum);
      if(existing) return prev.map(r=>r.poNumber===poNum?updaterFn(r):r);
      // create from the records memo entry
      const base = records.find(r=>r.poNumber===poNum);
      return [...prev, updaterFn({...base})];
    });
  };

  const setVendorSlot = (poNum, slotId, vendorId) => {
    upsertRecord(poNum, r=>({...r, vendorSlots:r.vendorSlots.map(vs=>vs.slotId===slotId?{...vs,vendorId}:vs)}));
  };

  const setVendorSlotInvoice = (poNum, slotId, url) => {
    upsertRecord(poNum, r=>({...r, vendorSlots:r.vendorSlots.map(vs=>vs.slotId===slotId?{...vs,invoiceUrl:url}:vs)}));
  };

  const setPaymentField = (poNum, slotId, payIdx, field, val) => {
    upsertRecord(poNum, r=>({
      ...r,
      vendorSlots: r.vendorSlots.map(vs=>{
        if(vs.slotId!==slotId) return vs;
        const payments = vs.payments.map((p,i)=>i===payIdx?{...p,[field]:val}:p);
        return {...vs,payments};
      })
    }));
  };

  const togglePaid = (poNum, slotId, payIdx) => {
    upsertRecord(poNum, r=>({
      ...r,
      vendorSlots: r.vendorSlots.map(vs=>{
        if(vs.slotId!==slotId) return vs;
        const payments = vs.payments.map((p,i)=>{
          if(i!==payIdx) return p;
          const nowPaid = !p.paid;
          return {...p, paid:nowPaid, paidDate: nowPaid ? TODAY.toISOString().split("T")[0] : ""};
        });
        return {...vs,payments};
      })
    }));
  };

  // ── summary stats (include freight) ──
  const freightOwed = (shipments||[]).filter(s=>parseFloat(s.freightCost)>0&&!s.freightPaid).reduce((s,sh)=>s+(parseFloat(sh.freightCost)||0),0);
  const freightPaidTotal = (shipments||[]).filter(s=>parseFloat(s.freightCost)>0&&s.freightPaid).reduce((s,sh)=>s+(parseFloat(sh.freightCost)||0),0);
  const totalOwed = freightOwed + records.reduce((sum,r)=>
    sum + r.vendorSlots.reduce((s,vs)=>
      s + vs.payments.reduce((t,p)=>t+(p.paid?0:(parseFloat(p.amount)||0)),0)
    ,0)
  ,0);
  const totalPaid = freightPaidTotal + records.reduce((sum,r)=>
    sum + r.vendorSlots.reduce((s,vs)=>
      s + vs.payments.reduce((t,p)=>t+(p.paid?parseFloat(p.amount)||0:0),0)
    ,0)
  ,0);
  const overdue = (shipments||[]).filter(s=>parseFloat(s.freightCost)>0&&!s.freightPaid&&s.freightDueDate&&parseD(s.freightDueDate)<TODAY).length
    + records.reduce((sum,r)=>
      sum + r.vendorSlots.reduce((s,vs)=>
        s + vs.payments.filter(p=>!p.paid && p.dueDate && parseD(p.dueDate)<TODAY && parseFloat(p.amount)>0).length
      ,0)
    ,0);
  const dueIn30 = (()=>{
    const cutoff = new Date(TODAY); cutoff.setDate(cutoff.getDate()+30);
    const freightDue = (shipments||[]).filter(s=>parseFloat(s.freightCost)>0&&!s.freightPaid&&s.freightDueDate&&parseD(s.freightDueDate)>=TODAY&&parseD(s.freightDueDate)<=cutoff).length;
    return freightDue + records.reduce((sum,r)=>{
      return sum + r.vendorSlots.reduce((s,vs)=>
        s + vs.payments.filter(p=>!p.paid && p.dueDate && parseD(p.dueDate)>=TODAY && parseD(p.dueDate)<=cutoff && parseFloat(p.amount)>0).length
      ,0);
    },0);
  })();

  const payStatusColor = (p) => {
    if(p.paid) return "#10b981";
    if(!p.dueDate || !parseFloat(p.amount)) return "#4b5563";
    if(parseD(p.dueDate)<TODAY) return "#ef4444";
    const soon = new Date(TODAY); soon.setDate(soon.getDate()+14);
    if(parseD(p.dueDate)<=soon) return "#f59e0b";
    return "#6b7280";
  };

  return (
    <div style={{display:"flex",flexDirection:"column",height:"100%",overflowY:"auto"}}>
      <div style={{padding:"20px 24px",display:"flex",flexDirection:"column",gap:20}}>

        {/* ── Make Payment button — top right ── */}
        <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",flexWrap:"wrap",gap:10}}>
          <div>
            <h2 style={{color:"#f9fafb",fontSize:18,fontWeight:700,margin:0}}>PO Payments</h2>
            <p style={{color:"#6b7280",fontSize:13,margin:"4px 0 0"}}>Track vendor payments, deposits, and freight across all purchase orders.</p>
          </div>
          <div style={{display:"flex",alignItems:"center",gap:10}}>
            {paymentCart.length>0&&(
              <span style={{fontSize:12,color:"#f59e0b",fontWeight:600,display:"flex",alignItems:"center",gap:5}}>
                <span style={{width:7,height:7,borderRadius:"50%",background:"#f59e0b",display:"inline-block"}}/>
                {paymentCart.length} item{paymentCart.length!==1?"s":""} · {fmtCur(cartTotal)}
              </span>
            )}
            {paymentCart.length>0&&(
              <button onClick={clearCart}
                style={{padding:"7px 14px",borderRadius:7,border:"1px solid #374151",background:"transparent",
                  color:"#9ca3af",cursor:"pointer",fontWeight:600,fontSize:12}}>
                Clear Cart
              </button>
            )}
            <button onClick={()=>setMakePayModal(true)}
              style={{padding:"8px 22px",borderRadius:7,border:"none",
                background:paymentCart.length>0?"#10b981":"#1e3a2f",
                color:paymentCart.length>0?"#fff":"#4b5563",
                fontWeight:700,cursor:"pointer",fontSize:13,display:"flex",alignItems:"center",gap:7}}>
              💳 Make Payment{paymentCart.length>0?" ("+fmtCur(cartTotal)+")":""}
            </button>
          </div>
        </div>

        {/* ── Tuesday payment schedule ── */}
        {(()=>{
          // find next 3 Tuesdays from TODAY
          const tuesdays = [];
          const d = new Date(TODAY);
          const dow = d.getDay(); // 0=Sun,1=Mon,2=Tue...
          const daysToTue = dow === 2 ? 7 : (2 - dow + 7) % 7 || 7;
          d.setDate(d.getDate() + daysToTue);
          for(let i=0;i<3;i++){
            tuesdays.push(new Date(d));
            d.setDate(d.getDate()+7);
          }
          // vendor payments
          const allPayments = records.flatMap(r=>r.vendorSlots.flatMap(vs=>{
            const vendor = vendors.find(v=>v.id===vs.vendorId);
            return vs.payments.map((p,pi)=>({...p,vendorName:vendor?.businessName||"Unknown",vendorId:vs.vendorId,poNumber:r.poNumber,type:"vendor",slotId:vs.slotId,payIdx:pi})).filter(p=>!p.paid&&parseFloat(p.amount)>0);
          }));
          // freight payments from shipments
          const freightPayments = (shipments||[])
            .filter(s=>parseFloat(s.freightCost)>0 && !s.freightPaid)
            .map(s=>({
              amount:s.freightCost, dueDate:s.freightDueDate||"",
              paid:false, paidDate:"", notes:"Freight",
              vendorName:"Freight · "+s.shipmentId, poNumber:s.poNumber,
              type:"freight", shipId:s.id
            }));
          const combined = [...allPayments, ...freightPayments];
          const windows = tuesdays.map((tue,i)=>{
            const prevTue = i===0 ? new Date(0) : tuesdays[i-1];
            const from = i===0 ? new Date(0) : new Date(prevTue.getTime()+86400000);
            const to   = tue;
            const payments = combined.filter(p=>{
              if(!p.dueDate) return false;
              const dd = parseD(p.dueDate);
              return dd >= from && dd <= to;
            });
            const overduePayments = i===0 ? combined.filter(p=>{
              if(!p.dueDate) return false;
              return parseD(p.dueDate) < TODAY;
            }) : [];
            const windowItems = i===0 ? [...overduePayments.filter(p=>!payments.find(q=>q===p)),...payments] : payments;
            const total = windowItems.reduce((s,p)=>s+(parseFloat(p.amount)||0),0);
            return {tue, total, count:windowItems.length, payments:windowItems};
          });
          return (
            <div>
              <div style={{fontSize:12,color:"#6b7280",fontWeight:600,textTransform:"uppercase",letterSpacing:.6,marginBottom:10}}>
                📅 Upcoming Tuesday Payments
              </div>
              <div style={{display:"grid",gridTemplateColumns:"repeat(3,1fr)",gap:12}}>
                {windows.map(({tue,total,count,payments},i)=>{
                  const label = ["This Tuesday","Next Tuesday","Following Tuesday"][i];
                  const dateStr = tue.toLocaleDateString("en-US",{month:"short",day:"numeric",year:"numeric"});
                  const hasOverdue = i===0 && payments.some(p=>parseD(p.dueDate)<TODAY);
                  // build stable cartIds for each payment in this window
                  const cartItems = payments.map((p,pi)=>({
                    cartId: p.type==="freight" ? "freight_"+p.shipId : "pay_"+p.poNumber+"_"+p.slotId+"_"+p.payIdx,
                    poNumber: p.poNumber,
                    vendorName: p.vendorName,
                    vendorId: p.vendorId||null,
                    description: p.notes||(p.type==="freight"?"Freight":"Payment"),
                    amount: p.amount,
                    type: p.type,
                    slotId: p.slotId,
                    payIdx: p.payIdx,
                    shipId: p.shipId,
                  }));
                  const allInCart = cartItems.length>0&&cartItems.every(c=>isInCart(c.cartId));
                  return (
                    <div key={i} style={{...S.card,borderColor:i===0&&total>0?"#3b82f6":"#2d3748"}}>
                      <div style={{display:"flex",justifyContent:"space-between",alignItems:"flex-start"}}>
                        <div>
                          <div style={{fontSize:11,color:i===0?"#60a5fa":"#6b7280",fontWeight:700,textTransform:"uppercase",letterSpacing:.5}}>{label}</div>
                          <div style={{fontSize:11,color:"#4b5563",marginTop:2}}>{dateStr}</div>
                        </div>
                        {payments.length>0&&(
                          <button
                            onClick={()=>cartItems.forEach(c=>setPaymentCart(prev=>prev.find(x=>x.cartId===c.cartId)?prev.filter(x=>x.cartId!==c.cartId):[...prev,c]))}
                            style={{padding:"4px 10px",borderRadius:6,border:"1px solid "+(allInCart?"#10b981":"#374151"),
                              background:allInCart?"#10b98122":"transparent",
                              color:allInCart?"#10b981":"#9ca3af",cursor:"pointer",fontSize:10,fontWeight:600,whiteSpace:"nowrap",flexShrink:0}}>
                            {allInCart?"✓ Added":"+ Add to Payment"}
                          </button>
                        )}
                      </div>
                      <div style={{fontSize:28,fontWeight:800,color:total>0?"#f9fafb":"#374151",marginTop:8}}>{total>0?fmtCur(total):"$0"}</div>
                      <div style={{fontSize:11,color:"#6b7280",marginTop:4}}>{count} payment{count!==1?"s":""}</div>
                      {hasOverdue&&<div style={{fontSize:10,color:"#f87171",marginTop:4,fontWeight:600}}>includes overdue</div>}
                      {payments.length>0&&(
                        <div style={{marginTop:10,display:"flex",flexDirection:"column",gap:4,borderTop:"1px solid #2d3748",paddingTop:8}}>
                          {payments.map((p,pi)=>{
                            const cid = p.type==="freight" ? "freight_"+p.shipId : "pay_"+p.poNumber+"_"+p.slotId+"_"+p.payIdx;
                            const inCart = isInCart(cid);
                            return (
                              <div key={pi} style={{display:"flex",justifyContent:"space-between",fontSize:11,gap:6,alignItems:"center"}}>
                                <span style={{color:p.type==="freight"?"#06b6d4":"#9ca3af",overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap",flex:1}}>
                                  {p.type==="freight"?"🚢 ":""}{p.vendorName} · {p.poNumber}
                                </span>
                                <span style={{color:p.dueDate&&parseD(p.dueDate)<TODAY?"#f87171":p.type==="freight"?"#06b6d4":"#f59e0b",fontWeight:700,flexShrink:0}}>{fmtCur(parseFloat(p.amount))}</span>
                                <button onClick={()=>addToCart({
                                    cartId:cid,poNumber:p.poNumber,vendorName:p.vendorName,vendorId:p.vendorId||null,
                                    description:p.notes||(p.type==="freight"?"Freight":"Payment"),
                                    amount:p.amount,type:p.type,slotId:p.slotId,payIdx:p.payIdx,shipId:p.shipId})}
                                  style={{padding:"1px 7px",borderRadius:5,border:"1px solid "+(inCart?"#10b981":"#374151"),
                                    background:inCart?"#10b98122":"transparent",
                                    color:inCart?"#10b981":"#4b5563",cursor:"pointer",fontSize:10,fontWeight:700,flexShrink:0}}>
                                  {inCart?"✓":"+"}
                                </button>
                              </div>
                            );
                          })}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          );
        })()}

        {/* ── summary stats ── */}
        <div style={{display:"grid",gridTemplateColumns:"repeat(4,1fr)",gap:12}}>
          {[
            {label:"Outstanding",value:fmtCur(totalOwed),color:"#ef4444"},
            {label:"Total Paid",value:fmtCur(totalPaid),color:"#10b981"},
            {label:"Overdue Payments",value:overdue,color:overdue>0?"#ef4444":"#10b981"},
            {label:"Due in 30 Days",value:dueIn30,color:dueIn30>0?"#f59e0b":"#6b7280"},
          ].map(({label,value,color})=>(
            <div key={label} style={S.card}>
              <div style={{fontSize:11,color:"#6b7280",fontWeight:600,textTransform:"uppercase",letterSpacing:.6}}>{label}</div>
              <div style={{fontSize:26,fontWeight:800,color,marginTop:6}}>{value}</div>
            </div>
          ))}
        </div>

        {/* ── vendor roster ── */}
        <div style={S.card}>
          <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",cursor:"pointer"}} onClick={()=>setShowVendors(v=>!v)}>
            <div style={{display:"flex",alignItems:"center",gap:10}}>
              <span style={{color:"#4b5563",fontSize:14,display:"inline-block",transform:showVendors?"rotate(90deg)":"rotate(0deg)",transition:"transform .2s"}}>▶</span>
              <h3 style={{color:"#f9fafb",fontSize:15,fontWeight:700,margin:0}}>Vendor Directory</h3>
              <span style={{fontSize:12,color:"#4b5563"}}>{vendors.length} vendor{vendors.length!==1?"s":""}</span>
            </div>
            <button onClick={e=>{e.stopPropagation();openAddVendor();}} style={{padding:"6px 16px",borderRadius:7,border:"none",background:"#3b82f6",color:"#fff",fontWeight:700,cursor:"pointer",fontSize:12}}>+ Add Vendor</button>
          </div>

          {showVendors && (
            <div style={{marginTop:16,display:"grid",gridTemplateColumns:"repeat(auto-fill,minmax(280px,1fr))",gap:12}}>
              {vendors.length===0 && <div style={{color:"#4b5563",gridColumn:"1/-1"}}>No vendors yet — add one above.</div>}
              {vendors.map(v=>(
                <div key={v.id} style={{background:"#0d1117",border:"1px solid #2d3748",borderRadius:10,padding:"14px 16px",display:"flex",flexDirection:"column",gap:6}}>
                  <div style={{display:"flex",justifyContent:"space-between",alignItems:"flex-start"}}>
                    <div style={{color:"#f9fafb",fontWeight:700,fontSize:14}}>{v.businessName}</div>
                    <div style={{display:"flex",gap:4,flexShrink:0}}>
                      <button onClick={e=>{e.stopPropagation();openEditVendor(v);}} style={{background:"none",border:"1px solid #374151",borderRadius:5,color:"#60a5fa",cursor:"pointer",padding:"2px 8px",fontSize:11}}>Edit</button>
                      <button onClick={e=>{e.stopPropagation();deleteVendor(v.id);}} style={{background:"none",border:"1px solid #374151",borderRadius:5,color:"#f87171",cursor:"pointer",padding:"2px 8px",fontSize:11}}>✕</button>
                    </div>
                  </div>
                  {v.pointOfContact&&<div style={{fontSize:12,color:"#9ca3af"}}>👤 {v.pointOfContact}</div>}
                  {v.last4Account&&<div style={{fontSize:12,color:"#9ca3af",fontFamily:"monospace"}}>Acct: ••••{v.last4Account}</div>}
                  {v.address&&<div style={{fontSize:11,color:"#6b7280",whiteSpace:"pre-wrap",marginTop:2}}>{v.address}</div>}
                </div>
              ))}
            </div>
          )}
        </div>

        {/* ── per-PO payment tracker ── */}
        <div style={{display:"flex",flexDirection:"column",gap:10}}>
          <h3 style={{color:"#f9fafb",fontSize:15,fontWeight:700,margin:0}}>PO Payment Tracker</h3>
          {records.map(record=>{
            const isOpen = expandedPO[record.poNumber];
            const poLines = pos.filter(p=>p.poNumber===record.poNumber);
            const poTotal = poLines.reduce((s,l)=>(s+(parseFloat(l.qty)||0)*(parseFloat(l.unitPrice)||0)),0);
            const poShipments = (shipments||[]).filter(s=>s.poNumber===record.poNumber);
            const freightPaidAmt  = poShipments.filter(s=>s.freightPaid).reduce((s,sh)=>s+(parseFloat(sh.freightCost)||0),0);
            const freightOwedAmt  = poShipments.filter(s=>!s.freightPaid).reduce((s,sh)=>s+(parseFloat(sh.freightCost)||0),0);
            const vendorPaidTotal = record.vendorSlots.reduce((s,vs)=>s+vs.payments.reduce((t,p)=>t+(p.paid?parseFloat(p.amount)||0:0),0),0);
            const vendorOwedTotal = record.vendorSlots.reduce((s,vs)=>s+vs.payments.reduce((t,p)=>t+(!p.paid?parseFloat(p.amount)||0:0),0),0);
            const paidTotal = vendorPaidTotal + freightPaidAmt;
            const owedTotal = vendorOwedTotal + freightOwedAmt;
            const hasOverdue = record.vendorSlots.some(vs=>vs.payments.some(p=>!p.paid&&p.dueDate&&parseD(p.dueDate)<TODAY&&parseFloat(p.amount)>0))
              || poShipments.some(s=>!s.freightPaid&&parseFloat(s.freightCost)>0&&s.freightDueDate&&parseD(s.freightDueDate)<TODAY);

            return (
              <div key={record.poNumber} style={{...S.card,padding:0,overflow:"hidden"}}>
                {/* PO header row */}
                <div onClick={()=>setExpandedPO(e=>({...e,[record.poNumber]:!e[record.poNumber]}))}
                     style={{display:"flex",alignItems:"center",gap:14,padding:"14px 20px",cursor:"pointer",background:"#111827",userSelect:"none"}}
                     onMouseEnter={e=>e.currentTarget.style.background="#1a2035"}
                     onMouseLeave={e=>e.currentTarget.style.background="#111827"}>
                  <span style={{color:"#4b5563",fontSize:14,transform:isOpen?"rotate(90deg)":"none",transition:"transform .2s",display:"inline-block"}}>▶</span>
                  <div style={{flex:"0 0 160px"}}>
                    <div style={{color:"#f9fafb",fontWeight:700,fontSize:14}}>{record.poNumber}</div>
                    <div style={{color:"#6b7280",fontSize:11}}>{fmtDate(record.orderDate)}</div>
                  </div>
                  <div style={{flex:"0 0 120px"}}>
                    <div style={{fontSize:10,color:"#6b7280",textTransform:"uppercase"}}>PO Value</div>
                    <div style={{color:"#10b981",fontWeight:700,fontSize:13}}>{poTotal>0?fmtCur(poTotal):"—"}</div>
                  </div>
                  <div style={{flex:"0 0 120px"}}>
                    <div style={{fontSize:10,color:"#6b7280",textTransform:"uppercase"}}>Paid</div>
                    <div style={{color:"#10b981",fontWeight:700,fontSize:13}}>{paidTotal>0?fmtCur(paidTotal):"—"}</div>
                  </div>
                  <div style={{flex:"0 0 120px"}}>
                    <div style={{fontSize:10,color:"#6b7280",textTransform:"uppercase"}}>Outstanding</div>
                    <div style={{color:owedTotal>0?"#f59e0b":"#4b5563",fontWeight:700,fontSize:13}}>{owedTotal>0?fmtCur(owedTotal):"—"}</div>
                  </div>
                  {hasOverdue&&<span style={{padding:"2px 8px",borderRadius:10,background:"#7f1d1d",color:"#fca5a5",fontSize:11,fontWeight:700}}>OVERDUE</span>}
                </div>

                {/* expanded vendor payment panels */}
                {isOpen && (
                  <div style={{padding:"16px 20px 20px",display:"flex",flexDirection:"column",gap:16,borderTop:"1px solid #1e2433"}}>
                    {record.vendorSlots.map((vs, slotIdx)=>{
                      const vendor = vendors.find(v=>v.id===vs.vendorId);
                      const slotTotal = vs.payments.reduce((s,p)=>s+(parseFloat(p.amount)||0),0);
                      const slotPaid  = vs.payments.reduce((s,p)=>s+(p.paid?parseFloat(p.amount)||0:0),0);
                      return (
                        <div key={vs.slotId} style={{background:"#0d1117",border:"1px solid #1e2433",borderRadius:10,padding:"14px 16px"}}>
                          {/* vendor selector header */}
                          <div style={{display:"flex",alignItems:"center",gap:12,marginBottom:8,flexWrap:"wrap"}}>
                            <span style={{fontSize:11,fontWeight:700,color:"#3b82f6",textTransform:"uppercase",letterSpacing:.6}}>
                              Vendor {slotIdx+1}
                            </span>
                            <select
                              value={vs.vendorId||""}
                              onChange={e=>setVendorSlot(record.poNumber, vs.slotId, e.target.value?Number(e.target.value):null)}
                              style={{...S.inp,width:220,padding:"5px 10px",fontSize:13}}>
                              <option value="">— Select Vendor —</option>
                              {vendors.map(v=><option key={v.id} value={v.id}>{v.businessName}</option>)}
                            </select>
                            {vendor?.last4Account&&(
                              <span style={{fontSize:11,color:"#9ca3af",fontFamily:"monospace"}}>Acct ••••{vendor.last4Account}</span>
                            )}
                            {vendor?.pointOfContact&&(
                              <span style={{fontSize:11,color:"#6b7280"}}>/ {vendor.pointOfContact}</span>
                            )}
                            <div style={{flex:1}}/>
                            <span style={{fontSize:12,color:"#9ca3af"}}>
                              Total: <strong style={{color:"#e5e7eb"}}>{slotTotal>0?fmtCur(slotTotal):"—"}</strong>
                              {slotPaid>0&&<span style={{color:"#10b981",marginLeft:8}}>Paid: {fmtCur(slotPaid)}</span>}
                            </span>
                          </div>
                          {/* invoice URL row */}
                          <div style={{display:"flex",alignItems:"center",gap:8,marginBottom:14,padding:"8px 10px",background:"#080c14",borderRadius:7,border:"1px solid #1e2433"}}>
                            <span style={{fontSize:11,color:"#6b7280",fontWeight:600,whiteSpace:"nowrap"}}>📎 Invoice URL:</span>
                            <input
                              value={vs.invoiceUrl||""}
                              onChange={e=>setVendorSlotInvoice(record.poNumber, vs.slotId, e.target.value)}
                              placeholder="https://drive.google.com/… or any invoice link"
                              style={{...S.inp,flex:1,padding:"5px 10px",fontSize:12,background:"#0d1117"}}/>
                            {vs.invoiceUrl&&(
                              <a href={vs.invoiceUrl} target="_blank" rel="noopener noreferrer"
                                style={{display:"inline-flex",alignItems:"center",gap:5,padding:"5px 14px",borderRadius:6,border:"none",background:"#1e3a5f",color:"#60a5fa",cursor:"pointer",fontSize:12,fontWeight:700,textDecoration:"none",whiteSpace:"nowrap",flexShrink:0}}>
                                Open ↗
                              </a>
                            )}
                          </div>

                          {/* payment rows */}
                          <div style={{display:"flex",flexDirection:"column",gap:8}}>
                            {/* column headers */}
                            <div style={{display:"grid",gridTemplateColumns:"60px 1fr 140px 120px 120px 90px",gap:8,padding:"0 4px"}}>
                              {["#","Notes / Description","Due Date","Amount","Paid Date","Status"].map(h=>(
                                <div key={h} style={{fontSize:10,fontWeight:700,color:"#4b5563",textTransform:"uppercase",letterSpacing:.4}}>{h}</div>
                              ))}
                            </div>

                            {vs.payments.map((p,pi)=>{
                              const stColor = payStatusColor(p);
                              const daysUntil = p.dueDate && !p.paid ? Math.ceil((parseD(p.dueDate)-TODAY)/86400000) : null;
                              return (
                                <div key={pi} style={{display:"grid",gridTemplateColumns:"60px 1fr 140px 120px 120px 90px 36px",gap:8,alignItems:"center",padding:"8px",background:"#111827",borderRadius:7,border:`1px solid ${p.paid?"#064e3b":stColor==="4b5563"||stColor==="#4b5563"?"#1e2433":stColor+"44"}`}}>
                                  {/* # */}
                                  <div style={{fontSize:12,color:"#6b7280",fontWeight:600,textAlign:"center"}}>
                                    Payment {pi+1}
                                  </div>
                                  {/* notes */}
                                  <input
                                    value={p.notes}
                                    onChange={e=>setPaymentField(record.poNumber,vs.slotId,pi,"notes",e.target.value)}
                                    placeholder="e.g. 30% deposit"
                                    style={{...S.inp,padding:"5px 8px",fontSize:12,background:"#0d1117"}}/>
                                  {/* due date */}
                                  <input
                                    type="date"
                                    value={p.dueDate}
                                    onChange={e=>setPaymentField(record.poNumber,vs.slotId,pi,"dueDate",e.target.value)}
                                    style={{...S.inp,padding:"5px 8px",fontSize:12,background:"#0d1117",color:p.dueDate?"#e5e7eb":"#4b5563"}}/>
                                  {/* amount */}
                                  <div style={{position:"relative"}}>
                                    <span style={{position:"absolute",left:9,top:"50%",transform:"translateY(-50%)",color:"#6b7280",fontSize:13}}>$</span>
                                    <input
                                      type="number"
                                      step="0.01"
                                      value={p.amount}
                                      onChange={e=>setPaymentField(record.poNumber,vs.slotId,pi,"amount",e.target.value)}
                                      placeholder="0.00"
                                      style={{...S.inp,paddingLeft:20,padding:"5px 8px 5px 20px",fontSize:12,background:"#0d1117",color:"#f59e0b",fontWeight:700}}/>
                                  </div>
                                  {/* paid date */}
                                  <input
                                    type="date"
                                    value={p.paidDate}
                                    onChange={e=>setPaymentField(record.poNumber,vs.slotId,pi,"paidDate",e.target.value)}
                                    disabled={!p.paid}
                                    style={{...S.inp,padding:"5px 8px",fontSize:12,background:"#0d1117",color:p.paidDate?"#10b981":"#4b5563",opacity:p.paid?1:0.4}}/>
                                  {/* status toggle */}
                                  <button
                                    onClick={()=>togglePaid(record.poNumber,vs.slotId,pi)}
                                    disabled={!parseFloat(p.amount)}
                                    style={{padding:"5px 0",borderRadius:6,border:"none",cursor:parseFloat(p.amount)?"pointer":"not-allowed",fontWeight:700,fontSize:11,
                                      background:p.paid?"#064e3b":stColor==="ef4444"?"#7f1d1d":"#1e2433",
                                      color:p.paid?"#6ee7b7":stColor==="#ef4444"?"#fca5a5":stColor==="#f59e0b"?"#f59e0b":"#6b7280"}}>
                                    {p.paid?"✓ Paid":parseFloat(p.amount)?(daysUntil!=null?(daysUntil<0?"OVERDUE":daysUntil===0?"Due Today":"Due in "+daysUntil+"d"):"Unpaid"):"—"}
                                  </button>
                                  {/* Add to payment cart */}
                                  {(()=>{
                                    if(p.paid||!parseFloat(p.amount)) return <div/>;
                                    const cid="pay_"+record.poNumber+"_"+vs.slotId+"_"+pi;
                                    const inCart=isInCart(cid);
                                    const vend=vendors.find(v=>v.id===vs.vendorId);
                                    return (
                                      <button onClick={()=>addToCart({
                                          cartId:cid,poNumber:record.poNumber,
                                          vendorName:vend?.businessName||"Unknown",vendorId:vs.vendorId,
                                          description:p.notes||"Payment "+(pi+1),
                                          amount:p.amount,type:"vendor",slotId:vs.slotId,payIdx:pi})}
                                        title={inCart?"Remove from payment":"Add to payment"}
                                        style={{padding:"4px 0",borderRadius:5,border:"1px solid "+(inCart?"#10b981":"#2d3748"),
                                          background:inCart?"#10b98122":"transparent",
                                          color:inCart?"#10b981":"#4b5563",
                                          cursor:"pointer",fontSize:12,fontWeight:700,display:"flex",alignItems:"center",justifyContent:"center"}}>
                                        {inCart?"✓":"+"}
                                      </button>
                                    );
                                  })()}
                                </div>
                              );
                            })}
                          </div>
                        </div>
                      );
                    })}

                    {/* ── Shipment Freight Invoices ── */}
                    {poShipments.length > 0 && (
                      <div style={{background:"#0a0f1a",border:"1px solid #1e3a5f",borderRadius:10,padding:"14px 16px"}}>
                        <div style={{display:"flex",alignItems:"center",gap:10,marginBottom:14,flexWrap:"wrap"}}>
                          <span style={{fontSize:11,fontWeight:700,color:"#06b6d4",textTransform:"uppercase",letterSpacing:.6}}>🚢 Shipment Freight Invoices</span>
                          <span style={{fontSize:11,color:"#4b5563"}}>{poShipments.length} shipment{poShipments.length!==1?"s":""}</span>
                          <div style={{flex:1}}/>
                          <span style={{fontSize:12,color:"#9ca3af"}}>
                            Freight Total: <strong style={{color:"#e5e7eb"}}>{fmtCur(poShipments.reduce((s,sh)=>s+(parseFloat(sh.freightCost)||0),0))}</strong>
                            {freightPaidAmt>0&&<span style={{color:"#10b981",marginLeft:8}}>Paid: {fmtCur(freightPaidAmt)}</span>}
                            {freightOwedAmt>0&&<span style={{color:"#f59e0b",marginLeft:8}}>Owed: {fmtCur(freightOwedAmt)}</span>}
                          </span>
                        </div>

                        {/* column headers */}
                        <div style={{display:"grid",gridTemplateColumns:"180px 1fr 140px 120px 120px 90px 200px",gap:8,padding:"0 4px",marginBottom:6}}>
                          {["Shipment ID","Container / Dest","Due Date","Amount","Paid Date","Status","Invoice"].map(h=>(
                            <div key={h} style={{fontSize:10,fontWeight:700,color:"#4b5563",textTransform:"uppercase",letterSpacing:.4}}>{h}</div>
                          ))}
                        </div>

                        {poShipments.map(ship=>{
                          const fc = parseFloat(ship.freightCost)||0;
                          const freightDays = ship.freightDueDate ? Math.ceil((parseD(ship.freightDueDate)-TODAY)/86400000) : null;
                          const stColor = ship.freightPaid?"#10b981":!ship.freightDueDate||!fc?"#4b5563":freightDays<0?"#ef4444":freightDays<=14?"#f59e0b":"#6b7280";
                          const borderClr = ship.freightPaid?"#064e3b":stColor==="#ef4444"?"#7f1d1d":"#1e2433";
                          return (
                            <div key={ship.id} style={{display:"grid",gridTemplateColumns:"180px 1fr 140px 120px 120px 90px 200px",gap:8,alignItems:"center",
                              padding:"8px",background:"#111827",borderRadius:7,border:`1px solid ${borderClr}`,marginBottom:6}}>
                              {/* shipment ID */}
                              <div style={{color:"#e5e7eb",fontWeight:600,fontSize:12,overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap"}}>
                                {ship.shipmentId||"—"}
                              </div>
                              {/* container + dest */}
                              <div style={{fontSize:11}}>
                                {ship.containerRef&&<div style={{color:"#9ca3af",fontFamily:"monospace"}}>{ship.containerRef}</div>}
                                {ship.destination&&<div style={{color:"#a78bfa"}}>{ship.destination}</div>}
                                {!ship.containerRef&&!ship.destination&&<span style={{color:"#374151"}}>—</span>}
                              </div>
                              {/* due date */}
                              <input type="date" value={ship.freightDueDate||""} onChange={e=>setShipments(ss=>ss.map(s=>s.id===ship.id?{...s,freightDueDate:e.target.value}:s))}
                                style={{...S.inp,padding:"5px 8px",fontSize:12,background:"#0d1117",color:ship.freightDueDate?"#e5e7eb":"#4b5563"}}/>
                              {/* amount */}
                              <div style={{position:"relative"}}>
                                <span style={{position:"absolute",left:9,top:"50%",transform:"translateY(-50%)",color:"#6b7280",fontSize:13}}>$</span>
                                <input type="number" step="0.01" value={ship.freightCost||""} onChange={e=>setShipments(ss=>ss.map(s=>s.id===ship.id?{...s,freightCost:e.target.value}:s))}
                                  placeholder="0.00"
                                  style={{...S.inp,paddingLeft:20,padding:"5px 8px 5px 20px",fontSize:12,background:"#0d1117",color:"#f59e0b",fontWeight:700}}/>
                              </div>
                              {/* paid date */}
                              <input type="date" value={ship.freightPaidDate||""} onChange={e=>setShipments(ss=>ss.map(s=>s.id===ship.id?{...s,freightPaidDate:e.target.value}:s))}
                                disabled={!ship.freightPaid}
                                style={{...S.inp,padding:"5px 8px",fontSize:12,background:"#0d1117",color:ship.freightPaidDate?"#10b981":"#4b5563",opacity:ship.freightPaid?1:0.4}}/>
                              {/* status toggle */}
                              <button onClick={()=>{
                                const nowPaid = !ship.freightPaid;
                                setShipments(ss=>ss.map(s=>s.id===ship.id?{...s,freightPaid:nowPaid,freightPaidDate:nowPaid?TODAY.toISOString().split("T")[0]:""}:s));
                              }} disabled={!fc}
                                style={{padding:"5px 0",borderRadius:6,border:"none",cursor:fc?"pointer":"not-allowed",fontWeight:700,fontSize:11,
                                  background:ship.freightPaid?"#064e3b":stColor==="#ef4444"?"#7f1d1d":"#1e2433",
                                  color:ship.freightPaid?"#6ee7b7":stColor==="#ef4444"?"#fca5a5":stColor==="#f59e0b"?"#f59e0b":"#6b7280"}}>
                                {ship.freightPaid?"✓ Paid":fc?(freightDays!=null?(freightDays<0?"OVERDUE":freightDays===0?"Due Today":"Due in "+freightDays+"d"):"Unpaid"):"—"}
                              </button>
                              {/* invoice URL */}
                              <div style={{display:"flex",gap:5,alignItems:"center"}}>
                                <input
                                  value={ship.freightInvoiceUrl||""}
                                  onChange={e=>setShipments(ss=>ss.map(s=>s.id===ship.id?{...s,freightInvoiceUrl:e.target.value}:s))}
                                  placeholder="Invoice link…"
                                  style={{...S.inp,flex:1,padding:"5px 8px",fontSize:11,background:"#0d1117",minWidth:0}}/>
                                {ship.freightInvoiceUrl&&(
                                  <a href={ship.freightInvoiceUrl} target="_blank" rel="noopener noreferrer"
                                    style={{display:"inline-flex",alignItems:"center",padding:"5px 10px",borderRadius:6,background:"#1e3a5f",color:"#06b6d4",cursor:"pointer",fontSize:11,fontWeight:700,textDecoration:"none",whiteSpace:"nowrap",flexShrink:0}}>
                                    ↗
                                  </a>
                                )}
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
      {vendorModal && <VendorModal form={vendorForm} setForm={setVendorForm} onSave={saveVendor} onClose={()=>setVendorModal(false)} isEdit={!!editVendorId}/>}

      {/* ── Make Payment Modal ─────────────────────────────────────────────── */}
      {makePayModal&&(
        <div style={{position:"fixed",inset:0,background:"rgba(0,0,0,.85)",display:"flex",alignItems:"center",justifyContent:"center",zIndex:1200,padding:20}}>
          <div style={{background:"#1a2035",border:"1px solid #2d3748",borderRadius:12,width:"min(720px,96vw)",maxHeight:"90vh",display:"flex",flexDirection:"column",overflow:"hidden"}}>
            {/* Header */}
            <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",padding:"18px 24px",borderBottom:"1px solid #2d3748",background:"#111827",flexShrink:0}}>
              <div>
                <h2 style={{color:"#f9fafb",fontSize:17,fontWeight:700,margin:0}}>💳 Make Payment</h2>
                <div style={{fontSize:11,color:"#6b7280",marginTop:3}}>
                  {paymentCart.length} item{paymentCart.length!==1?"s":""} selected for payment
                </div>
              </div>
              <button onClick={()=>setMakePayModal(false)} style={{background:"none",border:"none",color:"#9ca3af",fontSize:22,cursor:"pointer"}}>✕</button>
            </div>

            {/* Body */}
            <div style={{overflowY:"auto",flex:1,padding:"20px 24px",display:"flex",flexDirection:"column",gap:16}}>
              {paymentCart.length===0
                ? <div style={{textAlign:"center",color:"#4b5563",padding:40}}>
                    No payments added yet. Close this modal and click + on any payment.
                  </div>
                : (()=>{
                    // Group by vendorName
                    const byVendor = {};
                    paymentCart.forEach(c=>{
                      const key=c.vendorName||"Unknown";
                      if(!byVendor[key]) byVendor[key]={vendorName:key,items:[]};
                      byVendor[key].items.push(c);
                    });
                    return Object.values(byVendor).map(({vendorName,items})=>{
                      const vendorTotal=items.reduce((s,c)=>s+(parseFloat(c.amount)||0),0);
                      return (
                        <div key={vendorName} style={{background:"#111827",border:"1px solid #2d3748",borderRadius:10,overflow:"hidden"}}>
                          {/* Vendor header */}
                          <div style={{padding:"10px 16px",background:"#0d1f2a",borderBottom:"1px solid #2d3748",display:"flex",justifyContent:"space-between",alignItems:"center"}}>
                            <span style={{fontWeight:700,color:"#e5e7eb",fontSize:14}}>{vendorName}</span>
                            <span style={{fontWeight:800,color:"#10b981",fontSize:15}}>{fmtCur(vendorTotal)}</span>
                          </div>
                          {/* Line items */}
                          <table style={{borderCollapse:"collapse",width:"100%",fontSize:12}}>
                            <thead><tr style={{background:"#0d1117"}}>
                              <th style={{...S.th,textAlign:"left",padding:"7px 14px"}}>PO Number</th>
                              <th style={{...S.th,textAlign:"left",padding:"7px 14px"}}>Description</th>
                              <th style={{...S.th,textAlign:"right",padding:"7px 14px"}}>Amount</th>
                              <th style={{...S.th,width:36,padding:"7px 10px"}}/>
                            </tr></thead>
                            <tbody>
                              {items.map((c,ci)=>(
                                <tr key={ci} style={{background:ci%2===0?"#0d1117":"#111827"}}>
                                  <td style={{...S.td,color:"#93c5fd",fontFamily:"monospace",fontSize:11,padding:"8px 14px"}}>{c.poNumber}</td>
                                  <td style={{...S.td,color:"#9ca3af",padding:"8px 14px"}}>{c.description}</td>
                                  <td style={{...S.td,color:"#f59e0b",fontWeight:700,textAlign:"right",padding:"8px 14px"}}>{fmtCur(parseFloat(c.amount))}</td>
                                  <td style={{...S.td,textAlign:"center",padding:"6px 10px"}}>
                                    <button onClick={()=>setPaymentCart(prev=>prev.filter(x=>x.cartId!==c.cartId))}
                                      style={{background:"none",border:"none",color:"#f87171",cursor:"pointer",fontSize:14,padding:"2px 4px"}}>✕</button>
                                  </td>
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </div>
                      );
                    });
                  })()
              }
            </div>

            {/* Footer */}
            <div style={{padding:"16px 24px",borderTop:"1px solid #2d3748",background:"#111827",flexShrink:0,display:"flex",justifyContent:"space-between",alignItems:"center",gap:12}}>
              <div style={{display:"flex",flexDirection:"column",gap:2}}>
                <span style={{fontSize:13,color:"#9ca3af"}}>Total Payment</span>
                <span style={{fontSize:24,fontWeight:800,color:"#10b981"}}>{fmtCur(cartTotal)}</span>
              </div>
              <div style={{display:"flex",gap:10}}>
                <button onClick={()=>{clearCart();setMakePayModal(false);}}
                  style={{padding:"9px 20px",borderRadius:7,border:"1px solid #374151",background:"transparent",color:"#9ca3af",cursor:"pointer",fontWeight:600}}>
                  Clear & Close
                </button>
                <button onClick={()=>setMakePayModal(false)}
                  style={{padding:"9px 24px",borderRadius:7,border:"none",background:"#10b981",color:"#fff",fontWeight:700,cursor:"pointer",fontSize:13}}>
                  Done
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// ─── Constants ────────────────────────────────────────────────────────────────
const LS_VERS      = "stockflow_versions";
const LS_CHANGELOG = "stockflow_changelog";
const MAX_VERSIONS = 30;
const MAX_LOG      = 2000;

function bundleState(pos,products,suggested,shipments,vendors,poPayments,warehouseSettings,locations,versionNotes) {
  return {pos,products,suggested,shipments,vendors,poPayments,warehouseSettings,locations,versionNotes};
}
function unbundleState(s) {
  const rawProducts = s.products ?? PRODUCTS_SEED;
  const products = rawProducts.map(p => {
    const u=p.unitsWH;
    const unitsWH = typeof u==="number"?{east:0,west:u}:(!u||typeof u!=="object")?{east:0,west:0}:u;
    const velEast = Array.isArray(p.velEast)&&p.velEast.length===12 ? p.velEast : [0,0,0,0,0,0,0,0,0,0,0,0];
    const velWest = Array.isArray(p.velWest)&&p.velWest.length===12 ? p.velWest : [0,0,0,0,0,0,0,0,0,0,0,0];
    return {...p, unitsWH, velEast, velWest};
  });
  return {
    pos:               s.pos              ?? PO_SEED,
    products,
    suggested:         s.suggested        ?? SUGGESTED_SEED,
    shipments:         s.shipments        ?? SHIPMENTS_SEED,
    vendors:           s.vendors          ?? VENDORS_SEED,
    poPayments:        s.poPayments       ?? PO_PAYMENTS_SEED,
    warehouseSettings: s.warehouseSettings?? WH_SETTINGS_SEED,
    locations:         s.locations        ?? LOCATIONS_SEED,
    versionNotes:      s.versionNotes     ?? [],
  };
}

// ─── Reports ──────────────────────────────────────────────────────────────────
const LOG_TYPE_META = {
  WH_UPDATE:        { icon:"📦", label:"WH Adjustment",   color:"#3b82f6" },
  PRODUCT_ADD:      { icon:"➕", label:"Product Added",    color:"#10b981" },
  PRODUCT_DELETE:   { icon:"🗑️", label:"Product Deleted",  color:"#ef4444" },
  PRODUCT_EDIT:     { icon:"✏️", label:"Product Edited",   color:"#6b7280" },
  PO_ADD:           { icon:"📋", label:"PO Line Added",    color:"#10b981" },
  PO_EDIT:          { icon:"✏️", label:"PO Line Edited",   color:"#a78bfa" },
  PO_DELETE:        { icon:"🗑️", label:"PO Line Deleted",  color:"#ef4444" },
  SHIPMENT_ADD:     { icon:"🚢", label:"Shipment Created", color:"#3b82f6" },
  SHIPMENT_STATUS:  { icon:"🔄", label:"Status Changed",   color:"#f59e0b" },
  SHIPMENT_ARRIVED: { icon:"✅", label:"Shipment Arrived", color:"#10b981" },
  SHIPMENT_DELETE:  { icon:"🗑️", label:"Shipment Deleted", color:"#ef4444" },
};

function Reports({ products, pos, shipments, warehouseSettings, locations, changeLog, onClearLog, versionNotes, setVersionNotes }) {
  const [subTab,         setSubTab]         = useState("ledger");
  const [ledgerProduct,  setLedgerProduct]  = useState("all");
  const [ledgerLocation, setLedgerLocation] = useState("all");
  const [ledgerRange,    setLedgerRange]    = useState("90");
  const [customFrom,     setCustomFrom]     = useState("");
  const [customTo,       setCustomTo]       = useState(TODAY.toISOString().split("T")[0]);
  const [histSearch,     setHistSearch]     = useState("");
  const [histTypeFilter, setHistTypeFilter] = useState("all");
  const [histProduct,    setHistProduct]    = useState("all");
  // Version notes editor state
  const [vnEditId,       setVnEditId]       = useState(null); // id of entry being edited, or "new"
  const [vnForm,         setVnForm]         = useState({version:"",date:TODAY.toISOString().split("T")[0],notes:""});

  const en       = warehouseSettings?.east?.name||"A2BE";
  const wn       = warehouseSettings?.west?.name||"A2BW";
  const todayStr = TODAY.toISOString().split("T")[0];

  // All fulfillment locations (primary WHs + custom fulfillment-type)
  const fulfillLocs = [
    {id:"east", name:en},
    {id:"west", name:wn},
    ...(locations||[]).filter(l=>l.type==="fulfillment").map(l=>({id:l.id,name:l.name})),
  ];
  const storageLocs = (locations||[]).filter(l=>l.type==="storage").map(l=>l.name);

  // All location names for the filter dropdown (production + fulfillment + storage)
  const allLedgerLocs = useMemo(()=>[
    {id:"production", name:"In Production", type:"production"},
    ...fulfillLocs.map(l=>({...l, type:"fulfillment"})),
    ...(locations||[]).filter(l=>l.type==="storage").map(l=>({id:l.id, name:l.name, type:"storage"})),
  ],[fulfillLocs, locations]);

  // ── Ledger row builder ────────────────────────────────────────────────────────
  // Row types: "production" | "fulfillment" | "storage"
  // One row per (date × product × location) for every day in range.
  const ledgerRows = useMemo(()=>{
    // Resolve date range
    let fromStr, toStr;
    if(ledgerRange === "custom") {
      fromStr = customFrom || todayStr;
      toStr   = customTo   || todayStr;
    } else {
      const days = parseInt(ledgerRange)||90;
      const d = new Date(TODAY);
      d.setDate(d.getDate() - days);
      fromStr = d.toISOString().split("T")[0];
      toStr   = todayStr;
    }
    if(fromStr > toStr) [fromStr, toStr] = [toStr, fromStr];

    // Build date list
    const dateList = [];
    const cur = new Date(fromStr + "T00:00:00");
    const end = new Date(toStr   + "T00:00:00");
    while(cur <= end) { dateList.push(cur.toISOString().split("T")[0]); cur.setDate(cur.getDate()+1); }

    // ── Event maps ──
    // production events: "product::date" → { receipt, transfer }
    const prodEvt = {};
    const ensureProd = (prod, date) => {
      const k = `${prod}::${date}`;
      if(!prodEvt[k]) prodEvt[k] = {receipt:0, transfer:0};
      return prodEvt[k];
    };
    // PO created → receipt into production
    pos.forEach(po => {
      const d = po.orderDate;
      if(!d || d < fromStr || d > toStr) return;
      const qty = parseFloat(po.qty)||0;
      if(qty) ensureProd(po.product, d).receipt += qty;
    });
    // Shipment picked up → units leave production (transfer out)
    shipments
      .filter(s => s.pickupDate && s.pickupDate >= fromStr && s.pickupDate <= toStr
        && s.status !== "Pending" && (!s.shipmentType||s.shipmentType==="supplier-to-wh"))
      .forEach(s => {
        s.items.forEach(item => {
          const qty = parseFloat(item.qty)||0;
          if(qty) ensureProd(item.product, s.pickupDate).transfer += qty;
        });
      });

    // fulfillment events: "product::loc::date" → { receipt, transferIn, transferOut, adjustment }
    const fillEvt = {};
    const ensureFill = (prod, loc, date) => {
      const k = `${prod}::${loc}::${date}`;
      if(!fillEvt[k]) fillEvt[k] = {receipt:0, transferIn:0, transferOut:0, adjustment:0};
      return fillEvt[k];
    };
    // Arrived supplier shipments → receipt at fulfillment
    shipments
      .filter(s => s.status==="Arrived" && s.etaWarehouse
        && s.etaWarehouse >= fromStr && s.etaWarehouse <= toStr
        && (!s.shipmentType||s.shipmentType==="supplier-to-wh")
        && !storageLocs.includes(s.destination))
      .forEach(s => s.items.forEach(item => {
        const qty = parseFloat(item.qty)||0;
        if(qty) ensureFill(item.product, s.destination||en, s.etaWarehouse).receipt += qty;
      }));
    // WH→Storage: transferOut from fulfillment
    shipments
      .filter(s => s.shipmentType==="wh-to-storage" && s.status==="Arrived"
        && s.etaWarehouse >= fromStr && s.etaWarehouse <= toStr)
      .forEach(s => s.items.forEach(item => {
        const qty = parseFloat(item.qty)||0;
        if(qty) ensureFill(item.product, s.fromLocation||en, s.etaWarehouse).transferOut += qty;
      }));
    // Storage→WH: transferIn to fulfillment
    shipments
      .filter(s => s.shipmentType==="storage-to-wh" && s.status==="Arrived"
        && s.etaWarehouse >= fromStr && s.etaWarehouse <= toStr)
      .forEach(s => s.items.forEach(item => {
        const qty = parseFloat(item.qty)||0;
        if(qty) ensureFill(item.product, s.destination||en, s.etaWarehouse).transferIn += qty;
      }));
    // Manual WH adjustments
    changeLog.filter(e => e.type==="WH_UPDATE" && e.details).forEach(e => {
      const d = e.ts.split("T")[0];
      if(d < fromStr || d > toStr) return;
      const {product, before, after} = e.details;
      const dE = (after?.east||0)-(before?.east||0);
      const dW = (after?.west||0)-(before?.west||0);
      if(dE!==0) ensureFill(product, en, d).adjustment += dE;
      if(dW!==0) ensureFill(product, wn, d).adjustment += dW;
    });

    // storage events: "product::loc::date" → { receipt, transfer }
    const storEvt = {};
    const ensureStorage = (prod, loc, date) => {
      const k = `${prod}::${loc}::${date}`;
      if(!storEvt[k]) storEvt[k] = {receipt:0, transfer:0};
      return storEvt[k];
    };
    // WH→Storage arrived → receipt at storage
    shipments
      .filter(s => s.shipmentType==="wh-to-storage" && s.status==="Arrived"
        && s.etaWarehouse >= fromStr && s.etaWarehouse <= toStr)
      .forEach(s => s.items.forEach(item => {
        const qty = parseFloat(item.qty)||0;
        if(qty && s.destination) ensureStorage(item.product, s.destination, s.etaWarehouse).receipt += qty;
      }));
    // Storage→WH picked up → transfer out of storage
    shipments
      .filter(s => s.shipmentType==="storage-to-wh"
        && s.pickupDate && s.pickupDate >= fromStr && s.pickupDate <= toStr)
      .forEach(s => s.items.forEach(item => {
        const qty = parseFloat(item.qty)||0;
        if(qty && s.fromLocation) ensureStorage(item.product, s.fromLocation, s.pickupDate).transfer += qty;
      }));

    // ── Build rows ────────────────────────────────────────────────────────────
    const allRows = [];

    products.forEach(prod => {
      const prodName = prod.name;

      // ── 1. In Production rows (one per product) ──────────────────────────
      {
        // Current inProduction (anchor)
        const poProd = pos.filter(p=>p.product===prodName);
        let currentInProd = 0;
        poProd.forEach(po => {
          const poQty = parseFloat(po.qty)||0;
          if(!poQty) return;
          if(po.eta && po.eta < todayStr) return;
          const shippedQty = shipments
            .filter(s=>s.poNumber===po.poNumber && s.status!=="Arrived")
            .reduce((sum,s)=>{const it=s.items.find(i=>i.product===prodName);return sum+(parseFloat(it?.qty)||0);},0);
          currentInProd += Math.max(0, poQty - shippedQty);
        });
        // Cumulative net change over range
        let cumChange = 0;
        const dayDeltas = {};
        dateList.forEach(date => {
          const ev = prodEvt[`${prodName}::${date}`];
          const delta = ev ? (ev.receipt - ev.transfer) : 0;
          cumChange += delta;
          dayDeltas[date] = delta;
        });
        // Anchor: ending balance on toStr = currentInProd; work backwards for starting
        let runningEnd = currentInProd - cumChange;
        dateList.forEach(date => {
          const ev = prodEvt[`${prodName}::${date}`];
          const delta = dayDeltas[date];
          const startBal = runningEnd;
          const endBal   = startBal + delta;
          runningEnd = endBal;
          allRows.push({
            date, product:prodName, sku:prod.sku||"", asin:prod.asin||"",
            location:"In Production", locationType:"production",
            startBal: Math.round(startBal), endBal: Math.round(endBal),
            receipt:  ev?.receipt  || 0,
            transfer: ev?.transfer || 0,
            inTransit: null,
            hasEvent: !!ev,
          });
        });
      }

      // ── 2. Fulfillment WH rows ────────────────────────────────────────────
      fulfillLocs.forEach(loc => {
        const isEast   = loc.name === en;
        const isWest   = loc.name === wn;
        const actualWH = isEast ? parseFloat(prod.unitsWH?.east)||0
                       : isWest ? parseFloat(prod.unitsWH?.west)||0
                       : 0;
        let cumChange = 0;
        const dayDeltas = {};
        dateList.forEach(date => {
          const ev = fillEvt[`${prodName}::${loc.name}::${date}`];
          const delta = ev ? (ev.receipt + ev.transferIn - ev.transferOut + ev.adjustment) : 0;
          cumChange += delta;
          dayDeltas[date] = {delta, ev};
        });
        let runningEnd = actualWH - cumChange;
        dateList.forEach(date => {
          const {delta, ev} = dayDeltas[date];
          const startBal = runningEnd;
          const endBal   = startBal + delta;
          runningEnd = endBal;
          // Per-date in-transit: shipments heading to this location, picked up by this date, not yet arrived
          const inTransit = shipments
            .filter(s => s.destination===loc.name
              && s.status!=="Arrived" && s.status!=="Pending"
              && s.pickupDate && s.pickupDate <= date
              && (!s.etaWarehouse || s.etaWarehouse > date))
            .reduce((sum,s)=>{const it=s.items.find(i=>i.product===prodName);return sum+(parseFloat(it?.qty)||0);},0);
          const netTransfer = ev ? (ev.transferIn - ev.transferOut) : 0;
          allRows.push({
            date, product:prodName, sku:prod.sku||"", asin:prod.asin||"",
            location: loc.name, locationType:"fulfillment",
            startBal: Math.round(startBal), endBal: Math.round(endBal),
            receipt:  ev?.receipt || 0,
            transfer: netTransfer,
            inTransit,
            hasEvent: !!ev || inTransit>0,
          });
        });
      });

      // ── 3. Storage location rows ───────────────────────────────────────────
      (locations||[]).filter(l=>l.type==="storage").forEach(loc => {
        let cumChange = 0;
        const dayDeltas = {};
        dateList.forEach(date => {
          const ev = storEvt[`${prodName}::${loc.name}::${date}`];
          const delta = ev ? (ev.receipt - ev.transfer) : 0;
          cumChange += delta;
          dayDeltas[date] = {delta, ev};
        });
        // Storage has no anchor balance — start from 0 and accumulate all events
        // (or back-fill from cumulative sum starting at 0 before range)
        let runningEnd = -cumChange; // assume 0 before range start
        // Actually use all historical storage events to anchor properly
        let historicalBal = 0;
        // Sum all wh-to-storage arrivals before fromStr for this product+location
        shipments.filter(s=>s.shipmentType==="wh-to-storage"&&s.status==="Arrived"
          &&s.etaWarehouse&&s.etaWarehouse<fromStr&&s.destination===loc.name)
          .forEach(s=>{ const it=s.items.find(i=>i.product===prodName); historicalBal+=(parseFloat(it?.qty)||0); });
        // Subtract all storage-to-wh picked up before fromStr
        shipments.filter(s=>s.shipmentType==="storage-to-wh"
          &&s.pickupDate&&s.pickupDate<fromStr&&s.fromLocation===loc.name)
          .forEach(s=>{ const it=s.items.find(i=>i.product===prodName); historicalBal-=(parseFloat(it?.qty)||0); });
        runningEnd = Math.max(0, historicalBal);
        dateList.forEach(date => {
          const {delta, ev} = dayDeltas[date];
          const startBal = runningEnd;
          const endBal   = Math.max(0, startBal + delta);
          runningEnd = endBal;
          allRows.push({
            date, product:prodName, sku:prod.sku||"", asin:prod.asin||"",
            location: loc.name, locationType:"storage",
            startBal: Math.round(startBal), endBal: Math.round(endBal),
            receipt:  ev?.receipt  || 0,
            transfer: ev?.transfer || 0,
            inTransit: null,
            hasEvent: !!ev,
          });
        });
      });
    });

    // Sort: newest date first, then product, then locationType order, then location name
    const locOrder = {production:0, fulfillment:1, storage:2};
    allRows.sort((a,b)=>{
      if(a.date!==b.date) return a.date>b.date?-1:1;
      if(a.product!==b.product) return a.product.localeCompare(b.product);
      const lo = (locOrder[a.locationType]||0)-(locOrder[b.locationType]||0);
      if(lo!==0) return lo;
      return a.location.localeCompare(b.location);
    });
    return allRows;
  }, [products, pos, shipments, changeLog, locations, en, wn, ledgerRange, customFrom, customTo, fulfillLocs, storageLocs, todayStr]);

  // Apply filters
  const filteredLedger = useMemo(()=>ledgerRows.filter(r=>{
    const matchProd = ledgerProduct==="all" || r.product===ledgerProduct;
    const matchLoc  = ledgerLocation==="all" || r.location===ledgerLocation;
    return matchProd && matchLoc;
  }), [ledgerRows, ledgerProduct, ledgerLocation]);

  // CSV export
  const exportLedger = () => {
    const hdr = ["Date","Product","SKU","ASIN","Location","Location Type","Starting Balance","Receipt","Transfer","In Transit","Customer Shipments","Customer Returns","Disposed","Ending Balance"];
    const rows = filteredLedger.map(r=>[
      r.date, r.product, r.sku, r.asin, r.location, r.locationType,
      r.startBal, r.receipt, r.transfer, r.inTransit??0, 0, 0, 0, r.endBal,
    ]);
    const csv = [hdr,...rows].map(row=>row.map(v=>`"${v}"`).join(",")).join("\n");
    const a = document.createElement("a");
    a.href = "data:text/csv," + encodeURIComponent(csv);
    a.download = `inventory-ledger-${todayStr}.csv`;
    a.click();
  };

  // ── Change History ─────────────────────────────────────────────────────────
  const filteredLog = useMemo(()=>changeLog.filter(e=>{
    const matchSearch = !histSearch || e.description?.toLowerCase().includes(histSearch.toLowerCase()) || e.products?.some(p=>p.toLowerCase().includes(histSearch.toLowerCase()));
    const matchType   = histTypeFilter==="all" || e.type===histTypeFilter;
    const matchProd   = histProduct==="all"    || (e.products||[]).includes(histProduct);
    return matchSearch && matchType && matchProd;
  }), [changeLog, histSearch, histTypeFilter, histProduct]);

  // ── By Product ────────────────────────────────────────────────────────────

  // ── Styles ────────────────────────────────────────────────────────────────
  const subBtn = id => ({
    padding:"7px 18px", borderRadius:7, border:"none", cursor:"pointer",
    fontSize:12, fontWeight:600,
    background: subTab===id ? "#3b82f6" : "#1a2035",
    color:      subTab===id ? "#fff"    : "#6b7280",
  });
  const SH   = {fontSize:10,fontWeight:700,color:"#6b7280",textTransform:"uppercase",letterSpacing:.5,padding:"7px 12px",background:"#0d1117",borderBottom:"1px solid #1e2433",whiteSpace:"nowrap",position:"sticky",top:0,zIndex:2};
  const TD   = {padding:"7px 10px",borderBottom:"1px solid #1a2035",verticalAlign:"middle",fontSize:12};
  const TNUM = {...TD, textAlign:"center", fontVariantNumeric:"tabular-nums"};

  const numCell = (val, pos_color="#e5e7eb", zero_color="#374151") => {
    if(!val) return <td style={{...TNUM,color:zero_color}}>—</td>;
    return <td style={{...TNUM,color:pos_color,fontWeight:700}}>{val.toLocaleString()}</td>;
  };
  const transferCell = (transferIn, transferOut) => {
    const net = (transferIn||0) - (transferOut||0);
    if(!net && !transferIn && !transferOut) return <td style={{...TNUM,color:"#374151"}}>—</td>;
    const color = net>=0 ? "#10b981" : "#f59e0b";
    const sign  = net>=0 ? "+" : "";
    return <td style={{...TNUM,color,fontWeight:700}}>{sign}{net.toLocaleString()}</td>;
  };

  return (
    <div style={{display:"flex",flexDirection:"column",height:"100%",background:"#0d1117"}}>

      {/* Sub-tab bar */}
      <div style={{display:"flex",gap:6,padding:"10px 18px",background:"#111827",borderBottom:"1px solid #1e2433",alignItems:"center",flexShrink:0,flexWrap:"wrap"}}>
        <span style={{color:"#f9fafb",fontWeight:800,fontSize:14,marginRight:8}}>Reports</span>
        <button style={subBtn("ledger")}     onClick={()=>setSubTab("ledger")}>📊 Inventory Ledger</button>
        <button style={subBtn("history")}    onClick={()=>setSubTab("history")}>🕓 Change History</button>
        <button style={subBtn("versionnotes")} onClick={()=>setSubTab("versionnotes")}>📋 Version Notes</button>
        <div style={{flex:1}}/>
        <span style={{fontSize:11,color:"#4b5563"}}>{changeLog.length} log entries</span>
        {changeLog.length>0 && (
          <button onClick={()=>{if(window.confirm("Clear all history logs? This cannot be undone.")) onClearLog();}}
            style={{padding:"4px 12px",borderRadius:6,border:"1px solid #374151",background:"transparent",color:"#f87171",cursor:"pointer",fontSize:11}}>
            Clear Log
          </button>
        )}
      </div>

      {/* ── INVENTORY LEDGER ─────────────────────────────────────────────── */}
      {subTab==="ledger" && (
        <div style={{display:"flex",flexDirection:"column",flex:1,overflow:"hidden"}}>

          {/* Filters bar */}
          <div style={{display:"flex",gap:8,padding:"10px 18px",alignItems:"center",background:"#111827",borderBottom:"1px solid #1e2433",flexShrink:0,flexWrap:"wrap"}}>
            <select value={ledgerRange} onChange={e=>setLedgerRange(e.target.value)} style={{...S_INP,padding:"5px 10px",fontSize:12}}>
              <option value="7">Last 7 days</option>
              <option value="30">Last 30 days</option>
              <option value="90">Last 90 days</option>
              <option value="180">Last 180 days</option>
              <option value="365">Last 1 year</option>
              <option value="custom">Custom range…</option>
            </select>
            {ledgerRange==="custom" && <>
              <input type="date" value={customFrom} onChange={e=>setCustomFrom(e.target.value)}
                style={{...S_INP,padding:"5px 8px",fontSize:12}} placeholder="From"/>
              <span style={{color:"#4b5563",fontSize:12}}>→</span>
              <input type="date" value={customTo} onChange={e=>setCustomTo(e.target.value)}
                style={{...S_INP,padding:"5px 8px",fontSize:12}} placeholder="To"/>
            </>}
            <select value={ledgerProduct} onChange={e=>setLedgerProduct(e.target.value)} style={{...S_INP,width:170,padding:"5px 10px",fontSize:12}}>
              <option value="all">All Products</option>
              {products.map(p=><option key={p.name}>{p.name}</option>)}
            </select>
            <select value={ledgerLocation} onChange={e=>setLedgerLocation(e.target.value)} style={{...S_INP,width:180,padding:"5px 10px",fontSize:12}}>
              <option value="all">All Locations</option>
              {allLedgerLocs.map(l=>(
                <option key={l.id} value={l.name}>{l.name}</option>
              ))}
            </select>
            <span style={{fontSize:11,color:"#4b5563"}}>{filteredLedger.length.toLocaleString()} rows</span>
            <div style={{flex:1}}/>
            <div style={{fontSize:10,color:"#4b5563",fontStyle:"italic"}}>
              Customer Shipments, Returns &amp; Disposed — import from Amazon CSV to reconcile.
            </div>
            <button onClick={exportLedger}
              style={{padding:"5px 14px",borderRadius:6,border:"1px solid #374151",background:"transparent",color:"#9ca3af",cursor:"pointer",fontSize:11,fontWeight:600,flexShrink:0}}>
              ⬇ Export CSV
            </button>
          </div>

          {/* Ledger table */}
          <div style={{overflowX:"auto",overflowY:"auto",flex:1}}>
            {filteredLedger.length===0
              ? <div style={{textAlign:"center",padding:60,color:"#4b5563",fontSize:13}}>
                  No ledger rows. Select a date range and make sure products are set up.
                </div>
              : (
                <table style={{borderCollapse:"collapse",minWidth:"100%",fontSize:12,tableLayout:"fixed"}}>
                  <colgroup>
                    <col style={{width:100}}/>{/* Date */}
                    <col style={{width:110}}/>{/* Product */}
                    <col style={{width:148}}/>{/* SKU */}
                    <col style={{width:108}}/>{/* ASIN */}
                    <col style={{width:110}}/>{/* Location */}
                    <col style={{width:82}}/>{/* Starting */}
                    <col style={{width:80}}/>{/* Receipt */}
                    <col style={{width:80}}/>{/* Transfer */}
                    <col style={{width:80}}/>{/* In Transit */}
                    <col style={{width:80}}/>{/* Customer Shipments */}
                    <col style={{width:80}}/>{/* Customer Returns */}
                    <col style={{width:72}}/>{/* Disposed */}
                    <col style={{width:82}}/>{/* Ending */}
                  </colgroup>
                  <thead>
                    <tr>
                      <th style={SH}>Date</th>
                      <th style={SH}>Product</th>
                      <th style={SH}>SKU</th>
                      <th style={SH}>ASIN</th>
                      <th style={SH}>Location</th>
                      <th style={{...SH,textAlign:"center"}}>Starting</th>
                      <th style={{...SH,textAlign:"center",color:"#10b981"}}>Receipt</th>
                      <th style={{...SH,textAlign:"center",color:"#a78bfa"}}>Transfer</th>
                      <th style={{...SH,textAlign:"center",color:"#3b82f6"}}>In Transit</th>
                      <th style={{...SH,textAlign:"center",color:"#6b7280"}}>Customer Shipments</th>
                      <th style={{...SH,textAlign:"center",color:"#6b7280"}}>Customer Returns</th>
                      <th style={{...SH,textAlign:"center",color:"#6b7280"}}>Disposed</th>
                      <th style={{...SH,textAlign:"center",color:"#93c5fd"}}>Ending</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredLedger.map((r,i)=>{
                      const locColor =
                        r.locationType==="production" ? "#f59e0b" :
                        r.location===en ? WH_COLOR.east :
                        r.location===wn ? WH_COLOR.west :
                        r.locationType==="fulfillment" ? "#a78bfa" :
                        "#6b7280";
                      const locBg = locColor + "22";
                      const rowBg = i%2===0 ? "#0d1117" : "#111827";
                      return (
                        <tr key={r.date+"_"+r.product+"_"+r.location} style={{background:rowBg}}>
                          <td style={{...TD,color:"#9ca3af",whiteSpace:"nowrap",fontSize:11}}>{fmtDate(r.date)}</td>
                          <td style={{...TD,fontWeight:700,color:"#e5e7eb",overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap"}}>{r.product}</td>
                          <td style={{...TD,color:"#60a5fa",fontSize:10,fontFamily:"monospace",overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap"}}>{r.sku||"—"}</td>
                          <td style={{...TD,color:"#a78bfa",fontSize:10,fontFamily:"monospace"}}>{r.asin||"—"}</td>
                          <td style={{...TD}}>
                            <span style={{padding:"2px 8px",borderRadius:10,fontSize:10,fontWeight:700,background:locBg,color:locColor,whiteSpace:"nowrap"}}>
                              {r.location}
                            </span>
                          </td>
                          <td style={{...TNUM,color:"#9ca3af"}}>{r.startBal.toLocaleString()}</td>
                          <td style={{...TNUM,color:r.receipt>0?"#10b981":"#374151",fontWeight:r.receipt>0?700:400}}>
                            {r.receipt>0 ? "+"+r.receipt.toLocaleString() : "—"}
                          </td>
                          <td style={{...TNUM,color:r.transfer>0?"#10b981":r.transfer<0?"#f59e0b":"#374151",fontWeight:r.transfer!==0?700:400}}>
                            {r.transfer!==0 ? (r.transfer>0?"+":"")+r.transfer.toLocaleString() : "—"}
                          </td>
                          <td style={{...TNUM,color:r.inTransit>0?"#3b82f6":"#374151",fontWeight:r.inTransit>0?700:400}}>
                            {r.inTransit!=null && r.inTransit>0 ? r.inTransit.toLocaleString() : "—"}
                          </td>
                          <td style={{...TNUM,color:"#374151",fontSize:10}}>—</td>
                          <td style={{...TNUM,color:"#374151",fontSize:10}}>—</td>
                          <td style={{...TNUM,color:"#374151",fontSize:10}}>—</td>
                          <td style={{...TNUM,color:"#93c5fd",fontWeight:700}}>{r.endBal.toLocaleString()}</td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              )
            }
          </div>
        </div>
      )}

      {/* ── CHANGE HISTORY ───────────────────────────────────────────────── */}
      {subTab==="history" && (
        <div style={{display:"flex",flexDirection:"column",flex:1,overflow:"hidden"}}>
          <div style={{display:"flex",gap:8,padding:"10px 18px",alignItems:"center",background:"#111827",borderBottom:"1px solid #1e2433",flexShrink:0,flexWrap:"wrap"}}>
            <input value={histSearch} onChange={e=>setHistSearch(e.target.value)}
              placeholder="Search description, product…"
              style={{...S_INP,width:230,padding:"5px 10px",fontSize:12}}/>
            <select value={histTypeFilter} onChange={e=>setHistTypeFilter(e.target.value)}
              style={{...S_INP,width:180,padding:"5px 10px",fontSize:12}}>
              <option value="all">All Types</option>
              {Object.entries(LOG_TYPE_META).map(([k,v])=>(<option key={k} value={k}>{v.icon} {v.label}</option>))}
            </select>
            <select value={histProduct} onChange={e=>setHistProduct(e.target.value)}
              style={{...S_INP,width:160,padding:"5px 10px",fontSize:12}}>
              <option value="all">All Products</option>
              {products.map(p=><option key={p.name}>{p.name}</option>)}
            </select>
            {(histSearch||histTypeFilter!=="all"||histProduct!=="all") && (
              <button onClick={()=>{setHistSearch("");setHistTypeFilter("all");setHistProduct("all");}}
                style={{padding:"5px 10px",borderRadius:6,border:"1px solid #374151",background:"transparent",color:"#9ca3af",cursor:"pointer",fontSize:11}}>Clear</button>
            )}
            <span style={{fontSize:11,color:"#4b5563"}}>{filteredLog.length} entries</span>
          </div>
          <div style={{overflowY:"auto",flex:1}}>
            {filteredLog.length===0
              ? <div style={{textAlign:"center",padding:60,color:"#4b5563",fontSize:13}}>No log entries match your filters. Changes are recorded automatically as you edit data.</div>
              : (
                <table style={{borderCollapse:"collapse",width:"100%",fontSize:12}}>
                  <thead>
                    <tr>{["Time","Type","Products","Description","Section"].map(h=>(<th key={h} style={SH}>{h}</th>))}</tr>
                  </thead>
                  <tbody>
                    {filteredLog.map((e,i)=>{
                      const meta = LOG_TYPE_META[e.type]||{icon:"•",label:e.type,color:"#6b7280"};
                      return (
                        <tr key={e.id} style={{background:i%2===0?"#0d1117":"#111827"}}>
                          <td style={{...TD,color:"#6b7280",whiteSpace:"nowrap",fontSize:11}}>
                            {new Date(e.ts).toLocaleString("en-US",{month:"short",day:"numeric",hour:"2-digit",minute:"2-digit"})}
                          </td>
                          <td style={{...TD,whiteSpace:"nowrap"}}>
                            <span style={{padding:"2px 8px",borderRadius:10,fontSize:10,fontWeight:700,background:meta.color+"22",color:meta.color}}>{meta.icon} {meta.label}</span>
                          </td>
                          <td style={{...TD,color:"#a78bfa",fontSize:11}}>
                            {(e.products||[]).slice(0,3).join(", ")}{(e.products||[]).length>3?` +${(e.products||[]).length-3}`:""}
                          </td>
                          <td style={{...TD,color:"#e5e7eb",maxWidth:400}}>
                            <div style={{overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap"}}>{e.description}</div>
                          </td>
                          <td style={{...TD,color:"#4b5563",fontSize:11}}>{e.section||"—"}</td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              )
            }
          </div>
        </div>
      )}

      {/* ── VERSION NOTES ────────────────────────────────────────────────── */}
      {subTab==="versionnotes" && (()=>{
        const sorted = [...(versionNotes||[])].sort((a,b)=>a.date>b.date?-1:a.date<b.date?1:0);

        const openNew = () => {
          setVnForm({version:"",date:TODAY.toISOString().split("T")[0],notes:""});
          setVnEditId("new");
        };
        const openEdit = (entry) => {
          setVnForm({version:entry.version,date:entry.date,notes:entry.notes});
          setVnEditId(entry.id);
        };
        const saveEntry = () => {
          if(!vnForm.version.trim()){ alert("Version name is required."); return; }
          if(vnEditId==="new"){
            setVersionNotes(prev=>[{id:Date.now().toString(),version:vnForm.version.trim(),date:vnForm.date,notes:vnForm.notes},...(prev||[])]);
          } else {
            setVersionNotes(prev=>(prev||[]).map(e=>e.id===vnEditId?{...e,...vnForm,version:vnForm.version.trim()}:e));
          }
          setVnEditId(null);
        };
        const deleteEntry = (id) => {
          if(window.confirm("Delete this version entry?"))
            setVersionNotes(prev=>(prev||[]).filter(e=>e.id!==id));
        };
        const parseBullets = (text) => (text||"").split("\n").map(l=>l.trim()).filter(Boolean);

        return (
          <div style={{display:"flex",flexDirection:"column",flex:1,overflow:"hidden"}}>
            {/* Toolbar */}
            <div style={{display:"flex",gap:8,padding:"10px 18px",alignItems:"center",background:"#111827",borderBottom:"1px solid #1e2433",flexShrink:0}}>
              <span style={{fontSize:12,color:"#6b7280"}}>{sorted.length} version{sorted.length!==1?"s":""}</span>
              <div style={{flex:1}}/>
              <button onClick={openNew}
                style={{padding:"6px 16px",borderRadius:7,border:"none",background:"#3b82f6",color:"#fff",fontWeight:700,cursor:"pointer",fontSize:12}}>
                + New Version Entry
              </button>
            </div>

            <div style={{overflowY:"auto",flex:1,padding:"24px 32px",display:"flex",flexDirection:"column",gap:0,maxWidth:860}}>

              {/* Inline editor */}
              {vnEditId && (
                <div style={{background:"#1a2035",border:"1px solid #3b82f6",borderRadius:12,padding:20,marginBottom:28}}>
                  <div style={{fontSize:13,fontWeight:700,color:"#f9fafb",marginBottom:14}}>
                    {vnEditId==="new" ? "New Version Entry" : "Edit Version Entry"}
                  </div>
                  <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:12,marginBottom:12}}>
                    <div>
                      <label style={{fontSize:11,fontWeight:600,color:"#6b7280",textTransform:"uppercase",letterSpacing:.5,display:"block",marginBottom:4}}>Version Name *</label>
                      <input value={vnForm.version} onChange={e=>setVnForm(f=>({...f,version:e.target.value}))}
                        placeholder="e.g. v1.2  or  March 2026 Update"
                        style={{...S_INP,width:"100%",padding:"7px 10px",fontSize:13}}/>
                    </div>
                    <div>
                      <label style={{fontSize:11,fontWeight:600,color:"#6b7280",textTransform:"uppercase",letterSpacing:.5,display:"block",marginBottom:4}}>Date</label>
                      <input type="date" value={vnForm.date} onChange={e=>setVnForm(f=>({...f,date:e.target.value}))}
                        style={{...S_INP,width:"100%",padding:"7px 10px",fontSize:13}}/>
                    </div>
                  </div>
                  <div style={{marginBottom:14}}>
                    <label style={{fontSize:11,fontWeight:600,color:"#6b7280",textTransform:"uppercase",letterSpacing:.5,display:"block",marginBottom:4}}>
                      Changes &amp; Notes
                      <span style={{color:"#374151",fontWeight:400,textTransform:"none",marginLeft:8}}>— one item per line</span>
                    </label>
                    <textarea value={vnForm.notes} onChange={e=>setVnForm(f=>({...f,notes:e.target.value}))}
                      placeholder={"- Added inventory ledger to Reports tab\n- Fixed COGS calculation to use PO unit price\n- Suggested Orders now per fulfillment location"}
                      rows={7}
                      style={{...S_INP,width:"100%",padding:"8px 10px",fontSize:12,resize:"vertical",lineHeight:1.7,fontFamily:"system-ui,sans-serif",boxSizing:"border-box"}}/>
                  </div>
                  <div style={{display:"flex",gap:8,justifyContent:"flex-end"}}>
                    <button onClick={()=>setVnEditId(null)}
                      style={{padding:"7px 18px",borderRadius:7,border:"1px solid #374151",background:"transparent",color:"#9ca3af",cursor:"pointer",fontSize:12}}>
                      Cancel
                    </button>
                    <button onClick={saveEntry}
                      style={{padding:"7px 22px",borderRadius:7,border:"none",background:"#3b82f6",color:"#fff",fontWeight:700,cursor:"pointer",fontSize:12}}>
                      Save Entry
                    </button>
                  </div>
                </div>
              )}

              {sorted.length===0 && !vnEditId && (
                <div style={{textAlign:"center",padding:60,color:"#4b5563",fontSize:13}}>
                  No version entries yet. Click <strong style={{color:"#e5e7eb"}}>+ New Version Entry</strong> to document a release or update.
                </div>
              )}

              {sorted.map((entry, i) => {
                const bullets = parseBullets(entry.notes);
                return (
                  <div key={entry.id} style={{
                    borderLeft: "2px solid " + (i===0?"#3b82f6":"#1e2433"),
                    paddingLeft: 24,
                    paddingBottom: 32,
                    marginLeft: 8,
                    position: "relative",
                  }}>
                    {/* Timeline dot */}
                    <div style={{
                      position:"absolute", left:-6, top:6,
                      width:10, height:10, borderRadius:"50%",
                      background: i===0 ? "#3b82f6" : "#374151",
                      border: "2px solid " + (i===0?"#3b82f6":"#374151"),
                    }}/>

                    {/* Header row */}
                    <div style={{display:"flex",alignItems:"center",gap:10,marginBottom:8,flexWrap:"wrap"}}>
                      <span style={{fontSize:17,fontWeight:800,color:"#f9fafb"}}>{entry.version}</span>
                      <span style={{fontSize:12,color:"#6b7280"}}>{fmtDate(entry.date)}</span>
                      {i===0 && <span style={{fontSize:10,fontWeight:700,color:"#3b82f6",background:"#1e3a5f",padding:"2px 9px",borderRadius:10,letterSpacing:.3}}>Latest</span>}
                      <div style={{flex:1}}/>
                      <button onClick={()=>openEdit(entry)}
                        style={{background:"none",border:"1px solid #374151",borderRadius:5,color:"#9ca3af",cursor:"pointer",padding:"3px 10px",fontSize:11}}>
                        Edit
                      </button>
                      <button onClick={()=>deleteEntry(entry.id)}
                        style={{background:"none",border:"1px solid #374151",borderRadius:5,color:"#f87171",cursor:"pointer",padding:"3px 10px",fontSize:11}}>
                        Delete
                      </button>
                    </div>

                    {/* Bullet points */}
                    {bullets.length>0 ? (
                      <ul style={{margin:"0 0 0 4px",padding:"0 0 0 16px",display:"flex",flexDirection:"column",gap:5}}>
                        {bullets.map((b,bi)=>(
                          <li key={bi} style={{color:"#9ca3af",fontSize:13,lineHeight:1.55,listStyleType:"disc"}}>
                            {b.replace(/^[-•]\s*/,"")}
                          </li>
                        ))}
                      </ul>
                    ) : (
                      <span style={{color:"#374151",fontSize:12,fontStyle:"italic"}}>No notes added.</span>
                    )}
                  </div>
                );
              })}

            </div>
          </div>
        );
      })()}
    </div>
  );
}


// Shared input style for Reports dropdowns/inputs
const S_INP = {background:"#111827",border:"1px solid #2d3748",borderRadius:7,color:"#e5e7eb",outline:"none"};

// ─── Version History Panel ────────────────────────────────────────────────────
function VersionPanel({versions,onSave,onRestore,onExport,onImport,onClose,currentBundle}) {
  const [name,setName] = useState("");
  const fileRef = useRef(null);
  return (
    <div style={{position:"fixed",inset:0,background:"rgba(0,0,0,.75)",display:"flex",alignItems:"flex-end",justifyContent:"flex-end",zIndex:1500,padding:20}}
         onClick={onClose}>
      <div style={{background:"#1a2035",border:"1px solid #2d3748",borderRadius:12,padding:24,width:420,maxHeight:"80vh",display:"flex",flexDirection:"column",gap:16}}
           onClick={e=>e.stopPropagation()}>
        <div style={{display:"flex",justifyContent:"space-between",alignItems:"center"}}>
          <h3 style={{color:"#f9fafb",fontSize:16,fontWeight:700,margin:0}}>Version History</h3>
          <button onClick={onClose} style={{background:"none",border:"none",color:"#6b7280",fontSize:20,cursor:"pointer"}}>✕</button>
        </div>

        {/* Save new version */}
        <div style={{display:"flex",gap:8}}>
          <input value={name} onChange={e=>setName(e.target.value)} placeholder="Version name (optional)…"
            style={{...S.inp,flex:1,padding:"6px 10px",fontSize:12}}
            onKeyDown={e=>e.key==="Enter"&&(onSave(name),setName(""))}/>
          <button onClick={()=>{onSave(name);setName("");}}
            style={{padding:"6px 14px",borderRadius:7,border:"none",background:"#3b82f6",color:"#fff",fontWeight:700,cursor:"pointer",fontSize:12,whiteSpace:"nowrap"}}>
            Save Now
          </button>
        </div>

        {/* Export / Import */}
        <div style={{display:"flex",gap:8}}>
          <button onClick={onExport} style={{flex:1,padding:"7px",borderRadius:7,border:"1px solid #374151",background:"transparent",color:"#9ca3af",cursor:"pointer",fontSize:12}}>
            ⬇ Export JSON
          </button>
          <button onClick={()=>fileRef.current?.click()} style={{flex:1,padding:"7px",borderRadius:7,border:"1px solid #374151",background:"transparent",color:"#9ca3af",cursor:"pointer",fontSize:12}}>
            ⬆ Import JSON
          </button>
          <input ref={fileRef} type="file" accept=".json" style={{display:"none"}}
            onChange={e=>{const f=e.target.files?.[0];if(!f)return;const r=new FileReader();r.onload=ev=>{try{onImport(JSON.parse(ev.target.result as string));}catch{alert("Invalid JSON file.");}};r.readAsText(f);e.target.value="";}}/>
        </div>

        {/* Version list */}
        <div style={{overflowY:"auto",flex:1,display:"flex",flexDirection:"column",gap:8}}>
          {versions.length===0 && <div style={{color:"#4b5563",fontSize:13,textAlign:"center",padding:20}}>No saved versions yet.</div>}
          {versions.map((v,i)=>(
            <div key={v.id} style={{display:"flex",alignItems:"center",gap:10,padding:"10px 12px",background:"#0d1117",borderRadius:8,border:"1px solid #1e2433"}}>
              <div style={{flex:1,minWidth:0}}>
                <div style={{color:"#e5e7eb",fontWeight:600,fontSize:13,overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap"}}>{v.name||"Untitled"}</div>
                <div style={{color:"#4b5563",fontSize:11,marginTop:2}}>{new Date(v.timestamp).toLocaleString()}</div>
              </div>
              <button onClick={()=>onRestore(v)}
                style={{padding:"4px 12px",borderRadius:6,border:"1px solid #374151",background:"transparent",color:"#60a5fa",cursor:"pointer",fontSize:11,fontWeight:600,flexShrink:0}}>
                Restore
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

// ─── App ──────────────────────────────────────────────────────────────────────
export default function App() {
  const [tab,setTab]              = useState("Dashboard");

  // ── Initialize from latest exported snapshot ─────────────────────────────────
  const _init = useMemo(() => unbundleState(LATEST_EXPORT.state), []);
  const [pos,setPos]              = useState(_init.pos);
  const [products,setProducts]    = useState(_init.products);
  const [suggested,setSuggested]  = useState(_init.suggested);
  const [shipments,setShipments]  = useState(_init.shipments);
  const [vendors,setVendors]      = useState(_init.vendors);
  const [poPayments,setPoPayments]= useState(_init.poPayments);
  const [warehouseSettings,setWarehouseSettings] = useState(_init.warehouseSettings);
  const [locations,setLocations]         = useState(_init.locations);
  const [versionNotes,setVersionNotes]   = useState(_init.versionNotes??[]);

  // ── Local-only controls (no Supabase) ───────────────────────────────────────
  const [showVersions,setShowVersions] = useState(false);
  const [unsaved,setUnsaved]      = useState(false);

  // Track unsaved changes
  useEffect(()=>{ setUnsaved(true); },[pos,products,suggested,shipments,vendors,poPayments,warehouseSettings]);

  // ── Version History (local emergency snapshots) ──────────────────────────────
  const [versions,setVersions] = useState<any[]>(()=>{ try{return JSON.parse(localStorage.getItem(LS_VERS)||"[]");}catch{return [];} });
  const saveVersion = useCallback((name:string)=>{
    const v = {
      id: Date.now().toString(),
      name: name.trim() || new Date().toLocaleString(),
      timestamp: Date.now(),
      state: bundleState(pos,products,suggested,shipments,vendors,poPayments,warehouseSettings,locations,versionNotes)
    };
    const updated = [v,...versions].slice(0,MAX_VERSIONS);
    setVersions(updated);
    localStorage.setItem(LS_VERS, JSON.stringify(updated));
  },[pos,products,suggested,shipments,vendors,poPayments,versions]);

  // Save locally — snapshots the current state as a named version
  const saveLocally = useCallback(()=>{
    saveVersion("Quick Save");
    setUnsaved(false);
  },[saveVersion]);

  const restoreVersion = useCallback((v:any)=>{
    if(!window.confirm(`Restore version "${v.name||"Untitled"}"? Current data will be overwritten.`)) return;
    const s = unbundleState(v.state);
    setPos(s.pos); setProducts(s.products); setSuggested(s.suggested);
    setShipments(s.shipments); setVendors(s.vendors); setPoPayments(s.poPayments);
    if(s.warehouseSettings) setWarehouseSettings(s.warehouseSettings);
    if(s.versionNotes) setVersionNotes(s.versionNotes);
    setShowVersions(false);
  },[]);

  const exportJSON = useCallback(()=>{
    const data = JSON.stringify({
      exportedAt: new Date().toISOString(),
      version: 1,
      state: bundleState(pos,products,suggested,shipments,vendors,poPayments,warehouseSettings,locations,versionNotes)
    }, null, 2);
    const a = document.createElement("a");
    a.href = "data:application/json," + encodeURIComponent(data);
    a.download = `stockflow-inventory-${new Date().toISOString().split("T")[0]}.json`;
    a.click();
  },[pos,products,suggested,shipments,vendors,poPayments,versionNotes]);

  const importJSON = useCallback((parsed:any)=>{
    if(!window.confirm("Import this file? Current data will be overwritten.")) return;
    const s = unbundleState(parsed.state || parsed);
    setPos(s.pos); setProducts(s.products); setSuggested(s.suggested);
    setShipments(s.shipments); setVendors(s.vendors); setPoPayments(s.poPayments);
    if(s.warehouseSettings) setWarehouseSettings(s.warehouseSettings);
    if(s.versionNotes) setVersionNotes(s.versionNotes);
    setShowVersions(false);
  },[]);

  // ── Change Log ──────────────────────────────────────────────────────────────
  const [changeLog, setChangeLog] = useState(()=>{ try{return JSON.parse(localStorage.getItem(LS_CHANGELOG)||"[]");}catch{return [];} });
  const addLog = useCallback((entries)=>{
    if(!entries.length) return;
    setChangeLog(prev=>{
      const updated = [...entries,...prev].slice(0,MAX_LOG);
      localStorage.setItem(LS_CHANGELOG, JSON.stringify(updated));
      return updated;
    });
  },[]);
  const clearLog = useCallback(()=>{ setChangeLog([]); localStorage.removeItem(LS_CHANGELOG); },[]);

  // Watch products → WH adjustments, add/delete
  const prevProductsRef = useRef(null);
  useEffect(()=>{
    if(!prevProductsRef.current){ prevProductsRef.current=products; return; }
    const prev=prevProductsRef.current;
    const entries=[];
    const en=warehouseSettings?.east?.name||"A2BE";
    const wn=warehouseSettings?.west?.name||"A2BW";
    products.forEach(p=>{
      const old=prev.find(x=>x.name===p.name);
      if(!old){ entries.push({id:Date.now()+Math.random(),ts:new Date().toISOString(),type:"PRODUCT_ADD",section:"Dashboard",products:[p.name],description:`Product added: ${p.name} (SKU: ${p.sku||"—"})`}); return; }
      const changed=[];
      // WH inventory
      const oE=parseFloat(old.unitsWH?.east)||0, nE=parseFloat(p.unitsWH?.east)||0;
      const oW=parseFloat(old.unitsWH?.west)||0, nW=parseFloat(p.unitsWH?.west)||0;
      if(oE!==nE) changed.push(`${en} units: ${oE}→${nE}`);
      if(oW!==nW) changed.push(`${wn} units: ${oW}→${nW}`);
      // Product fields
      if(old.sku!==p.sku) changed.push(`SKU: ${old.sku||"—"}→${p.sku||"—"}`);
      if(old.asin!==p.asin) changed.push(`ASIN: ${old.asin||"—"}→${p.asin||"—"}`);
      if(String(old.sellPrice)!==String(p.sellPrice)) changed.push(`sell price: ${old.sellPrice||0}→${p.sellPrice||0}`);
      if(String(old.pricePerUnit)!==String(p.pricePerUnit)) changed.push(`cost/unit: ${old.pricePerUnit||0}→${p.pricePerUnit||0}`);
      if(String(old.prodDays)!==String(p.prodDays)) changed.push(`prod LT: ${old.prodDays}→${p.prodDays}d`);
      if(String(old.shipDays)!==String(p.shipDays)) changed.push(`ship LT: ${old.shipDays}→${p.shipDays}d`);
      if(String(old.minDOS)!==String(p.minDOS)) changed.push(`min DOS: ${old.minDOS}→${p.minDOS}d`);
      if(String(old.maxDOS)!==String(p.maxDOS)) changed.push(`max DOS: ${old.maxDOS}→${p.maxDOS}d`);
      if(String(old.moq)!==String(p.moq)) changed.push(`MOQ: ${old.moq}→${p.moq}`);
      // Velocity changes (log per-month summary)
      if(JSON.stringify(old.vel)!==JSON.stringify(p.vel)) changed.push(`velocity updated`);
      if(JSON.stringify(old.velEast)!==JSON.stringify(p.velEast)) changed.push(`${en} velocity updated`);
      if(JSON.stringify(old.velWest)!==JSON.stringify(p.velWest)) changed.push(`${wn} velocity updated`);
      if(changed.length){
        // Separate WH inventory updates for ledger anchoring
        const whChange = changed.filter(c=>c.includes(" units:"));
        if(whChange.length){
          entries.push({id:Date.now()+Math.random(),ts:new Date().toISOString(),type:"WH_UPDATE",section:"Dashboard",products:[p.name],
            description:`WH inventory updated: ${p.name} — ${whChange.join(", ")}`,
            details:{product:p.name,before:{east:oE,west:oW},after:{east:nE,west:nW}}});
        }
        const otherChange = changed.filter(c=>!c.includes(" units:"));
        if(otherChange.length){
          const section = otherChange.some(c=>c.includes("velocity")) ? "Monthly Velocity" : "Dashboard";
          entries.push({id:Date.now()+Math.random(),ts:new Date().toISOString(),type:"PRODUCT_EDIT",section,products:[p.name],
            description:`Product edited: ${p.name} — ${otherChange.join(", ")}`});
        }
      }
    });
    prev.forEach(p=>{ if(!products.find(x=>x.name===p.name)) entries.push({id:Date.now()+Math.random(),ts:new Date().toISOString(),type:"PRODUCT_DELETE",section:"Dashboard",products:[p.name],description:`Product deleted: ${p.name}`}); });
    if(entries.length) addLog(entries);
    prevProductsRef.current=products;
  },[products]);

  // Watch pos → PO add/edit/delete
  const prevPosRef = useRef(null);
  useEffect(()=>{
    if(!prevPosRef.current){ prevPosRef.current=pos; return; }
    const prev=prevPosRef.current;
    const entries=[];
    pos.forEach(p=>{
      if(!prev.find(x=>x.id===p.id)){
        entries.push({id:Date.now()+Math.random(),ts:new Date().toISOString(),type:"PO_ADD",section:"PO List",products:[p.product],
          description:`PO line added: ${p.product} × ${p.qty} units — PO ${p.poNumber} (dest: ${p.destination||"unset"})`,
          details:{poNumber:p.poNumber,product:p.product,qty:p.qty}});
        return;
      }
      const old=prev.find(x=>x.id===p.id);
      const changed=[];
      if(String(old.qty)!==String(p.qty)) changed.push(`qty: ${old.qty}→${p.qty}`);
      if(old.eta!==p.eta) changed.push(`ETA: ${old.eta||"—"}→${p.eta||"—"}`);
      if(old.destination!==p.destination) changed.push(`dest: ${old.destination||"—"}→${p.destination||"—"}`);
      if((parseFloat(old.unitPrice)||0)!==(parseFloat(p.unitPrice)||0)) changed.push(`unit price: $${old.unitPrice||0}→$${p.unitPrice||0}`);
      if(old.poNumber!==p.poNumber) changed.push(`PO#: ${old.poNumber}→${p.poNumber}`);
      if(old.orderDate!==p.orderDate) changed.push(`order date: ${old.orderDate||"—"}→${p.orderDate||"—"}`);
      if(old.inspectionDate!==p.inspectionDate) changed.push(`inspection: ${old.inspectionDate||"—"}→${p.inspectionDate||"—"}`);
      if(old.sku!==p.sku && p.sku) changed.push(`SKU: ${old.sku||"—"}→${p.sku}`);
      if(changed.length) entries.push({id:Date.now()+Math.random(),ts:new Date().toISOString(),type:"PO_EDIT",section:"PO List",products:[p.product],
        description:`PO updated: ${p.product} (${p.poNumber}) — ${changed.join(", ")}`,
        details:{poNumber:p.poNumber,product:p.product,changes:changed}});
    });
    prev.forEach(p=>{ if(!pos.find(x=>x.id===p.id)) entries.push({id:Date.now()+Math.random(),ts:new Date().toISOString(),type:"PO_DELETE",section:"PO List",products:[p.product],
      description:`PO line removed: ${p.product} × ${p.qty} — PO ${p.poNumber}`,
      details:{poNumber:p.poNumber,product:p.product,qty:p.qty}}); });
    if(entries.length) addLog(entries);
    prevPosRef.current=pos;
  },[pos]);

  // Watch shipments → add/edit/status/arrive/delete
  const prevShipmentsRef = useRef(null);
  useEffect(()=>{
    if(!prevShipmentsRef.current){ prevShipmentsRef.current=shipments; return; }
    const prev=prevShipmentsRef.current;
    const entries=[];
    shipments.forEach(s=>{
      const prods=s.items.map(i=>i.product);
      const totalUnits=s.items.reduce((sum,i)=>sum+(parseFloat(i.qty)||0),0);
      if(!prev.find(x=>x.id===s.id)){
        entries.push({id:Date.now()+Math.random(),ts:new Date().toISOString(),type:"SHIPMENT_ADD",section:"Shipping Board",products:prods,
          description:`Shipment created: ${s.shipmentId} → ${s.destination} (${totalUnits.toLocaleString()} units, status: ${s.status})`,
          details:{shipmentId:s.shipmentId,destination:s.destination,items:s.items}});
        return;
      }
      const old=prev.find(x=>x.id===s.id);
      const changed=[];
      if(old.status!==s.status) changed.push(`status: ${old.status}→${s.status}`);
      if(old.destination!==s.destination) changed.push(`dest: ${old.destination||"—"}→${s.destination||"—"}`);
      if(old.etaWarehouse!==s.etaWarehouse) changed.push(`ETA port: ${old.etaWarehouse||"—"}→${s.etaWarehouse||"—"}`);
      if(old.etaAppointment!==s.etaAppointment) changed.push(`WH appt: ${old.etaAppointment||"—"}→${s.etaAppointment||"—"}`);
      if(old.pickupDate!==s.pickupDate) changed.push(`pickup: ${old.pickupDate||"—"}→${s.pickupDate||"—"}`);
      if(old.etd!==s.etd) changed.push(`ETD: ${old.etd||"—"}→${s.etd||"—"}`);
      if(old.containerRef!==s.containerRef && s.containerRef) changed.push(`container: ${s.containerRef}`);
      if(JSON.stringify(old.items)!==JSON.stringify(s.items)){
        const newUnits=s.items.reduce((sum,i)=>sum+(parseFloat(i.qty)||0),0);
        const oldUnits=old.items.reduce((sum,i)=>sum+(parseFloat(i.qty)||0),0);
        if(newUnits!==oldUnits) changed.push(`units: ${oldUnits}→${newUnits}`);
        else changed.push(`items updated`);
      }
      if(changed.length){
        const type = changed[0].startsWith("status:") && s.status==="Arrived" ? "SHIPMENT_ARRIVED"
                   : changed[0].startsWith("status:") ? "SHIPMENT_STATUS"
                   : "SHIPMENT_ADD"; // reuse ADD type for edits with SHIPMENT_ADD icon
        const editType = s.status==="Arrived" && old.status!==s.status ? "SHIPMENT_ARRIVED"
                       : old.status!==s.status ? "SHIPMENT_STATUS"
                       : "SHIPMENT_ADD";
        entries.push({id:Date.now()+Math.random(),ts:new Date().toISOString(),type:editType,section:"Shipping Board",products:prods,
          description: s.status==="Arrived" && old.status!==s.status
            ? `Shipment arrived: ${s.shipmentId} → ${s.destination} (${totalUnits.toLocaleString()} units received)`
            : `Shipment updated: ${s.shipmentId} — ${changed.join(", ")}`,
          details:{shipmentId:s.shipmentId,destination:s.destination,changes:changed}});
      }
    });
    prev.forEach(s=>{ if(!shipments.find(x=>x.id===s.id)) entries.push({id:Date.now()+Math.random(),ts:new Date().toISOString(),type:"SHIPMENT_DELETE",section:"Shipping Board",products:s.items.map(i=>i.product),description:`Shipment deleted: ${s.shipmentId}`,details:{shipmentId:s.shipmentId}}); });
    if(entries.length) addLog(entries);
    prevShipmentsRef.current=shipments;
  },[shipments]);

  return (
    <div style={{height:"100vh",display:"flex",flexDirection:"column",background:"#0d1117",fontFamily:"system-ui,sans-serif",color:"#e5e7eb"}}>
      <div style={{background:"#111827",borderBottom:"1px solid #1e2433",padding:"11px 20px",display:"flex",alignItems:"center",gap:14,flexShrink:0}}>
        <div style={{fontSize:17,fontWeight:800,color:"#f9fafb"}}>
          StockFlow <span style={{color:"#3b82f6"}}>Inventory Planner</span>
        </div>
        <div style={{fontSize:11,color:"#4b5563"}}>{TODAY.toLocaleDateString("en-US",{month:"short",day:"numeric",year:"numeric"})}</div>
        <div style={{flex:1}}/>
        <div style={{display:"flex",gap:2,flexWrap:"wrap"}}>
          {TABS.map(t=>(
            <button key={t} onClick={()=>setTab(t)} style={{padding:"6px 13px",borderRadius:7,border:"none",cursor:"pointer",fontSize:12,fontWeight:600,background:tab===t?"#3b82f6":"transparent",color:tab===t?"#fff":"#6b7280"}}>
              {t}
            </button>
          ))}
        </div>
        {/* Local mode controls */}
        <div style={{display:"flex",alignItems:"center",gap:10,marginLeft:8,flexShrink:0}}>
          <div style={{display:"flex",alignItems:"center",gap:5}} title="Local mode — use Export JSON to save your work">
            <span style={{width:8,height:8,borderRadius:"50%",background:"#6b7280",display:"inline-block",flexShrink:0}}/>
            <span style={{fontSize:11,color:"#6b7280",fontWeight:600}}>Local</span>
          </div>
          <button onClick={()=>setShowVersions(true)}
            style={{padding:"5px 12px",borderRadius:6,border:"1px solid #374151",background:"transparent",color:"#9ca3af",cursor:"pointer",fontSize:11,fontWeight:600}}>
            🕓 Versions
          </button>
          <button onClick={saveLocally}
            style={{padding:"5px 16px",borderRadius:6,border:"none",background:unsaved?"#3b82f6":"#1e3a5f",color:"#fff",cursor:"pointer",fontSize:11,fontWeight:700,display:"flex",alignItems:"center",gap:6}}>
            💾 Save{unsaved&&<span style={{width:7,height:7,borderRadius:"50%",background:"#f59e0b",display:"inline-block",flexShrink:0}}/>}
          </button>
        </div>
      </div>

      <div style={{flex:1,overflow:"hidden",display:"flex",flexDirection:"column"}}>
        {tab==="Dashboard"       && <div style={{overflowY:"auto",flex:1}}><Dashboard products={products} setProducts={setProducts} pos={pos} shipments={shipments} suggested={suggested} warehouseSettings={warehouseSettings} setWarehouseSettings={setWarehouseSettings} locations={locations}/></div>}
        {tab==="PO List"         && <POList pos={pos} setPos={setPos} products={products} shipments={shipments} poPayments={poPayments} setPoPayments={setPoPayments} vendors={vendors} warehouseSettings={warehouseSettings} locations={locations}/>}
        {tab==="Shipping Board"  && <ShippingBoard shipments={shipments} setShipments={setShipments} pos={pos} products={products} warehouseSettings={warehouseSettings} locations={locations} setLocations={setLocations}/>}
        {tab==="Forecasting"     && <Forecasting products={products} pos={pos} shipments={shipments} suggested={suggested} warehouseSettings={warehouseSettings} locations={locations}/>}
        {tab==="Suggested Orders"&& <div style={{overflowY:"auto",flex:1}}><SuggestedOrders suggested={suggested} setSuggested={setSuggested} products={products} pos={pos} setPos={setPos} shipments={shipments} locations={locations} warehouseSettings={warehouseSettings}/></div>}
        {tab==="Monthly Velocity"&& <div style={{overflowY:"auto",flex:1}}><MonthlyVelocity products={products} setProducts={setProducts}/></div>}
        {tab==="PO Payments"     && <div style={{overflowY:"auto",flex:1}}><POPayments pos={pos} poPayments={poPayments} setPoPayments={setPoPayments} vendors={vendors} setVendors={setVendors} shipments={shipments} setShipments={setShipments}/></div>}
        {tab==="Reports"         && <Reports products={products} pos={pos} shipments={shipments} warehouseSettings={warehouseSettings} locations={locations} changeLog={changeLog} onClearLog={clearLog} versionNotes={versionNotes} setVersionNotes={setVersionNotes}/>}
      </div>

      {/* Version history panel */}
      {showVersions && (
        <VersionPanel
          versions={versions}
          onSave={name=>{ saveVersion(name); }}
          onRestore={restoreVersion}
          onExport={exportJSON}
          onImport={importJSON}
          onClose={()=>setShowVersions(false)}
          currentBundle={bundleState(pos,products,suggested,shipments,vendors,poPayments,warehouseSettings,locations,versionNotes)}/>
      )}
    </div>
  );
}

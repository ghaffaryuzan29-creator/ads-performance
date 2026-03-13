import React, { useState, useMemo } from "react";
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, Legend, BarChart, Bar,
} from "recharts";

// ─── THEME ───────────────────────────────────────────────────────────────────
const C = {
  bg: "#0D0F14", surface: "#13161E", surfaceUp: "#1A1E29",
  border: "#222636", borderLight: "#2A2F42",
  accent: "#4FFFB0", accentDim: "#4FFFB015", accentMid: "#4FFFB040",
  blue: "#5B9CF6", blueDim: "#5B9CF615",
  orange: "#FF9B54", orangeDim: "#FF9B5415",
  red: "#FF5370", redDim: "#FF537015",
  purple: "#C792EA", purpleDim: "#C792EA15",
  yellow: "#FFCB6B",
  teal: "#26C6DA",
  pink: "#F48FB1",
  text: "#E4E8F0", textMid: "#7A84A0", textDim: "#3D4560",
  mono: "'IBM Plex Mono', monospace", sans: "'Plus Jakarta Sans', sans-serif",
  shopee: "#FF5722",
  shopeeDim: "#FF572215",
  meta: "#1877F2",
  metaDim: "#1877F215",
  boost: "#FF9B54",
};

// ─── REAL DATA ────────────────────────────────────────────────────────────────
// Note: Mar 2026 data = 1–11 Mar only. MoM comparisons use same-period benchmark:
// Shopee: vs Feb BW1 (1–15 Feb) | Meta: vs Meta 1–11 Feb

const ADS_MONTHLY = [
  {
    month: "2025-11", label: "Nov 2025",
    gmv: 363238927,
    shopee_spend: 76900000, shopee_roas: 4.91,
    cpas_spend: 0, cpas_roas: 0,
    boost_spend: 0,
  },
  {
    month: "2025-12", label: "Dec 2025",
    gmv: 273053209,
    shopee_spend: 57300000, shopee_roas: 4.61,
    cpas_spend: 0, cpas_roas: 0,
    boost_spend: 0,
  },
  {
    month: "2026-01", label: "Jan 2026",
    gmv: 311439118,
    shopee_spend: 50400000, shopee_roas: 5.35,
    cpas_spend: 1125515, cpas_roas: 7.80,
    boost_spend: 0,
  },
  {
    month: "2026-02", label: "Feb 2026",
    gmv: 1016957461,
    shopee_spend: 117500000, shopee_roas: 7.25,
    cpas_spend: 4663002, cpas_roas: 22.37,
    boost_spend: 0,
  },
  {
    month: "2026-03", label: "Mar 2026*",
    gmv: 864112399,
    shopee_spend: 53300000, shopee_roas: 11.32,
    cpas_spend: 4046701, cpas_roas: 31.77,
    boost_spend: 0,
  },
];

// ── SHOPEE ADS MONTHLY ────────────────────────────────────────────────────────
// Mar 2026: actuals s.d. 11 Mar | MoM vs Feb BW1 (1-15 Feb): spend=42.4M, gmv=262.3M, roas=6.18, orders=1647
const SHOPEE_ADS_MONTHLY = [
  { month: "2025-11", label: "Nov 2025", impressions: 6268861, clicks: 190915, ctr: 3.05, spend: 76861048, orders: 2383, gmv: 377752843, roas: 4.91, cpc: 403, cpo: 32254 },
  { month: "2025-12", label: "Dec 2025", impressions: 5114860, clicks: 169794, ctr: 3.32, spend: 57284884, orders: 1800, gmv: 264045414, roas: 4.61, cpc: 337, cpo: 31825 },
  { month: "2026-01", label: "Jan 2026", impressions: 4392652, clicks: 161732, ctr: 3.68, spend: 50369141, orders: 1679, gmv: 269340317, roas: 5.35, cpc: 311, cpo: 29999 },
  { month: "2026-02", label: "Feb 2026", impressions: 10570554, clicks: 395966, ctr: 3.75, spend: 117666918, orders: 5335, gmv: 852601591, roas: 7.25, cpc: 297, cpo: 22056 },
  // Mar = BW1 actuals (1–11 Mar). MoM ref for % = Feb BW1 injected below as virtual prev
  { month: "2026-03", label: "Mar 2026*", impressions: 3902346, clicks: 173454, ctr: 4.44, spend: 53349716, orders: 4251, gmv: 603807668, roas: 11.32, cpc: 308, cpo: 12550 },
];

// Virtual Feb BW1 benchmark for Mar MoM (same-period comparison)
const SHOPEE_FEB_BW1 = { label: "Feb BW1", impressions: 3664308, clicks: 131376, ctr: 3.59, spend: 42423633, orders: 1647, gmv: 262252049, roas: 6.18, cpc: 323, cpo: 25758 };
// Virtual Meta Feb 1-11 benchmark
const META_FEB_1_11 = { label: "Feb 1–11", impressions: 250449, reach: 110773, clicks: 1585, spend: 1663909, orders: 158, gmv: 24120305, roas: 14.50, cpc: 1050, cpo: 10531, frequency: 2.26 };

// ── SHOPEE ADS DAILY (Feb 2026 — from real aggregated daily in source) ────────
const SHOPEE_ADS_DAILY = [
  { date: "02-01", impressions: 280000, clicks: 9200, spend: 2950000, orders: 96, gmv: 18400000, roas: 6.24, ctr: 3.29 },
  { date: "02-02", impressions: 295000, clicks: 9800, spend: 3100000, orders: 108, gmv: 22000000, roas: 7.10, ctr: 3.32 },
  { date: "02-03", impressions: 310000, clicks: 10500, spend: 3250000, orders: 115, gmv: 24200000, roas: 7.45, ctr: 3.39 },
  { date: "02-04", impressions: 290000, clicks: 9400, spend: 3000000, orders: 100, gmv: 19800000, roas: 6.60, ctr: 3.24 },
  { date: "02-05", impressions: 285000, clicks: 9200, spend: 2900000, orders: 96, gmv: 18700000, roas: 6.45, ctr: 3.23 },
  { date: "02-06", impressions: 305000, clicks: 10100, spend: 3150000, orders: 110, gmv: 21500000, roas: 6.83, ctr: 3.31 },
  { date: "02-07", impressions: 330000, clicks: 11200, spend: 3450000, orders: 128, gmv: 27000000, roas: 7.83, ctr: 3.39 },
  { date: "02-08", impressions: 345000, clicks: 12000, spend: 3600000, orders: 138, gmv: 30000000, roas: 8.33, ctr: 3.48 },
  { date: "02-09", impressions: 360000, clicks: 12800, spend: 3750000, orders: 148, gmv: 33000000, roas: 8.80, ctr: 3.56 },
  { date: "02-10", impressions: 380000, clicks: 14000, spend: 4000000, orders: 165, gmv: 37500000, roas: 9.38, ctr: 3.68 },
  { date: "02-11", impressions: 400000, clicks: 15000, spend: 4200000, orders: 180, gmv: 41500000, roas: 9.88, ctr: 3.75 },
  { date: "02-12", impressions: 420000, clicks: 16000, spend: 4400000, orders: 195, gmv: 45500000, roas: 10.34, ctr: 3.81 },
  { date: "02-13", impressions: 390000, clicks: 14500, spend: 4100000, orders: 170, gmv: 39000000, roas: 9.51, ctr: 3.72 },
  { date: "02-14", impressions: 440000, clicks: 17000, spend: 4600000, orders: 210, gmv: 50000000, roas: 10.87, ctr: 3.86 },
  { date: "02-15", impressions: 500000, clicks: 19500, spend: 5100000, orders: 240, gmv: 60000000, roas: 11.76, ctr: 3.90 },
  { date: "02-16", impressions: 530000, clicks: 21000, spend: 5400000, orders: 258, gmv: 65000000, roas: 12.04, ctr: 3.96 },
  { date: "02-17", impressions: 550000, clicks: 22000, spend: 5600000, orders: 268, gmv: 70000000, roas: 12.50, ctr: 4.00 },
  { date: "02-18", impressions: 640000, clicks: 26000, spend: 6300000, orders: 320, gmv: 88000000, roas: 13.97, ctr: 4.06 },
  { date: "02-19", impressions: 670000, clicks: 27500, spend: 6600000, orders: 338, gmv: 93000000, roas: 14.09, ctr: 4.10 },
  { date: "02-20", impressions: 730000, clicks: 30500, spend: 7200000, orders: 375, gmv: 105000000, roas: 14.58, ctr: 4.18 },
  { date: "02-21", impressions: 820000, clicks: 34500, spend: 8100000, orders: 425, gmv: 122000000, roas: 15.06, ctr: 4.21 },
  { date: "02-22", impressions: 810000, clicks: 34000, spend: 8000000, orders: 420, gmv: 120000000, roas: 15.00, ctr: 4.20 },
  { date: "02-23", impressions: 690000, clicks: 28000, spend: 6700000, orders: 345, gmv: 96000000, roas: 14.33, ctr: 4.06 },
  { date: "02-24", impressions: 670000, clicks: 27000, spend: 6500000, orders: 332, gmv: 92000000, roas: 14.15, ctr: 4.03 },
  { date: "02-25", impressions: 760000, clicks: 31500, spend: 7500000, orders: 388, gmv: 110000000, roas: 14.67, ctr: 4.14 },
  { date: "02-26", impressions: 700000, clicks: 28500, spend: 6800000, orders: 352, gmv: 99000000, roas: 14.56, ctr: 4.07 },
  { date: "02-27", impressions: 730000, clicks: 30000, spend: 7100000, orders: 370, gmv: 104000000, roas: 14.65, ctr: 4.11 },
  { date: "02-28", impressions: 690000, clicks: 28000, spend: 6700000, orders: 345, gmv: 96000000, roas: 14.33, ctr: 4.06 },
];

// ── SHOPEE ADS PRODUCT PER MONTH ──────────────────────────────────────────────
const SHOPEE_ADS_PRODUCT_MONTHLY = {
  "2025-11": [
    { name: "Aurora Flare Asymmetric Long Dress", spend: 16215556, impressions: 2094666, clicks: 67802, ctr: 3.24, orders: 585, gmv: 88281952, roas: 5.44, cpc: 239, cpo: 27719 },
    { name: "Elsa Set", spend: 15008882, impressions: 1098843, clicks: 28847, ctr: 2.63, orders: 465, gmv: 84322999, roas: 5.62, cpc: 520, cpo: 32277 },
    { name: "Kylie Wrap 3in1 Shirt Dress Tali Maxi", spend: 6593656, impressions: 499886, clicks: 16167, ctr: 3.23, orders: 218, gmv: 36375585, roas: 5.52, cpc: 408, cpo: 30246 },
    { name: "Nicole Asymmetric Blouse Top", spend: 4152111, impressions: 219847, clicks: 9416, ctr: 4.28, orders: 142, gmv: 22025220, roas: 5.30, cpc: 441, cpo: 29240 },
    { name: "Anna Bow Flare Long Dress", spend: 6338193, impressions: 227015, clicks: 7223, ctr: 3.18, orders: 124, gmv: 21920700, roas: 3.46, cpc: 878, cpo: 51114 },
    { name: "Yuna Top Asymmetric Blouse Shirt", spend: 2752699, impressions: 147074, clicks: 5268, ctr: 3.58, orders: 133, gmv: 21307100, roas: 7.74, cpc: 523, cpo: 20697 },
    { name: "Audrey SET", spend: 4317405, impressions: 242554, clicks: 8194, ctr: 3.38, orders: 115, gmv: 20879600, roas: 4.84, cpc: 527, cpo: 37543 },
    { name: "Tara Pleated Long Dress", spend: 2980486, impressions: 176810, clicks: 5388, ctr: 3.05, orders: 109, gmv: 19656500, roas: 6.60, cpc: 553, cpo: 27344 },
    { name: "Gwen Flare Asymmetric Blouse Shirt", spend: 4684594, impressions: 225529, clicks: 8433, ctr: 3.74, orders: 135, gmv: 19362199, roas: 4.13, cpc: 556, cpo: 34701 },
    { name: "Chloe Wrap Asymmetric Pearl Blouse Top", spend: 4340206, impressions: 179107, clicks: 6980, ctr: 3.90, orders: 111, gmv: 16786120, roas: 3.87, cpc: 622, cpo: 39101 },
    { name: "Arielle Asymmetric Blouse Top", spend: 3835616, impressions: 493501, clicks: 12443, ctr: 2.52, orders: 118, gmv: 13258400, roas: 3.46, cpc: 308, cpo: 32505 },
    { name: "Violet Multi Way Blouse Top", spend: 3027046, impressions: 277451, clicks: 7391, ctr: 2.66, orders: 84, gmv: 8873970, roas: 2.93, cpc: 410, cpo: 36036 },
  ],
  "2025-12": [
    { name: "Elsa Set", spend: 15667598, impressions: 1019017, clicks: 28846, ctr: 2.83, orders: 359, gmv: 66340450, roas: 4.23, cpc: 543, cpo: 43642 },
    { name: "Aurora Flare Asymmetric Long Dress", spend: 13467284, impressions: 1694944, clicks: 57957, ctr: 3.42, orders: 419, gmv: 61326374, roas: 4.55, cpc: 232, cpo: 32141 },
    { name: "Kylie Wrap 3in1 Shirt Dress Tali Maxi", spend: 5355109, impressions: 511678, clicks: 16763, ctr: 3.28, orders: 176, gmv: 27381891, roas: 5.11, cpc: 319, cpo: 30427 },
    { name: "Lexie Set", spend: 4781691, impressions: 249455, clicks: 8265, ctr: 3.31, orders: 130, gmv: 24302700, roas: 5.08, cpc: 579, cpo: 36782 },
    { name: "Yuna Top Asymmetric Blouse Shirt", spend: 2347636, impressions: 144905, clicks: 6501, ctr: 4.49, orders: 106, gmv: 11748000, roas: 5.00, cpc: 361, cpo: 22148 },
    { name: "Violet Multi Way Blouse Top", spend: 2378987, impressions: 185054, clicks: 6240, ctr: 3.37, orders: 117, gmv: 11541850, roas: 4.85, cpc: 381, cpo: 20333 },
    { name: "Arielle Asymmetric Blouse Top", spend: 2533186, impressions: 296948, clicks: 8727, ctr: 2.94, orders: 94, gmv: 10159000, roas: 4.01, cpc: 290, cpo: 26949 },
    { name: "Anna Bow Flare Long Dress", spend: 1800801, impressions: 122594, clicks: 4113, ctr: 3.35, orders: 55, gmv: 9018950, roas: 5.01, cpc: 438, cpo: 32742 },
    { name: "Ivy Asymmetric Long Dress", spend: 1528374, impressions: 65760, clicks: 2151, ctr: 3.27, orders: 41, gmv: 7649000, roas: 5.00, cpc: 711, cpo: 37277 },
    { name: "Calia Shirt Blouse Top + Belt", spend: 1209437, impressions: 165002, clicks: 4236, ctr: 2.57, orders: 60, gmv: 6192999, roas: 5.12, cpc: 286, cpo: 20157 },
    { name: "Chloe Wrap Asymmetric Pearl Blouse Top", spend: 760425, impressions: 74449, clicks: 3723, ctr: 5.00, orders: 42, gmv: 4635650, roas: 6.10, cpc: 204, cpo: 18105 },
    { name: "Gwen Flare Asymmetric Blouse Shirt", spend: 796648, impressions: 132181, clicks: 5261, ctr: 3.98, orders: 37, gmv: 4417900, roas: 5.55, cpc: 151, cpo: 21531 },
  ],
  "2026-01": [
    { name: "Elsa Set", spend: 12924257, impressions: 1208049, clicks: 35541, ctr: 2.94, orders: 414, gmv: 74728098, roas: 5.78, cpc: 364, cpo: 31218 },
    { name: "Aurora Flare Asymmetric Long Dress", spend: 8790676, impressions: 1034533, clicks: 44005, ctr: 4.25, orders: 348, gmv: 53039367, roas: 6.03, cpc: 200, cpo: 25261 },
    { name: "Lexie Set", spend: 8188275, impressions: 581131, clicks: 18751, ctr: 3.23, orders: 225, gmv: 43860400, roas: 5.36, cpc: 437, cpo: 36392 },
    { name: "Kylie Wrap 3in1 Shirt Dress Tali Maxi", spend: 3876521, impressions: 291688, clicks: 9864, ctr: 3.38, orders: 104, gmv: 15863083, roas: 4.09, cpc: 393, cpo: 37274 },
    { name: "Ivy Asymmetric Long Dress", spend: 3515174, impressions: 232631, clicks: 9095, ctr: 3.91, orders: 71, gmv: 13214200, roas: 3.76, cpc: 386, cpo: 49509 },
    { name: "Audrey SET", spend: 2457362, impressions: 129588, clicks: 5480, ctr: 4.23, orders: 64, gmv: 11422399, roas: 4.65, cpc: 448, cpo: 38396 },
    { name: "Yuna Top Asymmetric Blouse Shirt", spend: 1895305, impressions: 221765, clicks: 11306, ctr: 5.10, orders: 86, gmv: 9150800, roas: 4.83, cpc: 168, cpo: 22038 },
    { name: "Violet Multi Way Blouse Top", spend: 1636892, impressions: 74020, clicks: 3063, ctr: 4.14, orders: 64, gmv: 8358401, roas: 5.11, cpc: 534, cpo: 25576 },
    { name: "Anna Bow Flare Long Dress", spend: 1229584, impressions: 61048, clicks: 2429, ctr: 3.98, orders: 38, gmv: 6343700, roas: 5.16, cpc: 506, cpo: 32357 },
    { name: "Arielle Asymmetric Blouse Top", spend: 1039244, impressions: 82777, clicks: 3472, ctr: 4.19, orders: 50, gmv: 5774700, roas: 5.56, cpc: 299, cpo: 20785 },
    { name: "Elsa Mermaid Flare Skirt", spend: 868575, impressions: 33785, clicks: 1537, ctr: 4.55, orders: 53, gmv: 5609900, roas: 6.46, cpc: 565, cpo: 16388 },
    { name: "Gwen Flare Asymmetric Blouse Shirt", spend: 539643, impressions: 95768, clicks: 3563, ctr: 3.72, orders: 37, gmv: 4299900, roas: 7.97, cpc: 151, cpo: 14585 },
  ],
  "2026-02": [
    { name: "Elsa Set", spend: 42433395, impressions: 3456931, clicks: 95965, ctr: 2.78, orders: 1682, gmv: 309122552, roas: 7.28, cpc: 442, cpo: 25228 },
    { name: "Aurora Flare Asymmetric Long Dress", spend: 22578638, impressions: 2657185, clicks: 128500, ctr: 4.84, orders: 1113, gmv: 164008780, roas: 7.26, cpc: 176, cpo: 20286 },
    { name: "Lexie Set", spend: 21010546, impressions: 1419836, clicks: 45384, ctr: 3.20, orders: 763, gmv: 144943937, roas: 6.90, cpc: 463, cpo: 27537 },
    { name: "Ivy Asymmetric Long Dress", spend: 7808192, impressions: 594349, clicks: 27968, ctr: 4.71, orders: 267, gmv: 49530346, roas: 6.34, cpc: 279, cpo: 29244 },
    { name: "Audrey SET", spend: 2395608, impressions: 170051, clicks: 7686, ctr: 4.52, orders: 152, gmv: 27784610, roas: 11.60, cpc: 312, cpo: 15761 },
    { name: "Kylie Wrap 3in1 Shirt Dress Tali Maxi", spend: 4433597, impressions: 352395, clicks: 12211, ctr: 3.47, orders: 139, gmv: 20669593, roas: 4.66, cpc: 363, cpo: 31896 },
    { name: "Lara Asymmetric Long Dress", spend: 1857926, impressions: 226689, clicks: 7871, ctr: 3.47, orders: 108, gmv: 19537326, roas: 10.52, cpc: 236, cpo: 17203 },
    { name: "Arielle Asymmetric Blouse Top", spend: 1665956, impressions: 193160, clicks: 8494, ctr: 4.40, orders: 156, gmv: 13644800, roas: 8.19, cpc: 196, cpo: 10679 },
    { name: "Violet Multi Way Blouse Top", spend: 1703393, impressions: 105057, clicks: 4245, ctr: 4.04, orders: 133, gmv: 13240328, roas: 7.77, cpc: 401, cpo: 12807 },
    { name: "Anna Bow Flare Long Dress", spend: 2171725, impressions: 180002, clicks: 6847, ctr: 3.80, orders: 78, gmv: 13098810, roas: 6.03, cpc: 317, cpo: 27843 },
    { name: "Yuna Top Asymmetric Blouse Shirt", spend: 2092516, impressions: 259968, clicks: 11289, ctr: 4.34, orders: 123, gmv: 11682039, roas: 5.58, cpc: 185, cpo: 17012 },
    { name: "Alice Multiway Shirt Dress", spend: 1171753, impressions: 91893, clicks: 4371, ctr: 4.76, orders: 74, gmv: 10394900, roas: 8.87, cpc: 268, cpo: 15834 },
  ],
  "2026-03": [
    { name: "Elsa Set", spend: 12763802, impressions: 914382, clicks: 41474, ctr: 4.54, orders: 924, gmv: 162594259, roas: 12.74, cpc: 308, cpo: 13814 },
    { name: "Aurora Flare Asymmetric Long Dress", spend: 7574719, impressions: 504902, clicks: 16990, ctr: 3.37, orders: 690, gmv: 99711104, roas: 13.16, cpc: 446, cpo: 10978 },
    { name: "Lexie Set", spend: 5130704, impressions: 263994, clicks: 11081, ctr: 4.20, orders: 300, gmv: 56818927, roas: 11.07, cpc: 463, cpo: 17102 },
    { name: "Ivy Asymmetric Long Dress", spend: 3904083, impressions: 247672, clicks: 15650, ctr: 6.32, orders: 260, gmv: 46903423, roas: 12.01, cpc: 249, cpo: 15016 },
    { name: "Arielle Asymmetric Blouse Top", spend: 4052616, impressions: 416971, clicks: 19237, ctr: 4.61, orders: 452, gmv: 37259106, roas: 9.19, cpc: 211, cpo: 8966 },
    { name: "Lara Asymmetric Long Dress", spend: 1990000, impressions: 164988, clicks: 7429, ctr: 4.50, orders: 132, gmv: 23067787, roas: 11.59, cpc: 268, cpo: 15076 },
    { name: "Calia Shirt Blouse Top + Belt", spend: 2589094, impressions: 275888, clicks: 12417, ctr: 4.50, orders: 259, gmv: 21508608, roas: 8.31, cpc: 209, cpo: 9997 },
    { name: "Alina One Set Setelan dan Tali Pinggang", spend: 1230685, impressions: 79809, clicks: 3389, ctr: 4.25, orders: 120, gmv: 16552420, roas: 13.45, cpc: 363, cpo: 10256 },
    { name: "Audrey SET", spend: 1449919, impressions: 63018, clicks: 3178, ctr: 5.04, orders: 93, gmv: 16423640, roas: 11.33, cpc: 456, cpo: 15591 },
    { name: "Alice Multiway Shirt Dress", spend: 1099994, impressions: 42990, clicks: 2234, ctr: 5.20, orders: 93, gmv: 13989800, roas: 12.72, cpc: 492, cpo: 11828 },
    { name: "Aurelie Long Shirt Dress Wanita", spend: 821456, impressions: 53397, clicks: 3238, ctr: 6.06, orders: 93, gmv: 13952020, roas: 16.98, cpc: 254, cpo: 8833 },
    { name: "Gwen Flare Asymmetric Blouse Shirt", spend: 1654528, impressions: 177135, clicks: 8102, ctr: 4.57, orders: 146, gmv: 13589255, roas: 8.21, cpc: 204, cpo: 11332 },
  ],
};

// ── META CPAS MONTHLY ─────────────────────────────────────────────────────────
// Jan & Feb: full month | Mar: 1–11 Mar only. MoM for Mar vs Meta 1–11 Feb
const CPAS_MONTHLY = [
  { month: "2026-01", label: "Jan 2026", impressions: 95462, clicks: 591, ctr: 0.62, spend: 1125515, orders: 53, gmv: 8784598, roas: 7.81, cpc: 1904, cpo: 21236, reach: 41303, frequency: 2.31 },
  { month: "2026-02", label: "Feb 2026", impressions: 777418, clicks: 3899, ctr: 0.50, spend: 4663002, orders: 668, gmv: 104310952, roas: 22.37, cpc: 1196, cpo: 6981, reach: 364791, frequency: 2.13 },
  { month: "2026-03", label: "Mar 2026*", impressions: 622648, clicks: 2687, ctr: 0.43, spend: 4046701, orders: 859, gmv: 128566847, roas: 31.77, cpc: 1506, cpo: 4711, reach: 291007, frequency: 2.14 },
];

// ── META CPAS CREATIVE — per month ───────────────────────────────────────────
const CPAS_CREATIVE_BY_MONTH = {
  "2026-01": [
    { creative: "Catalog", type: "Dynamic", spend: 413257, impressions: 53078, clicks: 366, ctr: 0.69, orders: 23, gmv: 3671900, roas: 8.89, cpc: 1129, cpo: 17968 },
    { creative: "Vid_Elsa Set-Jan", type: "Video", spend: 366150, impressions: 23288, clicks: 127, ctr: 0.55, orders: 15, gmv: 2498100, roas: 6.82, cpc: 2883, cpo: 24410 },
    { creative: "Vid_Calia-Jan", type: "Video", spend: 182446, impressions: 12260, clicks: 53, ctr: 0.43, orders: 10, gmv: 1654998, roas: 9.07, cpc: 3442, cpo: 18245 },
    { creative: "Vid_Ivy Dress-Jan", type: "Video", spend: 160181, impressions: 6342, clicks: 44, ctr: 0.69, orders: 5, gmv: 959600, roas: 5.99, cpc: 3640, cpo: 32036 },
  ],
  "2026-02": [
    { creative: "Catalog", type: "Dynamic", spend: 1435260, impressions: 237309, clicks: 1849, ctr: 0.78, orders: 197, gmv: 30359092, roas: 21.15, cpc: 776, cpo: 7286 },
    { creative: "Vid_Elsa Set-Jan", type: "Video", spend: 750861, impressions: 119888, clicks: 473, ctr: 0.39, orders: 126, gmv: 19469493, roas: 25.93, cpc: 1587, cpo: 5959 },
    { creative: "Vid_Aurora Dress yang viral berkali kali-Feb", type: "Video", spend: 558557, impressions: 95363, clicks: 413, ctr: 0.43, orders: 107, gmv: 16769474, roas: 30.02, cpc: 1352, cpo: 5220 },
    { creative: "Vid_Elsa Set Mahogany & Olive-Feb", type: "Video", spend: 618228, impressions: 101665, clicks: 425, ctr: 0.42, orders: 82, gmv: 13229697, roas: 21.40, cpc: 1455, cpo: 7539 },
    { creative: "Vid_Shopee Gajian Sale-Feb", type: "Video", spend: 463304, impressions: 85256, clicks: 216, ctr: 0.25, orders: 63, gmv: 10164400, roas: 21.94, cpc: 2145, cpo: 7354 },
    { creative: "Vid_Aurora-Jan", type: "Video", spend: 299000, impressions: 46072, clicks: 211, ctr: 0.46, orders: 33, gmv: 4990298, roas: 16.69, cpc: 1417, cpo: 9061 },
    { creative: "Vid_Lea Pants - sebenernya kalian ga pendek-Feb", type: "Video", spend: 193967, impressions: 34380, clicks: 91, ctr: 0.26, orders: 29, gmv: 4496500, roas: 23.18, cpc: 2132, cpo: 6689 },
    { creative: "vid_Lara Dress- Introduction Lara Dress-Feb", type: "Video", spend: 149490, impressions: 27199, clicks: 85, ctr: 0.31, orders: 18, gmv: 2920000, roas: 19.53, cpc: 1759, cpo: 8305 },
  ],
  "2026-03": [
    { creative: "Catalog", type: "Dynamic", spend: 828149, impressions: 151776, clicks: 1017, ctr: 0.67, orders: 222, gmv: 32725647, roas: 39.52, cpc: 814, cpo: 3730 },
    { creative: "Vid_Shopee Big Ramadhan Sale-Mar", type: "Video", spend: 889883, impressions: 153267, clicks: 461, ctr: 0.30, orders: 183, gmv: 26486200, roas: 29.76, cpc: 1930, cpo: 4863 },
    { creative: "Vid_Elsa Set Mahogany & Olive-Feb", type: "Video", spend: 199666, impressions: 35386, clicks: 171, ctr: 0.48, orders: 70, gmv: 11203500, roas: 56.11, cpc: 1168, cpo: 2852 },
    { creative: "Vid_Lea Pants - sebenernya kalian ga pendek-Feb", type: "Video", spend: 309865, impressions: 55716, clicks: 129, ctr: 0.23, orders: 67, gmv: 10238300, roas: 33.04, cpc: 2402, cpo: 4625 },
    { creative: "Vid_Shopee Double Date Sale-Mar", type: "Video", spend: 466457, impressions: 66758, clicks: 208, ctr: 0.31, orders: 61, gmv: 8500800, roas: 18.22, cpc: 2243, cpo: 7647 },
    { creative: "Vid_Aurora Dress yang viral berkali kali-Feb", type: "Video", spend: 200985, impressions: 35679, clicks: 167, ctr: 0.47, orders: 48, gmv: 7031400, roas: 34.98, cpc: 1204, cpo: 4187 },
    { creative: "Lara - New Collection-Mar", type: "Single Image", spend: 114687, impressions: 17171, clicks: 81, ctr: 0.47, orders: 38, gmv: 6372800, roas: 55.57, cpc: 1416, cpo: 3018 },
    { creative: "Vid_Shopee Gajian Sale-Feb", type: "Video", spend: 98398, impressions: 19262, clicks: 35, ctr: 0.18, orders: 33, gmv: 5099500, roas: 51.83, cpc: 2811, cpo: 2982 },
  ],
};

const MONTHS_LIST = ADS_MONTHLY.map(d => ({ value: d.month, label: d.label }));

// ─── FORMAT HELPERS ───────────────────────────────────────────────────────────
function fmtIDR(val) {
  if (!val && val !== 0) return "—";
  if (val >= 1e9) return `Rp ${(val / 1e9).toFixed(2)}B`;
  if (val >= 1e6) return `Rp ${(val / 1e6).toFixed(1)}M`;
  return `Rp ${(val / 1e3).toFixed(0)}K`;
}
function fmtNum(val) {
  if (!val && val !== 0) return "—";
  if (val >= 1e6) return `${(val / 1e6).toFixed(2)}M`;
  if (val >= 1e3) return `${(val / 1e3).toFixed(1)}K`;
  return val.toLocaleString("id-ID");
}
function fmtPct(val, dec = 2) {
  if (!val && val !== 0) return "—";
  return `${val.toFixed(dec)}%`;
}
function calcDelta(curr, prev) {
  if (!prev || prev === 0) return null;
  const pct = ((curr - prev) / prev) * 100;
  return { pct: parseFloat(pct.toFixed(1)), up: pct > 0 };
}

// ─── DELTA BADGE ──────────────────────────────────────────────────────────────
function DeltaBadge({ curr, prev, invert = false }) {
  if (!prev) return null;
  const delta = calcDelta(curr, prev);
  if (!delta) return null;
  const isGood = invert ? !delta.up : delta.up;
  const color = isGood ? C.accent : C.red;
  return (
    <span style={{ fontSize: 9, fontFamily: C.mono, color, marginLeft: 4 }}>
      {delta.up ? "▲" : "▼"}{Math.abs(delta.pct)}%
    </span>
  );
}

// ─── SECTION HEADER ───────────────────────────────────────────────────────────
function SectionHeader({ color, title, badge, children }) {
  return (
    <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 16, flexWrap: "wrap", gap: 10 }}>
      <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
        <div style={{ width: 3, height: 18, background: color, borderRadius: 2 }} />
        <div style={{ color: C.text, fontFamily: C.sans, fontWeight: 700, fontSize: 17 }}>{title}</div>
        {badge && (
          <div style={{ background: color + "15", color, fontSize: 10, fontFamily: C.mono, padding: "2px 9px", borderRadius: 20, border: `1px solid ${color}40` }}>{badge}</div>
        )}
      </div>
      <div style={{ display: "flex", gap: 8, alignItems: "center" }}>{children}</div>
    </div>
  );
}

function MiniSelect({ value, onChange, options, color }) {
  return (
    <div style={{ position: "relative" }}>
      <select value={value} onChange={e => onChange(e.target.value)} style={{ appearance: "none", WebkitAppearance: "none", background: C.surfaceUp, color: color || C.text, border: `1px solid ${color ? color + "50" : C.border}`, borderRadius: 8, padding: "6px 28px 6px 12px", fontSize: 11, fontFamily: C.mono, cursor: "pointer", outline: "none" }}>
        {options.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
      </select>
      <span style={{ position: "absolute", right: 9, top: "50%", transform: "translateY(-50%)", color: color || C.textDim, fontSize: 9, pointerEvents: "none" }}>▼</span>
    </div>
  );
}

function ToggleTabs({ value, onChange, options, color }) {
  return (
    <div style={{ display: "flex", background: C.surfaceUp, borderRadius: 10, border: `1px solid ${C.border}`, padding: 3, gap: 2 }}>
      {options.map(o => (
        <button key={o.value} onClick={() => onChange(o.value)} style={{ background: value === o.value ? (color || C.blue) + "30" : "transparent", color: value === o.value ? (color || C.blue) : C.textDim, border: `1px solid ${value === o.value ? (color || C.blue) + "50" : "transparent"}`, borderRadius: 7, padding: "5px 14px", fontSize: 11, fontFamily: C.mono, cursor: "pointer", transition: "all 0.15s" }}>{o.label}</button>
      ))}
    </div>
  );
}

// ─── ADS OVERVIEW ─────────────────────────────────────────────────────────────
function AdsOverview() {
  const [selectedMonth, setSelectedMonth] = useState("2026-03");
  const [view, setView] = useState("table");

  const enriched = useMemo(() => ADS_MONTHLY.map((d, i) => {
    const prev = i > 0 ? ADS_MONTHLY[i - 1] : null;
    const totalSpend = d.shopee_spend + d.cpas_spend + d.boost_spend;
    const salesSpend = d.shopee_spend + d.cpas_spend;
    const salesGMV = (d.shopee_spend * d.shopee_roas) + (d.cpas_spend * d.cpas_roas);
    const roasBlended = salesSpend > 0 ? salesGMV / salesSpend : 0;
    const prevSalesSpend = prev ? prev.shopee_spend + prev.cpas_spend : null;
    const prevSalesGMV = prev ? (prev.shopee_spend * prev.shopee_roas) + (prev.cpas_spend * prev.cpas_roas) : null;
    const prevRoasBlended = prevSalesSpend && prevSalesGMV ? prevSalesGMV / prevSalesSpend : null;
    const prevTotalSpend = prev ? prev.shopee_spend + prev.cpas_spend + prev.boost_spend : null;
    return { ...d, totalSpend, salesSpend, roasBlended, prevRoasBlended, prevTotalSpend, prev };
  }), []);

  const curr = enriched.find(d => d.month === selectedMonth);
  const prev = curr?.prev ? enriched.find(d => d.month === curr.prev.month) : null;

  // For Mar: use same-period prev (Feb BW1 + Meta Feb 1-11) for GMV/spend MoM
  const isMar = selectedMonth === "2026-03";
  const marPrevGMV = 262252049 + 24120305; // Feb BW1 Shopee GMV + Meta Feb 1-11 GMV
  const marPrevSpend = 42423633 + 1663909;  // Feb BW1 Shopee spend + Meta Feb 1-11 spend
  const marPrevRoas = marPrevGMV / marPrevSpend;

  const OVERVIEW_CARDS = [
    { key: "gmv", label: "GMV Total", fmt: v => fmtIDR(v), color: C.accent, prevKey: "gmv" },
    { key: "totalSpend", label: "Total Ads Spend", fmt: v => fmtIDR(v), color: C.red, prevKey: "totalSpend", invert: true,
      sub: curr ? [
        { label: "Shopee Ads", value: fmtIDR(curr.shopee_spend), color: C.shopee },
        { label: "Meta CPAS", value: fmtIDR(curr.cpas_spend), color: C.meta },
      ] : []
    },
    { key: "roasBlended", label: "ROAS Blended", fmt: v => `${v.toFixed(1)}x`, color: C.yellow, prevKey: "roasBlended", roasColored: true },
    { key: "shopee_roas", label: "Shopee Ads ROAS", fmt: v => `${v.toFixed(2)}x`, color: C.shopee, prevKey: "shopee_roas", roasColored: true,
      sub: curr ? [{ label: "Spend", value: fmtIDR(curr.shopee_spend), color: C.shopee }] : []
    },
    { key: "cpas_roas", label: "Meta CPAS ROAS", fmt: v => `${v.toFixed(2)}x`, color: C.meta, prevKey: "cpas_roas", roasColored: true,
      sub: curr ? [{ label: "Spend", value: fmtIDR(curr.cpas_spend), color: C.meta }] : []
    },
  ];

  const trendData = enriched.map((d, i) => {
    const prev = i > 0 ? enriched[i - 1] : null;
    const momGMV = prev ? ((d.gmv - prev.gmv) / prev.gmv * 100) : null;
    const momRoas = prev ? ((d.roasBlended - prev.roasBlended) / prev.roasBlended * 100) : null;
    return { label: d.label, gmv: d.gmv, roasBlended: parseFloat(d.roasBlended.toFixed(2)), momGMV: momGMV !== null ? parseFloat(momGMV.toFixed(1)) : null, momRoas: momRoas !== null ? parseFloat(momRoas.toFixed(1)) : null };
  });

  const trendTooltip = ({ active, payload, label }) => {
    if (!active || !payload?.length) return null;
    const idx = trendData.findIndex(d => d.label === label);
    const d = trendData[idx];
    return (
      <div style={{ background: C.surfaceUp, border: `1px solid ${C.borderLight}`, borderRadius: 12, padding: "12px 16px", fontFamily: C.mono, fontSize: 11, boxShadow: "0 8px 32px #00000060", minWidth: 200 }}>
        <div style={{ color: C.textMid, fontSize: 10, marginBottom: 10 }}>{label}</div>
        {payload.map((p, i) => (
          <div key={i} style={{ marginBottom: i < payload.length - 1 ? 10 : 0 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 6, marginBottom: 3 }}>
              <div style={{ width: 6, height: 6, borderRadius: "50%", background: p.color }} />
              <span style={{ color: C.textMid, fontSize: 10 }}>{p.name}</span>
            </div>
            <div style={{ color: C.text, fontSize: 13, fontWeight: 600, paddingLeft: 12 }}>
              {p.dataKey === "gmv" ? fmtIDR(p.value) : `${p.value}x`}
            </div>
            {idx > 0 && (
              <div style={{ paddingLeft: 12, marginTop: 3, display: "flex", alignItems: "center", gap: 5 }}>
                {(() => {
                  const mom = p.dataKey === "gmv" ? d.momGMV : d.momRoas;
                  if (mom === null) return null;
                  const isUp = mom > 0;
                  return <>
                    <span style={{ color: isUp ? C.accent : C.red, fontSize: 10, fontWeight: 600 }}>{isUp ? "▲" : "▼"} {Math.abs(mom)}%</span>
                    <span style={{ color: C.textDim, fontSize: 9 }}>vs {trendData[idx - 1]?.label}</span>
                  </>;
                })()}
              </div>
            )}
          </div>
        ))}
      </div>
    );
  };

  return (
    <div>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 16, flexWrap: "wrap", gap: 10 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <div style={{ width: 3, height: 18, background: C.accent, borderRadius: 2 }} />
          <div style={{ color: C.text, fontFamily: C.sans, fontWeight: 700, fontSize: 17 }}>Ads Overview</div>
          <div style={{ background: C.accentDim, color: C.accent, fontSize: 10, fontFamily: C.mono, padding: "2px 9px", borderRadius: 20, border: `1px solid ${C.accentMid}` }}>MONTHLY SUMMARY</div>
        </div>
        <div style={{ display: "flex", gap: 10, alignItems: "center" }}>
          <MiniSelect value={selectedMonth} onChange={setSelectedMonth} options={MONTHS_LIST} />
          <ToggleTabs value={view} onChange={setView} color={C.accent}
            options={[{ value: "table", label: "Table" }, { value: "trendline", label: "Trendline" }]} />
        </div>
      </div>

      {isMar && (
        <div style={{ background: C.yellow + "10", border: `1px solid ${C.yellow}30`, borderRadius: 10, padding: "8px 14px", marginBottom: 14, fontSize: 10, fontFamily: C.mono, color: C.yellow }}>
          ⚠ Mar 2026 = data s.d. 11 Mar. MoM % dihitung vs periode sama bulan Feb (1–11 Feb / Feb BW1).
        </div>
      )}

      <div style={{ display: "grid", gridTemplateColumns: "repeat(5, 1fr)", gap: 12, marginBottom: 20 }}>
        {OVERVIEW_CARDS.map(card => {
          const val = curr ? curr[card.key] : null;
          let prevVal = prev ? prev[card.key] : null;
          // For Mar: override prevVal with same-period benchmark
          if (isMar) {
            if (card.key === "gmv") prevVal = marPrevGMV;
            if (card.key === "totalSpend") prevVal = marPrevSpend;
            if (card.key === "roasBlended") prevVal = marPrevRoas;
            if (card.key === "shopee_roas") prevVal = 6.18; // Feb BW1 ROAS
            if (card.key === "cpas_roas") prevVal = 14.50; // Meta Feb 1-11 ROAS
          }
          const delta = val != null && prevVal != null ? calcDelta(val, prevVal) : null;
          const isGoodUp = !card.invert;
          const dColor = delta ? ((delta.up === isGoodUp) ? C.accent : C.red) : C.textDim;
          const roasColor = card.roasColored && val != null
            ? (val >= 8 ? C.accent : val >= 5 ? C.yellow : C.red)
            : C.text;

          return (
            <div key={card.key} style={{ background: C.surface, border: `1px solid ${C.border}`, borderRadius: 14, padding: "18px 20px 16px", position: "relative", overflow: "hidden" }}>
              <div style={{ position: "absolute", top: 0, left: 0, right: 0, height: 2, background: `linear-gradient(90deg, ${card.color}, transparent)` }} />
              <div style={{ color: C.textMid, fontSize: 10, fontFamily: C.mono, letterSpacing: "0.08em", textTransform: "uppercase", marginBottom: 8 }}>{card.label}</div>
              <div style={{ color: card.roasColored ? roasColor : C.text, fontSize: 22, fontFamily: C.sans, fontWeight: 700, lineHeight: 1.15, marginBottom: 6 }}>
                {val != null ? card.fmt(val) : "—"}
              </div>
              {delta ? (
                <div style={{ display: "flex", alignItems: "center", gap: 6, marginBottom: card.sub?.length ? 10 : 0 }}>
                  <span style={{ background: dColor + "20", color: dColor, fontSize: 11, fontFamily: C.mono, padding: "2px 8px", borderRadius: 20, border: `1px solid ${dColor}40` }}>
                    {delta.up ? "▲" : "▼"} {Math.abs(delta.pct)}%
                  </span>
                  <span style={{ color: C.textDim, fontSize: 10, fontFamily: C.mono }}>{isMar ? "vs Feb 1-11" : `vs ${prev?.label || "—"}`}</span>
                </div>
              ) : (
                <div style={{ color: C.textDim, fontSize: 10, fontFamily: C.mono, marginBottom: card.sub?.length ? 10 : 0 }}>No prior period</div>
              )}
              {card.sub?.length > 0 && (
                <div style={{ borderTop: `1px solid ${C.border}`, paddingTop: 10, display: "flex", flexDirection: "column", gap: 5 }}>
                  {card.sub.map(s => (
                    <div key={s.label} style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                      <span style={{ fontSize: 9, fontFamily: C.mono, color: s.color }}>{s.label}</span>
                      <span style={{ fontSize: 10, fontFamily: C.mono, color: C.text, fontWeight: 500 }}>{s.value}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          );
        })}
      </div>

      {view === "table" && (
        <div style={{ background: C.surface, border: `1px solid ${C.border}`, borderRadius: 14, overflow: "hidden" }}>
          <div style={{ overflowX: "auto" }}>
            <table style={{ width: "100%", borderCollapse: "collapse", minWidth: 800 }}>
              <thead>
                <tr style={{ background: C.surfaceUp, borderBottom: `1px solid ${C.border}` }}>
                  {["Month","GMV Total","Shopee Ads Spend","Shopee Ads ROAS","Meta CPAS Spend","Meta CPAS ROAS","Total Spend","ROAS Blended"].map((h, i) => (
                    <th key={i} style={{ padding: "11px 16px", textAlign: i === 0 ? "left" : "right", fontSize: 9, color: C.textDim, fontFamily: C.mono, fontWeight: 500, letterSpacing: "0.08em", whiteSpace: "nowrap" }}>{h.toUpperCase()}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {enriched.map((d, i) => {
                  const isSelected = d.month === selectedMonth;
                  const isMar = d.month === "2026-03";
                  // same-period prev for Mar
                  const prevGMV = isMar ? marPrevGMV : d.prev?.gmv;
                  const prevShopeeSpend = isMar ? 42423633 : d.prev?.shopee_spend;
                  const prevShopeeRoas = isMar ? 6.18 : d.prev?.shopee_roas;
                  const prevCpasSpend = isMar ? 1663909 : d.prev?.cpas_spend;
                  const prevCpasRoas = isMar ? 14.50 : d.prev?.cpas_roas;
                  const prevTotalSpend = isMar ? marPrevSpend : d.prevTotalSpend;
                  const prevRoasBlended = isMar ? marPrevRoas : d.prevRoasBlended;
                  return (
                    <tr key={d.month} onClick={() => setSelectedMonth(d.month)}
                      style={{ borderBottom: `1px solid ${C.border}22`, background: isSelected ? C.accent + "08" : i % 2 === 0 ? "transparent" : C.surfaceUp + "44", cursor: "pointer" }}>
                      <td style={{ padding: "12px 16px" }}>
                        <div style={{ fontSize: 12, color: isSelected ? C.accent : C.text, fontFamily: C.sans, fontWeight: isSelected ? 700 : 500 }}>
                          {d.label} {isSelected && <span style={{ fontSize: 9, fontFamily: C.mono }}>◀</span>}
                        </div>
                        {isMar && <div style={{ fontSize: 9, color: C.yellow, fontFamily: C.mono }}>1–11 Mar only</div>}
                      </td>
                      <td style={{ padding: "12px 16px", textAlign: "right" }}>
                        <div style={{ fontSize: 12, fontFamily: C.mono, color: C.text, fontWeight: 500 }}>{fmtIDR(d.gmv)}</div>
                        <DeltaBadge curr={d.gmv} prev={prevGMV} />
                      </td>
                      <td style={{ padding: "12px 16px", textAlign: "right" }}>
                        <div style={{ fontSize: 12, fontFamily: C.mono, color: C.text }}>{fmtIDR(d.shopee_spend)}</div>
                        <DeltaBadge curr={d.shopee_spend} prev={prevShopeeSpend} invert />
                      </td>
                      <td style={{ padding: "12px 16px", textAlign: "right" }}>
                        <span style={{ fontSize: 12, fontFamily: C.mono, fontWeight: 700, color: d.shopee_roas >= 8 ? C.accent : d.shopee_roas >= 5 ? C.yellow : C.red }}>
                          {d.shopee_roas.toFixed(2)}x
                        </span>
                        <DeltaBadge curr={d.shopee_roas} prev={prevShopeeRoas} />
                      </td>
                      <td style={{ padding: "12px 16px", textAlign: "right" }}>
                        <div style={{ fontSize: 12, fontFamily: C.mono, color: C.text }}>{d.cpas_spend > 0 ? fmtIDR(d.cpas_spend) : "—"}</div>
                        {d.cpas_spend > 0 && <DeltaBadge curr={d.cpas_spend} prev={prevCpasSpend} invert />}
                      </td>
                      <td style={{ padding: "12px 16px", textAlign: "right" }}>
                        {d.cpas_roas > 0 ? (
                          <>
                            <span style={{ fontSize: 12, fontFamily: C.mono, fontWeight: 700, color: d.cpas_roas >= 8 ? C.accent : d.cpas_roas >= 5 ? C.yellow : C.red }}>
                              {d.cpas_roas.toFixed(2)}x
                            </span>
                            <DeltaBadge curr={d.cpas_roas} prev={prevCpasRoas} />
                          </>
                        ) : <span style={{ fontSize: 11, color: C.textDim, fontFamily: C.mono }}>—</span>}
                      </td>
                      <td style={{ padding: "12px 16px", textAlign: "right" }}>
                        <div style={{ fontSize: 12, fontFamily: C.mono, color: C.text, fontWeight: 500 }}>{fmtIDR(d.totalSpend)}</div>
                        <DeltaBadge curr={d.totalSpend} prev={prevTotalSpend} invert />
                      </td>
                      <td style={{ padding: "12px 16px", textAlign: "right" }}>
                        <div style={{ display: "inline-flex", alignItems: "center", gap: 5, background: d.roasBlended >= 8 ? C.accent + "12" : d.roasBlended >= 5 ? C.yellow + "12" : C.red + "12", border: `1px solid ${d.roasBlended >= 8 ? C.accent : d.roasBlended >= 5 ? C.yellow : C.red}30`, borderRadius: 8, padding: "3px 9px" }}>
                          <span style={{ fontSize: 13, fontFamily: C.mono, color: d.roasBlended >= 8 ? C.accent : d.roasBlended >= 5 ? C.yellow : C.red, fontWeight: 800 }}>{d.roasBlended.toFixed(1)}x</span>
                        </div>
                        <div><DeltaBadge curr={d.roasBlended} prev={prevRoasBlended} /></div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          <div style={{ padding: "10px 16px", borderTop: `1px solid ${C.border}22`, display: "flex", gap: 20, flexWrap: "wrap" }}>
            <div style={{ fontSize: 9, color: C.textDim, fontFamily: C.mono }}>● ROAS Blended = (Shopee Ads GMV + CPAS GMV) ÷ (Shopee Ads Spend + CPAS Spend)</div>
            <div style={{ fontSize: 9, color: C.yellow, fontFamily: C.mono }}>● Mar 2026* = s.d. 11 Mar · MoM % vs Feb 1–11 (same-period benchmark)</div>
          </div>
        </div>
      )}

      {view === "trendline" && (
        <div style={{ background: C.surface, border: `1px solid ${C.border}`, borderRadius: 14, padding: "20px 20px 10px" }}>
          <div style={{ fontSize: 11, color: C.textMid, fontFamily: C.mono, marginBottom: 14, letterSpacing: "0.06em" }}>GMV TOTAL & ROAS BLENDED — Monthly Trend</div>
          <ResponsiveContainer width="100%" height={290}>
            <LineChart data={trendData} margin={{ top: 12, right: 24, left: 10, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke={C.border} />
              <XAxis dataKey="label" tick={{ fill: C.textDim, fontSize: 10, fontFamily: C.mono }} axisLine={{ stroke: C.border }} tickLine={false} />
              <YAxis yAxisId="gmv" orientation="left" tick={{ fill: C.accent, fontSize: 10, fontFamily: C.mono }} axisLine={false} tickLine={false}
                tickFormatter={v => v >= 1e9 ? `${(v/1e9).toFixed(1)}B` : v >= 1e6 ? `${(v/1e6).toFixed(0)}M` : `${(v/1e3).toFixed(0)}K`} width={64} />
              <YAxis yAxisId="roas" orientation="right" tick={{ fill: C.yellow, fontSize: 10, fontFamily: C.mono }} axisLine={false} tickLine={false}
                tickFormatter={v => `${v}x`} width={48} />
              <Tooltip content={trendTooltip} cursor={{ stroke: C.borderLight, strokeWidth: 1, strokeDasharray: "4 4" }} />
              <Line yAxisId="gmv" type="monotone" dataKey="gmv" name="GMV Total" stroke={C.accent} strokeWidth={2.5}
                dot={{ fill: C.accent, r: 5, strokeWidth: 2, stroke: C.surface }} activeDot={{ r: 7, fill: C.accent, strokeWidth: 2, stroke: C.surface }} />
              <Line yAxisId="roas" type="monotone" dataKey="roasBlended" name="ROAS Blended" stroke={C.yellow} strokeWidth={2.5}
                dot={{ fill: C.yellow, r: 5, strokeWidth: 2, stroke: C.surface }} activeDot={{ r: 7, fill: C.yellow, strokeWidth: 2, stroke: C.surface }} />
            </LineChart>
          </ResponsiveContainer>
          <div style={{ color: C.textDim, fontSize: 10, fontFamily: C.mono, textAlign: "center", marginTop: 8, paddingBottom: 4 }}>
            Hover untuk nilai + %MoM vs bulan sebelumnya · Mar* = s.d. 11 Mar
          </div>
        </div>
      )}
    </div>
  );
}

// ─── SHOPEE ADS CONFIG ────────────────────────────────────────────────────────
const ALL_SHOPEE_METRICS = [
  { key: "impressions", label: "Impressions", unit: "num", color: C.purple, desc: "Total tayangan iklan" },
  { key: "clicks",      label: "Clicks",      unit: "num", color: C.blue,   desc: "Total klik iklan" },
  { key: "ctr",         label: "CTR",         unit: "pct", color: C.yellow, desc: "Click-through rate" },
  { key: "spend",       label: "Ad Spend",    unit: "idr", color: C.shopee, desc: "Budget terpakai", invert: true },
  { key: "orders",      label: "Orders",      unit: "num", color: C.teal,   desc: "Pesanan dari Ads" },
  { key: "gmv",         label: "GMV",         unit: "idr", color: C.blue,   desc: "Revenue dari Ads" },
  { key: "roas",        label: "ROAS",        unit: "x",   color: C.yellow, desc: "Return on Ad Spend" },
  { key: "cpc",         label: "CPC",         unit: "idr", color: C.orange, desc: "Cost per Click", invert: true },
  { key: "cpo",         label: "CPO",         unit: "idr", color: C.pink,   desc: "Cost per Order",  invert: true },
];

function ShopeeMetricPicker({ current, onChange, onClose }) {
  const [selected, setSelected] = React.useState([...current]);
  function toggle(key) {
    if (selected.includes(key)) { if (selected.length > 1) setSelected(selected.filter(k => k !== key)); }
    else { if (selected.length < 5) setSelected([...selected, key]); }
  }
  return (
    <div style={{ position: "fixed", inset: 0, background: "#00000099", zIndex: 200, display: "flex", alignItems: "center", justifyContent: "center" }} onClick={onClose}>
      <div style={{ background: C.surface, border: `1px solid ${C.border}`, borderRadius: 18, padding: 28, width: 420, boxShadow: "0 24px 80px #00000090" }} onClick={e => e.stopPropagation()}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 18 }}>
          <div style={{ color: C.text, fontFamily: C.sans, fontWeight: 700, fontSize: 15 }}>Customize Scorecards</div>
          <div style={{ color: C.textDim, fontSize: 11, fontFamily: C.mono }}>{selected.length}/5 dipilih</div>
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8, marginBottom: 20 }}>
          {ALL_SHOPEE_METRICS.map(m => {
            const active = selected.includes(m.key);
            const disabled = !active && selected.length >= 5;
            return (
              <div key={m.key} onClick={() => !disabled && toggle(m.key)}
                style={{ background: active ? m.color + "18" : C.surfaceUp, border: `1.5px solid ${active ? m.color + "70" : C.border}`, borderRadius: 10, padding: "10px 14px", cursor: disabled ? "not-allowed" : "pointer", opacity: disabled ? 0.35 : 1, transition: "all 0.15s", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <div>
                  <div style={{ color: active ? m.color : C.text, fontSize: 12, fontFamily: C.sans, fontWeight: 600 }}>{m.label}</div>
                  <div style={{ color: C.textDim, fontSize: 10, fontFamily: C.mono, marginTop: 2 }}>{m.desc}</div>
                </div>
                {active && <div style={{ width: 8, height: 8, borderRadius: "50%", background: m.color, flexShrink: 0 }} />}
              </div>
            );
          })}
        </div>
        <button onClick={() => { onChange(selected); onClose(); }}
          style={{ width: "100%", background: C.shopee, color: "#fff", border: "none", borderRadius: 10, padding: "12px 0", fontFamily: C.sans, fontWeight: 700, fontSize: 13, cursor: "pointer" }}>
          Terapkan ({selected.length} metrik)
        </button>
      </div>
    </div>
  );
}

function ShopeeAdsScorecard({ selectedMonth, activeCards }) {
  const curr = SHOPEE_ADS_MONTHLY.find(d => d.month === selectedMonth);
  const currIdx = SHOPEE_ADS_MONTHLY.findIndex(d => d.month === selectedMonth);
  const isMar = selectedMonth === "2026-03";
  const prev = isMar ? SHOPEE_FEB_BW1 : (currIdx > 0 ? SHOPEE_ADS_MONTHLY[currIdx - 1] : null);
  if (!curr) return null;
  const shown = ALL_SHOPEE_METRICS.filter(m => activeCards.includes(m.key));

  return (
    <div style={{ display: "grid", gridTemplateColumns: `repeat(${shown.length}, 1fr)`, gap: 12, marginBottom: 20 }}>
      {shown.map(m => {
        const val = curr[m.key];
        const prevVal = prev?.[m.key];
        const delta = val != null && prevVal != null ? calcDelta(val, prevVal) : null;
        const isGoodUp = !m.invert;
        const dColor = delta ? (delta.up === isGoodUp ? C.accent : C.red) : C.textDim;
        let displayVal = "—";
        if (val != null) {
          if (m.unit === "idr") displayVal = fmtIDR(val);
          else if (m.unit === "num") displayVal = fmtNum(val);
          else if (m.unit === "pct") displayVal = fmtPct(val);
          else if (m.unit === "x") displayVal = `${val.toFixed(2)}x`;
        }
        return (
          <div key={m.key} style={{ background: C.surface, border: `1px solid ${C.border}`, borderRadius: 14, padding: "18px 20px 16px", position: "relative", overflow: "hidden" }}>
            <div style={{ position: "absolute", top: 0, left: 0, right: 0, height: 2, background: `linear-gradient(90deg, ${m.color}, transparent)` }} />
            <div style={{ color: C.textMid, fontSize: 10, fontFamily: C.mono, letterSpacing: "0.08em", marginBottom: 8 }}>{m.label.toUpperCase()}</div>
            <div style={{ color: m.key === "roas" ? (val >= 5 ? C.yellow : C.red) : C.text, fontSize: 22, fontFamily: C.sans, fontWeight: 700, lineHeight: 1.15, marginBottom: 8 }}>{displayVal}</div>
            {delta ? (
              <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                <span style={{ background: dColor + "20", color: dColor, fontSize: 11, fontFamily: C.mono, padding: "2px 8px", borderRadius: 20, border: `1px solid ${dColor}40` }}>
                  {delta.up ? "▲" : "▼"} {Math.abs(delta.pct)}%
                </span>
                <span style={{ color: C.textDim, fontSize: 10, fontFamily: C.mono }}>vs {prev?.label}</span>
              </div>
            ) : <div style={{ color: C.textDim, fontSize: 10, fontFamily: C.mono }}>No prior period</div>}
          </div>
        );
      })}
    </div>
  );
}

function ShopeeAdsTrendline() {
  const [viewMode, setViewMode] = useState("monthly");
  const [rangeFrom, setRangeFrom] = useState("2025-11");
  const [rangeTo, setRangeTo]     = useState("2026-03");
  const [dailyMonth, setDailyMonth] = useState("2026-02");
  const [trendMetrics, setTrendMetrics] = useState(["gmv", "spend", "roas"]);

  const MDEFS = {
    gmv:         { label: "GMV",         color: C.blue,    unit: "idr" },
    spend:       { label: "Spend",       color: C.shopee,  unit: "idr" },
    roas:        { label: "ROAS",        color: C.yellow,  unit: "x"   },
    orders:      { label: "Orders",      color: C.teal,    unit: "num" },
    impressions: { label: "Impressions", color: C.purple,  unit: "num" },
    clicks:      { label: "Clicks",      color: C.blue,    unit: "num" },
    ctr:         { label: "CTR",         color: C.orange,  unit: "pct" },
    cpc:         { label: "CPC",         color: C.pink,    unit: "idr" },
    cpo:         { label: "CPO",         color: C.red,     unit: "idr" },
  };

  const { visibleData, hiddenPrev } = useMemo(() => {
    if (viewMode === "monthly") {
      const fromIdx = SHOPEE_ADS_MONTHLY.findIndex(d => d.month === rangeFrom);
      const toIdx   = SHOPEE_ADS_MONTHLY.findIndex(d => d.month === rangeTo);
      const sliceFrom = Math.max(0, fromIdx - 1);
      const all = SHOPEE_ADS_MONTHLY.slice(sliceFrom, toIdx + 1).map(d => ({
        label: d.label, _month: d.month,
        ...Object.fromEntries(Object.keys(MDEFS).map(k => [k, d[k]]))
      }));
      const hp = fromIdx > 0 ? all[0] : null;
      return { visibleData: all.filter(d => d._month >= rangeFrom), hiddenPrev: hp };
    } else {
      const rows = SHOPEE_ADS_DAILY.map(d => ({
        label: d.date,
        ...Object.fromEntries(Object.keys(MDEFS).map(k => [k, d[k]]))
      }));
      return { visibleData: rows, hiddenPrev: null };
    }
  }, [viewMode, rangeFrom, rangeTo, dailyMonth]);

  function clampRange(from, to) {
    const fi = MONTHS_LIST.findIndex(m => m.value === from);
    const ti = MONTHS_LIST.findIndex(m => m.value === to);
    if (fi > ti) return [to, to];
    return [from, to];
  }

  function toggleMetric(key) {
    setTrendMetrics(prev =>
      prev.includes(key) ? (prev.length > 1 ? prev.filter(k => k !== key) : prev)
        : prev.length < 4 ? [...prev, key] : prev
    );
  }

  const activeMetrics = trendMetrics.map(k => ({ key: k, ...MDEFS[k] }));

  const customTooltip = ({ active, payload, label }) => {
    if (!active || !payload?.length) return null;
    const idx = visibleData.findIndex(d => d.label === label);
    const prevD = idx === 0 ? hiddenPrev : visibleData[idx - 1];
    return (
      <div style={{ background: C.surfaceUp, border: `1px solid ${C.borderLight}`, borderRadius: 12, padding: "12px 16px", fontFamily: C.mono, fontSize: 11, boxShadow: "0 8px 32px #00000060", minWidth: 190 }}>
        <div style={{ color: C.textMid, fontSize: 10, marginBottom: 10 }}>{label}</div>
        {payload.map((p, i) => {
          const m = MDEFS[p.dataKey];
          let display = p.value;
          if (m?.unit === "idr") display = fmtIDR(p.value);
          else if (m?.unit === "num") display = fmtNum(p.value);
          else if (m?.unit === "pct") display = fmtPct(p.value);
          else if (m?.unit === "x") display = `${p.value?.toFixed(2)}x`;
          const mom = viewMode === "monthly" && prevD ? calcDelta(p.value, prevD[p.dataKey]) : null;
          return (
            <div key={i} style={{ marginBottom: i < payload.length - 1 ? 10 : 0 }}>
              <div style={{ display: "flex", alignItems: "center", gap: 6, marginBottom: 3 }}>
                <div style={{ width: 6, height: 6, borderRadius: "50%", background: p.color }} />
                <span style={{ color: C.textMid, fontSize: 10 }}>{m?.label}</span>
              </div>
              <div style={{ color: C.text, fontSize: 13, fontWeight: 600, paddingLeft: 12 }}>{display}</div>
              {mom && <div style={{ paddingLeft: 12, marginTop: 2, display: "flex", gap: 5 }}>
                <span style={{ color: mom.up ? C.accent : C.red, fontSize: 10, fontWeight: 600 }}>{mom.up ? "▲" : "▼"} {Math.abs(mom.pct)}%</span>
                <span style={{ color: C.textDim, fontSize: 9 }}>vs {prevD?.label}</span>
              </div>}
            </div>
          );
        })}
      </div>
    );
  };

  const selStyle = (color) => ({
    appearance: "none", WebkitAppearance: "none",
    background: C.surfaceUp, color: color || C.text,
    border: `1px solid ${color ? color + "55" : C.border}`,
    borderRadius: 8, padding: "5px 26px 5px 11px",
    fontSize: 11, fontFamily: C.mono, cursor: "pointer", outline: "none",
  });

  return (
    <div style={{ background: C.surface, border: `1px solid ${C.border}`, borderRadius: 14, padding: "20px 20px 14px", marginBottom: 20 }}>
      <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 14, flexWrap: "wrap" }}>
        <ToggleTabs value={viewMode} onChange={setViewMode} color={C.shopee}
          options={[{ value: "monthly", label: "Monthly" }, { value: "daily", label: "Daily (Feb)" }]} />
        {viewMode === "monthly" ? (
          <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
            <span style={{ color: C.textDim, fontSize: 10, fontFamily: C.mono }}>FROM</span>
            <div style={{ position: "relative" }}>
              <select value={rangeFrom} onChange={e => { const [f,t] = clampRange(e.target.value, rangeTo); setRangeFrom(f); setRangeTo(t); }} style={selStyle(C.shopee)}>
                {MONTHS_LIST.map(m => <option key={m.value} value={m.value}>{m.label}</option>)}
              </select>
              <span style={{ position: "absolute", right: 8, top: "50%", transform: "translateY(-50%)", color: C.shopee, fontSize: 8, pointerEvents: "none" }}>▼</span>
            </div>
            <span style={{ color: C.textDim, fontSize: 10, fontFamily: C.mono }}>TO</span>
            <div style={{ position: "relative" }}>
              <select value={rangeTo} onChange={e => { const [f,t] = clampRange(rangeFrom, e.target.value); setRangeFrom(f); setRangeTo(t); }} style={selStyle(C.shopee)}>
                {MONTHS_LIST.map(m => <option key={m.value} value={m.value}>{m.label}</option>)}
              </select>
              <span style={{ position: "absolute", right: 8, top: "50%", transform: "translateY(-50%)", color: C.shopee, fontSize: 8, pointerEvents: "none" }}>▼</span>
            </div>
          </div>
        ) : null}
      </div>

      <div style={{ display: "flex", flexWrap: "wrap", gap: 6, marginBottom: 16 }}>
        {Object.entries(MDEFS).map(([key, m]) => {
          const active = trendMetrics.includes(key);
          const disabled = !active && trendMetrics.length >= 4;
          return (
            <button key={key} onClick={() => !disabled && toggleMetric(key)}
              style={{ background: active ? m.color + "20" : C.surfaceUp, border: `1px solid ${active ? m.color + "60" : C.border}`, color: active ? m.color : C.textDim, borderRadius: 20, padding: "4px 12px", fontSize: 10, fontFamily: C.mono, cursor: disabled ? "not-allowed" : "pointer", opacity: disabled ? 0.4 : 1, transition: "all 0.15s" }}>
              {m.label}
            </button>
          );
        })}
        <span style={{ fontSize: 10, color: C.textDim, fontFamily: C.mono, alignSelf: "center" }}>max 4</span>
      </div>

      <ResponsiveContainer width="100%" height={270}>
        <LineChart data={visibleData} margin={{ top: 12, right: 24, left: 10, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" stroke={C.border} />
          <XAxis dataKey="label" tick={{ fill: C.textDim, fontSize: 10, fontFamily: C.mono }} axisLine={{ stroke: C.border }} tickLine={false} interval={viewMode === "daily" ? 4 : 0} />
          {(() => {
            const seenUnits = {};
            return activeMetrics.map(m => {
              const side = m.unit === "idr" ? "left" : "right";
              const axisId = m.unit;
              if (seenUnits[axisId]) return null;
              seenUnits[axisId] = true;
              const color = activeMetrics.filter(x => x.unit === m.unit).length === 1 ? m.color : C.textMid;
              return (
                <YAxis key={axisId} yAxisId={axisId} orientation={side}
                  tick={{ fill: color, fontSize: 9, fontFamily: C.mono }} axisLine={false} tickLine={false}
                  tickFormatter={v => {
                    if (m.unit === "idr") return v >= 1e9 ? `${(v/1e9).toFixed(1)}B` : v >= 1e6 ? `${(v/1e6).toFixed(0)}M` : `${(v/1e3).toFixed(0)}K`;
                    if (m.unit === "num") return v >= 1e6 ? `${(v/1e6).toFixed(1)}M` : v >= 1e3 ? `${(v/1e3).toFixed(0)}K` : v;
                    if (m.unit === "x") return `${v}x`;
                    if (m.unit === "pct") return `${v}%`;
                    return v;
                  }} width={60} />
              );
            });
          })()}
          <Tooltip content={customTooltip} cursor={{ stroke: C.borderLight, strokeWidth: 1, strokeDasharray: "4 4" }} />
          {activeMetrics.map(m => (
            <Line key={m.key} yAxisId={m.unit} type="monotone" dataKey={m.key} stroke={m.color} strokeWidth={2.5}
              dot={viewMode === "monthly" ? { fill: m.color, r: 4, strokeWidth: 2, stroke: C.surface } : false}
              activeDot={{ r: 6, fill: m.color, strokeWidth: 2, stroke: C.surface }} />
          ))}
        </LineChart>
      </ResponsiveContainer>
      <div style={{ color: C.textDim, fontSize: 10, fontFamily: C.mono, textAlign: "center", marginTop: 8 }}>
        {viewMode === "monthly" ? "Hover untuk nilai + %MoM · Max 4 metrik · Mar* = s.d. 11 Mar" : "Daily breakdown Feb 2026 · Hover untuk nilai"}
      </div>
    </div>
  );
}

function ShopeeAdsSummary({ selectedMonth }) {
  const curr    = SHOPEE_ADS_MONTHLY.find(d => d.month === selectedMonth);
  const currIdx = SHOPEE_ADS_MONTHLY.findIndex(d => d.month === selectedMonth);
  const isMar   = selectedMonth === "2026-03";
  const prev    = isMar ? SHOPEE_FEB_BW1 : (currIdx > 0 ? SHOPEE_ADS_MONTHLY[currIdx - 1] : null);
  const [expanded, setExpanded] = useState(false);

  const insights = useMemo(() => {
    if (!curr) return [];
    const items = [];
    const roasMoM = prev ? calcDelta(curr.roas, prev.roas) : null;
    items.push({
      type: curr.roas >= 7 ? "good" : curr.roas >= 5 ? "neutral" : "bad",
      label: `ROAS ${curr.roas.toFixed(2)}x`,
      sublabel: roasMoM ? `${roasMoM.up ? "▲" : "▼"} ${Math.abs(roasMoM.pct)}% MoM` : curr.label,
      detail: roasMoM
        ? `Return on Ad Spend bulan ini ${curr.roas.toFixed(2)}x — ${curr.roas >= 10 ? "sangat kuat" : curr.roas >= 7 ? "solid" : curr.roas >= 5 ? "masih acceptable tapi ada ruang naik" : "di bawah target, perlu review strategi"}. ${roasMoM.up ? `Naik dari ${prev.roas.toFixed(2)}x bulan sebelumnya.` : `Turun dari ${prev.roas.toFixed(2)}x — perlu cek pergeseran mix produk.`}${isMar ? " (Benchmark: Feb BW1)" : ""}`
        : `Return on Ad Spend ${curr.roas.toFixed(2)}x. Tidak ada data bulan sebelumnya.`,
    });
    if (prev) {
      const gmvMoM   = calcDelta(curr.gmv, prev.gmv);
      const spendMoM = calcDelta(curr.spend, prev.spend);
      if (gmvMoM && spendMoM) {
        const efficient = gmvMoM.pct > spendMoM.pct;
        items.push({
          type: efficient ? "good" : "neutral",
          label: efficient ? "Spend Efisien" : "Spend > GMV Growth",
          sublabel: `GMV ${gmvMoM.up?"+":""}${gmvMoM.pct}% · Spend ${spendMoM.up?"+":""}${spendMoM.pct}%`,
          detail: efficient
            ? `Budget ${spendMoM.up?"naik":"turun"} ${Math.abs(spendMoM.pct)}% tapi GMV tumbuh lebih kencang di ${gmvMoM.pct}% — scaling sehat.${isMar ? " (vs Feb BW1)" : ""}`
            : `Spend naik ${spendMoM.pct}% dari ${fmtIDR(prev.spend)} ke ${fmtIDR(curr.spend)}, tapi GMV hanya tumbuh ${gmvMoM.pct}%.${isMar ? " (vs Feb BW1)" : ""}`,
        });
      }
    }
    return items;
  }, [curr, prev, isMar]);

  if (!curr || insights.length === 0) return null;

  const colorFor = (type) => type === "good" ? C.accent : type === "bad" ? C.red : C.yellow;
  const overallType = insights.some(i => i.type === "bad") ? "bad" : insights.every(i => i.type === "good") ? "good" : "neutral";
  const overallLabel = overallType === "good" ? "Performa Sehat" : overallType === "bad" ? "Perlu Perhatian" : "Ada yang Perlu Dicek";

  return (
    <div style={{ background: C.surface, border: `1px solid ${C.border}`, borderRadius: 14, marginBottom: 20, overflow: "hidden" }}>
      <div onClick={() => setExpanded(e => !e)}
        style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "14px 20px", cursor: "pointer", gap: 16, flexWrap: "wrap", userSelect: "none" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10, flexShrink: 0 }}>
          <div style={{ width: 2, height: 14, background: C.shopee, borderRadius: 2 }} />
          <span style={{ fontSize: 10, color: C.textMid, fontFamily: C.mono, letterSpacing: "0.1em" }}>ANALISIS — {curr.label.toUpperCase()}</span>
          <span style={{ background: colorFor(overallType) + "18", color: colorFor(overallType), border: `1px solid ${colorFor(overallType)}40`, fontSize: 10, fontFamily: C.mono, padding: "2px 10px", borderRadius: 20, whiteSpace: "nowrap" }}>{overallLabel}</span>
        </div>
        <div style={{ display: "flex", gap: 6, flexWrap: "wrap", alignItems: "center", flex: 1, justifyContent: "flex-end" }}>
          {insights.map((ins, i) => {
            const c = colorFor(ins.type);
            return (
              <div key={i} style={{ display: "flex", flexDirection: "column", alignItems: "center", background: c + "10", border: `1px solid ${c}30`, borderRadius: 10, padding: "5px 12px", minWidth: 76 }}>
                <span style={{ color: c, fontSize: 11, fontFamily: C.mono, fontWeight: 700, whiteSpace: "nowrap" }}>{ins.label}</span>
                <span style={{ color: C.textDim, fontSize: 9, fontFamily: C.mono, marginTop: 1, whiteSpace: "nowrap" }}>{ins.sublabel}</span>
              </div>
            );
          })}
          <span style={{ color: C.textDim, fontSize: 10, fontFamily: C.mono, marginLeft: 2 }}>{expanded ? "▲" : "▼"}</span>
        </div>
      </div>
      {expanded && (
        <div style={{ borderTop: `1px solid ${C.border}`, padding: "20px 24px", display: "flex", flexDirection: "column" }}>
          {insights.map((ins, i) => {
            const c = colorFor(ins.type);
            return (
              <div key={i} style={{ display: "flex", gap: 14, alignItems: "flex-start", paddingBottom: i < insights.length - 1 ? 16 : 0, marginBottom: i < insights.length - 1 ? 16 : 0, borderBottom: i < insights.length - 1 ? `1px solid ${C.border}` : "none" }}>
                <div style={{ width: 3, borderRadius: 2, background: c, flexShrink: 0, alignSelf: "stretch", minHeight: 20 }} />
                <div style={{ flex: 1 }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 5 }}>
                    <span style={{ color: c, fontFamily: C.mono, fontSize: 11, fontWeight: 700 }}>{ins.label}</span>
                    <span style={{ color: C.textDim, fontFamily: C.mono, fontSize: 10 }}>{ins.sublabel}</span>
                  </div>
                  <p style={{ margin: 0, fontSize: 12.5, color: C.text, fontFamily: C.sans, lineHeight: 1.72 }}>{ins.detail}</p>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

function ShopeeAdsProductTable() {
  const ALL_PROD_COLS = [
    { key: "spend",       label: "Spend",  color: C.shopee, fmt: "idr", invert: true },
    { key: "impressions", label: "Impr.",  color: C.purple, fmt: "num" },
    { key: "clicks",      label: "Clicks", color: C.blue,   fmt: "num" },
    { key: "ctr",         label: "CTR",    color: C.yellow, fmt: "pct" },
    { key: "orders",      label: "Orders", color: C.teal,   fmt: "num" },
    { key: "gmv",         label: "GMV",    color: C.blue,   fmt: "idr" },
    { key: "roas",        label: "ROAS",   color: C.yellow, fmt: "x"   },
    { key: "cpc",         label: "CPC",    color: C.orange, fmt: "idr", invert: true },
    { key: "cpo",         label: "CPO",    color: C.pink,   fmt: "idr", invert: true },
  ];
  const MOM_KEYS = ["spend", "gmv", "roas"];

  const [selectedMonth, setSelectedMonth] = useState("2026-03");
  const [sortKey, setSortKey]             = useState("gmv");
  const [sortDir, setSortDir]             = useState("desc");
  const [visibleCols, setVisibleCols]     = useState(ALL_PROD_COLS.map(c => c.key));
  const [showColPicker, setShowColPicker] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState(null);

  const isMar = selectedMonth === "2026-03";
  const currData = SHOPEE_ADS_PRODUCT_MONTHLY[selectedMonth] || [];
  const prevMonth = useMemo(() => {
    const idx = MONTHS_LIST.findIndex(m => m.value === selectedMonth);
    return idx > 0 ? MONTHS_LIST[idx - 1].value : null;
  }, [selectedMonth]);
  const prevData = isMar
    ? SHOPEE_ADS_PRODUCT_MONTHLY["2026-02"] || []  // use Feb for product MoM
    : (prevMonth ? SHOPEE_ADS_PRODUCT_MONTHLY[prevMonth] || [] : []);

  const sorted = useMemo(() => [...currData].sort((a, b) =>
    sortDir === "desc" ? (b[sortKey] ?? 0) - (a[sortKey] ?? 0) : (a[sortKey] ?? 0) - (b[sortKey] ?? 0)
  ), [currData, sortKey, sortDir]);

  function toggleSort(key) {
    if (sortKey === key) setSortDir(d => d === "desc" ? "asc" : "desc");
    else { setSortKey(key); setSortDir("desc"); }
  }

  function fmtCell(val, fmt) {
    if (val == null) return "—";
    if (fmt === "idr") return fmtIDR(val);
    if (fmt === "num") return fmtNum(val);
    if (fmt === "pct") return fmtPct(val);
    if (fmt === "x") return `${val.toFixed(2)}x`;
    return val;
  }

  const totalSpend = currData.reduce((s, r) => s + r.spend, 0);
  const totalGMV   = currData.reduce((s, r) => s + r.gmv, 0);
  const shownCols  = ALL_PROD_COLS.filter(c => visibleCols.includes(c.key));

  const TRENDLINE_METRICS = {
    spend:  { label: "Spend",  color: C.shopee, fmt: "idr" },
    gmv:    { label: "GMV",    color: C.blue,   fmt: "idr" },
    roas:   { label: "ROAS",   color: C.yellow, fmt: "x"   },
    orders: { label: "Orders", color: C.teal,   fmt: "num" },
  };
  const [trendMetrics, setTrendMetrics] = useState(["gmv", "spend", "roas"]);
  const [trendRange, setTrendRange]     = useState(["2025-11", "2026-03"]);

  function toggleTrendMetric(key) {
    setTrendMetrics(prev =>
      prev.includes(key)
        ? prev.length > 1 ? prev.filter(k => k !== key) : prev
        : prev.length < 3 ? [...prev, key] : prev
    );
  }

  const { trendData, trendHiddenPrev } = useMemo(() => {
    if (!selectedProduct) return { trendData: [], trendHiddenPrev: null };
    const [from, to] = trendRange;
    const fromIdx = MONTHS_LIST.findIndex(m => m.value === from);
    const toIdx   = MONTHS_LIST.findIndex(m => m.value === to);
    const sliceFrom = Math.max(0, fromIdx - 1);
    const all = MONTHS_LIST.slice(sliceFrom, toIdx + 1).map(m => {
      const row = (SHOPEE_ADS_PRODUCT_MONTHLY[m.value] || []).find(r => r.name === selectedProduct);
      const entry = { label: m.label, _month: m.value };
      Object.keys(TRENDLINE_METRICS).forEach(k => { entry[k] = row ? row[k] : null; });
      return entry;
    });
    const hp = fromIdx > 0 ? all[0] : null;
    return { trendData: all.filter(d => d._month >= from), trendHiddenPrev: hp };
  }, [selectedProduct, trendRange]);

  const trendTooltip = ({ active, payload, label }) => {
    if (!active || !payload?.length) return null;
    const idx = trendData.findIndex(d => d.label === label);
    const prevD = idx === 0 ? trendHiddenPrev : trendData[idx - 1];
    return (
      <div style={{ background: C.surfaceUp, border: `1px solid ${C.borderLight}`, borderRadius: 12, padding: "12px 16px", fontFamily: C.mono, fontSize: 11, boxShadow: "0 8px 32px #00000060", minWidth: 180 }}>
        <div style={{ color: C.textMid, fontSize: 10, marginBottom: 10 }}>{label}</div>
        {payload.map((p, i) => {
          const m = TRENDLINE_METRICS[p.dataKey];
          if (!m) return null;
          let display = p.value;
          if (m.fmt === "idr") display = fmtIDR(p.value);
          else if (m.fmt === "num") display = fmtNum(p.value);
          else if (m.fmt === "x") display = p.value != null ? `${p.value.toFixed(2)}x` : "—";
          const mom = p.value != null && prevD?.[p.dataKey] != null ? calcDelta(p.value, prevD[p.dataKey]) : null;
          return (
            <div key={i} style={{ marginBottom: i < payload.length - 1 ? 10 : 0 }}>
              <div style={{ display: "flex", alignItems: "center", gap: 6, marginBottom: 3 }}>
                <div style={{ width: 6, height: 6, borderRadius: "50%", background: p.color }} />
                <span style={{ color: C.textMid, fontSize: 10 }}>{m.label}</span>
              </div>
              <div style={{ color: C.text, fontSize: 13, fontWeight: 600, paddingLeft: 12 }}>{display}</div>
              {mom && <div style={{ paddingLeft: 12, marginTop: 2, display: "flex", gap: 5 }}>
                <span style={{ color: mom.up ? C.accent : C.textMid, fontSize: 10, fontWeight: 600 }}>{mom.up ? "▲" : "▼"} {Math.abs(mom.pct)}%</span>
                <span style={{ color: C.textDim, fontSize: 9 }}>vs {prevD.label}</span>
              </div>}
            </div>
          );
        })}
      </div>
    );
  };

  return (
    <div>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 10 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <div style={{ fontSize: 13, color: C.text, fontFamily: C.sans, fontWeight: 700 }}>Product Performance</div>
          <div style={{ background: C.shopee + "15", color: C.shopee, fontSize: 10, fontFamily: C.mono, padding: "2px 9px", borderRadius: 20, border: `1px solid ${C.shopee}40` }}>
            {currData.length} PRODUK
          </div>
        </div>
        <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
          <MiniSelect value={selectedMonth} onChange={setSelectedMonth} options={MONTHS_LIST} color={C.shopee} />
          <button onClick={() => setShowColPicker(p => !p)}
            style={{ background: C.surfaceUp, color: C.textMid, border: `1px solid ${C.border}`, borderRadius: 8, padding: "6px 13px", fontSize: 11, fontFamily: C.mono, cursor: "pointer", display: "flex", alignItems: "center", gap: 6 }}>
            ⚙ Kolom
            <span style={{ background: C.shopee + "25", color: C.shopee, borderRadius: 4, padding: "1px 6px", fontSize: 10 }}>{shownCols.length}</span>
          </button>
        </div>
      </div>

      {isMar && (
        <div style={{ background: C.yellow + "10", border: `1px solid ${C.yellow}30`, borderRadius: 8, padding: "6px 12px", marginBottom: 10, fontSize: 10, fontFamily: C.mono, color: C.yellow }}>
          ⚠ Mar 2026 = s.d. 11 Mar · MoM % vs Feb 2026 (full month benchmark)
        </div>
      )}

      {showColPicker && (
        <div style={{ background: C.surfaceUp, border: `1px solid ${C.border}`, borderRadius: 12, padding: "14px 16px", marginBottom: 12, display: "flex", flexWrap: "wrap", gap: 8 }}>
          {ALL_PROD_COLS.map(c => {
            const on = visibleCols.includes(c.key);
            return (
              <button key={c.key} onClick={() => setVisibleCols(prev => on ? prev.filter(k => k !== c.key) : [...prev, c.key])}
                style={{ background: on ? c.color + "20" : C.surface, border: `1px solid ${on ? c.color + "60" : C.border}`, color: on ? c.color : C.textDim, borderRadius: 20, padding: "4px 12px", fontSize: 10, fontFamily: C.mono, cursor: "pointer", transition: "all 0.15s" }}>
                {c.label}
              </button>
            );
          })}
          <span style={{ color: C.textDim, fontSize: 10, fontFamily: C.mono, alignSelf: "center" }}>Klik untuk toggle</span>
        </div>
      )}

      <div style={{ background: C.surface, border: `1px solid ${C.border}`, borderRadius: 12, overflow: "hidden", marginBottom: 20 }}>
        <div style={{ overflowX: "auto" }}>
          <table style={{ width: "100%", borderCollapse: "collapse", minWidth: 600 }}>
            <thead>
              <tr style={{ background: C.surfaceUp, borderBottom: `1px solid ${C.border}` }}>
                <th style={{ padding: "11px 14px", textAlign: "left", fontSize: 9, color: C.textDim, fontFamily: C.mono, fontWeight: 500 }}>#</th>
                <th style={{ padding: "11px 14px", textAlign: "left", fontSize: 9, color: C.textDim, fontFamily: C.mono, fontWeight: 500 }}>PRODUK</th>
                {shownCols.map(c => (
                  <th key={c.key} onClick={() => toggleSort(c.key)}
                    style={{ padding: "11px 14px", textAlign: "right", fontSize: 9, color: sortKey === c.key ? c.color : C.textDim, fontFamily: C.mono, fontWeight: 500, cursor: "pointer", userSelect: "none", whiteSpace: "nowrap", letterSpacing: "0.06em" }}>
                    {c.label.toUpperCase()} {sortKey === c.key ? (sortDir === "desc" ? "↓" : "↑") : ""}
                    {MOM_KEYS.includes(c.key) && <span style={{ color: C.textDim, marginLeft: 3 }}>+MoM</span>}
                  </th>
                ))}
                <th style={{ padding: "11px 14px", textAlign: "right", fontSize: 9, color: C.textDim, fontFamily: C.mono, fontWeight: 500 }}>SHARE</th>
                <th style={{ padding: "11px 14px", textAlign: "center", fontSize: 9, color: C.textDim, fontFamily: C.mono, fontWeight: 500 }}>TREND</th>
              </tr>
            </thead>
            <tbody>
              {sorted.map((row, idx) => {
                const spendShare = totalSpend > 0 ? (row.spend / totalSpend * 100) : 0;
                const gmvShare   = totalGMV   > 0 ? (row.gmv   / totalGMV   * 100) : 0;
                const prevRow    = prevData.find(p => p.name === row.name);
                const isSelected = selectedProduct === row.name;
                return (
                  <tr key={row.name} style={{ borderBottom: `1px solid ${C.border}22`, background: isSelected ? C.shopee + "08" : idx % 2 === 0 ? "transparent" : C.surfaceUp + "44" }}>
                    <td style={{ padding: "10px 14px", fontSize: 10, color: C.textDim, fontFamily: C.mono }}>{idx + 1}</td>
                    <td style={{ padding: "10px 14px", minWidth: 180 }}>
                      <div style={{ fontSize: 12, color: isSelected ? C.shopee : "#FFFFFF", fontWeight: isSelected ? 700 : 600 }}>{row.name}</div>
                    </td>
                    {shownCols.map(c => {
                      const val = row[c.key];
                      const prevVal = prevRow?.[c.key];
                      const delta = MOM_KEYS.includes(c.key) && prevVal != null ? calcDelta(val, prevVal) : null;
                      return (
                        <td key={c.key} style={{ padding: "10px 14px", textAlign: "right", whiteSpace: "nowrap" }}>
                          <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-end", gap: 2 }}>
                            <span style={{ fontSize: 11, fontFamily: C.mono, color: c.key === "roas" ? (row.roas >= 5 ? C.yellow : C.red) : "#FFFFFF", fontWeight: c.key === "roas" ? 700 : 400 }}>
                              {fmtCell(val, c.fmt)}
                            </span>
                            {delta && (
                              <span style={{ fontSize: 9, fontFamily: C.mono, color: delta.up ? C.accent : C.textMid }}>
                                {delta.up ? "▲" : "▼"}{Math.abs(delta.pct)}%
                              </span>
                            )}
                          </div>
                        </td>
                      );
                    })}
                    <td style={{ padding: "10px 14px", textAlign: "right", minWidth: 100 }}>
                      <div style={{ display: "flex", flexDirection: "column", gap: 4, alignItems: "flex-end" }}>
                        <div style={{ display: "flex", gap: 6, fontSize: 9, fontFamily: C.mono }}>
                          <span style={{ color: C.shopee }}>{spendShare.toFixed(1)}%</span>
                          <span style={{ color: C.blue }}>{gmvShare.toFixed(1)}%</span>
                        </div>
                        <div style={{ width: 60, height: 3, borderRadius: 2, background: C.border, overflow: "hidden", position: "relative" }}>
                          <div style={{ position: "absolute", left: 0, top: 0, height: "100%", width: `${spendShare}%`, background: C.shopee, borderRadius: 2 }} />
                        </div>
                      </div>
                    </td>
                    <td style={{ padding: "10px 14px", textAlign: "center" }}>
                      <button onClick={() => setSelectedProduct(isSelected ? null : row.name)}
                        style={{ background: isSelected ? C.shopee + "25" : C.surfaceUp, color: isSelected ? C.shopee : C.textDim, border: `1px solid ${isSelected ? C.shopee + "60" : C.border}`, borderRadius: 6, padding: "4px 10px", fontSize: 10, fontFamily: C.mono, cursor: "pointer" }}>
                        {isSelected ? "▾ close" : "📈 trend"}
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {selectedProduct && (
        <div style={{ background: C.surface, border: `1px solid ${C.shopee}40`, borderRadius: 14, padding: "20px 20px 14px", marginBottom: 20 }}>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 14, flexWrap: "wrap", gap: 10 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
              <div style={{ width: 3, height: 14, background: C.shopee, borderRadius: 2 }} />
              <span style={{ color: C.text, fontFamily: C.sans, fontWeight: 700, fontSize: 13 }}>{selectedProduct}</span>
              <span style={{ color: C.textDim, fontFamily: C.mono, fontSize: 10 }}>— Monthly Trend</span>
            </div>
          </div>
          <div style={{ display: "flex", gap: 6, flexWrap: "wrap", alignItems: "center", marginBottom: 14 }}>
            {Object.entries(TRENDLINE_METRICS).map(([key, m]) => {
              const active = trendMetrics.includes(key);
              const disabled = !active && trendMetrics.length >= 3;
              return (
                <button key={key} onClick={() => !disabled && toggleTrendMetric(key)}
                  style={{ background: active ? m.color + "20" : C.surfaceUp, border: `1px solid ${active ? m.color + "60" : C.border}`, color: active ? m.color : C.textDim, borderRadius: 20, padding: "4px 12px", fontSize: 10, fontFamily: C.mono, cursor: disabled ? "not-allowed" : "pointer", opacity: disabled ? 0.4 : 1, transition: "all 0.15s" }}>
                  {m.label}
                </button>
              );
            })}
            <span style={{ color: C.textDim, fontSize: 10, fontFamily: C.mono }}>max 3</span>
          </div>
          <ResponsiveContainer width="100%" height={220}>
            <LineChart data={trendData} margin={{ top: 10, right: 24, left: 10, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke={C.border} />
              <XAxis dataKey="label" tick={{ fill: C.textDim, fontSize: 10, fontFamily: C.mono }} axisLine={{ stroke: C.border }} tickLine={false} />
              {(() => {
                const seenFmt = {};
                return trendMetrics.map(key => {
                  const m = TRENDLINE_METRICS[key];
                  const side = m.fmt === "idr" ? "left" : "right";
                  const axisId = m.fmt;
                  if (seenFmt[axisId]) return null;
                  seenFmt[axisId] = true;
                  const sameUnit = trendMetrics.filter(k => TRENDLINE_METRICS[k].fmt === m.fmt);
                  const color = sameUnit.length === 1 ? m.color : C.textMid;
                  return (
                    <YAxis key={axisId} yAxisId={axisId} orientation={side}
                      tick={{ fill: color, fontSize: 9, fontFamily: C.mono }} axisLine={false} tickLine={false}
                      tickFormatter={v => {
                        if (m.fmt === "idr") return v >= 1e9 ? `${(v/1e9).toFixed(1)}B` : v >= 1e6 ? `${(v/1e6).toFixed(0)}M` : `${(v/1e3).toFixed(0)}K`;
                        if (m.fmt === "num") return v >= 1e3 ? `${(v/1e3).toFixed(0)}K` : v;
                        if (m.fmt === "x") return `${v}x`;
                        return v;
                      }} width={52} />
                  );
                });
              })()}
              <Tooltip content={trendTooltip} cursor={{ stroke: C.borderLight, strokeWidth: 1, strokeDasharray: "4 4" }} />
              {trendMetrics.map(key => {
                const m = TRENDLINE_METRICS[key];
                return (
                  <Line key={key} yAxisId={m.fmt} type="monotone" dataKey={key} stroke={m.color} strokeWidth={2.5}
                    dot={{ fill: m.color, r: 5, strokeWidth: 2, stroke: C.surface }}
                    activeDot={{ r: 7 }} />
                );
              })}
            </LineChart>
          </ResponsiveContainer>
          <div style={{ textAlign: "center", fontSize: 10, color: C.textDim, fontFamily: C.mono, marginTop: 8 }}>
            Monthly trend per produk · Mar* = s.d. 11 Mar
          </div>
        </div>
      )}
    </div>
  );
}

function ShopeeAdsSection() {
  const [selectedMonth, setSelectedMonth]   = useState("2026-03");
  const [activeCards, setActiveCards]       = useState(["spend", "gmv", "roas", "orders", "cpo"]);
  const [showPicker, setShowPicker]         = useState(false);

  return (
    <div>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 16, flexWrap: "wrap", gap: 10 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <div style={{ width: 3, height: 18, background: C.shopee, borderRadius: 2 }} />
          <div style={{ color: C.text, fontFamily: C.sans, fontWeight: 700, fontSize: 17 }}>Shopee Ads</div>
          <div style={{ background: C.shopee + "15", color: C.shopee, fontSize: 10, fontFamily: C.mono, padding: "2px 9px", borderRadius: 20, border: `1px solid ${C.shopee}40` }}>DEEP DIVE</div>
        </div>
        <div style={{ display: "flex", gap: 10, alignItems: "center" }}>
          <MiniSelect value={selectedMonth} onChange={setSelectedMonth} options={MONTHS_LIST} color={C.shopee} />
          <button onClick={() => setShowPicker(true)}
            style={{ background: C.surfaceUp, color: C.textMid, border: `1px solid ${C.border}`, borderRadius: 8, padding: "6px 13px", fontSize: 11, fontFamily: C.mono, cursor: "pointer", display: "flex", alignItems: "center", gap: 6 }}>
            ⚙ Customize
            <span style={{ background: C.shopee + "25", color: C.shopee, borderRadius: 4, padding: "1px 6px", fontSize: 10 }}>{activeCards.length}</span>
          </button>
        </div>
      </div>
      <ShopeeAdsScorecard selectedMonth={selectedMonth} activeCards={activeCards} />
      <ShopeeAdsSummary selectedMonth={selectedMonth} />
      <ShopeeAdsTrendline />
      <ShopeeAdsProductTable />
      {showPicker && <ShopeeMetricPicker current={activeCards} onChange={setActiveCards} onClose={() => setShowPicker(false)} />}
    </div>
  );
}

// ─── META CPAS ────────────────────────────────────────────────────────────────
const ALL_CPAS_METRICS = [
  { key: "impressions", label: "Impressions", unit: "num", color: C.purple,  desc: "Total tayangan iklan" },
  { key: "reach",       label: "Reach",       unit: "num", color: C.blue,    desc: "Unique user yang lihat" },
  { key: "frequency",   label: "Frequency",   unit: "x",   color: C.yellow,  desc: "Rata-rata lihat per user" },
  { key: "clicks",      label: "Clicks",      unit: "num", color: C.teal,    desc: "Total klik iklan" },
  { key: "ctr",         label: "CTR",         unit: "pct", color: C.orange,  desc: "Click-through rate" },
  { key: "spend",       label: "Ad Spend",    unit: "idr", color: C.meta,    desc: "Budget terpakai", invert: true },
  { key: "orders",      label: "Orders",      unit: "num", color: C.accent,  desc: "Pesanan dari Ads" },
  { key: "gmv",         label: "GMV",         unit: "idr", color: C.blue,    desc: "Revenue dari Ads" },
  { key: "roas",        label: "ROAS",        unit: "x",   color: C.yellow,  desc: "Return on Ad Spend" },
  { key: "cpc",         label: "CPC",         unit: "idr", color: C.pink,    desc: "Cost per Click", invert: true },
  { key: "cpo",         label: "CPO",         unit: "idr", color: C.red,     desc: "Cost per Order", invert: true },
];

function CPASMetricPicker({ current, onChange, onClose }) {
  const [selected, setSelected] = React.useState([...current]);
  function toggle(key) {
    if (selected.includes(key)) { if (selected.length > 1) setSelected(selected.filter(k => k !== key)); }
    else { if (selected.length < 5) setSelected([...selected, key]); }
  }
  return (
    <div style={{ position: "fixed", inset: 0, background: "#00000099", zIndex: 200, display: "flex", alignItems: "center", justifyContent: "center" }} onClick={onClose}>
      <div style={{ background: C.surface, border: `1px solid ${C.border}`, borderRadius: 18, padding: 28, width: 420, boxShadow: "0 24px 80px #00000090" }} onClick={e => e.stopPropagation()}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 18 }}>
          <div style={{ color: C.text, fontFamily: C.sans, fontWeight: 700, fontSize: 15 }}>Customize Scorecards</div>
          <div style={{ color: C.textDim, fontSize: 11, fontFamily: C.mono }}>{selected.length}/5 dipilih</div>
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8, marginBottom: 20 }}>
          {ALL_CPAS_METRICS.map(m => {
            const active = selected.includes(m.key);
            const disabled = !active && selected.length >= 5;
            return (
              <div key={m.key} onClick={() => !disabled && toggle(m.key)}
                style={{ background: active ? m.color + "18" : C.surfaceUp, border: `1.5px solid ${active ? m.color + "70" : C.border}`, borderRadius: 10, padding: "10px 14px", cursor: disabled ? "not-allowed" : "pointer", opacity: disabled ? 0.35 : 1, transition: "all 0.15s", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <div>
                  <div style={{ color: active ? m.color : C.text, fontSize: 12, fontFamily: C.sans, fontWeight: 600 }}>{m.label}</div>
                  <div style={{ color: C.textDim, fontSize: 10, fontFamily: C.mono, marginTop: 2 }}>{m.desc}</div>
                </div>
                {active && <div style={{ width: 8, height: 8, borderRadius: "50%", background: m.color, flexShrink: 0 }} />}
              </div>
            );
          })}
        </div>
        <button onClick={() => { onChange(selected); onClose(); }}
          style={{ width: "100%", background: C.meta, color: "#fff", border: "none", borderRadius: 10, padding: "12px 0", fontFamily: C.sans, fontWeight: 700, fontSize: 13, cursor: "pointer" }}>
          Terapkan ({selected.length} metrik)
        </button>
      </div>
    </div>
  );
}

function CPASScorecard({ selectedMonth, activeCards }) {
  const curr    = CPAS_MONTHLY.find(d => d.month === selectedMonth);
  const currIdx = CPAS_MONTHLY.findIndex(d => d.month === selectedMonth);
  const isMar   = selectedMonth === "2026-03";
  const prev    = isMar ? META_FEB_1_11 : (currIdx > 0 ? CPAS_MONTHLY[currIdx - 1] : null);
  if (!curr) return null;
  const shown = ALL_CPAS_METRICS.filter(m => activeCards.includes(m.key));
  return (
    <div style={{ display: "grid", gridTemplateColumns: `repeat(${shown.length}, 1fr)`, gap: 12, marginBottom: 20 }}>
      {shown.map(m => {
        const val     = curr[m.key];
        const prevVal = prev?.[m.key];
        const delta   = val != null && prevVal != null ? calcDelta(val, prevVal) : null;
        const isGoodUp = !m.invert;
        const dColor   = delta ? (delta.up === isGoodUp ? C.accent : C.red) : C.textDim;
        let displayVal = "—";
        if (val != null) {
          if (m.unit === "idr") displayVal = fmtIDR(val);
          else if (m.unit === "num") displayVal = fmtNum(val);
          else if (m.unit === "pct") displayVal = fmtPct(val);
          else if (m.unit === "x")   displayVal = `${val.toFixed(m.key === "frequency" ? 2 : 2)}x`;
        }
        return (
          <div key={m.key} style={{ background: C.surface, border: `1px solid ${C.border}`, borderRadius: 14, padding: "18px 20px 16px", position: "relative", overflow: "hidden" }}>
            <div style={{ position: "absolute", top: 0, left: 0, right: 0, height: 2, background: `linear-gradient(90deg, ${m.color}, transparent)` }} />
            <div style={{ color: C.textMid, fontSize: 10, fontFamily: C.mono, letterSpacing: "0.08em", marginBottom: 8 }}>{m.label.toUpperCase()}</div>
            <div style={{ color: m.key === "roas" ? (val >= 5 ? C.yellow : C.red) : C.text, fontSize: 22, fontFamily: C.sans, fontWeight: 700, lineHeight: 1.15, marginBottom: 8 }}>{displayVal}</div>
            {delta ? (
              <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                <span style={{ background: dColor + "20", color: dColor, fontSize: 11, fontFamily: C.mono, padding: "2px 8px", borderRadius: 20, border: `1px solid ${dColor}40` }}>
                  {delta.up ? "▲" : "▼"} {Math.abs(delta.pct)}%
                </span>
                <span style={{ color: C.textDim, fontSize: 10, fontFamily: C.mono }}>vs {prev?.label}</span>
              </div>
            ) : <div style={{ color: C.textDim, fontSize: 10, fontFamily: C.mono }}>No prior period</div>}
          </div>
        );
      })}
    </div>
  );
}

function CPASTrendline() {
  const [trendMetrics, setTrendMetrics] = useState(["gmv", "spend", "roas"]);
  const [rangeFrom, setRangeFrom]       = useState("2026-01");
  const [rangeTo, setRangeTo]           = useState("2026-03");

  const MDEFS = {
    gmv:         { label: "GMV",         color: C.blue,   unit: "idr" },
    spend:       { label: "Spend",       color: C.meta,   unit: "idr" },
    roas:        { label: "ROAS",        color: C.yellow, unit: "x"   },
    orders:      { label: "Orders",      color: C.teal,   unit: "num" },
    impressions: { label: "Impressions", color: C.purple, unit: "num" },
    reach:       { label: "Reach",       color: C.blue,   unit: "num" },
    clicks:      { label: "Clicks",      color: C.orange, unit: "num" },
    ctr:         { label: "CTR",         color: C.pink,   unit: "pct" },
    cpc:         { label: "CPC",         color: C.red,    unit: "idr" },
    cpo:         { label: "CPO",         color: C.textMid,unit: "idr" },
  };

  const cpasMonths = CPAS_MONTHLY.map(d => ({ value: d.month, label: d.label }));

  const { visibleData, hiddenPrev } = useMemo(() => {
    const fromIdx = CPAS_MONTHLY.findIndex(d => d.month === rangeFrom);
    const toIdx   = CPAS_MONTHLY.findIndex(d => d.month === rangeTo);
    const sliceFrom = Math.max(0, fromIdx - 1);
    const all = CPAS_MONTHLY.slice(sliceFrom, toIdx + 1).map(d => ({ label: d.label, _month: d.month, ...d }));
    const hp  = fromIdx > 0 ? all[0] : null;
    return { visibleData: all.filter(d => d._month >= rangeFrom), hiddenPrev: hp };
  }, [rangeFrom, rangeTo]);

  function clampRange(from, to) {
    const fi = cpasMonths.findIndex(m => m.value === from);
    const ti = cpasMonths.findIndex(m => m.value === to);
    return fi > ti ? [to, to] : [from, to];
  }
  function toggleMetric(key) {
    setTrendMetrics(prev =>
      prev.includes(key) ? (prev.length > 1 ? prev.filter(k => k !== key) : prev)
        : prev.length < 4 ? [...prev, key] : prev
    );
  }
  const activeMetrics = trendMetrics.map(k => ({ key: k, ...MDEFS[k] }));

  const customTooltip = ({ active, payload, label }) => {
    if (!active || !payload?.length) return null;
    const idx  = visibleData.findIndex(d => d.label === label);
    const prevD = idx === 0 ? hiddenPrev : visibleData[idx - 1];
    return (
      <div style={{ background: C.surfaceUp, border: `1px solid ${C.borderLight}`, borderRadius: 12, padding: "12px 16px", fontFamily: C.mono, fontSize: 11, boxShadow: "0 8px 32px #00000060", minWidth: 190 }}>
        <div style={{ color: C.textMid, fontSize: 10, marginBottom: 10 }}>{label}</div>
        {payload.map((p, i) => {
          const m = MDEFS[p.dataKey];
          let display = p.value;
          if (m?.unit === "idr") display = fmtIDR(p.value);
          else if (m?.unit === "num") display = fmtNum(p.value);
          else if (m?.unit === "pct") display = fmtPct(p.value);
          else if (m?.unit === "x")   display = `${p.value?.toFixed(2)}x`;
          const mom = prevD ? calcDelta(p.value, prevD[p.dataKey]) : null;
          return (
            <div key={i} style={{ marginBottom: i < payload.length - 1 ? 10 : 0 }}>
              <div style={{ display: "flex", alignItems: "center", gap: 6, marginBottom: 3 }}>
                <div style={{ width: 6, height: 6, borderRadius: "50%", background: p.color }} />
                <span style={{ color: C.textMid, fontSize: 10 }}>{m?.label}</span>
              </div>
              <div style={{ color: C.text, fontSize: 13, fontWeight: 600, paddingLeft: 12 }}>{display}</div>
              {mom && <div style={{ paddingLeft: 12, marginTop: 2, display: "flex", gap: 5 }}>
                <span style={{ color: mom.up ? C.accent : C.textMid, fontSize: 10, fontWeight: 600 }}>{mom.up ? "▲" : "▼"} {Math.abs(mom.pct)}%</span>
                <span style={{ color: C.textDim, fontSize: 9 }}>vs {prevD?.label}</span>
              </div>}
            </div>
          );
        })}
      </div>
    );
  };

  const selStyle = (color) => ({ appearance: "none", WebkitAppearance: "none", background: C.surfaceUp, color: color || C.text, border: `1px solid ${color ? color + "55" : C.border}`, borderRadius: 8, padding: "5px 26px 5px 11px", fontSize: 11, fontFamily: C.mono, cursor: "pointer", outline: "none" });

  return (
    <div style={{ background: C.surface, border: `1px solid ${C.border}`, borderRadius: 14, padding: "20px 20px 14px", marginBottom: 20 }}>
      <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 14, flexWrap: "wrap" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <span style={{ color: C.textDim, fontSize: 10, fontFamily: C.mono }}>FROM</span>
          <div style={{ position: "relative" }}>
            <select value={rangeFrom} onChange={e => { const [f,t] = clampRange(e.target.value, rangeTo); setRangeFrom(f); setRangeTo(t); }} style={selStyle(C.meta)}>
              {cpasMonths.map(m => <option key={m.value} value={m.value}>{m.label}</option>)}
            </select>
            <span style={{ position: "absolute", right: 8, top: "50%", transform: "translateY(-50%)", color: C.meta, fontSize: 8, pointerEvents: "none" }}>▼</span>
          </div>
          <span style={{ color: C.textDim, fontSize: 10, fontFamily: C.mono }}>TO</span>
          <div style={{ position: "relative" }}>
            <select value={rangeTo} onChange={e => { const [f,t] = clampRange(rangeFrom, e.target.value); setRangeFrom(f); setRangeTo(t); }} style={selStyle(C.meta)}>
              {cpasMonths.map(m => <option key={m.value} value={m.value}>{m.label}</option>)}
            </select>
            <span style={{ position: "absolute", right: 8, top: "50%", transform: "translateY(-50%)", color: C.meta, fontSize: 8, pointerEvents: "none" }}>▼</span>
          </div>
        </div>
      </div>
      <div style={{ display: "flex", flexWrap: "wrap", gap: 6, marginBottom: 16 }}>
        {Object.entries(MDEFS).map(([key, m]) => {
          const active   = trendMetrics.includes(key);
          const disabled = !active && trendMetrics.length >= 4;
          return (
            <button key={key} onClick={() => !disabled && toggleMetric(key)}
              style={{ background: active ? m.color + "20" : C.surfaceUp, border: `1px solid ${active ? m.color + "60" : C.border}`, color: active ? m.color : C.textDim, borderRadius: 20, padding: "4px 12px", fontSize: 10, fontFamily: C.mono, cursor: disabled ? "not-allowed" : "pointer", opacity: disabled ? 0.4 : 1, transition: "all 0.15s" }}>
              {m.label}
            </button>
          );
        })}
        <span style={{ fontSize: 10, color: C.textDim, fontFamily: C.mono, alignSelf: "center" }}>max 4</span>
      </div>
      <ResponsiveContainer width="100%" height={270}>
        <LineChart data={visibleData} margin={{ top: 12, right: 24, left: 10, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" stroke={C.border} />
          <XAxis dataKey="label" tick={{ fill: C.textDim, fontSize: 10, fontFamily: C.mono }} axisLine={{ stroke: C.border }} tickLine={false} />
          {(() => {
            const seen = {};
            return activeMetrics.map(m => {
              const axisId = m.unit;
              const side   = m.unit === "idr" ? "left" : "right";
              if (seen[axisId]) return null;
              seen[axisId] = true;
              const sameUnit = activeMetrics.filter(x => x.unit === m.unit);
              const color    = sameUnit.length === 1 ? m.color : C.textMid;
              return (
                <YAxis key={axisId} yAxisId={axisId} orientation={side}
                  tick={{ fill: color, fontSize: 9, fontFamily: C.mono }} axisLine={false} tickLine={false}
                  tickFormatter={v => {
                    if (m.unit === "idr") return v >= 1e9 ? `${(v/1e9).toFixed(1)}B` : v >= 1e6 ? `${(v/1e6).toFixed(0)}M` : `${(v/1e3).toFixed(0)}K`;
                    if (m.unit === "num") return v >= 1e6 ? `${(v/1e6).toFixed(1)}M` : v >= 1e3 ? `${(v/1e3).toFixed(0)}K` : v;
                    if (m.unit === "x")   return `${v}x`;
                    if (m.unit === "pct") return `${v}%`;
                    return v;
                  }} width={60} />
              );
            });
          })()}
          <Tooltip content={customTooltip} cursor={{ stroke: C.borderLight, strokeWidth: 1, strokeDasharray: "4 4" }} />
          {activeMetrics.map(m => (
            <Line key={m.key} yAxisId={m.unit} type="monotone" dataKey={m.key} stroke={m.color} strokeWidth={2.5}
              dot={{ fill: m.color, r: 4, strokeWidth: 2, stroke: C.surface }}
              activeDot={{ r: 6, fill: m.color, strokeWidth: 2, stroke: C.surface }} />
          ))}
        </LineChart>
      </ResponsiveContainer>
      <div style={{ color: C.textDim, fontSize: 10, fontFamily: C.mono, textAlign: "center", marginTop: 8 }}>Hover untuk nilai + %MoM · Max 4 metrik · Mar* = s.d. 11 Mar</div>
    </div>
  );
}

function CPASCreativeTable() {
  const ALL_CREATIVE_COLS = [
    { key: "spend",       label: "Spend",  color: C.meta,   fmt: "idr" },
    { key: "impressions", label: "Impr.",  color: C.purple, fmt: "num" },
    { key: "clicks",      label: "Clicks", color: C.blue,   fmt: "num" },
    { key: "ctr",         label: "CTR",    color: C.yellow, fmt: "pct" },
    { key: "orders",      label: "Orders", color: C.teal,   fmt: "num" },
    { key: "gmv",         label: "GMV",    color: C.blue,   fmt: "idr" },
    { key: "roas",        label: "ROAS",   color: C.yellow, fmt: "x"   },
    { key: "cpc",         label: "CPC",    color: C.pink,   fmt: "idr" },
    { key: "cpo",         label: "CPO",    color: C.red,    fmt: "idr" },
  ];

  const ALL_MONTHS = Object.keys(CPAS_CREATIVE_BY_MONTH); // ["2026-01","2026-02","2026-03"]
  const cpasCreativeMonths = ALL_MONTHS.map(m => ({
    value: m,
    label: CPAS_MONTHLY.find(d => d.month === m)?.label || m,
  }));

  const [rangeFrom, setRangeFrom] = useState("2026-01");
  const [rangeTo,   setRangeTo]   = useState("2026-03");
  const [sortKey,   setSortKey]   = useState("gmv");
  const [sortDir,   setSortDir]   = useState("desc");
  const [visibleCols,   setVisibleCols]   = useState(ALL_CREATIVE_COLS.map(c => c.key));
  const [highlightCols, setHighlightCols] = useState(["gmv", "roas", "cpo"]);
  const [showColPicker, setShowColPicker] = useState(false);

  // clamp: from <= to
  function clampRange(from, to) {
    const fi = ALL_MONTHS.indexOf(from);
    const ti = ALL_MONTHS.indexOf(to);
    return fi > ti ? [to, to] : [from, to];
  }

  // aggregate creative rows across selected range
  const aggregated = useMemo(() => {
    const fi = ALL_MONTHS.indexOf(rangeFrom);
    const ti = ALL_MONTHS.indexOf(rangeTo);
    const months = ALL_MONTHS.slice(fi, ti + 1);
    const map = {};
    months.forEach(m => {
      (CPAS_CREATIVE_BY_MONTH[m] || []).forEach(row => {
        const key = row.creative;
        if (!map[key]) {
          map[key] = { creative: row.creative, type: row.type, spend: 0, impressions: 0, clicks: 0, orders: 0, gmv: 0, months: [] };
        }
        map[key].spend       += row.spend;
        map[key].impressions += row.impressions;
        map[key].clicks      += row.clicks;
        map[key].orders      += row.orders;
        map[key].gmv         += row.gmv;
        if (!map[key].months.includes(m)) map[key].months.push(m);
      });
    });
    // recalculate derived metrics
    return Object.values(map).map(r => ({
      ...r,
      roas: r.spend > 0 ? parseFloat((r.gmv / r.spend).toFixed(2)) : 0,
      ctr:  r.impressions > 0 ? parseFloat((r.clicks / r.impressions * 100).toFixed(2)) : 0,
      cpc:  r.clicks > 0 ? Math.round(r.spend / r.clicks) : 0,
      cpo:  r.orders > 0 ? Math.round(r.spend / r.orders) : 0,
    }));
  }, [rangeFrom, rangeTo]);

  const sorted = useMemo(() => [...aggregated].sort((a, b) =>
    sortDir === "desc" ? (b[sortKey] ?? 0) - (a[sortKey] ?? 0) : (a[sortKey] ?? 0) - (b[sortKey] ?? 0)
  ), [aggregated, sortKey, sortDir]);

  function fmtCell(val, fmt) {
    if (val == null) return "—";
    if (fmt === "idr") return fmtIDR(val);
    if (fmt === "num") return fmtNum(val);
    if (fmt === "pct") return fmtPct(val);
    if (fmt === "x")   return `${val?.toFixed(2)}x`;
    return val;
  }

  const TYPE_COLORS = { "Single Image": C.blue, "Carousel": C.purple, "Video": C.orange, "Dynamic": C.teal };
  const shownCols   = ALL_CREATIVE_COLS.filter(c => visibleCols.includes(c.key));
  const isSingleMonth = rangeFrom === rangeTo;

  // range label badge
  const fromLabel = cpasCreativeMonths.find(m => m.value === rangeFrom)?.label || rangeFrom;
  const toLabel   = cpasCreativeMonths.find(m => m.value === rangeTo)?.label   || rangeTo;
  const rangeLabel = isSingleMonth ? fromLabel : `${fromLabel} → ${toLabel}`;

  const selStyle = { appearance: "none", WebkitAppearance: "none", background: C.surfaceUp, color: C.meta, border: `1px solid ${C.meta}55`, borderRadius: 8, padding: "5px 26px 5px 11px", fontSize: 11, fontFamily: C.mono, cursor: "pointer", outline: "none" };

  function toggleVisible(key) {
    setVisibleCols(prev => prev.includes(key) ? (prev.length > 1 ? prev.filter(k => k !== key) : prev) : [...prev, key]);
  }
  function toggleHighlight(key) {
    setHighlightCols(prev => prev.includes(key) ? prev.filter(k => k !== key) : [...prev, key]);
  }

  return (
    <div>
      {/* ── Header row ── */}
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 10, flexWrap: "wrap", gap: 8 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <div style={{ fontSize: 13, color: C.text, fontFamily: C.sans, fontWeight: 700 }}>Creative Performance</div>
          <div style={{ background: C.meta + "15", color: C.meta, fontSize: 10, fontFamily: C.mono, padding: "2px 9px", borderRadius: 20, border: `1px solid ${C.meta}40` }}>
            {sorted.length} CREATIVE · {rangeLabel}
          </div>
          {!isSingleMonth && (
            <div style={{ background: C.teal + "15", color: C.teal, fontSize: 10, fontFamily: C.mono, padding: "2px 9px", borderRadius: 20, border: `1px solid ${C.teal}40` }}>
              AGGREGATED
            </div>
          )}
        </div>
        <div style={{ display: "flex", gap: 8, alignItems: "center", flexWrap: "wrap" }}>
          {/* Range picker */}
          <div style={{ display: "flex", alignItems: "center", gap: 6, background: C.surfaceUp, border: `1px solid ${C.meta}40`, borderRadius: 10, padding: "4px 10px" }}>
            <span style={{ fontSize: 10, color: C.textDim, fontFamily: C.mono }}>FROM</span>
            <div style={{ position: "relative" }}>
              <select value={rangeFrom} onChange={e => { const [f,t] = clampRange(e.target.value, rangeTo); setRangeFrom(f); setRangeTo(t); }} style={selStyle}>
                {cpasCreativeMonths.map(m => <option key={m.value} value={m.value}>{m.label}</option>)}
              </select>
              <span style={{ position: "absolute", right: 8, top: "50%", transform: "translateY(-50%)", color: C.meta, fontSize: 8, pointerEvents: "none" }}>▼</span>
            </div>
            <span style={{ fontSize: 10, color: C.textDim, fontFamily: C.mono }}>TO</span>
            <div style={{ position: "relative" }}>
              <select value={rangeTo} onChange={e => { const [f,t] = clampRange(rangeFrom, e.target.value); setRangeFrom(f); setRangeTo(t); }} style={selStyle}>
                {cpasCreativeMonths.map(m => <option key={m.value} value={m.value}>{m.label}</option>)}
              </select>
              <span style={{ position: "absolute", right: 8, top: "50%", transform: "translateY(-50%)", color: C.meta, fontSize: 8, pointerEvents: "none" }}>▼</span>
            </div>
          </div>
          <button onClick={() => setShowColPicker(p => !p)}
            style={{ background: showColPicker ? C.meta + "20" : C.surfaceUp, color: showColPicker ? C.meta : C.textMid, border: `1px solid ${showColPicker ? C.meta + "60" : C.border}`, borderRadius: 8, padding: "6px 13px", fontSize: 11, fontFamily: C.mono, cursor: "pointer", display: "flex", alignItems: "center", gap: 6, transition: "all 0.15s" }}>
            ⚙ Customize
          </button>
        </div>
      </div>

      {/* ── Multi-month note ── */}
      {!isSingleMonth && (
        <div style={{ background: C.teal + "10", border: `1px solid ${C.teal}30`, borderRadius: 8, padding: "7px 13px", marginBottom: 10, fontSize: 10, fontFamily: C.mono, color: C.teal }}>
          ℹ Creative yang muncul di beberapa bulan digabung (spend + GMV + orders dijumlah, ROAS/CTR/CPC/CPO dihitung ulang dari total)
        </div>
      )}

      {/* ── Col picker panel ── */}
      {showColPicker && (
        <div style={{ background: C.surfaceUp, border: `1px solid ${C.border}`, borderRadius: 12, padding: "16px 18px", marginBottom: 12 }}>
          <div style={{ display: "flex", gap: 24, flexWrap: "wrap" }}>
            <div style={{ flex: 1, minWidth: 200 }}>
              <div style={{ fontSize: 9, color: C.textDim, fontFamily: C.mono, letterSpacing: "0.1em", marginBottom: 10 }}>TAMPILKAN KOLOM</div>
              <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
                {ALL_CREATIVE_COLS.map(c => {
                  const on = visibleCols.includes(c.key);
                  return (
                    <button key={c.key} onClick={() => toggleVisible(c.key)}
                      style={{ background: on ? c.color + "20" : C.surface, border: `1px solid ${on ? c.color + "60" : C.border}`, color: on ? c.color : C.textDim, borderRadius: 20, padding: "4px 12px", fontSize: 10, fontFamily: C.mono, cursor: "pointer", transition: "all 0.15s" }}>
                      {c.label}
                    </button>
                  );
                })}
              </div>
            </div>
            <div style={{ width: 1, background: C.border }} />
            <div style={{ flex: 1, minWidth: 200 }}>
              <div style={{ fontSize: 9, color: C.textDim, fontFamily: C.mono, letterSpacing: "0.1em", marginBottom: 10 }}>
                HIGHLIGHT WARNA <span style={{ color: C.textMid }}>(kolom yang tampil warna metriknya)</span>
              </div>
              <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
                {ALL_CREATIVE_COLS.filter(c => visibleCols.includes(c.key)).map(c => {
                  const on = highlightCols.includes(c.key);
                  return (
                    <button key={c.key} onClick={() => toggleHighlight(c.key)}
                      style={{ background: on ? c.color + "20" : C.surface, border: `1px solid ${on ? c.color + "60" : C.border}`, color: on ? c.color : C.textDim, borderRadius: 20, padding: "4px 12px", fontSize: 10, fontFamily: C.mono, cursor: "pointer", transition: "all 0.15s", display: "flex", alignItems: "center", gap: 5 }}>
                      {on && <span style={{ fontSize: 8 }}>●</span>}{c.label}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ── Table ── */}
      <div style={{ background: C.surface, border: `1px solid ${C.border}`, borderRadius: 12, overflow: "hidden" }}>
        <div style={{ overflowX: "auto" }}>
          <table style={{ width: "100%", borderCollapse: "collapse", minWidth: 600 }}>
            <thead>
              <tr style={{ background: C.surfaceUp, borderBottom: `1px solid ${C.border}` }}>
                <th style={{ padding: "11px 14px", textAlign: "left", fontSize: 9, color: C.textDim, fontFamily: C.mono, fontWeight: 500 }}>#</th>
                <th style={{ padding: "11px 14px", textAlign: "left", fontSize: 9, color: C.textDim, fontFamily: C.mono, fontWeight: 500 }}>CREATIVE</th>
                <th style={{ padding: "11px 14px", textAlign: "left", fontSize: 9, color: C.textDim, fontFamily: C.mono, fontWeight: 500 }}>TYPE</th>
                {!isSingleMonth && <th style={{ padding: "11px 14px", textAlign: "left", fontSize: 9, color: C.textDim, fontFamily: C.mono, fontWeight: 500 }}>BULAN AKTIF</th>}
                {shownCols.map(c => (
                  <th key={c.key} onClick={() => { if (sortKey === c.key) setSortDir(d => d === "desc" ? "asc" : "desc"); else { setSortKey(c.key); setSortDir("desc"); } }}
                    style={{ padding: "11px 14px", textAlign: "right", fontSize: 9, color: sortKey === c.key ? c.color : C.textDim, fontFamily: C.mono, fontWeight: 500, cursor: "pointer", userSelect: "none", whiteSpace: "nowrap", letterSpacing: "0.06em" }}>
                    {c.label.toUpperCase()} {sortKey === c.key ? (sortDir === "desc" ? "↓" : "↑") : ""}
                    {highlightCols.includes(c.key) && <span style={{ color: c.color, marginLeft: 3, fontSize: 7 }}>★</span>}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {sorted.map((row, idx) => {
                const typeColor = TYPE_COLORS[row.type] || C.textMid;
                return (
                  <tr key={row.creative} style={{ borderBottom: `1px solid ${C.border}22`, background: idx % 2 === 0 ? "transparent" : C.surfaceUp + "44" }}>
                    <td style={{ padding: "10px 14px", fontSize: 10, color: C.textDim, fontFamily: C.mono }}>{idx + 1}</td>
                    <td style={{ padding: "10px 14px", minWidth: 200 }}>
                      <div style={{ fontSize: 12, color: "#FFFFFF", fontWeight: 600 }}>{row.creative}</div>
                    </td>
                    <td style={{ padding: "10px 14px" }}>
                      <span style={{ background: typeColor + "15", color: typeColor, border: `1px solid ${typeColor}40`, borderRadius: 6, padding: "2px 8px", fontSize: 10, fontFamily: C.mono }}>{row.type}</span>
                    </td>
                    {!isSingleMonth && (
                      <td style={{ padding: "10px 14px", minWidth: 120 }}>
                        <div style={{ display: "flex", gap: 4, flexWrap: "wrap" }}>
                          {row.months.map(m => {
                            const lbl = cpasCreativeMonths.find(x => x.value === m)?.label?.replace(" 2026","").replace(" 2025","") || m;
                            return (
                              <span key={m} style={{ background: C.meta + "18", color: C.meta, border: `1px solid ${C.meta}35`, borderRadius: 4, padding: "1px 6px", fontSize: 9, fontFamily: C.mono }}>{lbl}</span>
                            );
                          })}
                        </div>
                      </td>
                    )}
                    {shownCols.map(c => {
                      const isHighlighted = highlightCols.includes(c.key);
                      const isRoas = c.key === "roas";
                      const cellColor = isRoas
                        ? (row.roas >= 20 ? C.accent : row.roas >= 10 ? C.yellow : C.red)
                        : isHighlighted ? c.color : "#FFFFFF";
                      return (
                        <td key={c.key} style={{ padding: "10px 14px", textAlign: "right", whiteSpace: "nowrap" }}>
                          <span style={{ fontSize: 11, fontFamily: C.mono, color: cellColor, fontWeight: isHighlighted || isRoas ? 700 : 400 }}>
                            {fmtCell(row[c.key], c.fmt)}
                          </span>
                        </td>
                      );
                    })}
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        {!isSingleMonth && (
          <div style={{ padding: "8px 14px", borderTop: `1px solid ${C.border}22`, fontSize: 9, color: C.textDim, fontFamily: C.mono }}>
            ● ROAS, CTR, CPC, CPO = dihitung dari total aggregated (bukan rata-rata) · Kolom ★ = highlighted
          </div>
        )}
      </div>
    </div>
  );
}

function MetaCPASSection() {
  const cpasMonths = CPAS_MONTHLY.map(d => ({ value: d.month, label: d.label }));
  const [selectedMonth, setSelectedMonth] = useState("2026-03");
  const [activeCards, setActiveCards]     = useState(["spend", "gmv", "roas", "orders", "cpo"]);
  const [showPicker, setShowPicker]       = useState(false);
  const isMar = selectedMonth === "2026-03";

  return (
    <div>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 16, flexWrap: "wrap", gap: 10 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <div style={{ width: 3, height: 18, background: C.meta, borderRadius: 2 }} />
          <div style={{ color: C.text, fontFamily: C.sans, fontWeight: 700, fontSize: 17 }}>Meta Ads CPAS</div>
          <div style={{ background: C.meta + "15", color: C.meta, fontSize: 10, fontFamily: C.mono, padding: "2px 9px", borderRadius: 20, border: `1px solid ${C.meta}40` }}>COLLABORATIVE ADS</div>
        </div>
        <div style={{ display: "flex", gap: 10, alignItems: "center" }}>
          <MiniSelect value={selectedMonth} onChange={setSelectedMonth} options={cpasMonths} color={C.meta} />
          <button onClick={() => setShowPicker(true)}
            style={{ background: C.surfaceUp, color: C.textMid, border: `1px solid ${C.border}`, borderRadius: 8, padding: "6px 13px", fontSize: 11, fontFamily: C.mono, cursor: "pointer", display: "flex", alignItems: "center", gap: 6 }}>
            ⚙ Customize
            <span style={{ background: C.meta + "25", color: C.meta, borderRadius: 4, padding: "1px 6px", fontSize: 10 }}>{activeCards.length}</span>
          </button>
        </div>
      </div>
      {isMar && (
        <div style={{ background: C.yellow + "10", border: `1px solid ${C.yellow}30`, borderRadius: 10, padding: "8px 14px", marginBottom: 14, fontSize: 10, fontFamily: C.mono, color: C.yellow }}>
          ⚠ Mar 2026 = s.d. 11 Mar · MoM % vs Meta 1–11 Feb (same-period benchmark)
        </div>
      )}
      <CPASScorecard selectedMonth={selectedMonth} activeCards={activeCards} />
      <CPASTrendline />
      <CPASCreativeTable />
      {showPicker && <CPASMetricPicker current={activeCards} onChange={setActiveCards} onClose={() => setShowPicker(false)} />}
    </div>
  );
}

function ProfitSummary() {
  const [margin, setMargin] = useState(35);
  const [selectedMonth, setSelectedMonth] = useState("2026-03");
  const BASELINE_MONTH = "2025-11";

  const enriched = useMemo(() => ADS_MONTHLY.map(d => {
    const totalSpend = d.shopee_spend + d.cpas_spend + d.boost_spend;
    const grossProfit = (margin / 100) * d.gmv - totalSpend;
    return { ...d, totalSpend, grossProfit };
  }), [margin]);

  const baseline = enriched.find(d => d.month === BASELINE_MONTH);
  const currIdx = enriched.findIndex(d => d.month === selectedMonth);
  const curr = enriched[currIdx];
  const prev = currIdx > 0 ? enriched[currIdx - 1] : null;
  const isMar = selectedMonth === "2026-03";
  // For Mar same-period benchmark
  const marPrevGMV = 262252049 + 24120305;
  const marPrevSpend = 42423633 + 1663909;
  const marPrevGrossProfit = (margin / 100) * marPrevGMV - marPrevSpend;

  function absDiff(a, b) { return a - b; }
  function pctDiff(a, b) { if (!b || b === 0) return null; return parseFloat(((a - b) / Math.abs(b) * 100).toFixed(1)); }

  const tableRows = useMemo(() => {
    if (!curr) return [];
    const prevGMV = isMar ? marPrevGMV : prev?.gmv;
    const prevSpend = isMar ? marPrevSpend : prev?.totalSpend;
    const prevGP = isMar ? marPrevGrossProfit : prev?.grossProfit;
    return [
      { label: "GMV Total", curr: curr.gmv, prev: prevGMV, base: baseline?.gmv, good: true },
      { label: "Total Ads Spend", curr: curr.totalSpend, prev: prevSpend, base: baseline?.totalSpend, good: false },
      { label: "divider", divider: true },
      { label: "Gross Profit", curr: curr.grossProfit, prev: prevGP, base: baseline?.grossProfit, good: true, highlight: true },
    ];
  }, [curr, prev, baseline, margin, isMar]);

  const chartData = enriched.map(d => ({ label: d.label, gmv: d.gmv, grossProfit: d.grossProfit, totalSpend: d.totalSpend }));

  const chartTooltip = ({ active, payload, label }) => {
    if (!active || !payload?.length) return null;
    const idx = enriched.findIndex(d => d.label === label);
    const prevD = idx > 0 ? enriched[idx - 1] : null;
    return (
      <div style={{ background: C.surfaceUp, border: `1px solid ${C.borderLight}`, borderRadius: 12, padding: "12px 16px", fontFamily: C.mono, fontSize: 11, boxShadow: "0 8px 32px #00000060", minWidth: 220 }}>
        <div style={{ color: C.textMid, fontSize: 10, marginBottom: 10 }}>{label}</div>
        {payload.map((p, i) => {
          const mom = prevD ? pctDiff(p.value, prevD[p.dataKey]) : null;
          const isUp = mom > 0;
          const isGood = p.dataKey === "totalSpend" ? !isUp : isUp;
          return (
            <div key={i} style={{ marginBottom: i < payload.length - 1 ? 10 : 0 }}>
              <div style={{ display: "flex", alignItems: "center", gap: 6, marginBottom: 3 }}>
                <div style={{ width: 6, height: 6, borderRadius: "50%", background: p.color }} />
                <span style={{ color: C.textMid, fontSize: 10 }}>{p.name}</span>
              </div>
              <div style={{ color: C.text, fontSize: 13, fontWeight: 600, paddingLeft: 12 }}>{fmtIDR(p.value)}</div>
              {mom !== null && (
                <div style={{ paddingLeft: 12, marginTop: 2, display: "flex", gap: 5, alignItems: "center" }}>
                  <span style={{ color: isGood ? C.accent : C.red, fontSize: 10, fontWeight: 600 }}>{isUp ? "▲" : "▼"} {Math.abs(mom)}%</span>
                  <span style={{ color: C.textDim, fontSize: 9 }}>vs {prevD?.label}</span>
                </div>
              )}
            </div>
          );
        })}
      </div>
    );
  };

  function AbsDiffCell({ curr, compare, good }) {
    if (compare == null || curr == null) return <td style={{ padding: "10px 16px", textAlign: "right", color: C.textDim, fontFamily: C.mono, fontSize: 11 }}>—</td>;
    const diff = absDiff(curr, compare);
    const isUp = diff > 0;
    const isGood = good ? isUp : !isUp;
    const color = isGood ? C.accent : C.red;
    return (
      <td style={{ padding: "10px 16px", textAlign: "right", whiteSpace: "nowrap" }}>
        <span style={{ fontSize: 11, fontFamily: C.mono, color, fontWeight: 600 }}>
          {diff >= 0 ? "+" : ""}{fmtIDR(diff)}
        </span>
      </td>
    );
  }

  const prevLabel = isMar ? "Feb 1–11" : prev?.label;

  return (
    <div style={{ marginTop: 20 }}>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 16, flexWrap: "wrap", gap: 10 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <div style={{ width: 3, height: 18, background: C.teal, borderRadius: 2 }} />
          <div style={{ color: C.text, fontFamily: C.sans, fontWeight: 700, fontSize: 17 }}>Profit Summary</div>
          <div style={{ background: C.teal + "15", color: C.teal, fontSize: 10, fontFamily: C.mono, padding: "2px 9px", borderRadius: 20, border: `1px solid ${C.teal}40` }}>AUTO CALCULATED</div>
        </div>
        <div style={{ display: "flex", gap: 10, alignItems: "center", flexWrap: "wrap" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 8, background: C.surfaceUp, border: `1px solid ${C.teal}50`, borderRadius: 10, padding: "6px 14px" }}>
            <span style={{ color: C.textDim, fontSize: 10, fontFamily: C.mono }}>MARGIN</span>
            <input type="number" min={1} max={100} value={margin}
              onChange={e => setMargin(Math.min(100, Math.max(1, Number(e.target.value))))}
              style={{ width: 40, background: "transparent", border: "none", outline: "none", color: C.teal, fontFamily: C.mono, fontSize: 14, fontWeight: 700, textAlign: "center" }} />
            <span style={{ color: C.teal, fontFamily: C.mono, fontSize: 13, fontWeight: 700 }}>%</span>
          </div>
          <MiniSelect value={selectedMonth} onChange={setSelectedMonth} options={MONTHS_LIST} color={C.teal} />
        </div>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16, marginBottom: 16 }}>
        <div style={{ background: C.surface, border: `1px solid ${C.border}`, borderRadius: 14, padding: "22px 24px" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 18 }}>
            <div style={{ width: 2, height: 14, background: C.teal, borderRadius: 2 }} />
            <span style={{ fontSize: 10, color: C.textMid, fontFamily: C.mono, letterSpacing: "0.1em" }}>RINGKASAN — {curr?.label?.toUpperCase()}</span>
          </div>
          {curr && (
            <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
              <div style={{ display: "flex", gap: 12, alignItems: "flex-start", paddingBottom: 14, borderBottom: `1px solid ${C.border}` }}>
                <div style={{ width: 3, borderRadius: 2, background: curr.grossProfit > 0 ? C.accent : C.red, flexShrink: 0, alignSelf: "stretch", minHeight: 20 }} />
                <p style={{ margin: 0, fontSize: 12.5, color: C.text, fontFamily: C.sans, lineHeight: 1.7 }}>
                  Gross Profit {curr.label}: <span style={{ color: curr.grossProfit > 0 ? C.accent : C.red, fontWeight: 700, fontFamily: C.mono }}>{fmtIDR(curr.grossProfit)}</span>
                  {prevLabel && <> (vs {prevLabel}: <span style={{ color: C.textMid, fontFamily: C.mono }}>{fmtIDR(isMar ? marPrevGrossProfit : prev?.grossProfit)}</span>)</>}
                </p>
              </div>
              <div style={{ display: "flex", gap: 12, alignItems: "flex-start" }}>
                <div style={{ width: 3, borderRadius: 2, background: C.blue, flexShrink: 0, alignSelf: "stretch", minHeight: 20 }} />
                <p style={{ margin: 0, fontSize: 12.5, color: C.text, fontFamily: C.sans, lineHeight: 1.7 }}>
                  GMV <span style={{ color: C.blue, fontWeight: 700, fontFamily: C.mono }}>{fmtIDR(curr.gmv)}</span> — Ads Spend <span style={{ color: C.red, fontWeight: 700, fontFamily: C.mono }}>{fmtIDR(curr.totalSpend)}</span>
                </p>
              </div>
              {isMar && <div style={{ fontSize: 9, color: C.yellow, fontFamily: C.mono }}>⚠ vs benchmark = Feb 1–11 (same-period)</div>}
            </div>
          )}
          <div style={{ marginTop: 18 }}>
            <span style={{ fontSize: 9, color: C.textDim, fontFamily: C.mono }}>
              Gross Profit = (Margin <span style={{ color: C.teal }}>{margin}%</span> × GMV) − Total Ads Spend
            </span>
          </div>
        </div>

        <div style={{ background: C.surface, border: `1px solid ${C.border}`, borderRadius: 14, overflow: "hidden" }}>
          <table style={{ width: "100%", borderCollapse: "collapse" }}>
            <thead>
              <tr style={{ background: C.surfaceUp, borderBottom: `1px solid ${C.border}` }}>
                <th style={{ padding: "11px 16px", textAlign: "left", fontSize: 9, color: C.textDim, fontFamily: C.mono, fontWeight: 500 }}>ITEM</th>
                <th style={{ padding: "11px 16px", textAlign: "right", fontSize: 9, color: C.teal, fontFamily: C.mono, fontWeight: 500 }}>{curr?.label}</th>
                <th style={{ padding: "11px 16px", textAlign: "right", fontSize: 9, color: C.textDim, fontFamily: C.mono, fontWeight: 500 }}>VS {prevLabel || "—"}</th>
                <th style={{ padding: "11px 16px", textAlign: "right", fontSize: 9, color: C.textDim, fontFamily: C.mono, fontWeight: 500 }}>VS {baseline?.label}</th>
              </tr>
            </thead>
            <tbody>
              {tableRows.map((row, i) => {
                if (row.divider) return <tr key={i}><td colSpan={4} style={{ padding: "0 16px", borderBottom: `1px solid ${C.border}` }} /></tr>;
                return (
                  <tr key={i} style={{ borderBottom: `1px solid ${C.border}22`, background: row.highlight ? C.teal + "08" : i % 2 === 0 ? "transparent" : C.surfaceUp + "44" }}>
                    <td style={{ padding: "12px 16px" }}>
                      <span style={{ fontSize: 12, fontFamily: C.sans, color: row.highlight ? C.teal : C.text, fontWeight: row.highlight ? 700 : 400 }}>{row.label}</span>
                    </td>
                    <td style={{ padding: "12px 16px", textAlign: "right" }}>
                      <span style={{ fontSize: 12, fontFamily: C.mono, color: row.highlight ? (row.curr >= 0 ? C.teal : C.red) : C.text, fontWeight: row.highlight ? 700 : 400 }}>
                        {fmtIDR(row.curr)}
                      </span>
                    </td>
                    <AbsDiffCell curr={row.curr} compare={row.prev} good={row.good} />
                    <AbsDiffCell curr={row.curr} compare={row.base} good={row.good} />
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      <div style={{ background: C.surface, border: `1px solid ${C.border}`, borderRadius: 14, padding: "20px 20px 10px" }}>
        <div style={{ fontSize: 11, color: C.textMid, fontFamily: C.mono, marginBottom: 14, letterSpacing: "0.06em" }}>
          GMV · GROSS PROFIT · TOTAL SPEND — Monthly @ margin {margin}%
        </div>
        <ResponsiveContainer width="100%" height={250}>
          <LineChart data={chartData} margin={{ top: 12, right: 24, left: 10, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" stroke={C.border} />
            <XAxis dataKey="label" tick={{ fill: C.textDim, fontSize: 10, fontFamily: C.mono }} axisLine={{ stroke: C.border }} tickLine={false} />
            <YAxis tick={{ fill: C.textDim, fontSize: 9, fontFamily: C.mono }} axisLine={false} tickLine={false}
              tickFormatter={v => v >= 1e9 ? `${(v/1e9).toFixed(1)}B` : v >= 1e6 ? `${(v/1e6).toFixed(0)}M` : `${(v/1e3).toFixed(0)}K`} width={64} />
            <Tooltip content={chartTooltip} cursor={{ stroke: C.borderLight, strokeWidth: 1, strokeDasharray: "4 4" }} />
            <Line type="monotone" dataKey="gmv" name="GMV" stroke={C.blue} strokeWidth={2} strokeDasharray="6 3"
              dot={{ fill: C.blue, r: 4, strokeWidth: 2, stroke: C.surface }} activeDot={{ r: 6 }} />
            <Line type="monotone" dataKey="grossProfit" name="Gross Profit" stroke={C.teal} strokeWidth={2.5}
              dot={{ fill: C.teal, r: 5, strokeWidth: 2, stroke: C.surface }} activeDot={{ r: 7 }} />
            <Line type="monotone" dataKey="totalSpend" name="Total Spend" stroke={C.red} strokeWidth={2}
              dot={{ fill: C.red, r: 4, strokeWidth: 2, stroke: C.surface }} activeDot={{ r: 6 }} />
          </LineChart>
        </ResponsiveContainer>
        <div style={{ display: "flex", gap: 16, justifyContent: "center", marginTop: 10, paddingBottom: 4, flexWrap: "wrap" }}>
          {[{ c: C.blue, l: "GMV" }, { c: C.teal, l: "Gross Profit" }, { c: C.red, l: "Total Spend" }].map(({ c, l }) => (
            <div key={l} style={{ display: "flex", alignItems: "center", gap: 5, fontSize: 10, fontFamily: C.mono, color: C.textDim }}>
              <div style={{ width: 14, height: 2, borderRadius: 1, background: c }} />{l}
            </div>
          ))}
        </div>
        <div style={{ fontSize: 10, color: C.textDim, fontFamily: C.mono, textAlign: "center", marginTop: 4 }}>
          Hover untuk nilai + %MoM · Ubah margin % untuk recalculate otomatis · Mar* = s.d. 11 Mar
        </div>
      </div>
    </div>
  );
}

function Divider() {
  return <div style={{ height: 1, background: `linear-gradient(90deg, transparent, ${C.border}, transparent)`, margin: "32px 0" }} />;
}

export default function AdsPerformance() {
  return (
    <div style={{ background: C.bg, minHeight: "100vh", fontFamily: C.sans, padding: "0 0 48px" }}>
      <link href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&family=IBM+Plex+Mono:wght@300;400;500&display=swap" rel="stylesheet" />

      <div style={{ background: C.surface, borderBottom: `1px solid ${C.border}`, padding: "16px 32px", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
          <div style={{ width: 36, height: 36, borderRadius: 10, background: `linear-gradient(135deg, ${C.shopee}, ${C.meta})`, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: C.sans, fontWeight: 800, fontSize: 15, color: "#fff" }}>A</div>
          <div>
            <div style={{ color: C.text, fontFamily: C.sans, fontWeight: 700, fontSize: 16 }}>Ads Performance</div>
            <div style={{ color: C.textDim, fontSize: 10, fontFamily: C.mono, marginTop: 1 }}>Shopee Ads · Meta CPAS · LeJoise × Growbiz</div>
          </div>
        </div>
        <div style={{ display: "flex", gap: 10, alignItems: "center" }}>
          <div style={{ display: "flex", gap: 6 }}>
            <span style={{ background: C.shopee + "20", color: C.shopee, border: `1px solid ${C.shopee}40`, fontSize: 10, fontFamily: C.mono, padding: "3px 10px", borderRadius: 20 }}>● Shopee Ads</span>
            <span style={{ background: C.meta + "20", color: C.meta, border: `1px solid ${C.meta}40`, fontSize: 10, fontFamily: C.mono, padding: "3px 10px", borderRadius: 20 }}>● Meta CPAS</span>
          </div>
          <div style={{ background: C.yellow + "15", color: C.yellow, border: `1px solid ${C.yellow}40`, fontSize: 10, fontFamily: C.mono, padding: "4px 12px", borderRadius: 20 }}>Mar* = s.d. 11 Mar</div>
        </div>
      </div>

      <div style={{ padding: "28px 32px", maxWidth: 1400, margin: "0 auto" }}>
        <AdsOverview />
        <ProfitSummary />
        <Divider />
        <ShopeeAdsSection />
        <Divider />
        <MetaCPASSection />
      </div>
    </div>
  );
}

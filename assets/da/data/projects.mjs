// Aggregate project outputs. Source links and definitions accompany each study.
export default {
  "retail": {
    "customers": 4338,
    "lineItems": 397884,
    "grossGBP": 8911407.9,
    "start": "2010-12-01",
    "end": "2011-12-09",
    "segments": [
      {
        "cluster": 0,
        "label": "Established",
        "customers": 1200,
        "customerShare": 0.27662517,
        "orders": 5015,
        "avgOrders": 4.179167,
        "avgDaysSinceLastOrder": 68.12,
        "avgGrossGBP": 1829.636994,
        "grossGBP": 2195564.39,
        "salesShare": 0.24637683
      },
      {
        "cluster": 1,
        "label": "High frequency",
        "customers": 694,
        "customerShare": 0.15998156,
        "orders": 9653,
        "avgOrders": 13.909222,
        "avgDaysSinceLastOrder": 10.54611,
        "avgGrossGBP": 8225.799769,
        "grossGBP": 5708705.04,
        "salesShare": 0.64060641
      },
      {
        "cluster": 2,
        "label": "Recent",
        "customers": 806,
        "customerShare": 0.18579991,
        "orders": 1704,
        "avgOrders": 2.114144,
        "avgDaysSinceLastOrder": 17.090571,
        "avgGrossGBP": 543.46773,
        "grossGBP": 438034.99,
        "salesShare": 0.04915441
      },
      {
        "cluster": 3,
        "label": "Inactive",
        "customers": 1638,
        "customerShare": 0.37759336,
        "orders": 2160,
        "avgOrders": 1.318681,
        "avgDaysSinceLastOrder": 179.637973,
        "avgGrossGBP": 347.438023,
        "grossGBP": 569103.48,
        "salesShare": 0.06386235
      }
    ],
    "churn": {
      "cutoff": "2011-11-09",
      "windowDays": 30,
      "trainCustomers": 2849,
      "testCustomers": 1221,
      "testPositiveCustomers": 807,
      "precision": 0.74,
      "recall": 0.86,
      "f1": 0.7974828375286042,
      "rocAuc": 0.7208603463654376
    },
    "notes": [
      "Gross sales include only positive-quantity, positive-price rows with customer IDs. Returns excluded. Currency GBP.",
      "K-means on standardized log1p RFM at the final purchase. Segment names describe observed behavior. Customer counts are uniquely reconstructed from published six-decimal cluster means, integer day and order totals, and the 4,338 total. Sales reconstructed from cluster means, rounded to pence.",
      "Churn means no purchase in the 30 days after the cutoff. The churn model used only prior purchases. Segment shares use the full sample and do not represent churn rates."
    ],
    "source": "https://github.com/LovRanRan/behavioral-customer-intelligence/blob/main/notebooks/01_data_cleaning.ipynb",
    "data": "https://archive.ics.uci.edu/dataset/352/online+retail"
  },
  "wayfinder": {
    "date": "2026-06-15",
    "repos": 10,
    "results": [
      {
        "bucket": "all",
        "wayfinder": {
          "attempts": 40,
          "completed": 40,
          "factualScore": 0.481667,
          "citationScore": 0.776368,
          "recordedTokens": 396223,
          "p50CompletedSec": 14.069,
          "p95CompletedSec": 38.567
        },
        "baseline": {
          "attempts": 40,
          "completed": 34,
          "factualScore": 0.702451,
          "citationScore": 0.883765,
          "recordedTokens": 4812463,
          "p50CompletedSec": 97.638,
          "p95CompletedSec": 219.99
        }
      },
      {
        "bucket": "architecture",
        "wayfinder": {
          "attempts": 10,
          "completed": 10,
          "factualScore": 0.801667,
          "citationScore": 0.780444,
          "recordedTokens": 136588,
          "p50CompletedSec": 15.324,
          "p95CompletedSec": 21.776
        },
        "baseline": {
          "attempts": 10,
          "completed": 10,
          "factualScore": 0.966667,
          "citationScore": 0.899642,
          "recordedTokens": 1590428,
          "p50CompletedSec": 99.302,
          "p95CompletedSec": 187.702
        }
      },
      {
        "bucket": "function_tracing",
        "wayfinder": {
          "attempts": 10,
          "completed": 10,
          "factualScore": 0.385,
          "citationScore": 0.930524,
          "recordedTokens": 37404,
          "p50CompletedSec": 27.126,
          "p95CompletedSec": 56.102
        },
        "baseline": {
          "attempts": 10,
          "completed": 10,
          "factualScore": 0.96,
          "citationScore": 0.896733,
          "recordedTokens": 1475330,
          "p50CompletedSec": 110.49,
          "p95CompletedSec": 174.616
        }
      },
      {
        "bucket": "claim_verification",
        "wayfinder": {
          "attempts": 10,
          "completed": 10,
          "factualScore": 0.033333,
          "citationScore": 0.564266,
          "recordedTokens": 88824,
          "p50CompletedSec": 10.049,
          "p95CompletedSec": 12.062
        },
        "baseline": {
          "attempts": 10,
          "completed": 10,
          "factualScore": 0.096667,
          "citationScore": 0.866667,
          "recordedTokens": 386989,
          "p50CompletedSec": 23.81,
          "p95CompletedSec": 51.818
        }
      },
      {
        "bucket": "bug_localization",
        "wayfinder": {
          "attempts": 10,
          "completed": 10,
          "factualScore": 0.706667,
          "citationScore": 0.830238,
          "recordedTokens": 133407,
          "p50CompletedSec": 12.082,
          "p95CompletedSec": 17.179
        },
        "baseline": {
          "attempts": 10,
          "completed": 4,
          "factualScore": 0.9125,
          "citationScore": 0.854396,
          "recordedTokens": 1359716,
          "p50CompletedSec": 183.247,
          "p95CompletedSec": 378.302
        }
      }
    ],
    "notes": [
      "40 matched tasks across 10 repositories. One run for each architecture. Factual and citation scores and latency percentiles are means or statistics on completed answers only.",
      "All six ReAct errors were recursion limits during bug localization. Their token counts were logged as zero. Numbers reflect agent tokens recorded by the benchmark, not full costs."
    ],
    "source": "https://github.com/LovRanRan/agent-eval-harness/blob/main/report/full_v1/EVAL_REPORT.md",
    "data": "https://github.com/LovRanRan/agent-eval-harness/tree/main/report/full_v1"
  },
  "credit": {
    "rows": [
      {
        "months": 1,
        "limit_band": "100k to <200k",
        "clients": 7400,
        "defaults": 1537,
        "flagged_clients": 759,
        "flagged_defaults": 519,
        "added_clients": 759,
        "added_defaults": 519
      },
      {
        "months": 1,
        "limit_band": "200k to <300k",
        "clients": 6033,
        "defaults": 987,
        "flagged_clients": 344,
        "flagged_defaults": 239,
        "added_clients": 344,
        "added_defaults": 239
      },
      {
        "months": 1,
        "limit_band": "300k and up",
        "clients": 5117,
        "defaults": 700,
        "flagged_clients": 179,
        "flagged_defaults": 124,
        "added_clients": 179,
        "added_defaults": 124
      },
      {
        "months": 1,
        "limit_band": "Under 100k",
        "clients": 11450,
        "defaults": 3412,
        "flagged_clients": 1848,
        "flagged_defaults": 1295,
        "added_clients": 1848,
        "added_defaults": 1295
      },
      {
        "months": 2,
        "limit_band": "100k to <200k",
        "clients": 7400,
        "defaults": 1537,
        "flagged_clients": 1239,
        "flagged_defaults": 709,
        "added_clients": 480,
        "added_defaults": 190
      },
      {
        "months": 2,
        "limit_band": "200k to <300k",
        "clients": 6033,
        "defaults": 987,
        "flagged_clients": 613,
        "flagged_defaults": 334,
        "added_clients": 269,
        "added_defaults": 95
      },
      {
        "months": 2,
        "limit_band": "300k and up",
        "clients": 5117,
        "defaults": 700,
        "flagged_clients": 330,
        "flagged_defaults": 165,
        "added_clients": 151,
        "added_defaults": 41
      },
      {
        "months": 2,
        "limit_band": "Under 100k",
        "clients": 11450,
        "defaults": 3412,
        "flagged_clients": 3219,
        "flagged_defaults": 1914,
        "added_clients": 1371,
        "added_defaults": 619
      },
      {
        "months": 3,
        "limit_band": "100k to <200k",
        "clients": 7400,
        "defaults": 1537,
        "flagged_clients": 1522,
        "flagged_defaults": 785,
        "added_clients": 283,
        "added_defaults": 76
      },
      {
        "months": 3,
        "limit_band": "200k to <300k",
        "clients": 6033,
        "defaults": 987,
        "flagged_clients": 796,
        "flagged_defaults": 374,
        "added_clients": 183,
        "added_defaults": 40
      },
      {
        "months": 3,
        "limit_band": "300k and up",
        "clients": 5117,
        "defaults": 700,
        "flagged_clients": 449,
        "flagged_defaults": 188,
        "added_clients": 119,
        "added_defaults": 23
      },
      {
        "months": 3,
        "limit_band": "Under 100k",
        "clients": 11450,
        "defaults": 3412,
        "flagged_clients": 3894,
        "flagged_defaults": 2135,
        "added_clients": 675,
        "added_defaults": 221
      },
      {
        "months": 4,
        "limit_band": "100k to <200k",
        "clients": 7400,
        "defaults": 1537,
        "flagged_clients": 1698,
        "flagged_defaults": 828,
        "added_clients": 176,
        "added_defaults": 43
      },
      {
        "months": 4,
        "limit_band": "200k to <300k",
        "clients": 6033,
        "defaults": 987,
        "flagged_clients": 905,
        "flagged_defaults": 397,
        "added_clients": 109,
        "added_defaults": 23
      },
      {
        "months": 4,
        "limit_band": "300k and up",
        "clients": 5117,
        "defaults": 700,
        "flagged_clients": 507,
        "flagged_defaults": 198,
        "added_clients": 58,
        "added_defaults": 10
      },
      {
        "months": 4,
        "limit_band": "Under 100k",
        "clients": 11450,
        "defaults": 3412,
        "flagged_clients": 4299,
        "flagged_defaults": 2259,
        "added_clients": 405,
        "added_defaults": 124
      },
      {
        "months": 5,
        "limit_band": "100k to <200k",
        "clients": 7400,
        "defaults": 1537,
        "flagged_clients": 1798,
        "flagged_defaults": 842,
        "added_clients": 100,
        "added_defaults": 14
      },
      {
        "months": 5,
        "limit_band": "200k to <300k",
        "clients": 6033,
        "defaults": 987,
        "flagged_clients": 965,
        "flagged_defaults": 409,
        "added_clients": 60,
        "added_defaults": 12
      },
      {
        "months": 5,
        "limit_band": "300k and up",
        "clients": 5117,
        "defaults": 700,
        "flagged_clients": 546,
        "flagged_defaults": 207,
        "added_clients": 39,
        "added_defaults": 9
      },
      {
        "months": 5,
        "limit_band": "Under 100k",
        "clients": 11450,
        "defaults": 3412,
        "flagged_clients": 4532,
        "flagged_defaults": 2320,
        "added_clients": 233,
        "added_defaults": 61
      },
      {
        "months": 6,
        "limit_band": "100k to <200k",
        "clients": 7400,
        "defaults": 1537,
        "flagged_clients": 1955,
        "flagged_defaults": 880,
        "added_clients": 157,
        "added_defaults": 38
      },
      {
        "months": 6,
        "limit_band": "200k to <300k",
        "clients": 6033,
        "defaults": 987,
        "flagged_clients": 1055,
        "flagged_defaults": 423,
        "added_clients": 90,
        "added_defaults": 14
      },
      {
        "months": 6,
        "limit_band": "300k and up",
        "clients": 5117,
        "defaults": 700,
        "flagged_clients": 588,
        "flagged_defaults": 211,
        "added_clients": 42,
        "added_defaults": 4
      },
      {
        "months": 6,
        "limit_band": "Under 100k",
        "clients": 11450,
        "defaults": 3412,
        "flagged_clients": 4782,
        "flagged_defaults": 2366,
        "added_clients": 250,
        "added_defaults": 46
      }
    ],
    "source": "https://github.com/LovRanRan/credit-card-risk-analytics",
    "data": "https://doi.org/10.24432/C55S3H",
    "license": "https://creativecommons.org/licenses/by/4.0/",
    "notes": "I. Yeh (2009), Default of Credit Card Clients, UCI Machine Learning Repository. Aggregate counts derived from the repayment codes and credit limits, April–September 2005."
  }
};

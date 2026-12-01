// --- Data & State Management ---

// Adds space between top legends and the chart plotting area.
const chartLegendGapPlugin = {
    id: 'chartLegendGap',

    beforeUpdate(chart) {
        const legend = chart.legend;

        if (
            !legend ||
            legend.options.position !== 'top' ||
            legend._gapApplied
        ) {
            return;
        }

        const originalFit = legend.fit;

        legend.fit = function() {
            originalFit.call(this);
            const legendGap =
                chart.canvas.id === 'zoomChart'
                    ? 22
                    : 14;

            this.height += legendGap;
        };

        legend._gapApplied = true;
    }
};

Chart.register(chartLegendGapPlugin);

// =====================================================================
// CONSTANTS
// --------------------------------------------------------------------
// Physical and fiscal constants. Change them here as needed.
// =====================================================================
const CONSTANTS = {
    GAS_CV_DEFAULT: 40,             // MJ/m^3 - this may change
    MJ_PER_KWH: 3.6,                // exact conversion
    KJ_PER_KWH: 3600,
    CARBON_GAS: 0.18,               // tCO2e per MWh of gas
    CARBON_ELEC: 0.21,              // tCO2e per MWh of electricity
    CCL_ELEC: 0.00775,              // Climate Change Levy, GBP/kWh - changes annually
    CCL_GAS: 0.00672,               // Climate Change Levy, GBP/kWh - changes annually
    PERIODS_PER_DAY: 48,            // Half-hourly settlement periods
    MOCK_DAYS: 120,                 // Days of synthetic telemetry to generate - remove later temporary
    NIGHT_TARIFF_FACTOR: 0.7,       // Night electricity price as fraction of day
    DEFAULT_PRICE_GAS: 0.04,
    DEFAULT_PRICE_ELEC: 0.18,
    FY_START_MONTH: 7               // July, Vital Energi's financial year start
};

// temporary for testing while only have april files
// DEFINES which months the local filename loader searches for
const DATA_MONTHS = [
    { year: 2026, month: 4 }
];

const DATA_SOURCE = 'csv';
// Later: 'api'


// =====================================================================
// SITE REGISTRY
// ---------------------------------------------------------------------
// The single source for every site. The `source.type` field is
// the ONLY thing that decides where a site's telemetry comes from:
//
//   'csv'       -> real half-hourly data, fetched and parsed from files
//   'synthetic' -> generated test data (generateHourlyTelemetry)
//
// TO ONBOARD A REAL SITE LATER: change that site's `source` block to
// type 'csv' with a filename pattern and parser. Nothing else in the
// codebase needs to change.
// =====================================================================

const SITES = {
   "Cheltenham General Hospital": {
        region: "Midlands/South West",
        displayAlias: "Cheltenham Y12",              // name used in regional report tables
        aliases: ["Cheltenham General Hosp", "Cheltenham Y12"],
        contractJobNo: "CE20003",
        hasExpectedData: false,
        protected: true,                             // cannot be removed via the UI
        source: {
            type: "csv",
            pattern: "Cheltenham_CSV_{dd}-{MM}-{yyyy}.csv",
            correctedSuffix: " corrected",
            parser: "cgh"
        },
        calculationFactors: {
            steamEnthalpyKJPerKg: 2425
        },
        metrics: {
            expectedGas: 1826, expectedElec: 673,
            carbonFactorGas: CONSTANTS.CARBON_GAS, carbonFactorElec: CONSTANTS.CARBON_ELEC,
            contractualPriceGas: 0.042, contractualPriceElec: 0.165,
            actualPriceGas: 0.041, actualPriceElec: 0.182
        }
    },

    "The Christie": {
        region: "North West",
        displayAlias: "The Christie Y2",
        aliases: ["The Christie Y2"],
        contractJobNo: "CE20022",
        hasExpectedData: false,
        savingsReport: false, // REVIEW: no monthly savings report loaded yet - regional tables show N/A, not £0
        source: {
            type: "csv",
            pattern: "ChristieHospital_{yyyy}-{MM}-{dd}.csv",
            correctedSuffix: " corrected",
            parser: "christie"
        },
        calculationFactors: {
            combiBoilerEfficiency: 0.79,
            steamEnthalpyKJPerKg: 2415.60
        },
        metrics: {
            expectedGas: 1900, expectedElec: 750,
            carbonFactorGas: CONSTANTS.CARBON_GAS, carbonFactorElec: CONSTANTS.CARBON_ELEC,
            contractualPriceGas: CONSTANTS.DEFAULT_PRICE_GAS , contractualPriceElec: 0.15,
            actualPriceGas: 0.04, actualPriceElec: 0.15
        }
    },

    // ---- Sites awaiting real data feeds -----------------------------
    // These use generated test data. The `demo` block holds the headline
    // figures that used to live in `defaultSiteData`. When a real feed
    // arrives, swap `source` to type 'csv' and delete the `demo` block.

    "Bridlington":               { region: "North East",          contractJobNo: "CE20005", source: { type: "synthetic", seed: "Bridlington" },               demo: { monthly: -577,   ytd: -577   } },
    "Leeds St James":            { region: "North East",          contractJobNo: "CE20015", source: { type: "synthetic", seed: "Leeds St James" },            demo: { monthly: 9185,   ytd: -60514 } },
    "Scarborough":               { region: "North East",          contractJobNo: "CE20005", source: { type: "synthetic", seed: "Scarborough" },               demo: { monthly: -26747, ytd: -26747 } },
    "York":                      { region: "North East",          contractJobNo: "CE20002", source: { type: "synthetic", seed: "York" },                      demo: { monthly: -21516, ytd: -22789 } },
    "Coventry":                  { region: "Midlands/South West", contractJobNo: "CE20016", source: { type: "synthetic", seed: "Coventry" },                  demo: { monthly: 8699,   ytd: 177642 } },
    "Gloucestershire":           { region: "Midlands/South West", contractJobNo: "CE20011", source: { type: "synthetic", seed: "Gloucestershire" },           demo: { monthly: -2282,  ytd: -53031 } },
    "New Cross":                 { region: "Midlands/South West", contractJobNo: "CE20023", source: { type: "synthetic", seed: "New Cross" },                 demo: { monthly: 10712,  ytd: -2361  } },
    "Imperial College London":   { region: "Midlands/South West", contractJobNo: "CE20010", source: { type: "synthetic", seed: "Imperial College London" },   demo: { monthly: 0,      ytd: 0      } },
    "Ninewells":                 { region: "Scotland",            contractJobNo: "CE20006", source: { type: "synthetic", seed: "Ninewells" },                 demo: { monthly: -13047, ytd: -13322 } },
    "Lothian":                   { region: "Scotland",            contractJobNo: "CE20014", source: { type: "synthetic", seed: "Lothian" },                   demo: { monthly: -3866,  ytd: -36653 } },
    "Grampian":                  { region: "Scotland",            contractJobNo: "CE20009", source: { type: "synthetic", seed: "Grampian" },                  demo: { monthly: 0,      ytd: 0      } },
    "Natural History Museum":    { region: "London",              contractJobNo: "CE20019", source: { type: "synthetic", seed: "Natural History Museum" },    demo: { monthly: 14196,  ytd: 155540 } },    
    "Northampton":               { region: "Midlands/South West", contractJobNo: "CE20004", source: { type: "synthetic", seed: "Northampton" },               demo: { monthly: 14257,  ytd: -83529 } },
    "Oxford":                    { region: "Midlands/South West", contractJobNo: "CE20008", source: { type: "synthetic", seed: "Oxford" },                    demo: { monthly: -23745, ytd: 3378   } },
    "Nottingham":                { region: "Midlands/South West", contractJobNo: "CE20018", source: { type: "synthetic", seed: "Nottingham" },                demo: { monthly: 29256,  ytd: 29256  } },
    "Manchester Energy Network": { region: "North West",          contractJobNo: "CE20017", source: { type: "synthetic", seed: "Manchester Energy Network" }, demo: { monthly: 6021,   ytd: 6021   } },
    "Salford":                   { region: "North West",          contractJobNo: "CE20007", source: { type: "synthetic", seed: "Salford" },                   demo: { monthly: -2441,  ytd: -52884 } },
    "Northwick Park":            { region: "London",              contractJobNo: "CE20020", source: { type: "synthetic", seed: "Northwick Park" },            demo: { monthly: 14896,  ytd: 14896  } }
};

// =====================================================================
// REGISTRY HELPERS
// ---------------------------------------------------------------------
// Use these instead of comparing site names to string literals.
// =====================================================================

// Checks names against aliases and returns actual name
function canonicalSiteName(siteName) {
    if (!siteName) return siteName;

    if (SITES[siteName]) {
        return siteName;
    }

    for (const canonicalName in SITES) {
        const aliases = SITES[canonicalName].aliases;

        if (aliases && aliases.includes(siteName)) {
            return canonicalName;
        }
    }

    return siteName;
}

// Gets the info registered for the site
function getSiteConfig(siteName) {
    const canonicalName = canonicalSiteName(siteName);

    return SITES[canonicalName] || null;
}

// True when a site's telemetry comes from real CSV files.
// This REPLACES all the `name === "The Christie" || name === "Cheltenham..."` checks.
function isRealDataSite(siteName) {
    const cfg = getSiteConfig(siteName);
    if (!cfg) {
        return false;
    }
    return cfg.source.type === 'csv';
}

// True when a site's telemetry is generated test data.
function isSyntheticSite(siteName) {
    const cfg = getSiteConfig(siteName);
    return !cfg || cfg.source.type === 'synthetic';
}

// Which parser to use for this site's CSV columns eg. 'cgh', 'christie'
// csv types will automatically use correct parser when added above
// Basically tells how to read the csv as columns will be in different
// locations for different sites
function getSiteParser(siteName) {
    const cfg = getSiteConfig(siteName);
    return cfg && cfg.source.type === 'csv' ? cfg.source.parser : null;
}

// Region for a site, accepting canonical names or display aliases.
function getSiteRegion(siteName) {
    const cfg = getSiteConfig(siteName);
    return cfg ? cfg.region : null;
}

// False when a site has no monthly savings report yet.
// Regional tables show N/A for these sites instead of a misleading £0.
function hasSavingsReport(siteName) {
    const cfg = getSiteConfig(siteName);
    return !(cfg && cfg.savingsReport === false);
}

// The name this site appears under in the regional report tables (aliases)
// may not need this if we decide to use official name everywhere
function getRegionalReportName(siteName) {
    const cfg = getSiteConfig(siteName);
    return (cfg && cfg.displayAlias) ? cfg.displayAlias : siteName;
}

// Default metrics for a site, from SITE
function getSiteDefaultMetrics(siteName) {
    const cfg = getSiteConfig(siteName);
    if (cfg && cfg.metrics) return { ...cfg.metrics }; // copy metrics, this is what is returned
    // If no metrics, calls sitescale to randomise things
    const scale = getSiteScale(siteName);
    const priceHash = Math.abs(siteName.split('').reduce((acc, ch) => acc + ch.charCodeAt(0), 0));
    return {
        expectedGas: Math.round(600 * scale),
        expectedElec: Math.round(400 * scale),
        carbonFactorGas: CONSTANTS.CARBON_GAS,
        carbonFactorElec: CONSTANTS.CARBON_ELEC,
        contractualPriceGas: 0.035 + (priceHash % 10) * 0.001,
        contractualPriceElec: 0.13 + (priceHash % 10) * 0.005,
        actualPriceGas: 0.040 + (priceHash % 10) * 0.001,
        actualPriceElec: 0.15 + (priceHash % 10) * 0.005
    };
}

// Build the list of CSV filenames to try for a site and month.
// Replaces the hardcoded "day 1 to 30 of April 2026" loops.
function buildCsvFilenames(siteName, year, month, daysInMonth) {
    const cfg = getSiteConfig(siteName);
    if (!cfg || cfg.source.type !== 'csv') return [];
    const files = [];
    const MM = String(month).padStart(2, '0'); // month, add 0 in front if 1 number
    for (let day = 1; day <= daysInMonth; day++) { // start day at 1, day looop while less than or equal to days in month
        const dd = String(day).padStart(2, '0'); // string the day

        const base = cfg.source.pattern
            .replace('{dd}', dd)
            .replace('{MM}', MM)
            .replace('{yyyy}', String(year)); // make filename eg cheltenham_csv_{dd}-{MM}-{yyyy}.csv
        files.push(base); // add to end of array
        if (cfg.source.correctedSuffix) {
            files.push(base.replace(/\.csv$/, cfg.source.correctedSuffix + '.csv'));
        }
    }
    return files;
}

// Site shown on first load: the first real-data site in the registry.
// basically gets first site listed with a csv to load as default
const DEFAULT_SITE = Object.keys(SITES).find(n => SITES[n].source.type === 'csv')
                     || Object.keys(SITES)[0];

// ---------------------------------------------------------------------

// Makes an array of the site names.
// needed to work with most existing code (most areas expect a list)
let sites = Object.keys(SITES);

// creates function, run it and save as deafultSiteData
// rearranging demo values from SITES and rearranging into old format expected
const defaultSiteData = (() => {
    const map = {};
    for (const name in SITES) {
        const cfg = SITES[name];
        if (!cfg.demo) continue; // skop if real site
        const key = cfg.displayAlias || name;
        map[key] = { region: cfg.region, monthly: cfg.demo.monthly, ytd: cfg.demo.ytd };
    }
    return map;
})();

// big json string
// TEMPORARY LEGACY SUPPORT
const christieFallbackData = "{\"dashboardData\": {\"siteName\": \"The Christie Hospital\", \"reportDate\": \"2026-04-23\", \"monthlySavingsVariance\": 0.0, \"ytdSavingsVariance\": 0.0, \"chpRunHrsPlan\": 0, \"chpRunHrsActual\": 24, \"chpElecEff\": 0.35057355409235647, \"chpThermalEff\": 0.33949500575472813, \"combiEfficiency\": null, \"chpElecGenerated\": 32076, \"exportElectricity\": 12293, \"chpLthwGenerated\": 15991, \"boiler1Eff\": 0.6348776807639838, \"avgHourlyGen\": 1336.5, \"importElectricity\": 45140, \"chpLthwRejected\": 4455, \"boiler2Eff\": 0.9788684718498658, \"chpOutput\": 0.49850801939574785, \"solarGeneration\": 1283, \"chpLthwUtilisedPct\": 0.7214057907573009, \"boiler3Eff\": null, \"invertor1Gen\": 210, \"invertor2Gen\": 334, \"invertor3Gen\": 300, \"invertor4Gen\": 439, \"chpGas\": 91495.77777777777, \"combiGas\": 7539.888888888889, \"boiler1Gas\": 16288.88888888889, \"boiler2Gas\": 8288.88888888889, \"boiler3Gas\": 0, \"chpSteam\": 19526.359603199988, \"fsCombiSteam\": 11841.22222222222, \"boiler1Steam\": 5864.540000000001, \"boiler2Steam\": 3785.1110000000017, \"boiler3Steam\": 0, \"ashp1Gen\": 0, \"ashp1Cons\": 0, \"ashp1Cop\": \"-\", \"ashp2Gen\": 0, \"ashp2Cons\": 7, \"ashp2Cop\": 0, \"wshpGen\": 0, \"wshpCons\": 0, \"wshpCop\": 0, \"chartData\": {\"labels\": [\"1900-06-03 01:00:00\", \"1900-06-03 01:30:00\", \"1900-06-03 02:00:00\", \"1900-06-03 02:30:00\", \"1900-06-03 03:00:00\", \"1900-06-03 03:30:00\", \"1900-06-03 04:00:00\", \"1900-06-03 04:30:00\", \"1900-06-03 05:00:00\", \"1900-06-03 05:30:00\", \"1900-06-03 06:00:00\", \"1900-06-03 06:30:00\", \"1900-06-03 07:00:00\", \"1900-06-03 07:30:00\", \"1900-06-03 08:00:00\", \"1900-06-03 08:30:00\", \"1900-06-03 09:00:00\", \"1900-06-03 09:30:00\", \"1900-06-03 10:00:00\", \"1900-06-03 10:30:00\", \"1900-06-03 11:00:00\", \"1900-06-03 11:30:00\", \"1900-06-03 12:00:00\", \"1900-06-03 12:30:00\", \"1900-06-03 13:00:00\", \"1900-06-03 13:30:00\", \"1900-06-03 14:00:00\", \"1900-06-03 14:30:00\", \"1900-06-03 15:00:00\", \"1900-06-03 15:30:00\", \"1900-06-03 16:00:00\", \"1900-06-03 16:30:00\", \"1900-06-03 17:00:00\", \"1900-06-03 17:30:00\", \"1900-06-03 18:00:00\", \"1900-06-03 18:30:00\", \"1900-06-03 19:00:00\", \"1900-06-03 19:30:00\", \"1900-06-03 20:00:00\", \"1900-06-03 20:30:00\", \"1900-06-03 21:00:00\", \"1900-06-03 21:30:00\", \"1900-06-03 22:00:00\", \"1900-06-03 22:30:00\", \"1900-06-03 23:00:00\", \"1900-06-03 23:30:00\", \"1900-06-04 00:00:00\", \"Period 48\"], \"electricalProfile\": {\"generationKWh\": [668.0, 668.0, 670.0, 668.0, 668.0, 668.0, 668.0, 666.0, 668.0, 670.0, 666.0, 668.0, 668.0, 668.0, 670.0, 668.0, 668.0, 666.0, 668.0, 670.0, 668.0, 668.0, 670.0, 668.0, 668.0, 668.0, 668.0, 668.0, 670.0, 666.0, 668.0, 670.0, 668.0, 670.0, 668.0, 668.0, 668.0, 670.0, 670.0, 668.0, 668.0, 668.0, 668.0, 668.0, 668.0, 668.0, 668.0, 0.0], \"importKWh\": [152.0, 147.0, 146.0, 147.0, 147.0, 144.0, 144.0, 145.0, 144.0, 143.0, 145.0, 149.0, 163.0, 171.0, 169.0, 173.0, 179.0, 184.0, 192.0, 189.0, 193.0, 197.0, 195.0, 198.0, 191.0, 195.0, 193.0, 230.0, 213.0, 198.0, 213.0, 202.0, 189.0, 186.0, 183.0, 184.0, 174.0, 173.0, 173.0, 167.0, 153.0, 147.0, 150.0, 146.0, 142.0, 148.0, 144.0, 0.0], \"exportKWh\": [0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0], \"solarGen\": [0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 8.0, 4.0, 14.0, 28.0, 42.0, 54.0, 74.0, 98.0, 122.0, 138.0, 146.0, 158.0, 166.0, 170.0, 166.0, 168.0, 160.0, 156.0, 142.0, 132.0, 114.0, 94.0, 76.0, 58.0, 40.0, 24.0, 10.0, 4.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0]}, \"thermalProfile\": {\"chpLthwKWh\": [327.0, 325.0, 325.0, 325.0, 326.0, 325.0, 324.0, 325.0, 316.0, 324.0, 324.0, 323.0, 323.0, 324.0, 325.0, 327.0, 328.0, 329.0, 332.0, 333.0, 335.0, 336.0, 339.0, 335.0, 345.0, 345.0, 344.0, 342.0, 343.0, 335.0, 344.0, 344.0, 344.0, 345.0, 345.0, 343.0, 336.0, 342.0, 341.0, 340.0, 338.0, 338.0, 335.0, 326.0, 333.0, 332.0, 330.0, 0.0], \"chpSteamKWh\": [406.7638791999999, 406.7638791999999, 407.04769999999996, 406.7638791999999, 406.7638791999999, 406.7638791999999, 406.7638791999999, 406.4776775999999, 406.7638791999999, 407.04769999999996, 406.4776775999999, 406.7638791999999, 406.7638791999999, 406.7638791999999, 407.04769999999996, 406.7638791999999, 406.7638791999999, 406.4776775999999, 406.7638791999999, 407.04769999999996, 406.7638791999999, 406.7638791999999, 407.04769999999996, 406.7638791999999, 406.7638791999999, 406.7638791999999, 406.7638791999999, 406.7638791999999, 407.04769999999996, 406.4776775999999, 406.7638791999999, 407.04769999999996, 406.7638791999999, 407.04769999999996, 406.7638791999999, 406.7638791999999, 406.7638791999999, 407.04769999999996, 407.04769999999996, 406.7638791999999, 406.7638791999999, 406.7638791999999, 406.7638791999999, 406.7638791999999, 406.7638791999999, 406.7638791999999, 406.7638791999999, 0.0], \"boilerSteamKWh\": [432.7950000000001, 430.1110000000001, 456.95100000000014, 463.66100000000006, 488.48800000000006, 483.12, 566.3240000000001, 488.48800000000006, 457.62200000000007, 478.42300000000006, 502.57900000000006, 550.22, 570.3500000000001, 503.92100000000005, 493.85600000000005, 507.2760000000001, 509.9600000000001, 485.1330000000001, 431.4530000000001, 407.297, 327.448, 331.47400000000005, 314.69900000000007, 453.59600000000006, 399.24500000000006, 360.32700000000006, 347.5780000000001, 338.855, 314.0280000000001, 265.0450000000001, 216.06200000000004, 296.58200000000005, 289.87200000000007, 193.24800000000005, 257.66400000000004, 289.87200000000007, 220.08800000000002, 244.91500000000002, 294.5690000000001, 262.3610000000001, 267.72900000000004, 293.22700000000003, 337.51300000000003, 339.52600000000007, 360.99800000000005, 362.3400000000001, 346.90700000000004, 0.0]}, \"steam\": {\"chpSteamKWh\": [406.7638791999999, 406.7638791999999, 407.04769999999996, 406.7638791999999, 406.7638791999999, 406.7638791999999, 406.7638791999999, 406.4776775999999, 406.7638791999999, 407.04769999999996, 406.4776775999999, 406.7638791999999, 406.7638791999999, 406.7638791999999, 407.04769999999996, 406.7638791999999, 406.7638791999999, 406.4776775999999, 406.7638791999999, 407.04769999999996, 406.7638791999999, 406.7638791999999, 407.04769999999996, 406.7638791999999, 406.7638791999999, 406.7638791999999, 406.7638791999999, 406.7638791999999, 407.04769999999996, 406.4776775999999, 406.7638791999999, 407.04769999999996, 406.7638791999999, 407.04769999999996, 406.7638791999999, 406.7638791999999, 406.7638791999999, 407.04769999999996, 407.04769999999996, 406.7638791999999, 406.7638791999999, 406.7638791999999, 406.7638791999999, 406.7638791999999, 406.7638791999999, 406.7638791999999, 406.7638791999999, 0.0], \"fsCombiSteamKWh\": [298.44444444444446, 175.55555555555557, 368.66666666666663, 316.0, 316.0, 245.77777777777777, 351.11111111111114, 298.44444444444446, 263.3333333333333, 280.8888888888889, 298.44444444444446, 351.11111111111114, 333.5555555555556, 280.8888888888889, 280.8888888888889, 316.0, 351.11111111111114, 333.5555555555556, 298.44444444444446, 298.44444444444446, 245.77777777777777, 245.77777777777777, 298.44444444444446, 158.0, 193.11111111111111, 140.44444444444446, 0.0, 0.0, 263.3333333333333, 245.77777777777777, 140.44444444444446, 193.11111111111111, 316.0, 158.0, 193.11111111111111, 263.3333333333333, 122.88888888888889, 210.66666666666669, 263.3333333333333, 245.77777777777777, 210.66666666666669, 193.11111111111111, 280.8888888888889, 263.3333333333333, 245.77777777777777, 263.3333333333333, 298.44444444444446, 0.0], \"boiler1SteamKWh\": [207.33900000000003, 213.37800000000004, 220.08800000000005, 214.72000000000003, 238.87600000000003, 293.22700000000003, 312.01500000000004, 265.045, 234.17900000000003, 222.77200000000002, 246.92800000000005, 268.40000000000003, 313.357, 264.374, 251.62500000000003, 246.92800000000005, 256.32200000000006, 261.01900000000006, 212.70700000000002, 195.26100000000002, 137.555, 154.33000000000004, 93.94000000000001, 228.81100000000004, 141.58100000000002, 143.59400000000002, 118.09600000000003, 137.555, 239.54700000000005, 190.56400000000005, 165.06600000000003, 224.11400000000003, 217.40400000000002, 135.54200000000003, 203.31300000000005, 220.08800000000005, 152.317, 195.93200000000002, 220.08800000000005, 180.49900000000005, 193.91900000000004, 230.15300000000005, 248.94100000000003, 246.92800000000005, 263.03200000000004, 260.34800000000007, 252.29600000000002, 0.0], \"boiler2SteamKWh\": [225.45600000000002, 216.73300000000003, 236.86300000000006, 248.94100000000003, 249.61200000000005, 189.893, 254.30900000000003, 223.44300000000004, 223.44300000000004, 255.65100000000004, 255.65100000000004, 281.82000000000005, 256.99300000000005, 239.54700000000005, 242.23100000000002, 260.34800000000007, 253.63800000000003, 224.11400000000003, 218.74600000000004, 212.03600000000003, 189.893, 177.14400000000003, 220.75900000000004, 224.78500000000003, 257.66400000000004, 216.73300000000003, 229.48200000000003, 201.30000000000004, 74.48100000000001, 74.48100000000001, 50.99600000000001, 72.46800000000002, 72.46800000000002, 57.70600000000001, 54.351000000000006, 69.784, 67.77100000000002, 48.983000000000004, 74.48100000000001, 81.86200000000002, 73.81000000000002, 63.074000000000005, 88.57200000000002, 92.59800000000001, 97.96600000000001, 101.99200000000002, 94.611, 0.0], \"boiler3SteamKWh\": [0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0]}, \"lthw\": {\"chpLthwGenerated\": [327.0, 325.0, 325.0, 325.0, 326.0, 325.0, 324.0, 325.0, 316.0, 324.0, 324.0, 323.0, 323.0, 324.0, 325.0, 327.0, 328.0, 329.0, 332.0, 333.0, 335.0, 336.0, 339.0, 335.0, 345.0, 345.0, 344.0, 342.0, 343.0, 335.0, 344.0, 344.0, 344.0, 345.0, 345.0, 343.0, 336.0, 342.0, 341.0, 340.0, 338.0, 338.0, 335.0, 326.0, 333.0, 332.0, 330.0, 0.0], \"chpLthwRejected\": [74.5, 76.0, 75.5, 76.0, 77.0, 76.0, 74.5, 71.5, 75.0, 71.5, 68.5, 67.0, 58.0, 58.5, 55.5, 63.0, 64.0, 71.5, 78.0, 76.0, 83.0, 93.0, 106.0, 114.0, 115.0, 117.5, 118.0, 117.5, 118.5, 118.0, 109.5, 112.5, 117.0, 122.5, 122.5, 118.5, 122.5, 121.0, 121.5, 119.0, 110.0, 107.0, 99.5, 97.0, 97.5, 95.0, 87.0, 0.0], \"chpLthwUtilised\": [505.0, 498.0, 499.0, 498.0, 498.0, 498.0, 499.0, 507.0, 482.0, 505.0, 511.0, 512.0, 530.0, 531.0, 539.0, 528.0, 528.0, 515.0, 508.0, 514.0, 504.0, 486.0, 466.0, 442.0, 460.0, 455.0, 452.0, 449.0, 449.0, 434.0, 469.0, 463.0, 454.0, 445.0, 445.0, 449.0, 427.0, 442.0, 439.0, 442.0, 456.0, 462.0, 471.0, 458.0, 471.0, 474.0, 486.0, 0.0]}, \"heatPumps\": {\"ashp1Heat\": [0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0], \"ashp1Elec\": [0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0], \"ashp2Heat\": [0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0], \"ashp2Elec\": [1.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 1.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 1.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 1.0, 0.0, 0.0, 0.0, 0.0, 1.0, 0.0, 0.0, 0.0, 0.0, 0.0, 1.0, 0.0, 0.0, 0.0, 1.0, 0.0, 0.0, 0.0, 0.0, 0.0, 1.0, 0.0, 0.0, 0.0, 0.0, 0.0], \"wshpHeat\": [0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0], \"wshpElec\": [0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0]}}, \"hhProfiles\": {\"times\": [\"1900-06-03 01:00:00\", \"1900-06-03 01:30:00\", \"1900-06-03 02:00:00\", \"1900-06-03 02:30:00\", \"1900-06-03 03:00:00\", \"1900-06-03 03:30:00\", \"1900-06-03 04:00:00\", \"1900-06-03 04:30:00\", \"1900-06-03 05:00:00\", \"1900-06-03 05:30:00\", \"1900-06-03 06:00:00\", \"1900-06-03 06:30:00\", \"1900-06-03 07:00:00\", \"1900-06-03 07:30:00\", \"1900-06-03 08:00:00\", \"1900-06-03 08:30:00\", \"1900-06-03 09:00:00\", \"1900-06-03 09:30:00\", \"1900-06-03 10:00:00\", \"1900-06-03 10:30:00\", \"1900-06-03 11:00:00\", \"1900-06-03 11:30:00\", \"1900-06-03 12:00:00\", \"1900-06-03 12:30:00\", \"1900-06-03 13:00:00\", \"1900-06-03 13:30:00\", \"1900-06-03 14:00:00\", \"1900-06-03 14:30:00\", \"1900-06-03 15:00:00\", \"1900-06-03 15:30:00\", \"1900-06-03 16:00:00\", \"1900-06-03 16:30:00\", \"1900-06-03 17:00:00\", \"1900-06-03 17:30:00\", \"1900-06-03 18:00:00\", \"1900-06-03 18:30:00\", \"1900-06-03 19:00:00\", \"1900-06-03 19:30:00\", \"1900-06-03 20:00:00\", \"1900-06-03 20:30:00\", \"1900-06-03 21:00:00\", \"1900-06-03 21:30:00\", \"1900-06-03 22:00:00\", \"1900-06-03 22:30:00\", \"1900-06-03 23:00:00\", \"1900-06-03 23:30:00\", \"1900-06-04 00:00:00\", \"Period 48\"], \"steamPressure\": [76.521, 76.674, 76.73, 76.601, 76.547, 76.501, 76.493, 76.602, 76.671, 76.035, 76.116, 76.083, 76.353, 76.606, 76.791, 76.711, 76.774, 76.787, 76.623, 76.596, 76.552, 76.656, 76.399, 75.596, 75.181, 75.456, 75.213, 74.146, 73.628, 72.946, 72.767, 73.9, 74.229, 73.201, 73.139, 73.235, 72.806, 73.518, 73.521, 72.952, 71.544, 73.764, 74.541, 75.781, 76.044, 75.876, 75.98, 0.0], \"mcrPct\": [2681.0, 2681.0, 2681.0, 2681.0, 2681.0, 2681.0, 2681.0, 2681.0, 2681.0, 2681.0, 2681.0, 2681.0, 2681.0, 2681.0, 2681.0, 2681.0, 2681.0, 2681.0, 2681.0, 2681.0, 2681.0, 2681.0, 2681.0, 2681.0, 2681.0, 2681.0, 2681.0, 2681.0, 2681.0, 2681.0, 2681.0, 2681.0, 2681.0, 2681.0, 2681.0, 2681.0, 2681.0, 2681.0, 2681.0, 2681.0, 2681.0, 2681.0, 2681.0, 2681.0, 2681.0, 2681.0, 2681.0, 0.0], \"importKWh\": [152.0, 147.0, 146.0, 147.0, 147.0, 144.0, 144.0, 145.0, 144.0, 143.0, 145.0, 149.0, 163.0, 171.0, 169.0, 173.0, 179.0, 184.0, 192.0, 189.0, 193.0, 197.0, 195.0, 198.0, 191.0, 195.0, 193.0, 230.0, 213.0, 198.0, 213.0, 202.0, 189.0, 186.0, 183.0, 184.0, 174.0, 173.0, 173.0, 167.0, 153.0, 147.0, 150.0, 146.0, 142.0, 148.0, 144.0, 0.0], \"exportKWh\": [0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0], \"temp1\": [6.47187614440917, 5.97187614440917, 5.69062614440917, 5.47812461853027, 5.671875, 5.61874961853027, 5.76250076293945, 5.14999961853027, 4.69375038146972, 4.90937614440917, 4.53437614440917, 4.55624961853027, 6.24374961853027, 13.6749992370605, 22.2906265258789, 23.7156257629394, 18.75, 23.171875, 16.4000015258789, 13.0499992370605, 13.7781257629394, 14.7562522888183, 15.6906242370605, 16.0437507629394, 16.8875007629394, 17.4656257629394, 17.7625007629394, 18.8093757629394, 19.09375, 19.2437515258789, 19.6593742370605, 19.5875015258789, 19.4437522888183, 19.2593765258789, 18.9156265258789, 18.6593742370605, 18.2374992370605, 17.3187522888183, 16.4187507629394, 15.1875, 13.8812522888183, 12.6343765258789, 11.5718765258789, 10.6500015258789, 9.79999923706054, 9.21562576293945, 8.52499961853027, 0.0], \"temp2\": [0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0], \"temp3\": [0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0]}, \"tempLabels\": {\"temp1\": \"Outside Air Temp (\\u00b0C)\", \"temp2\": \"ASHP1 Flow Temp (\\u00b0C)\", \"temp3\": \"ASHP2 Flow Temp (\\u00b0C)\"}}, \"calorificValues\": {\"2026-01\": 4.051699999999999, \"2026-02\": 3.7994}, \"indexationValues\": {}}";

const cefFallbackData = '{"2026-04": {"Bridlington": {"siteName": "Bridlington", "lastReportDate": "2026-05-01", "startDate": "2026-04-01", "endDate": "2027-03-31", "elapsedDays": 30, "fullYearDays": 364, "annualTarget": 178813.0, "ytdForecast": 16288.976573966072, "ytdActual": 15704.517707502026, "ytdExcusing": 7.021384508567534, "ytdRunHours": 0.0, "annualRunHours": 0.0, "monthlyAvailTarget": null, "monthlyAvailActual": null, "ytdAvailTarget": null, "ytdAvailActual": null, "notes": "Notes: Solar at 118.29 % of generation forecast.\\nHeat pumps + heat pump carbon \\u00a3(3,323) in the month. YTD excusing causes:\\nExcusing Cause (rtn temps): \\u00a30 (to be agreed)\\nExcusing Cause (solar): \\u00a37 (to be agreed)\\nCOP of heat pumps 1.36 in the month vs 2.19 forecast.", "solutionsJobNo": "CE20005", "veulsJobNo": "VC90214", "chpRunHoursActualMonth": 50, "expectedYtdSavings": 14737.335164835165, "adjustedYtdSavings": 15711.539092010593, "rawSavingsVariance": 967.1825426668602, "adjustedSavingsVariance": 974.2039271754275, "progressPercentage": 8.241758241758241, "expectedRunHoursYtd": 0.0, "outageHoursYtd": 0.0, "outageCostYtd": 0.0, "status": "Ahead (Raw & Adj)", "statusClass": "badge-success"}, "Coventry": {"siteName": "Coventry", "lastReportDate": "2026-05-01", "startDate": "2025-06-24", "endDate": "2026-06-23", "elapsedDays": 311, "fullYearDays": 364, "annualTarget": 2224815.0, "ytdForecast": 1883281.196800559, "ytdActual": 1921219.477951884, "ytdExcusing": 139704.0909129071, "ytdRunHours": 0.0, "annualRunHours": 0.0, "monthlyAvailTarget": 0.9333333333333333, "monthlyAvailActual": 1.0, "ytdAvailTarget": 0.9163987138263665, "ytdAvailActual": 0.9384378349410504, "notes": "Year 5: (Apr 2026) \\nMonthly CHP availability: 100% vs. 93.33% target   (720 hrs v 672)                                                                \\nMonthly savings: \\u00a3 8,384 (Based on base tariffs.)\\n\\nYear 5: YTD\\nYTD CHP availability: 93.84% vs. 91.64% target  (7,004.5 v 6,840)                                                                   \\nYTD savings: \\u00a3180,587 (Based on base tariffs.)\\n\\nYTD Excusing Causes-\\nCHP downtime: \\u00a322,766 (partially agreed)\\nLTHW utilisation: \\u00a361,571 (to be agreed)\\n MTHW high return temps: \\u00a378,133 (to be agreed)\\n\\u2022\\tCHP generated MTHW above hourly forecast of 891 kW. Actual was 954 kW in the month. The associated gain was \\u00a32,070 in the month.\\n\\u2022\\tExport issue investigated and found that the engine has not been modulating. The overnight site electrical demand is now less than MCR. Acer have accessed the meter, but, there is still an ongoing issue. Questions raised by Stewart Willliams to Mitie.", "expectedYtdSavings": 1900872.1565934066, "adjustedYtdSavings": 2060923.5688647912, "rawSavingsVariance": 20347.321358477464, "adjustedSavingsVariance": 160051.41227138462, "progressPercentage": 85.43956043956044, "expectedRunHoursYtd": 0.0, "outageHoursYtd": 455.3, "outageCostYtd": 22766.0, "status": "Ahead (Raw & Adj)", "statusClass": "badge-success"}, "Cheltenham General Hospital": {"siteName": "Cheltenham General Hospital", "lastReportDate": "2026-05-01", "startDate": "2025-11-14", "endDate": "2026-11-13", "elapsedDays": 168, "fullYearDays": 364, "annualTarget": 801040.0, "ytdForecast": 384404.39786994416, "ytdActual": 344690.6700565131, "ytdExcusing": 33172.208946266015, "ytdRunHours": 635.8, "annualRunHours": 1456.0, "monthlyAvailTarget": 0.9333333333333333, "monthlyAvailActual": 0.9111111111111111, "ytdAvailTarget": 0.9285714285714286, "ytdAvailActual": 0.9027777777777778, "notes": "Reduced thermal demand: \\u00a34,3224 (to be agreed)\\nCHP downtime: \\u00a3187 (partially agreed)\\nBoiler 1 & 3 Economiser Excusing Cause: \\u00a386 (to be agreed)\\nYTD excusing causes:\\nReduced thermal demand: \\u00a328,694 (to be agreed)\\nCHP downtime: \\u00a33,848 (partially agreed)\\nBoiler 1 & 3 Economiser Excusing Cause: \\u00a3487 (to be agreed)", "solutionsJobNo": "CE20003", "veulsJobNo": "VC90190", "chpRunHoursActualMonth": 656, "expectedYtdSavings": 369710.76923076925, "adjustedYtdSavings": 377862.87900277914, "rawSavingsVariance": -25020.099174256145, "adjustedSavingsVariance": 8152.1097720098915, "progressPercentage": 46.15384615384615, "expectedRunHoursYtd": 672.0, "outageHoursYtd": 36.200000000000045, "outageCostYtd": 3848.0, "status": "Ahead (Adj Only)", "statusClass": "badge-warning"}, "Gloucestershire": {"siteName": "Gloucestershire", "lastReportDate": "2026-05-01", "startDate": "2025-11-14", "endDate": "2026-11-13", "elapsedDays": 168, "fullYearDays": 364, "annualTarget": 2069753.0, "ytdForecast": 1011845.3575969402, "ytdActual": 860494.6787472423, "ytdExcusing": 98319.57088450716, "ytdRunHours": 0.0, "annualRunHours": 8232.0, "monthlyAvailTarget": 0.9333333333333333, "monthlyAvailActual": 0.9583333333333334, "ytdAvailTarget": 0.9286954365079365, "ytdAvailActual": 0.8937251984126984, "notes": "Monthly excusing causes:\\nCHP Downtime: \\u00a3879 (to be agreed)\\nLow demand: \\u00a314,568 (agreed in principle).\\n\\nYTD excusing causes:\\nCHP Downtime: \\u00a34,859 (partially agreed).\\nLow demand: \\u00a393,460 (agreed in principle).", "solutionsJobNo": "CE20011", "veulsJobNo": "VC90252", "chpRunHoursActualMonth": 690, "expectedYtdSavings": 955270.6153846155, "adjustedYtdSavings": 958814.2496317495, "rawSavingsVariance": -94775.93663737318, "adjustedSavingsVariance": 3543.634247133974, "progressPercentage": 46.15384615384615, "expectedRunHoursYtd": 3799.3846153846157, "outageHoursYtd": 3799.3846153846157, "outageCostYtd": 4859.0, "status": "Ahead (Adj Only)", "statusClass": "badge-warning"}, "Imperial College London": {"siteName": "Imperial College London", "lastReportDate": "2026-05-01", "startDate": "2026-01-01", "endDate": "2026-12-31", "elapsedDays": 120, "fullYearDays": 364, "annualTarget": 7700000.0, "ytdForecast": 0.0, "ytdActual": 0.0, "ytdExcusing": 0.0, "ytdRunHours": 0.0, "annualRunHours": 0.0, "monthlyAvailTarget": 0.9333333333333333, "monthlyAvailActual": 0.9694444444444444, "ytdAvailTarget": 0.9333333333333333, "ytdAvailActual": 0.9451388888888889, "notes": "Agreement not live so no guaranteed savings to report on", "solutionsJobNo": "CE20010", "veulsJobNo": "VC90203", "chpRunHoursActualMonth": 1402, "expectedYtdSavings": 2538461.5384615385, "adjustedYtdSavings": 0.0, "rawSavingsVariance": -2538461.5384615385, "adjustedSavingsVariance": -2538461.5384615385, "progressPercentage": 32.967032967032964, "expectedRunHoursYtd": 0.0, "outageHoursYtd": 0.0, "outageCostYtd": 0.0, "status": "Behind Target", "statusClass": "badge-danger"}, "Leeds St James": {"siteName": "Leeds St James", "lastReportDate": "2026-05-01", "startDate": "2025-06-13", "endDate": "2026-06-12", "elapsedDays": 322, "fullYearDays": 364, "annualTarget": 2832420.0, "ytdForecast": 2484844.389672509, "ytdActual": 2380012.1113577066, "ytdExcusing": 44318.18350790805, "ytdRunHours": 36.0, "annualRunHours": 8064.0, "monthlyAvailTarget": 0.9333333333333333, "monthlyAvailActual": 0.9833333333333333, "ytdAvailTarget": 0.9192546583850931, "ytdAvailActual": 0.8962215320910973, "notes": "Notes: \\n\\u2022\\tPlease note that combi steam calculates from \\u00bd hour header pressure, and CHP steam is calculated from the data sheet, with f/s the remainder.\\n\\u2022\\tAvailability of the engine is up  on forecast and the CHP LTHW utilisation kW are higher:\\nF/c LTHW / hr\\t1,460 kW\\tMonth = +185,306 kWh\\nActual LTHW/ hr\\t1,683 kW\\t\\u00a37,149\\n\\n\\n\\u2022\\tSite thermal demand is down 1,128 MWh in the month. \\n\\u2022\\tElectrical demand is down in the month 63.4 MWh in the month, and down -448 MWh YTD.\\n\\t\\tMONTH Variance\\nF/c day elec generation / hr\\t4,174 kW\\tMonth = +83,141 kWh\\nActual day elec generation/ hr\\t4,181 kW\\t\\u00a3712\\n\\t\\tMONTH Variance\\nF/c night elec generation / hr\\t3,625 kW\\tMonth = +83,930 kWh\\nActual night elec generation/ hr\\t3,888 kW\\t\\u00a3300\\n\\n\\n\\u2022\\tVariance \\u00a318,867 due to update of LTHW utilisation data and updated cv rate and gas / electricity tariffs for January.", "solutionsJobNo": "CE20015", "veulsJobNo": "VC90261", "chpRunHoursActualMonth": 708, "expectedYtdSavings": 2505602.3076923075, "adjustedYtdSavings": 2424330.2948656147, "rawSavingsVariance": -125590.19633460091, "adjustedSavingsVariance": -81272.01282669278, "progressPercentage": 88.46153846153845, "expectedRunHoursYtd": 7133.538461538461, "outageHoursYtd": 7097.538461538461, "outageCostYtd": 0.0, "status": "Behind Target", "statusClass": "badge-danger"}, "Lothian": {"siteName": "Lothian", "lastReportDate": "2026-05-01", "startDate": "2025-07-01", "endDate": "2026-06-30", "elapsedDays": 304, "fullYearDays": 364, "annualTarget": 1334692.7314763109, "ytdForecast": 1130206.9128956227, "ytdActual": 973170.4322204666, "ytdExcusing": 120383.09927613141, "ytdRunHours": 6792.5, "annualRunHours": 8064.0, "monthlyAvailTarget": 0.9347222222222222, "monthlyAvailActual": 0.8902777777777777, "ytdAvailTarget": 0.9210526315789473, "ytdAvailActual": 0.9309895833333334, "notes": "Monthly Excusing Causes:\\n\\u00a3185 (CHP downtime) (to be agreed)\\n\\u00a311,837 (electrical demand including CCL remodel) (to be agreed)  \\n\\nYTD Excusing Causes:\\n\\u00a3431 (CHP downtime) (to be agreed)\\n\\u00a3119,952  (electrical demand including CCL remodel) (to be agreed)  \\u2022\\tThe generated LTHW is below data sheet expectations. What is utilised is a higher percent of what is actually generated. \\n\\u2022\\tElectrical demand Excusing Cause has been included and has been re- based on the updated Year 7 demand. This includes CCL payable.\\nVariance of \\u00a3 (1,303) due to gas updates and a wkbook change to combi steam. A quote for a new replacement is being sought.", "solutionsJobNo": "CE20014", "veulsJobNo": "VC90299", "chpRunHoursActualMonth": 641, "expectedYtdSavings": 1114688.4350791168, "adjustedYtdSavings": 1093553.531496598, "rawSavingsVariance": -141518.0028586503, "adjustedSavingsVariance": -21134.90358251892, "progressPercentage": 83.51648351648352, "expectedRunHoursYtd": 6734.769230769231, "outageHoursYtd": 0.0, "outageCostYtd": 0.0, "status": "Behind Target", "statusClass": "badge-danger"}, "Natural History Museum": {"siteName": "Natural History Museum", "lastReportDate": "2026-05-01", "startDate": "2025-06-21", "endDate": "2026-06-20", "elapsedDays": 314, "fullYearDays": 364, "annualTarget": 1279742.1354487392, "ytdForecast": 1101936.6682932663, "ytdActual": 1228214.2339427222, "ytdExcusing": 29261.939519815096, "ytdRunHours": 0.0, "annualRunHours": 0.0, "monthlyAvailTarget": 0.9333333333333333, "monthlyAvailActual": 1.0, "ytdAvailTarget": 0.9171974522292994, "ytdAvailActual": 0.9867303609341825, "notes": "Year 2: (Apr 2026)\\nMonthly CHP availability: 100% vs. 93.33% target. (Ran 720 v 672 hrs)\\nMonthly solar: 5,966 kWh v 5,174 kWh target. \\nMonthly ASHP CoP:  4.0  v 3.6 target. \\nMonthly WSHP CoP: 3.48 v 3.59 target.  \\nMonthly absorption chiller COP: 0.11 v 0.7 forecast (did not run)\\nMonthly electric chiller EER: 4.6 v forecast 5.0 target.   \\nMonthly Excusing Causes \\nCHP downtime: \\u00a30 (to be agreed)\\nWSHP high RT Excusing Cause: \\u00a30 (to be agreed)\\nASHP high RT Excusing Cause: \\u00a394 (to be agreed)", "expectedYtdSavings": 1103953.3805794069, "adjustedYtdSavings": 1257476.1734625374, "rawSavingsVariance": 124260.85336331534, "adjustedSavingsVariance": 153522.7928831305, "progressPercentage": 86.26373626373626, "expectedRunHoursYtd": 0.0, "outageHoursYtd": 0.0, "outageCostYtd": 0.0, "status": "Ahead (Raw & Adj)", "statusClass": "badge-success"}, "New Cross": {"siteName": "New Cross", "lastReportDate": "2026-05-01", "startDate": "2025-10-10", "endDate": "2026-10-09", "elapsedDays": 203, "fullYearDays": 364, "annualTarget": 631843.1646430587, "ytdForecast": 220510.88292616012, "ytdActual": 195251.00484850106, "ytdExcusing": 184.395789443196, "ytdRunHours": 0.0, "annualRunHours": 0.0, "monthlyAvailTarget": null, "monthlyAvailActual": null, "ytdAvailTarget": null, "ytdAvailActual": null, "notes": "Down in the month due to low site electrical demand resulting in exporting generated electricity and throttling generation.\\n\\u00a31,494 variance in Solar PV as export calculation updated. \\nNo heat pump csv data, so meter reads used to approximate electrical consumption in day and night periods, as well as heat output.\\n\\u00a385 variance due to heat pump COP (1.8 vs 1.7 target) and calculations/approximations using the meter reads.\\n\\nStill awaiting confirmation from ECS.", "expectedYtdSavings": 352374.0725893981, "adjustedYtdSavings": 195435.40063794426, "rawSavingsVariance": -157123.06774089707, "adjustedSavingsVariance": -156938.67195145387, "progressPercentage": 55.769230769230774, "expectedRunHoursYtd": 0.0, "outageHoursYtd": 0.0, "outageCostYtd": 0.0, "status": "Behind Target", "statusClass": "badge-danger"}, "Ninewells": {"siteName": "Ninewells", "lastReportDate": "2026-05-01", "startDate": "2026-03-01", "endDate": "2027-02-28", "elapsedDays": 61, "fullYearDays": 364, "annualTarget": 3975015.4695444647, "ytdForecast": 715450.2899435408, "ytdActual": 678109.7835729291, "ytdExcusing": 24018.915360104205, "ytdRunHours": 1352.0, "annualRunHours": 8064.0, "monthlyAvailTarget": 0.8333333333333334, "monthlyAvailActual": 0.8513888888888889, "ytdAvailTarget": 0.8524590163934426, "ytdAvailActual": 0.9234972677595629, "notes": "Down in the month due to:\\n\\u2022\\tVery low LTHW utilisation, CHP LTHW \\u00a3(27,714).\\n\\u2022\\tCHP steam \\u00a3(4,004)\\n\\u2022\\tFREME heat recovery \\u00a3(3,318)\\n\\nAs a silver lining, the capacity market payment is \\u00a311.8k.", "solutionsJobNo": "CE20006", "veulsJobNo": "VC90224", "chpRunHoursActualMonth": 613, "expectedYtdSavings": 666142.7023137702, "adjustedYtdSavings": 702128.6989330333, "rawSavingsVariance": 11967.081259158906, "adjustedSavingsVariance": 35985.99661926308, "progressPercentage": 16.758241758241756, "expectedRunHoursYtd": 1351.3846153846152, "outageHoursYtd": 0.0, "outageCostYtd": 0.0, "status": "Ahead (Raw & Adj)", "statusClass": "badge-success"}, "Northampton": {"siteName": "Northampton", "lastReportDate": "2026-05-01", "startDate": "2025-08-24", "endDate": "2026-08-23", "elapsedDays": 250, "fullYearDays": 364, "annualTarget": 1156552.0, "ytdForecast": 885321.1811398052, "ytdActual": 691845.665983592, "ytdExcusing": 109946.33270362565, "ytdRunHours": 0.0, "annualRunHours": 8232.0, "monthlyAvailTarget": 0.9334467257927348, "monthlyAvailActual": 0.9777777777777777, "ytdAvailTarget": 0.9439480217065566, "ytdAvailActual": 0.8768333333333334, "notes": "Monthly result supported by excusing values :\\u00a35,764 biomass \\u00a3 2036 CHP downtime, \\u00a3108 hot well temp , all to be agreed                                                                                YTD \\u00a388,699  biomass, \\u00a3 19705 downtime and \\u00a3 256 hotwell all partially agreed", "solutionsJobNo": "CE20004", "veulsJobNo": "VC90206", "chpRunHoursActualMonth": 704, "expectedYtdSavings": 794335.1648351648, "adjustedYtdSavings": 801791.9986872177, "rawSavingsVariance": -102489.49885157275, "adjustedSavingsVariance": 7456.833852052921, "progressPercentage": 68.68131868131869, "expectedRunHoursYtd": 5653.846153846154, "outageHoursYtd": 5653.846153846154, "outageCostYtd": 19705.0, "status": "Ahead (Adj Only)", "statusClass": "badge-warning"}, "Nottingham": {"siteName": "Nottingham", "lastReportDate": "2026-05-01", "startDate": "2026-04-01", "endDate": "2027-03-31", "elapsedDays": 30, "fullYearDays": 364, "annualTarget": 3322315.127278623, "ytdForecast": 285364.8201000801, "ytdActual": 262022.74820271216, "ytdExcusing": 52598.492366233426, "ytdRunHours": 719.0, "annualRunHours": 16464.0, "monthlyAvailTarget": 0.9333333333333333, "monthlyAvailActual": 0.0, "ytdAvailTarget": 0.9333333333333333, "ytdAvailActual": 0.0, "notes": "CHP 2 under availability target but operating at 100% output when on.\\n\\nClient still awaiting further evidence for the fractured alternator excusing cause (from meeting minutes).\\n\\nIssue with heat pump data, until resolved will register as a negative value, currently (\\u00a31,388) in the month.\\n\\nUpdated CV rates to average of the previous contract year.%", "expectedYtdSavings": 273817.1808196667, "adjustedYtdSavings": 314621.2405689456, "rawSavingsVariance": -11794.432616954553, "adjustedSavingsVariance": 40804.05974927888, "progressPercentage": 8.241758241758241, "expectedRunHoursYtd": 1356.923076923077, "outageHoursYtd": 637.9230769230769, "outageCostYtd": 0.0, "status": "Ahead (Adj Only)", "statusClass": "badge-warning"}, "Northwick Park": {"siteName": "Northwick Park", "lastReportDate": "2026-05-01", "startDate": "2026-04-01", "endDate": "2027-03-31", "elapsedDays": 30, "fullYearDays": 364, "annualTarget": 2759882.0, "ytdForecast": 234336.73799518857, "ytdActual": 248111.1043711367, "ytdExcusing": 1121.6222626187566, "ytdRunHours": 711.5, "annualRunHours": 8232.0, "monthlyAvailTarget": 0.9333333333333333, "monthlyAvailActual": 0.9881944444444445, "ytdAvailTarget": 0.9333333333333333, "ytdAvailActual": 0.9881944444444445, "notes": "Monthly excusing causes:Missing Block J solar panels: \\u00a3630 (agreed in principle)\\nCHP downtime: \\u00a31,122 (to be agreed)", "expectedYtdSavings": 227462.8021978022, "adjustedYtdSavings": 249232.72663375546, "rawSavingsVariance": 20648.302173334494, "adjustedSavingsVariance": 21769.92443595326, "progressPercentage": 8.241758241758241, "expectedRunHoursYtd": 678.4615384615385, "outageHoursYtd": 24.0, "outageCostYtd": 1122.0, "status": "Ahead (Raw & Adj)", "statusClass": "badge-success"}, "Manchester Energy Network": {"siteName": "Manchester Energy Network", "lastReportDate": "2026-05-01", "startDate": "2026-04-01", "endDate": "2027-03-31", "elapsedDays": 30, "fullYearDays": 364, "annualTarget": 625245.1278421538, "ytdForecast": 50558.70738174549, "ytdActual": 56579.65068786245, "ytdExcusing": 0.0, "ytdRunHours": 0.0, "annualRunHours": 0.0, "monthlyAvailTarget": 0.92, "monthlyAvailActual": 0.9958333333333333, "ytdAvailTarget": 0.92, "ytdAvailActual": 0.9958333333333333, "notes": "0", "expectedYtdSavings": 51531.19185512256, "adjustedYtdSavings": 56579.65068786245, "rawSavingsVariance": 5048.458832739889, "adjustedSavingsVariance": 5048.458832739889, "progressPercentage": 8.241758241758241, "expectedRunHoursYtd": 0.0, "outageHoursYtd": 0.0, "outageCostYtd": 0.0, "status": "Ahead (Raw & Adj)", "statusClass": "badge-success"}, "Oxford": {"siteName": "Oxford", "lastReportDate": "2026-05-01", "startDate": "2025-10-01", "endDate": "2026-09-30", "elapsedDays": 212, "fullYearDays": 364, "annualTarget": 3567085.130125938, "ytdForecast": 2029876.0571875009, "ytdActual": 2027251.2030453377, "ytdExcusing": 6002.782032142859, "ytdRunHours": 4940.0, "annualRunHours": 8232.0, "monthlyAvailTarget": 0.9333333333333333, "monthlyAvailActual": 0.9763888888888889, "ytdAvailTarget": 0.9339622641509434, "ytdAvailActual": 0.9709119496855346, "notes": "CHP heat utilised lower than forecast, (\\u00a3 9K) exhaust and (\\u00a38K jacket water, Churchill heat lower than forecast (\\u00a38K), Electrical effciency lower than forecast (\\u00a36K)and demand side savings always below forecast (\\u00a32K)", "solutionsJobNo": "CE20008", "veulsJobNo": "VC90223", "chpRunHoursActualMonth": 703, "expectedYtdSavings": 2077533.0977656564, "adjustedYtdSavings": 2033253.9850774806, "rawSavingsVariance": -50281.89472031873, "adjustedSavingsVariance": -44279.11268817587, "progressPercentage": 58.24175824175825, "expectedRunHoursYtd": 4794.461538461539, "outageHoursYtd": 0.0, "outageCostYtd": 0.0, "status": "Behind Target", "statusClass": "badge-danger"}, "Salford": {"siteName": "Salford", "lastReportDate": "2026-05-01", "startDate": "2025-05-15", "endDate": "2026-05-14", "elapsedDays": 351, "fullYearDays": 364, "annualTarget": 2211502.002106055, "ytdForecast": 2128579.2882955093, "ytdActual": 1845810.605881732, "ytdExcusing": 229885.09288202613, "ytdRunHours": 7365.0, "annualRunHours": 8064.0, "monthlyAvailTarget": 0.9333333333333333, "monthlyAvailActual": 0.95, "ytdAvailTarget": 0.9230769230769231, "ytdAvailActual": 0.8742877492877493, "notes": "Monthly excusing causes:\\nCHP downtime: \\u00a3170 (to be agreed)\\nLow methane content excusing cause: \\u00a36,845 (agreed in principle)                          There is a positive variance in the month of \\u00a36,757,\\nLTHW shortfall due to trauma unit high temps: \\u00a314,182 (not agreed)                                                YTD excusing causes\\nCHP downtime: \\u00a32,458 (partially agreed).\\nLow methane excusing cause: \\u00a362,273 (agreed in principle)\\nElectrical incomer excusing cause: \\u00a318,672 (agreed in principle)\\nLTHW shortfall due to trauma unit high temps: \\u00a3139,683 (not agreed)\\nTurnberg Isolation Excusing Cause: \\u00a36,681 (to be agreed)  There is a positive variance in the month of \\u00a36,757, this is due to a correction being made to the combi gas, as it was discovered to have been over recording.", "solutionsJobNo": "CE20007", "veulsJobNo": "VC90225", "chpRunHoursActualMonth": 684, "expectedYtdSavings": 2132519.7877451247, "adjustedYtdSavings": 2075695.6987637582, "rawSavingsVariance": -286709.1818633927, "adjustedSavingsVariance": -56824.08898136648, "progressPercentage": 96.42857142857143, "expectedRunHoursYtd": 7776.0, "outageHoursYtd": 411.0, "outageCostYtd": 2458.0, "status": "Behind Target", "statusClass": "badge-danger"}, "Scarborough": {"siteName": "Scarborough", "lastReportDate": "2026-05-01", "startDate": "2026-04-01", "endDate": "2027-03-31", "elapsedDays": 30, "fullYearDays": 364, "annualTarget": 751864.4344180995, "ytdForecast": 59068.64643824022, "ytdActual": 32005.412136972715, "ytdExcusing": 316.57649195325234, "ytdRunHours": 50.0, "annualRunHours": 8232.0, "monthlyAvailTarget": 0.8333333333333334, "monthlyAvailActual": 0.06944444444444445, "ytdAvailTarget": 0.8333333333333334, "ytdAvailActual": 0.06944444444444445, "notes": "Excusing Month and Year to data as first month of contract year.\\nCHP downtime: \\u00a3255 (to be agreed)\\nHigh return temp: \\u00a361 (to be agreed)", "solutionsJobNo": "CE20005", "veulsJobNo": "VC90214", "chpRunHoursActualMonth": 50, "expectedYtdSavings": 61966.8489905027, "adjustedYtdSavings": 32321.988628925967, "rawSavingsVariance": -29961.436853529987, "adjustedSavingsVariance": -29644.860361576735, "progressPercentage": 8.241758241758241, "expectedRunHoursYtd": 678.4615384615385, "outageHoursYtd": 628.4615384615385, "outageCostYtd": 255.0, "status": "Behind Target", "statusClass": "badge-danger"}, "York": {"siteName": "York", "lastReportDate": "2026-05-01", "startDate": "2025-09-24", "endDate": "2026-09-23", "elapsedDays": 219, "fullYearDays": 364, "annualTarget": 1227443.6611466648, "ytdForecast": 764466.4926795746, "ytdActual": 697879.4748070639, "ytdExcusing": 43798.04456635525, "ytdRunHours": 0.0, "annualRunHours": 8232.0, "monthlyAvailTarget": 0.9333333333333333, "monthlyAvailActual": 0.6361111111111111, "ytdAvailTarget": 0.9269406392694064, "ytdAvailActual": 0.8236301369863014, "notes": "Notes:\\nYear 2: (Apr 2026 ) \\nMonthly Excusing Causes-\\nHigh return temps: \\u00a32,599 (agreed in principle)\\n        Year 2: YTD\\nYTD Excusing Causes-\\nCHP downtime: \\u00a328,226 (to be agreed)\\n High return temps: \\u00a36,119 (agreed in principle)\\nReduced output CHP (90% 20 Feb \\u2013 18 Mar) \\u00a39,453 (to be agreed)", "solutionsJobNo": "CE20002", "veulsJobNo": "VC90189", "chpRunHoursActualMonth": 458, "expectedYtdSavings": 738489.4554701087, "adjustedYtdSavings": 741677.5193734192, "rawSavingsVariance": -40609.98066304473, "adjustedSavingsVariance": 3188.063903310569, "progressPercentage": 60.16483516483516, "expectedRunHoursYtd": 4952.7692307692305, "outageHoursYtd": 4952.7692307692305, "outageCostYtd": 28226.0, "status": "Ahead (Adj Only)", "statusClass": "badge-warning"}, "Grampian": {"siteName": "Grampian", "lastReportDate": "2026-05-01", "startDate": "2025-12-12", "endDate": "2026-12-11", "elapsedDays": 140, "fullYearDays": 364, "annualTarget": 2457422.0104264678, "ytdForecast": 1208745.6219928109, "ytdActual": 765682.7420427478, "ytdExcusing": 334705.9099731264, "ytdRunHours": 0.0, "annualRunHours": 0.0, "monthlyAvailTarget": 0.94, "monthlyAvailActual": 0.953, "ytdAvailTarget": 0.94, "ytdAvailActual": 0.8585, "notes": "CEF Q1 report in agreement with zero position .Excusing cause in place for all CHP downtime and reduced output, but uses seasonal electrical efficiency target of 26% vs monthly target of 27.2% resulting in reported shortfall  to the customer , zeroed in this format pending review next month", "solutionsJobNo": "CE20009", "veulsJobNo": "VC90242", "chpRunHoursActualMonth": 707, "expectedYtdSavings": 945162.3117024876, "adjustedYtdSavings": 1100388.6520158742, "rawSavingsVariance": -179479.56965973985, "adjustedSavingsVariance": 155226.34031338652, "progressPercentage": 38.46153846153847, "expectedRunHoursYtd": 0.0, "outageHoursYtd": 0.0, "outageCostYtd": 0.0, "status": "Ahead (Adj Only)", "statusClass": "badge-warning"}, "The Christie": {"siteName": "The Christie", "lastReportDate": "2026-05-01", "startDate": "2025-11-19", "endDate": "2026-11-18", "elapsedDays": 163, "fullYearDays": 364, "annualTarget": 1999345.0, "ytdForecast": 962562.5059706263, "ytdActual": 659032.8542445591, "ytdExcusing": 350885.91545237345, "ytdRunHours": 3893.0, "annualRunHours": 8088.0, "monthlyAvailTarget": 0.9333333333333333, "monthlyAvailActual": 0.9930555555555556, "ytdAvailTarget": 0.9386503067484663, "ytdAvailActual": 0.9951431492842536, "notes": "Year 2: (Apr 2026 ) \\nMonthly CHP availability: 99.31% vs 93.33% target (715 hours v 672)\\nMonthly Excusing Causes:\\n\\u00a38,999 (reduced CHP output (50%)) (agreed in principle)\\nYear 2: YTD\\nCHP availability: 99.51% vs. 93.87% target                                                                      \\nSavings: \\u00a347,356 (Based on base tariffs.)\\nExcusing Causes-\\n\\u00a3350,886 (reduced CHP output (50%)) (agreed in principle)", "expectedYtdSavings": 895311.0851648352, "adjustedYtdSavings": 1009918.7696969325, "rawSavingsVariance": -236278.23092027614, "adjustedSavingsVariance": 114607.68453209731, "progressPercentage": 44.78021978021978, "expectedRunHoursYtd": 3621.824175824176, "outageHoursYtd": 0.0, "outageCostYtd": 0.0, "status": "Ahead (Adj Only)", "statusClass": "badge-warning"}}}';

// sets Cheltenham as the default site (user can change via dropdown)
let state = {
    selectedSite: null,   // set from DEFAULT_SITE during init()
    viewMode: 'site', // 'site' | 'home' | 'compare'
    comparisonSites: [],
    timeRange: 'year',
    profileAggregation: 'total',
    liveModel: false,
    actualTariffs: false,
    data: [],
    rawCSVHeaders: [],
    rawCSVRows: [],
    showRawData: false,
    sortCol: 'statusScore',
    sortDir: 'desc',
    explorerConfigs: [],
    charts: {},
    
        // All Sites trends chart: true = stacked total, false = compare sites
    filterHighPriority: false,
    cefData: null,
    telemetryLoading: true // switch on at start before loading
};

// --- Telemetry and Scale Generators ---
function getSiteScale(siteName) {
    // Real-data sites are never scaled. Driven by the registry, so adding a
    // new real site needs no change here.
    if (isRealDataSite(siteName)) {
        return 1.0;
    }
    let hash = 0; // this is set by the characters in site name for randomness element
    for (let i = 0; i < siteName.length; i++) {
        hash = siteName.charCodeAt(i) + ((hash << 5) - hash);
    }
    // Yields a stable factor between 0.4 and 2.1 - why? and why hardcode 18%?
    return 0.4 + (Math.abs(hash) % 18) * 0.1;
}

function getSitePerformanceFactor(siteName) {
    // Real-data sites report actual = expected. Driven by the registry.
    if (isRealDataSite(siteName)) {
        return 1.0;
    }
    let hash = 0; // repeating hash to ensure randomness element conserved between functions
    for (let i = 0; i < siteName.length; i++) {
        hash = siteName.charCodeAt(i) + ((hash << 5) - hash);
    }
    const absHash = Math.abs(hash);
    const mod = absHash % 3;
    if (mod === 0) {
        return 0.92 + (absHash % 4) * 0.01; // yields 0.92, 0.93, 0.94, 0.95 (Green, Healthy <97%)
    } else if (mod === 1) {
        return 0.98 + (absHash % 4) * 0.01; // yields 0.98, 0.99, 1.00, 1.01 (Amber, High Priority 97%-103%)
    } else {
        return 1.04 + (absHash % 5) * 0.01; // yields 1.04, 1.05, 1.06, 1.07, 1.08 (Red, High Priority >103%)
    }
}

// 48 values to represent half-hourly dummy data - we won't need this when dashboard is using all real data
const dailyProfile = [
    0.55, 0.53, 0.52, 0.51, 0.50, 0.50, 0.51, 0.52, 0.54, 0.56, 0.60, 0.65, // 00:00 - 06:00
    0.75, 0.90, 1.05, 1.15, 1.22, 1.25, // 06:00 - 09:00
    1.27, 1.28, 1.29, 1.30, 1.30, 1.30, 1.29, 1.28, 1.27, 1.26, 1.25, 1.24, // 09:00 - 15:00
    1.22, 1.20, 1.17, 1.14, 1.10, 1.05, 0.98, 0.90, 0.82, 0.75, 0.68, 0.62, // 15:00 - 21:00
    0.58, 0.56, 0.55, 0.55, 0.54, 0.54  // 21:00 - 24:00
];

// dummy data generator - we won't need this when dashboard is using all real data
function generateHourlyTelemetry(expectedGas, expectedElec, siteName) {
    const hourlyData = [];
    const now = getAnchorDate();

    // REVIEW: can we make a variable called hlfhrperiod or something?
    // ideally should not have anything hardcoded because of human error
    // and general consistency if we can avoid it
    
    // Base values per period (48 periods per day)
    const baseGas = expectedGas / CONSTANTS.MOCK_DAYS / CONSTANTS.PERIODS_PER_DAY;
    const baseElec = expectedElec / CONSTANTS.MOCK_DAYS / CONSTANTS.PERIODS_PER_DAY;

    // call function to get generated site perfomance factor
    const perfFactor = getSitePerformanceFactor(siteName);

    for (let i = 0; i < CONSTANTS.MOCK_DAYS; i++) { // 120 days of data loop
        const date = new Date(now);
                // Last generated day = the anchor day itself (i = 119 -> 0 days back)
        date.setDate(now.getDate() - (CONSTANTS.MOCK_DAYS -1 - i));
        // Local date, not UTC: toISOString() shifts dates back a day during BST
        const isoDate = toISODateLocal(date);
        
        // 1. Weekday vs Weekend Factor
        const dayOfWeek = date.getDay();
        const weekdayFactor = (dayOfWeek === 0 || dayOfWeek === 6) ? 0.75 : 1.1; // if day 0 or 6 is 75% otherwise 110% (? is conditional for if true, if false)
        
        // 2. Seasonal Factor (weather-driven sine/cos wave over 120 days)
        // Gas declines as we move from winter (Jan) to spring/summer
        const seasonalFactorGas = 1.0 + Math.cos((i / CONSTANTS.MOCK_DAYS) * Math.PI) * 0.25; // hardcoded for 25%?
        const seasonalFactorElec = 1.0 + Math.cos((i / CONSTANTS.MOCK_DAYS) * Math.PI) * 0.08; // hardcoded for 8%, why?

        for (let p = 0; p < CONSTANTS.PERIODS_PER_DAY; p++) { // generating the time data 
            const hour = Math.floor(p / 2);
            const min = p % 2 === 0 ? '00' : '30';
            const time = `${String(hour).padStart(2, '0')}:${min}`;
            
            const profileVal = dailyProfile[p] || 1.0; // dummy data from daily profile
            
            // Expected telemetry (smooth, clean)
            const expGasVal = baseGas * weekdayFactor * seasonalFactorGas * profileVal;
            const expElecVal = baseElec * weekdayFactor * seasonalFactorElec * profileVal;
            
            // Forecast telemetry (smooth, clean, slightly offset), done so difference between data
            // hardcoded though so isn't data going to be same-y?
            const foreGasVal = expGasVal * 1.03;
            const foreElecVal = expElecVal * 0.97;
            
            // Add a small deterministic daily noise + random period noise
            const dayNoise = Math.sin(i * 123.456) * 0.03; // deterministic noise per day - hardcoded
            const periodNoise = (Math.random() - 0.5) * 0.04; // small random noise per period - less hardcoded, random element
            
            const actualGas = Math.max(0, expGasVal * perfFactor * (1.0 + dayNoise + periodNoise));
            const actualElec = Math.max(0, expElecVal * perfFactor * (1.0 + dayNoise + periodNoise));

            hourlyData.push({ // push means that things here added to end of hourly data array
                date: isoDate,
                time,
                actualGas,
                actualElec,
                forecastGas: foreGasVal,
                forecastElec: foreElecVal,
                expectedGas: expGasVal,
                expectedElec: expElecVal,
                // MOCK ONLY: heat in kWh, assumed 80% of gas energy
                heatDemand: actualGas * 1000 * 0.8, // hardcoded value, replace with const
                // MOCK ONLY: extra operational values so synthetic sites can show dashboard graphs.
                // These are demo values, not validated engineering calculations.
                operationalMetrics: {
                    chpRunHours:
                        p % 2 === 0
                            ? (
                                (
                                    i * 24 +
                                    p / 2
                                ) % 18 === 0
                                    ? 0
                                    : 1
                            )
                            : null,
                    generationKW: actualElec * 1000 * 0.65,
                    importKW: actualElec * 1000 * 0.35,
                    exportKW: 0,
                    generationKWh: actualElec * 1000 * 0.75,
                    importKWh: actualElec * 1000 * 0.25,
                    exportKWh: 0,
                    solarGen: actualElec * 1000 * 0.08,
                    chpLthwUtilisedKWh: actualGas * 1000 * 0.35,
                    chpSteamKWh: actualGas * 1000 * 0.25,
                    boilerSteamKWh: actualGas * 1000 * 0.20,
                    fsCombiSteamKWh: actualGas * 1000 * 0.08,
                    boiler1SteamKWh: actualGas * 1000 * 0.10,
                    boiler2SteamKWh: actualGas * 1000 * 0.07,
                    boiler3SteamKWh: actualGas * 1000 * 0.03,
                    chpLthwGenerated: actualGas * 1000 * 0.35,
                    chpLthwUtilised: actualGas * 1000 * 0.30,
                    ashp1Heat: actualElec * 1000 * 0.05,
                    ashp2Heat: actualElec * 1000 * 0.04,
                    wshpHeat: actualElec * 1000 * 0.03
                },
                rawData: {
                    'Generated Gas (kWh)': actualGas * 1000, // hardcoded value, replace with const
                    'Generated Elec (kWh)': actualElec * 1000, // hardcoded value, replace with const
                    'Generated Heat (kWh)': actualGas * 1000 * 0.8 // hardcoded value, replace with const
                }
            });
        }
    }
    return hourlyData;
}

// --- Mock Data Generator ---
// we don't need this function if we use all real data
// right now it generates mock/dummy data for all sites (by default) BUT it does
// have an override for Chelenham (CGH) and the Christie
function generateMockData() {
    const data = []; // array that will hold all site data

    sites.forEach((site, index) => { // loop so we can process one site at a time
        const siteScale = getSiteScale(site);
        const siteData = {
            id: index,
            name: site,
            isMock: isSyntheticSite(site),   // derived from the registry
            hourly: [],
            metrics: {
                expectedGas: Math.round((500 + Math.random() * 200) * siteScale), // generate random value
                expectedElec: Math.round((300 + Math.random() * 150) * siteScale), // generate random value
                carbonFactorGas: CONSTANTS.CARBON_GAS,
                carbonFactorElec: CONSTANTS.CARBON_ELEC,
                contractualPriceGas: CONSTANTS.DEFAULT_PRICE_GAS,
                contractualPriceElec: 0.15,
                actualPriceGas: 0.045 + (Math.random() * 0.02 - 0.01), // randomised variations? do tariffs vary like this?
                actualPriceElec: 0.18 + (Math.random() * 0.05 - 0.02),
                // not sure what the point of this is since all sites in dashboard heve defaultSiteData?
            }
        };

        const defaults = defaultSiteData[site]; // if site is in defaultSiteData, use those predefined values
        if (defaults) {
            siteData.isMock = true;
            const priceHash = Math.abs(site.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0)); // different tariffs for different sites?
            siteData.metrics = { // override metrics with site specific values
                expectedGas: Math.round(600 * siteScale),
                expectedElec: Math.round(400 * siteScale),
                carbonFactorGas: CONSTANTS.CARBON_GAS,
                carbonFactorElec: CONSTANTS.CARBON_ELEC,
                contractualPriceGas: 0.035 + (priceHash % 10) * 0.001, // still kinda random but site dependent for these four variables
                contractualPriceElec: 0.13 + (priceHash % 10) * 0.005,
                actualPriceGas: 0.040 + (priceHash % 10) * 0.001,
                actualPriceElec: 0.15 + (priceHash % 10) * 0.005,
            };
            // TEMPORARY LEGACY SUPPORT
            siteData.financialMetrics = {
                reportDate: "2026-04-30", // hardcodded date?
                monthlySavingsVariance: defaults.monthly,
                ytdSavingsVariance: defaults.ytd,
                chpRunHrsPlan: 720, // demo values - same for all synthetic sites
                chpRunHrsActual: 680,
                chpElecEff: 0.36,
                chpThermalEff: 0.38,
                boilerEff: 0.78,
                chpElecGen: Math.round(300000 * siteScale),
                chpLthwGen: Math.round(150000 * siteScale),
                chpAvailabilityPlan: 0.90,
                chpAvailabilityActual: 0.88
            };
            siteData.dashboardData = { // important!! this is usilised many times throughout this app
                siteName: site,
                reportDate: "2026-04-30", // hardcodded date?
                monthlySavingsVariance: defaults.monthly,
                ytdSavingsVariance: defaults.ytd,
                chpRunHrsPlan: 720, // all of this is hardcoded, assuming all sites are the same
                chpRunHrsActual: 680, // how good is this when I assume mock data needs to be somewhat different?
                chpElecEff: 0.36,
                chpThermalEff: 0.38,
                boilerEff: 0.78,
                availabilityPlan: 0.90,
                availabilityActual: 0.88,
                chpElecGenerated: Math.round(300000 * siteScale),
                chpLthwGenerated: Math.round(150000 * siteScale),
                chpAvailPlanYTD: 0.92,
                chpAvailActualYTD: 0.90,
                elecSiteLoadPlan: Math.round(500000 * siteScale),
                elecSiteLoadActual: Math.round(480000 * siteScale),
                avgHourlyGen: Math.round(800.0 * siteScale),
                chpSteam: Math.round(200000 * siteScale),
                thermalSiteLoadPlan: Math.round(1000000 * siteScale),
                thermalSiteLoadActual: Math.round(950000 * siteScale),
                chpLthwUtilised: 0.85,
                savingsBreakdown: [ // used for charts/tables
                    { label: 'Displaced electricity day', value: defaults.monthly * 0.6 },
                    { label: 'CHP LTHW', value: defaults.monthly * 0.2 },
                    { label: 'CHP Gas Input', value: -defaults.monthly * 0.4 }
                ],
                energyBalance: [ 
                    { label: 'Utilised CHP LTHW', unit: 'kWh', value: Math.round(150000 * siteScale) },
                    { label: 'Imported Electricity', unit: 'kWh', value: Math.round(100000 * siteScale) }
                ],
                chartData: { // labels for 24h data used in charts
                    labels: ["00:30","01:00","01:30","02:00","02:30","03:00","03:30","04:00","04:30","05:00","05:30","06:00","06:30","07:00","07:30","08:00","08:30","09:00","09:30","10:00","10:30","11:00","11:30","12:00","12:30","13:00","13:30","14:00","14:30","15:00","15:30","16:00","16:30","17:00","17:30","18:00","18:30","19:00","19:30","20:00","20:30","21:00","21:30","22:00","22:30","23:00","23:30","00:00"],
                    electricalProfile: { // values randomised using dailyProfile and siteScale
                        generationKWh: dailyProfile.map(v => Math.round(600 * siteScale * v)),
                        importKWh: dailyProfile.map(v => Math.round(100 * siteScale * (2 - v))),
                        exportKWh: Array.from({length: CONSTANTS.PERIODS_PER_DAY}, () => 0)
                    },
                    thermalProfile: { // values randomised using dailyProfile and siteScale
                        chpLthwKWh: dailyProfile.map(v => Math.round(200 * siteScale * v)),
                        chpSteamKWh: dailyProfile.map(v => Math.round(300 * siteScale * v)),
                        boilerSteamKWh: dailyProfile.map(v => Math.round(400 * siteScale * v))
                    },
                    steam: { // values randomised using dailyProfile and siteScale
                        chpSteamKWh: dailyProfile.map(v => Math.round(300 * siteScale * v))
                    },
                    lthw: { // values randomised using dailyProfile and siteScale
                        chpLthwGenerated: dailyProfile.map(v => Math.round(150 * siteScale * v))
                    }
                }
            };
        }

        // Real-data sites take their metrics from the registry.
        if (isRealDataSite(site)) {
            siteData.isMock = false;
            siteData.metrics = getSiteDefaultMetrics(site);
        }

        // okay so currently real site report data is embedded into this generateMOCKData
        // really this data shouls come from the monthly financial reporting source?
        // CHristies does try to load christue_dashboard_data.json later on but 
        // this is all we have for Cheltenham
        // replace with monthly financial perfomance report loader

        // TEMPORARY LEGACY SUPPORT
        if (site === "The Christie") {
            try {
                const dataObj = JSON.parse(christieFallbackData); // actually hard coded as JSON data at start of file 
                siteData.dashboardData = dataObj.dashboardData;
                siteData.calorificValues = dataObj.calorificValues;
                siteData.indexationValues = dataObj.indexationValues;
            } catch(e) { console.error(e); }
        }

        // TEMPORARY LEGACY SUPPORT
        if (site === "Cheltenham General Hospital") {
            siteData.calorificValues = { // these shouldn't be hardcoded in, something should be reading them in
                "2026-03": 38.88, "2026-02": 38.93, "2026-01": 39.11, "2025-12": 38.87, "2025-11": 38.95
            };
            siteData.indexationValues = { // these shouldn't be hardcoded in, something should be reading them in
                "2026": 0.0427, "2025": 0.0341, "2024": 0.0606, "2023": 0.1417, "2022": 0.0601, 
                "2021": 0.025, "2020": 0.025, "2019": 0.0334, "2018": 0.0396, "2017": 0.025, "2016": 0.025, "2015": 0.0
            };
            // TEMPORARY LEGACY SUPPORT
            siteData.financialMetrics = { // these shouldn't be hardcoded in, something should be reading them in
                reportDate: "2026-03-31",
                monthlySavingsVariance: -5623.75,
                ytdSavingsVariance: -4769.09,
                chpRunHrsPlan: 672,
                chpRunHrsActual: 529,
                chpElecEff: 0.3731,
                chpThermalEff: 0.3781,
                boilerEff: 0.746,
                chpElecGen: 495128,
                chpLthwGen: 254382,
                chpAvailabilityPlan: 0.928,
                chpAvailabilityActual: 0.901
            };
            siteData.dashboardData = { // these shouldn't be hardcoded in, something should be reading them in
                siteName: 'Cheltenham General Hospital',
                reportDate: "2026-03-31",
                monthlySavingsVariance: -5623.75,
                ytdSavingsVariance: -4769.09,
                chpRunHrsPlan: 672,
                chpRunHrsActual: 529,
                chpElecEff: 0.3731,
                chpThermalEff: 0.3781,
                boilerEff: 0.746,
                availabilityPlan: 0.903,
                availabilityActual: 0.711,
                chpElecGenerated: 495128,
                chpLthwGenerated: 254382,
                chpAvailPlanYTD: 0.928,
                chpAvailActualYTD: 0.901,
                elecSiteLoadPlan: 760861,
                elecSiteLoadActual: 705928,
                avgHourlyGen: 936.0,
                chpSteam: 274921,
                thermalSiteLoadPlan: 1641819,
                thermalSiteLoadActual: 1245511,
                chpLthwUtilised: 0.892,
                savingsBreakdown: [
                    { label: 'Displaced electricity day', value: -14707.79 },
                    { label: 'Displaced electricity night', value: -3522.46 },
                    { label: 'Export electricity day', value: 0 },
                    { label: 'Export electricity night', value: 0 },
                    { label: 'CHP steam from WHB', value: -4587.52 },
                    { label: 'CHP LTHW', value: -7101.51 },
                    { label: 'CHP gas input', value: 20810.67 },
                    { label: 'CCL saving', value: -399.82 },
                    { label: 'Boiler efficiency improvement', value: -1297.29 },
                    { label: 'Carbon savings', value: -1195.07 },
                    { label: 'DUoS savings', value: -771.55 },
                    { label: 'CHP downtime Excusing Cause', value: 2966.05 },
                    { label: 'Reduced thermal demand Excusing Cause', value: 4308.01 },
                    { label: 'High return temp Excusing Cause', value: 1.39 },
                    { label: 'Lighting upgrade savings', value: -126.86 },
                    { label: 'Controls and BMS savings', value: 0 },
                    { label: 'TNUoS savings', value: 0 },
                    { label: 'Avoided costs', value: 0 }
                ],
                energyBalance: [
                    { label: 'CHP parasitic electricity', unit: 'kWh', value: 10233 },
                    { label: 'HRSG steam', unit: 'kWh', value: 274921 },
                    { label: 'CHP LTHW generated', unit: 'kWh', value: 254382 },
                    { label: 'Main gas', unit: 'kWh', value: 2324035 },
                    { label: 'Exported Electricity', unit: 'kWh', value: 0 },
                    { label: 'Fired boiler steam', unit: 'kWh', value: 743723 },
                    { label: 'Utilised CHP LTHW', unit: 'kWh', value: 226868 },
                    { label: 'CHP Gas', unit: 'kWh', value: 1327046 },
                    { label: 'CHP Displaced electricity', unit: 'kWh', value: 484895 },
                    { label: 'Total hospital steam', unit: 'kWh', value: 1018643 },
                    { label: 'LTHW to DAC', unit: 'kWh', value: 27514 },
                    { label: 'Boiler gas', unit: 'kWh', value: 996989 },
                    { label: 'Imported Electricity', unit: 'kWh', value: 210800 },
                    { label: 'Steam Shortfall', unit: 'kWh', value: -586 }
                ],
                chartData: {
                    labels: ["00:30","01:00","01:30","02:00","02:30","03:00","03:30","04:00","04:30","05:00","05:30","06:00","06:30","07:00","07:30","08:00","08:30","09:00","09:30","10:00","10:30","11:00","11:30","12:00","12:30","13:00","13:30","14:00","14:30","15:00","15:30","16:00","16:30","17:00","17:30","18:00","18:30","19:00","19:30","20:00","20:30","21:00","21:30","22:00","22:30","23:00","23:30","00:00"],
                    electricalProfile: {
                        generationKWh: [794,776,774,772,758,740,736,730,735,740,742,750,760,780,820,850,880,900,920,930,940,945,950,950,950,945,940,930,920,910,900,890,880,870,860,850,840,830,820,810,800,795,790,785,780,775,770,765],
                        importKWh: [0,20,0,0,40,60,80,100,120,140,150,160,170,180,190,200,210,220,230,240,250,255,260,260,260,255,250,240,230,220,210,200,190,180,170,160,150,140,130,120,110,100,90,80,70,60,50,40],
                        exportKWh: [20,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0]
                    },
                    thermalProfile: {
                        chpLthwKWh: [372,368,364,368,356,350,345,340,342,345,348,350,355,360,370,380,390,400,410,415,420,422,425,425,425,422,420,415,410,405,400,395,390,385,380,375,370,365,360,355,350,345,340,335,330,325,320,315],
                        chpSteamKWh: [468,470,471,468,466,464,462,460,462,464,466,468,470,475,480,485,490,495,500,505,510,512,515,515,515,512,510,505,500,495,490,485,480,475,470,465,460,455,450,445,440,435,430,425,420,415,410,405],
                        boilerSteamKWh: [743,876,875,743,880,900,920,940,930,920,910,900,880,860,840,820,800,780,760,740,720,700,680,660,640,620,600,580,560,540,520,500,480,460,440,420,400,380,360,340,320,300,280,260,240,220,200,180]
                    },
                    steam: {
                        chpSteamKWh: [468,470,471,468,466,464,462,460,462,464,466,468,470,475,480,485,490,495,500,505,510,512,515,515,515,512,510,505,500,495,490,485,480,475,470,465,460,455,450,445,440,435,430,425,420,415,410,405]
                    },
                    lthw: {
                        chpLthwGenerated: [186,191,188,189,182,180,178,175,177,180,182,185,188,192,200,205,210,215,220,222,225,226,228,228,228,226,225,222,220,218,215,212,210,208,205,202,200,198,195,192,190,188,185,182,180,178,175,172]
                    }
                },
                tempLabels: {
                    temp1: 'College Road E1 LTHW return',
                    temp2: 'College Road E2 DHW return',
                    temp3: 'Day Surgery LTHW return'
                },
                hhProfiles: { 
                    times: ["00:30","01:00","01:30","02:00","02:30","03:00","03:30","04:00","04:30","05:00","05:30","06:00","06:30","07:00","07:30","08:00","08:30","09:00","09:30","10:00","10:30","11:00","11:30","12:00","12:30","13:00","13:30","14:00","14:30","15:00","15:30","16:00","16:30","17:00","17:30","18:00","18:30","19:00","19:30","20:00","20:30","21:00","21:30","22:00","22:30","23:00","23:30","00:00"], 
                    steamPressure: [6.67,6.93,6.51,6.8,6.77,6.91,7,7,6.96,6.8,6.86,7.01,6.55,6.81,6.72,6.89,6.89,6.74,6.59,6.8,6.81,6.65,6.85,6.76,6.54,6.85,6.66,6.74,6.81,6.97,6.9,6.79,6.92,6.72,7.13,6.72,7.07,6.79,6.93,7.01,7.1,6.85,6.87,6.91,6.81,6.96,7.02,7.07], 
                    mcrPct: [61.9,60.5,60.3,60.2,59.1,57.5,60.8,57.4,58.6,59.1,59.1,59.2,61.9,62.5,65.5,74.8,80.0,90.0,43.5,0,0,0,0,70.0,93.6,56.6,66.3,68.6,96.8,99.0,97.9,96.8,93.7,95.1,93.9,90.7,86.2,82.6,78.7,76.4,72.8,67.3,62.0,64.4,62.8,62.5,62.2,62.2], 
                    importKWh: [0,20,0,0,40,20,20,0,0,20,20,0,0,20,0,0,20,20,0,640,1220,1220,1220,1220,380,60,520,420,360,20,40,20,0,20,0,0,20,0,0,20,0,20,0,0,20,0,0,20], 
                    exportKWh: [20,0,0,0,0,20,0,0,0,20,0,0,0,20,0,0,20,20,20,20,20,20,20,20,20,40,20,20,20,20,40,20,20,40,20,20,20,20,20,20,20,20,20,20,20,20,20,20], 
                    temp1: [70.2,70.7,70.7,69.4,70.7,70.7,70.7,67.9,67.8,62.7,58.9,56.4,57.2,67.6,69,67.1,69.8,70.3,70.3,70.1,69.1,70,70.2,69.8,70.7,72,72.4,72.6,72.9,73.7,74.4,74.7,74.6,74.9,74.9,75.2,74.4,74.7,71.9,70.8,72.2,72.4,71.5,71.5,70.8,71.1,71,71.2], 
                    temp2: [62.7,62.6,62.8,62.6,62.7,62.7,62.7,62.6,62.7,62.6,62.4,62.2,62.4,63.3,63.3,63.1,62.6,61.7,61.4,57.1,54.2,53.2,50.5,61.2,69.7,64.8,61,62.5,61.9,62.7,63,63,62.9,62.4,62.6,62.7,62,61.9,60.5,63,62.5,62.7,62.3,62.8,62.6,62.9,62.9,62.4], 
                    temp3: [66.4,66.4,66.2,66.2,65.9,65.2,65.5,65.5,65.2,64.7,63.6,63.2,62.8,62.7,63.5,63.9,64,63.7,64.4,62.8,63.1,62.7,63,63.5,66.6,69,71.4,71.3,74.5,75.7,75.7,76.2,76.2,77.1,76.7,77.2,76.9,76.2,75.9,75.1,75.4,76.1,75.7,75.7,74.9,74.5,73.9,73.1] 
                }
            };
        }

        // generates half hourly data for 120 days now site data established
        // only does this if site is synthetic, waits for csv loading if real site
        if (isSyntheticSite(site)) {
            siteData.hourly = generateHourlyTelemetry(
                siteData.metrics.expectedGas,
                siteData.metrics.expectedElec,
                siteData.name
            );
        } else {
            siteData.hourly = [];
        }
        data.push(siteData); // push data to end of dataset
    });
    return data; // return after all sites looped
}

// --- Dashboard Logic --- 
// global variables any function can use
// this section is chart management
let dbElecProfileChart, dbChpGenerationChart, dbSolarProfileChart, dbThermalProfileChart, dbSteamChart, dbLthwChart, dbLthwSplitChart, dbHeatPumpChart, dbBatteryChart, dbChpRunTimeChart;
let comparisonElectricalProfileChart = null;
let comparisonChpRunTimeChart = null;
let comparisonSolarGenerationChart = null;
let comparisonBessProfileChart = null;
let comparisonHeatPumpProfileChart = null;
let comparisonSteamOutputChart = null;
let comparisonLthwProfileChart = null;
let comparisonLthwSplitChart = null;
let zoomChartInstance = null;
let cefComparisonChart = null;

// Unified chart registry for zooming
const chartRegistry = {};

// Canvas IDs owned by the Excel-dashboard section
const DASHBOARD_CANVAS_IDS = [
    'dbElecProfileChart',
    'dbChpGenerationChart',
    'dbSolarProfileChart',
    'dbThermalProfileChart',
    'dbSteamChart',
    'dbLthwChart',
    'dbLthwSplitChart',
    'dbHeatPumpChart',
    'dbBatteryChart',
    'dbChpRunTimeChart'
];

// Destroy every dashboard chart and purge its registry entry.
// BUG FIX: previously each renderer only destroyed the charts it was going
// to redraw, so`destroy()` never removed all the irrellevant charts
function destroyDashboardCharts() {
    const instances = {
        dbElecProfileChart,
        dbChpGenerationChart,
        dbThermalProfileChart,
        dbSteamChart,
        dbLthwChart,
        dbLthwSplitChart,
        dbSolarProfileChart,
        dbHeatPumpChart,
        dbBatteryChart,
        dbChpRunTimeChart
    };

    // actual loop to find every chart in list and destroy if exists 
    // and remove from app record and set variable pointing at it to null
    // main function to get rid of the bug, basically
    DASHBOARD_CANVAS_IDS.forEach(id => {
        const inst = instances[id];
        if (inst) {
            try { inst.destroy(); } catch (e) { /* already gone */ }
        }
        delete chartRegistry[id];
    });

    dbElecProfileChart = null;
    dbChpGenerationChart = null;
    dbSolarProfileChart = null;
    dbThermalProfileChart = null;
    dbSteamChart = null;
    dbLthwChart = null;
    dbLthwSplitChart = null;
    dbHeatPumpChart = null;
    dbBatteryChart = null;
    dbChpRunTimeChart = null;
}

// register a chart and record which site it belongs to
// used bt zoom function which shows you what site chart belongs to
function registerChart(canvasId, chartInstance, title, siteName) {
    const detailsId =
        canvasId === 'dbChpRunTimeChart'
            ? 'dbChpRunTimeDetails'
            : canvasId === 'dbLthwSplitChart'
                ? 'dbLthwSplitDetails'
                : null;

    const detailsElement =
        detailsId
            ? document.getElementById(detailsId)
            : null;

    chartRegistry[canvasId] = {
        instance: chartInstance,
        title,
        siteName:
            siteName !== undefined
                ? siteName
                : state.selectedSite,
        config: chartInstance.config,

        zoomDetailsHtml:
            detailsElement
                ? detailsElement.innerHTML
                : null
    };
    
    // Add click listener to canvas if not already present
    const canvas = document.getElementById(canvasId);
    if (canvas && !canvas.dataset.zoomEnabled) {
        canvas.addEventListener('click', () => {
            openZoomModal(canvasId);
        });
        canvas.dataset.zoomEnabled = "true";
    }
}

function openZoomModal(canvasId) {
    if (typeof Chart === 'undefined') return;
    const entry = chartRegistry[canvasId];
    if (!entry) return;
    // Refuse to open a chart that was drawn for a different site than the one
    // currently selected - that entry is stale.
    if (
        state.viewMode !== 'compare' &&
        entry.siteName &&
        entry.siteName !== state.selectedSite
    ) {
        console.warn(
            `Ignoring zoom for "${canvasId}": registered for "${entry.siteName}" ` +
            `but "${state.selectedSite}" is selected.`
        );
        delete chartRegistry[canvasId];
        return;
    }

    const modal = document.getElementById('zoomModal');
    const zoomCanvas = document.getElementById('zoomChart');
    const zoomTitle = document.getElementById('zoomModalTitle');

    const zoomChartContainer =
        zoomCanvas.parentElement;

    let zoomChartLayout =
        document.getElementById(
            'zoomChartLayout'
        );

    if (!zoomChartLayout) {
        zoomChartLayout =
            document.createElement('div');

        zoomChartLayout.id =
            'zoomChartLayout';

        zoomChartContainer
            .parentElement
            ?.insertBefore(
                zoomChartLayout,
                zoomChartContainer
            );

        zoomChartLayout.appendChild(
            zoomChartContainer
        );
    }

    let zoomDetails =
        document.getElementById(
            'zoomChartDetails'
        );

    if (!zoomDetails) {
        zoomDetails =
            document.createElement('div');

        zoomDetails.id =
            'zoomChartDetails';

        zoomChartLayout.appendChild(
            zoomDetails
        );
    }

    zoomDetails.replaceChildren();
    zoomDetails.style.display = 'none';

    zoomChartLayout.style.display =
        'block';

    zoomChartContainer.style.width =
        '100%';

    zoomChartContainer.style.maxWidth =
        '';

    zoomChartContainer.style.height =
        '';
        
    // Title always names the site, so it can't silently disagree with the data
    const baseTitle =
        entry.title || 'Chart Detail';

    const comparisonSiteCount =
        getComparisonSiteData().length;

    const plottedSiteCount =
        Number.isFinite(
            entry.instance?.plottedSiteCount
        )
            ? entry.instance.plottedSiteCount
            : comparisonSiteCount;

    const contextLabel =
        state.viewMode === 'compare'
            ? (
                plottedSiteCount <
                comparisonSiteCount
                    ? `${plottedSiteCount} of ` +
                    `${comparisonSiteCount} selected sites`
                    : `${comparisonSiteCount} selected sites`
            )
            : entry.siteName;

    zoomTitle.textContent =
        contextLabel
            ? `${baseTitle} — ${contextLabel}`
            : baseTitle;
    modal.style.display = 'flex';

    const capableSiteCount =
        entry.instance?.capableSiteCount;

    const sitesWithoutData =
        entry.instance?.sitesWithoutData;

    const zoomMessages = [];

    if (
        Number.isFinite(capableSiteCount) &&
        capableSiteCount <
            comparisonSiteCount
    ) {
        zoomMessages.push(
            `Metric available for ` +
            `${capableSiteCount} of ` +
            `${comparisonSiteCount} selected sites.`
        );
    }

    if (
        Array.isArray(sitesWithoutData) &&
        sitesWithoutData.length > 0
    ) {
        zoomMessages.push(
            `No data for selected period: ` +
            `${sitesWithoutData.join(', ')}.`
        );
    }

    if (zoomMessages.length > 0) {
        const zoomDataNote =
            document.createElement('span');

        zoomDataNote.id =
            'zoomChartDataNote';

        zoomDataNote.textContent =
            zoomMessages.join(' ');

        zoomDataNote.style.cssText = `
            display: block;
            margin-top: 0.4rem;
            color: #fbbf24;
            font-size: 0.8rem;
            font-weight: 500;
            line-height: 1.35;
        `;

        zoomTitle.appendChild(
            zoomDataNote
        );
    }

    const chartDescription =
    entry.instance?.chartDescription;

    if (chartDescription) {
        const zoomDescription =
            document.createElement('span');

        zoomDescription.textContent =
            chartDescription;

        zoomDescription.style.cssText = `
            display: block;
            margin-top: 0.3rem;
            color: #94a3b8;
            font-size: 0.8rem;
            font-weight: 400;
            line-height: 1.35;
        `;

        zoomTitle.appendChild(
            zoomDescription
        );
    }

    if (zoomChartInstance) zoomChartInstance.destroy();

    // Safe clone configuration for the zoomed view to avoid circular reference crashes
    const config = {
        type: entry.config.type,
        data: entry.config.data,
        options: {
            ...entry.config.options,
            maintainAspectRatio: false,
            responsive: true,
            layout: {
                padding: {
                    left: 8,
                    right: 8,
                    bottom: 6
                }
            },

            scales: Object.fromEntries(
                Object.entries(
                    entry.config.options?.scales || {}
                ).map(([scaleId, scale]) => [
                    scaleId,
                    {
                        ...scale,

                        ticks: {
                            ...(scale.ticks || {}),
                            padding: 8,
                            ...(scaleId === 'x'
                                ? {
                                    maxRotation: 45,
                                    minRotation: 45
                                }
                                : {}),
                            font: {
                                ...(scale.ticks?.font || {}),
                                family: 'Outfit',
                                size: 12
                            }
                        },

                        title: {
                            ...(scale.title || {}),

                            font: {
                                ...(scale.title?.font || {}),
                                family: 'Outfit',
                                size: 12
                            },

                            padding:
                                scaleId === 'x'
                                    ? {
                                        top: 10,
                                        bottom: 0
                                    }
                                    : {
                                        top: 0,
                                        bottom: 10
                                    }
                        }
                    }
                ])
            ),
            plugins: {
                ...(entry.config.options ? entry.config.options.plugins : {}),
                legend: {
                ...(
                    entry.config.options &&
                    entry.config.options.plugins
                        ? entry.config.options.plugins.legend
                        : {}
                ),

                display:
                    entry.config.options
                        ?.plugins
                        ?.legend
                        ?.display !== false,

                labels: {
                        ...(
                            entry.config.options &&
                            entry.config.options.plugins &&
                            entry.config.options.plugins.legend
                                ? entry.config.options
                                    .plugins.legend.labels
                                : {}
                        ),

                        usePointStyle: true,
                        padding: 16,

                        font: {
                            family: 'Outfit',
                            size: 14
                        },

                        generateLabels:
                            getLegendLabelsWithDatasetStyles
                    }
            }
            }
        }
    };

    if (entry.zoomDetailsHtml) {
        zoomDetails.innerHTML =
            entry.zoomDetailsHtml;

        zoomDetails.style.display =
            'block';
    }

    const isDetailDoughnut =
        canvasId === 'dbChpRunTimeChart' ||
        canvasId === 'dbLthwSplitChart';

    const zoomModalContent =
        modal.querySelector(
            '.modal-content'
        );

    if (zoomModalContent) {
        zoomModalContent.style.height = '';
        zoomModalContent.style.minHeight = '';
        zoomModalContent.style.maxHeight = '';
    }

    if (!isDetailDoughnut) {
        zoomChartLayout.style.display =
            'block';

        zoomChartLayout.style.gridTemplateColumns =
            '';

        zoomChartLayout.style.alignItems =
            '';

        zoomChartLayout.style.justifyContent =
            '';

        zoomChartLayout.style.gap =
            '';

        zoomChartLayout.style.width =
            '100%';

        zoomChartLayout.style.maxWidth =
            '';

        zoomChartLayout.style.height =
            'calc(100vh - 190px)';

        zoomChartLayout.style.margin =
            '0';

        zoomChartContainer.style.width =
            '100%';

        zoomChartContainer.style.maxWidth =
            '';

        zoomChartContainer.style.height =
            '100%';

        zoomChartContainer.style.justifySelf =
            '';

        zoomDetails.style.display =
            'none';

        if (zoomModalContent) {
            zoomModalContent.style.width =
                'min(1400px, calc(100vw - 40px))';

            zoomModalContent.style.height =
                'calc(100vh - 64px)';

            zoomModalContent.style.minHeight =
                '600px';

            zoomModalContent.style.maxHeight =
                'calc(100vh - 64px)';

            zoomModalContent.style.padding =
                '2rem';
        }
    }
    
    if (isDetailDoughnut) {
        zoomChartLayout.style.display =
            'grid';

        zoomChartLayout.style.gridTemplateColumns =
            '560px 460px';

        zoomChartLayout.style.alignItems =
            'center';

        zoomChartLayout.style.justifyContent =
            'center';

        zoomChartLayout.style.gap =
            '2.5rem';

        zoomChartLayout.style.width =
            '100%';

        zoomChartLayout.style.maxWidth =
            '960px';

        zoomChartLayout.style.margin =
            '0 auto';

        zoomChartContainer.style.width =
            '460px';

        zoomChartContainer.style.maxWidth =
            '460px';

        zoomChartContainer.style.height =
            '420px';

        zoomChartContainer.style.justifySelf =
            'center';

        if (zoomModalContent) {
            zoomModalContent.style.width =
                'min(1100px, calc(100vw - 64px))';

            zoomModalContent.style.height =
                'auto';

            zoomModalContent.style.minHeight =
                '0';

            zoomModalContent.style.maxHeight =
                'calc(100vh - 64px)';

            zoomModalContent.style.padding =
                '2rem';
        }

        zoomDetails.style.display =
            entry.zoomDetailsHtml
                ? 'flex'
                : 'none';

        zoomDetails.style.flexDirection =
            'column';

        zoomDetails.style.justifyContent =
            'center';

        zoomDetails.style.gap =
            '1rem';

        zoomDetails.style.width =
            '460px';

        zoomDetails.style.maxWidth =
            '460px';

        zoomDetails.style.boxSizing =
            'border-box';

        zoomDetails.style.marginTop =
            '0';

        zoomDetails.style.padding =
            '1.5rem';

        zoomDetails.style.borderTop =
            'none';

        zoomDetails.style.borderLeft =
            '1px solid rgba(255,255,255,0.1)';

        zoomDetails.style.fontSize =
            '1rem';

        zoomDetails.style.lineHeight =
            '1.4';

        zoomDetails.style.color =
            '#cbd5e1';

        config.options.cutout =
            '60%';

        config.options.maintainAspectRatio =
            false;

        config.options.layout = {
            padding: 8
        };

        config.options.plugins.legend = {
            ...config.options.plugins.legend,
            display: false
        };
    }
        
zoomChartInstance = new Chart(zoomCanvas, config);
}

function closeZoomModal() {
    document.getElementById('zoomModal').style.display = 'none';
}

// --- CEF Data Loader ---
function loadCefFallback() {
    if (typeof cefFallbackData !== 'undefined') {
        try {
            state.cefData = JSON.parse(cefFallbackData);
            const monthKeys = Object.keys(state.cefData);
            monthKeys.sort().reverse();
            state.selectedCefMonth = monthKeys[0] || '2026-04';
            console.log("CORS/Fetch Fallback: Loaded state.cefData successfully from embedded fallback data.");
        } catch (fallbackErr) {
            console.error("Error parsing embedded fallback CEF data:", fallbackErr);
        }
    }
}

window.changeCefMonth = function(month) {
    state.selectedCefMonth = month;
    renderCefTracker();
};

async function init() {
    loadState();
    // Always open on Dashboard Home when the app starts.
    state.selectedSite = 'all';
    state.viewMode = 'home';
    showTestModeBanner();
    setupReportingPeriodButtons();
    setupContractYearButton();
    await loadContracts();

    // If nothing was restored from storage, fall back to the registry default.
    if (!state.selectedSite) {
        state.selectedSite = DEFAULT_SITE;
    }
    
    // Load CEF Summary Data - should check if this is going to be
    // info stored in workbooks to be bread in when site is live or
    // if will always be the json file? seems too hard coded atm especially with 04/2026 
    // currently loads pre-generated cef_summary_data w/ embedded fallback
    try {
        const cefRes = await fetch('cef_summary_data.json');
        if (cefRes.ok) {
            state.cefData = await cefRes.json();
            const monthKeys = Object.keys(state.cefData);
            monthKeys.sort().reverse();
            state.selectedCefMonth = monthKeys[0] || '2026-04'; // if no month keys do april 2026
            console.log("Loaded state.cefData successfully:", Object.keys(state.cefData).length, "months structured.");
        } else {
            console.error("Failed to fetch cef_summary_data.json, using fallback:", cefRes.statusText);
            loadCefFallback();
        }
    } catch (err) {
        console.error("Error loading cef_summary_data.json, using fallback:", err);
        loadCefFallback();
    }
    
    // Ensure Explorer is ready before any rendering
    initExplorerState();

    if (state.data.length === 0) {
        state.data = generateMockData();
    } else {
        // Resilient Sync: Ensure all new sites exist in state.data
        const existingNames = new Set(state.data.map(s => s.name));
        const missingSites = sites.filter(name => !existingNames.has(name));
        if (missingSites.length > 0) {
            console.log("Healing missing sites in state:", missingSites);
            const freshMock = generateMockData();
            missingSites.forEach(name => {
                const siteObj = freshMock.find(s => s.name === name);
                if (siteObj) {
                    state.data.push(siteObj);
                }
            });
            saveState();
        }
    }
    // Automatically persist the state (helps save newly added or healed sites like The Christie)
    saveState();

    populateSiteSelect();
    updateDashboard();

    // this is for when the selected site gets changed
    // Attach listeners immediately so no user interaction is missed
    document.getElementById('siteSelect').addEventListener('change', async (e) => {
        console.log("siteSelect change triggered. New value:", e.target.value);
        const selectedSite = e.target.value; // remember site changed to
        state.viewMode = 'site';
        showDashboardPage('site');
        state.selectedSite = selectedSite; // update current global selection
        resetOptimization();

        // Render selection immediately. CSV loading may continue independently.
        updateDashboard();

        try {
            console.log("Calling loadSiteCSV for:", selectedSite);
            await loadSiteCSV(selectedSite, { exposeRawData: true });

            // If the user switched again while the request was pending
            // don't let old request redraw the screen and use new request
            if (state.selectedSite !== selectedSite) {
                console.log("CSV load finished for inactive site; skipping render:", selectedSite);
                return;
            }

            console.log("loadSiteCSV finished successfully. Calling updateDashboard...");
            updateDashboard();
            console.log("updateDashboard finished successfully.");
            saveState();
        } catch (err) {
            if (err && err.name === 'AbortError') return;
            console.error("Error in siteSelect change listener:", err);
        }
    });

    document.getElementById('liveModelToggle').addEventListener('change', (e) => {
        if (e.target.checked) {
            document.getElementById('actualTariffToggle').checked = false;
            state.actualTariffs = false;
            openLiveModelModal();
        } else {
            state.liveModel = false;
            resetOptimization();
            updateDashboard();
        }
    });

    document.getElementById('actualTariffToggle').addEventListener('change', (e) => {
        if (e.target.checked) {
            document.getElementById('liveModelToggle').checked = false;
            state.liveModel = false;
            openActualTariffModal();
        } else {
            state.actualTariffs = false;
            resetOptimization();
            updateDashboard();
        }
    });

    // TEMPORARY TEST ARCHITECTURE:
    // Load all current real-data sites so the All Sites comparison has
    // telemetry available for each site.
    //
    // REVIEW:
    // Loading every site's detailed telemetry into the browser is acceptable
    // for the current small test dataset, but may not scale as more real sites
    // added and more months and potentially years of data added
    //
    // We need to know how the data is going to be stored in the server
    // because we really don't want to load all csvs for all sites?
    // like if we need 24h we can do last 23hr for all sites in all site mode
    // but for last 30 days etc we want an average or total or daily number
    //summary values of some kind so we maybe might end up needing a 
    // pipeline that can get these averages out before loading here?
    // this is potentially going to change the architecture in this
    // app file because what is called will be dependent on the user input#

    // BIG ISSUE: right now it will grab all csv in the server and try to make
    // a big object with all hourly data because it loads everything before
    // the user time range and site input is registered, reporting period
    // assigned with data_month at the top is the only thing limiting this
    // right now and thats bad design because that limiter is not going to 
    // stay there as this dashboard will need to load years worth of data
    // in the future and not be fixed on april 2026

    // data needs to be loaded depending on user input!!!!! not all of it!!!
    await loadAllRealSiteCSVs();
    state.telemetryLoading = false; // switch off, loading is done

    // Add explicit listeners to date fields for instant style/refresh
    const dStart = document.getElementById('dateStart');
    const dEnd = document.getElementById('dateEnd');
    if (dStart) dStart.addEventListener('input', updateDashboard);
    if (dEnd) dEnd.addEventListener('input', updateDashboard);

    // Re-render with real CSV data now loaded
    openDashboardHome();
}

function parseOptionalNumber(value) {
    if (
        value === null ||
        value === undefined ||
        String(value).trim() === ''
    ) {
        return null;
    }

    const parsed = Number(value);

    return Number.isFinite(parsed)
        ? parsed
        : null;
}

// Converts either supported CSV timestamp format into one consistent form:
//
// Cheltenham: 03/04/2026 00:30
// Christie:   2026-04-03 00:30:00
function parseCSVTimestamp(timestamp) {
    if (!timestamp) return null;

    const value = String(timestamp).trim();
    const parts = value.split(/\s+/);

    const datePart = parts[0];
    const timePart = parts[1] || '00:00';

    let year;
    let month;
    let day;

    if (/^\d{4}-\d{2}-\d{2}$/.test(datePart)) {
        // YYYY-MM-DD
        [year, month, day] = datePart.split('-');
    } else if (/^\d{1,2}\/\d{1,2}\/\d{4}$/.test(datePart)) {
        // DD/MM/YYYY
        [day, month, year] = datePart.split('/');

        day = day.padStart(2, '0');
        month = month.padStart(2, '0');
    } else {
        return null;
    }

    return {
        isoDate: `${year}-${month}-${day}`,
        year: Number(year),
        month: Number(month),
        day: Number(day),
        time: timePart.substring(0, 5)
    };
}

function parseChristieCSVRow(cols) {
    // Christie-specific column mapping
    const christieConfig = getSiteConfig("The Christie");

    const steamEnthalpyKWhPerKg =
        christieConfig
            .calculationFactors
            .steamEnthalpyKJPerKg /
        CONSTANTS.KJ_PER_KWH;

    const combiBoilerEfficiency =
        christieConfig.calculationFactors.combiBoilerEfficiency;

    const chpGasM3 =
        parseOptionalNumber(cols[3]);

    const boiler1GasM3 =
        parseOptionalNumber(cols[4]);

    const boiler2GasM3 =
        parseOptionalNumber(cols[5]);

    const boiler3GasM3 =
        parseOptionalNumber(cols[6]);

    const combiGasM3 =
        parseOptionalNumber(cols[7]);

    const gasReadings = [
        chpGasM3,
        boiler1GasM3,
        boiler2GasM3,
        boiler3GasM3,
        combiGasM3
    ];

    const hasGasReading =
        gasReadings.some(value =>
            Number.isFinite(value)
        );

    const gasM3 =
        hasGasReading
            ? gasReadings.reduce(
                (total, value) =>
                    total + (value ?? 0),
                0
            )
            : null;

    const cvKWhPerM3 =
        CONSTANTS.GAS_CV_DEFAULT /
        CONSTANTS.MJ_PER_KWH;

        const combiSteamKW =
            combiGasM3 === null
                ? null
                : 2 *
                combiGasM3 *
                cvKWhPerM3 *
                combiBoilerEfficiency;

        const combiSteamKWh =
            combiSteamKW === null
                ? null
                : combiSteamKW / 2;

    // Reporting Electrical Profile values in kW
    const elecGenDay =
        parseOptionalNumber(cols[12]); // M

    const elecGenNight =
        parseOptionalNumber(cols[13]); // N

    const heatKWh =
        parseOptionalNumber(cols[72]);

    const hasElecGenerationReading =
        elecGenDay !== null ||
        elecGenNight !== null;

    const elecTotal =
        hasElecGenerationReading
            ? (elecGenDay ?? 0) +
            (elecGenNight ?? 0)
            : null;

    const generationKW =
        elecTotal === null
            ? null
            : elecTotal * 2;

    const importReadingsKWh = [
        parseOptionalNumber(cols[39]), // AN
        parseOptionalNumber(cols[40]), // AO
        parseOptionalNumber(cols[43]), // AR
        parseOptionalNumber(cols[44]), // AS
        parseOptionalNumber(cols[47]), // AV
        parseOptionalNumber(cols[48]), // AW
        parseOptionalNumber(cols[51]), // AZ
        parseOptionalNumber(cols[52]), // BA
        parseOptionalNumber(cols[55]), // BD
        parseOptionalNumber(cols[56]), // BE
        parseOptionalNumber(cols[59]), // BH
        parseOptionalNumber(cols[60])  // BI
    ];

    const hasImportReading =
        importReadingsKWh.some(value =>
            Number.isFinite(value)
        );

    const importKWh =
        hasImportReading
            ? importReadingsKWh.reduce(
                (total, value) =>
                    total + (value ?? 0),
                0
            )
            : null;

    const importKW =
        importKWh === null
            ? null
            : importKWh * 2;

    // Keep export as a positive magnitude.
    // The graph will decide whether to display it below zero.
    const exportReadingsKWh = [
        parseOptionalNumber(cols[41]), // AP
        parseOptionalNumber(cols[42]), // AQ
        parseOptionalNumber(cols[45]), // AT
        parseOptionalNumber(cols[46]), // AU
        parseOptionalNumber(cols[49]), // AX
        parseOptionalNumber(cols[50]), // AY
        parseOptionalNumber(cols[53]), // BB
        parseOptionalNumber(cols[54]), // BC
        parseOptionalNumber(cols[57]), // BF
        parseOptionalNumber(cols[58]), // BG
        parseOptionalNumber(cols[61]), // BJ
        parseOptionalNumber(cols[62])  // BK
    ];

    const hasExportReading =
        exportReadingsKWh.some(value =>
            Number.isFinite(value)
        );

    const exportKWh =
        hasExportReading
            ? exportReadingsKWh.reduce(
                (total, value) =>
                    total + (value ?? 0),
                0
            )
            : null;

    const exportKW =
        exportKWh === null
            ? null
            : exportKWh * 2;

    const chpSteamKW =
        elecTotal === null
            ? null
            : Math.max(
                0,
                0.0000006 * Math.pow(elecTotal, 3) -
                0.0015 * Math.pow(elecTotal, 2) +
                1.3433 * elecTotal -
                0.0711
            ) * 2;

    const chpSteamKWh =
        chpSteamKW === null
            ? null
            : chpSteamKW / 2;

    // Boiler steam columns I, J and K are steam mass in kg.
    // Multiply by 2 to convert half-hour kWh to average kW.
    const boiler1SteamKg =
        parseOptionalNumber(cols[8]);

    const boiler2SteamKg =
        parseOptionalNumber(cols[9]);

    const boiler3SteamKg =
        parseOptionalNumber(cols[10]);

    const boiler1SteamKWh =
        boiler1SteamKg === null
            ? null
            : boiler1SteamKg *
            steamEnthalpyKWhPerKg;

    const boiler2SteamKWh =
        boiler2SteamKg === null
            ? null
            : boiler2SteamKg *
            steamEnthalpyKWhPerKg;

    const boiler3SteamKWh =
        boiler3SteamKg === null
            ? null
            : boiler3SteamKg *
            steamEnthalpyKWhPerKg;

    const boiler1SteamKW =
        boiler1SteamKWh === null
            ? null
            : boiler1SteamKWh * 2;

    const boiler2SteamKW =
        boiler2SteamKWh === null
            ? null
            : boiler2SteamKWh * 2;

    const boiler3SteamKW =
        boiler3SteamKWh === null
            ? null
            : boiler3SteamKWh * 2;

    // CHP LTHW columns BW and BX contain half-hour energy.
    const chpLthwGeneratedKWh =
        parseOptionalNumber(cols[74]); // BW

    const chpLthwRejectedKWh =
        parseOptionalNumber(cols[75]); // BX

    const chpLthwUtilisedKWh =
        chpLthwGeneratedKWh === null ||
        chpLthwRejectedKWh === null
            ? null
            : Math.max(
                0,
                chpLthwGeneratedKWh -
                chpLthwRejectedKWh
            );

    const chpLthwUtilisedKW =
        chpLthwUtilisedKWh === null
            ? null
            : chpLthwUtilisedKWh * 2;

    const chpLthwToDACKW =
        chpLthwRejectedKWh === null
            ? null
            : -2 * chpLthwRejectedKWh;

    // CH CHP run hours.
    // Recorded once per hour despite half-hourly CSV rows,
    // so each value of 1 represents one running hour.
    const chpRunHours =
        parseOptionalNumber(cols[76]); // BY

    // ASHP heat = BP + BQ.
    // Preserve missing readings as null, while keeping genuine zeroes.

    // ASHP 1 electrical consumption = BL + BM.
    const ashp1ElecDayKWh =
        parseOptionalNumber(cols[63]); // BL

    const ashp1ElecNightKWh =
        parseOptionalNumber(cols[64]); // BM

    const ashp1ElecKWh =
        ashp1ElecDayKWh === null &&
        ashp1ElecNightKWh === null
            ? null
            : (ashp1ElecDayKWh ?? 0) +
            (ashp1ElecNightKWh ?? 0);


    // ASHP 2 electrical consumption = BN + BO.
    const ashp2ElecDayKWh =
        parseOptionalNumber(cols[65]); // BN

    const ashp2ElecNightKWh =
        parseOptionalNumber(cols[66]); // BO

    const ashp2ElecKWh =
        ashp2ElecDayKWh === null &&
        ashp2ElecNightKWh === null
            ? null
            : (ashp2ElecDayKWh ?? 0) +
            (ashp2ElecNightKWh ?? 0);


    // ASHP heat outputs.
    const ashp1HeatKWh =
        parseOptionalNumber(cols[67]); // BP

    const ashp2HeatKWh =
        parseOptionalNumber(cols[68]); // BQ

    const ashp1HeatKW =
        ashp1HeatKWh === null
            ? null
            : ashp1HeatKWh * 2;

    const ashp2HeatKW =
        ashp2HeatKWh === null
            ? null
            : ashp2HeatKWh * 2;


    // Workbook-equivalent COP calculations:
    // ASHP 1: EG / EH
    // ASHP 2: EJ / EK
    const ashp1COP =
        ashp1HeatKWh === null ||
        ashp1ElecKWh === null ||
        ashp1ElecKWh === 0
            ? null
            : ashp1HeatKWh /
            ashp1ElecKWh;

    const ashp2COP =
        ashp2HeatKWh === null ||
        ashp2ElecKWh === null ||
        ashp2ElecKWh === 0
            ? null
            : ashp2HeatKWh /
            ashp2ElecKWh;


    // Combined ASHP output for the overall Thermal Profile.
    const hasAshpHeatReading =
        ashp1HeatKWh !== null ||
        ashp2HeatKWh !== null;

    const ashpHeatKW =
        hasAshpHeatReading
            ? (
                (ashp1HeatKWh ?? 0) +
                (ashp2HeatKWh ?? 0)
            ) * 2
            : null;


    // Existing WSHP output.
    const wshpHeatKWh =
        parseOptionalNumber(cols[71]);

    const wshpHeatKW =
        wshpHeatKWh === null
            ? null
            : wshpHeatKWh * 2;

    // Outside-air temperature is BZ.
    // Missing data remains null rather than becoming a false 0°C.
    const outsideAirTemperature =
        parseOptionalNumber(cols[77]);

    // Solar source columns contain half-hourly kWh.
    // Genuine zero remains 0; blank data remains null.

    const solar1DayKWh =
        parseOptionalNumber(cols[20]);

    const solar1NightKWh =
        parseOptionalNumber(cols[21]);

    const solarBlock30KWh =
        solar1DayKWh === null &&
        solar1NightKWh === null
            ? null
            : (solar1DayKWh ?? 0) +
            (solar1NightKWh ?? 0);

    const solarBlock30KW =
        solarBlock30KWh === null
            ? null
            : solarBlock30KWh * 2;


    const solar2DayKWh =
        parseOptionalNumber(cols[22]);

    const solar2NightKWh =
        parseOptionalNumber(cols[23]);

    const solarBlock32EastKWh =
        solar2DayKWh === null &&
        solar2NightKWh === null
            ? null
            : (solar2DayKWh ?? 0) +
            (solar2NightKWh ?? 0);

    const solarBlock32EastKW =
        solarBlock32EastKWh === null
            ? null
            : solarBlock32EastKWh * 2;


    const solar3DayKWh =
        parseOptionalNumber(cols[24]);

    const solar3NightKWh =
        parseOptionalNumber(cols[25]);

    const solarBlock32WestKWh =
        solar3DayKWh === null &&
        solar3NightKWh === null
            ? null
            : (solar3DayKWh ?? 0) +
            (solar3NightKWh ?? 0);

    const solarBlock32WestKW =
        solarBlock32WestKWh === null
            ? null
            : solarBlock32WestKWh * 2;


    const solar4DayKWh =
        parseOptionalNumber(cols[26]);

    const solar4NightKWh =
        parseOptionalNumber(cols[27]);

    const solarBlock51KWh =
        solar4DayKWh === null &&
        solar4NightKWh === null
            ? null
            : (solar4DayKWh ?? 0) +
            (solar4NightKWh ?? 0);

    const solarBlock51KW =
        solarBlock51KWh === null
            ? null
            : solarBlock51KWh * 2;


    const solarBlocksKWh = [
        solarBlock30KWh,
        solarBlock32EastKWh,
        solarBlock32WestKWh,
        solarBlock51KWh
    ];

    const solar =
        solarBlocksKWh.every(value =>
            value === null
        )
            ? null
            : solarBlocksKWh.reduce(
                (total, value) =>
                    total + (value ?? 0),
                0
            );

    // BESS section - battery energy storage system
    // Primary BESS import / charging.
    const bessDayImportKWh =
        parseOptionalNumber(cols[28]); // AC

    const bessNightImportKWh =
        parseOptionalNumber(cols[29]); // AD

    const bessChargeKWh =
        bessDayImportKWh === null &&
        bessNightImportKWh === null
            ? null
            : (bessDayImportKWh ?? 0) +
            (bessNightImportKWh ?? 0);

    const bessChargeKW =
            bessChargeKWh === null
                ? null
                : bessChargeKWh * 2;


    // Primary BESS export / discharging.
    const bessDayExportKWh =
        parseOptionalNumber(cols[30]); // AE

    const bessNightExportKWh =
        parseOptionalNumber(cols[31]); // AF

    const bessDischargeKWh =
        bessDayExportKWh === null &&
        bessNightExportKWh === null
            ? null
            : (bessDayExportKWh ?? 0) +
            (bessNightExportKWh ?? 0);

    const bessDischargeKW =
        bessDischargeKWh === null
            ? null
            : bessDischargeKWh * 2;

    // BESS parasitic electricity.
    // The workbook says PBESSna is day
    // and PBESSda is night apparently ?? suspicious
    const bessParasiticDayKWh =
        parseOptionalNumber(cols[36]); // AK: PBESSna

    const bessParasiticNightKWh =
        parseOptionalNumber(cols[37]); // AL: PBESSda

    const bessParasiticKWh =
        bessParasiticDayKWh === null &&
        bessParasiticNightKWh === null
            ? null
            : (bessParasiticDayKWh ?? 0) +
            (bessParasiticNightKWh ?? 0);

    const bessParasiticKW =
            bessParasiticKWh === null
                ? null
                : bessParasiticKWh * 2;

    // Battery state of charge.
    // Keep the original value until its scale is checked.
    const bessStateOfCharge =
        parseOptionalNumber(cols[38]); // AM


    const operationalMetrics = {
        generationKWh: elecTotal,
        generationKW: generationKW,
        importKW: importKW,
        exportKW: exportKW,
        importKWh: importKWh,
        exportKWh: exportKWh,

        solarGen: solar,

            solarProfile: [
        {
            key: 'solar1',
            label: 'Block 30',
            valueKW: solarBlock30KW
        },
        {
            key: 'solar2',
            label: 'Block 32 East',
            valueKW: solarBlock32EastKW
        },
        {
            key: 'solar3',
            label: 'Block 32 West',
            valueKW: solarBlock32WestKW
        },
        {
            key: 'solar4',
            label: 'Block 51',
            valueKW: solarBlock51KW
        },
        ],

        steamProfile: [
        {
            key: 'chpSteam',
            label: 'CHP Steam',
            valueKW: chpSteamKW
        },
        {
            key: 'combiSteam',
            label: 'Combi Steam',
            valueKW: combiSteamKW
        },
        {
            key: 'boiler1Steam',
            label: 'Boiler 1 Steam',
            valueKW: boiler1SteamKW
        },
        {
            key: 'boiler2Steam',
            label: 'Boiler 2 Steam',
            valueKW: boiler2SteamKW
        },
        {
            key: 'boiler3Steam',
            label: 'Boiler 3 Steam',
            valueKW: boiler3SteamKW
        }
        ],

        heatPumpProfile: [
        {
            key: 'ashp1',
            label: 'ASHP 1',
            heatKW: ashp1HeatKW,
            cop: ashp1COP
        },
        {
            key: 'ashp2',
            label: 'ASHP 2',
            heatKW: ashp2HeatKW,
            cop: ashp2COP
        },
        {
            key: 'wshp',
            label: 'WSHP',
            heatKW: wshpHeatKW,
            cop: null
        }
        ],

        // Half-hour thermal energy in kWh.
        // Used for totals, optimisation and energy calculations.
        chpSteamKWh: chpSteamKWh,
        combiSteamKWh: combiSteamKWh,

        fsCombiSteamKWh: combiSteamKWh,

        chpLthwGenerated: chpLthwGeneratedKWh,
        chpLthwUtilised: chpLthwUtilisedKWh,
        chpLthwRejected: chpLthwRejectedKWh,
        chpRunHours,

        boiler1SteamKWh,
        boiler2SteamKWh,
        boiler3SteamKWh,

        boilerSteamKWh:
            boiler1SteamKWh +
            boiler2SteamKWh +
            boiler3SteamKWh,

        // Standard thermal-profile values in kW.
        chpSteamKW: chpSteamKW,

        boilerSteamKW:
            boiler1SteamKW +
            boiler2SteamKW +
            boiler3SteamKW,
        combiSteamKW: combiSteamKW,

        boiler1SteamKW,
        boiler2SteamKW,
        boiler3SteamKW,

        chpLthwGeneratedKW:
            chpLthwGeneratedKWh * 2,

        chpLthwUtilisedKW:
            chpLthwUtilisedKW,

        chpLthwToDACKW:
            chpLthwToDACKW,

        ashpHeatKW:
            ashpHeatKW,

        wshpHeatKW:
            wshpHeatKW,

        outsideAirTemperature:
            outsideAirTemperature,

        batteryProfile: {
        chargeKW: bessChargeKW,
        dischargeKW: bessDischargeKW,
        stateOfCharge: bessStateOfCharge
        },

        bessChargeKWh,
        bessDischargeKWh,
        bessParasiticKWh,
        bessParasiticKW,
    }

    return {
        gasM3,
        elecGenDay,
        elecGenNight,
        heatKWh,
        operationalMetrics
    };
}

function parseCheltenhamCSVRow(cols) {
    // Standard Cheltenham column mapping
    const cheltenhamConfig =
        getSiteConfig("Cheltenham General Hospital");

    const steamEnthalpyKWhPerKg =
        cheltenhamConfig
            .calculationFactors
            .steamEnthalpyKJPerKg /
        CONSTANTS.KJ_PER_KWH;

    const gasM3 =
        parseOptionalNumber(cols[4]); // D: main gas metre

    const elecGenDay =
        parseOptionalNumber(cols[5]); // E

    const elecGenNight =
        parseOptionalNumber(cols[6]); // F

    const elecTotal =
        elecGenDay === null &&
        elecGenNight === null
            ? null
            : (elecGenDay ?? 0) +
            (elecGenNight ?? 0);

    const heatKWh = parseFloat(cols[28]);

    // Reporting Electrical Profile values in kW
    const generationKW =
        elecTotal === null
            ? null
            : elecTotal * 2;

    // Imported electricity:
    // cols[18] → S: Import Day
    // cols[19] → T: Import Night

    const importDayKWh =
        parseOptionalNumber(cols[18]);

    const importNightKWh =
        parseOptionalNumber(cols[19]);

    const importKWh =
        importDayKWh === null &&
        importNightKWh === null
            ? null
            : (importDayKWh ?? 0) +
            (importNightKWh ?? 0);

    const importKW =
        importKWh === null
            ? null
            : importKWh * 2;


    // Exported electricity:
    // cols[8] →  I: Export Day
    // cols[9] → J: Export Night
    const exportDayKWh =
        parseOptionalNumber(cols[8]);

    const exportNightKWh =
        parseOptionalNumber(cols[9]);

    const exportKWh =
        exportDayKWh === null &&
        exportNightKWh === null
            ? null
            : (exportDayKWh ?? 0) +
            (exportNightKWh ?? 0);

    const exportKW =
        exportKWh === null
            ? null
            : exportKWh * 2;

    const chpSteamKg =
        parseOptionalNumber(cols[13]); // N: CHP WHB Steam Mass Flow Total (kg)

    // O: HCHPWa, CHP LTHW utilised by the hospital
    const chpLthwUtilisedKWh =
        parseOptionalNumber(cols[14]);

    // AC: CHP LTHW rejected to the DAC
    const chpLthwRejectedKWh =
        parseOptionalNumber(cols[28]);

    // Total CHP LTHW generated is not supplied directly in the CSV
    const chpLthwGeneratedKWh =
        chpLthwUtilisedKWh === null &&
        chpLthwRejectedKWh === null
            ? null
            : (chpLthwUtilisedKWh ?? 0) +
            (chpLthwRejectedKWh ?? 0);

    const chpLthwUtilisedKW =
        chpLthwUtilisedKWh === null
            ? null
            : chpLthwUtilisedKWh * 2;

    const chpLthwGeneratedKW =
        chpLthwGeneratedKWh === null
            ? null
            : chpLthwGeneratedKWh * 2;

    // Negative only for profile display below zero.
    // The source AC value remains positive energy.
    const chpLthwToDACKW =
        chpLthwRejectedKWh === null
            ? null
            : -chpLthwRejectedKWh * 2;

    // Recorded once per hour despite half-hourly CSV rows.
    const chpRunHours =
        parseOptionalNumber(cols[21]); // V

    const boilerSteamKg =
        parseOptionalNumber(cols[17]); // R: Steam from fired boilers (kg)

    const chpSteamKWh =
    chpSteamKg *
    steamEnthalpyKWhPerKg;

    const boilerSteamKWh =
        boilerSteamKg *
        steamEnthalpyKWhPerKg;

    const chpSteamKW =
        chpSteamKWh * 2;

    const boilerSteamKW =
        boilerSteamKWh * 2;

    const returnTemp1 =
        parseOptionalNumber(
            cols[23]
        ); // X: College Road Plantroom LTHW return temperature

    const returnTemp2 =
        parseOptionalNumber(
            cols[25]
        ); // Z: College Road Plantroom DHW return temperature

    const returnTemp3 =
        parseOptionalNumber(
            cols[27]
        ); // AB: Day Surgery Plantroom LTHW return temperature

    const steamPressure =
        parseOptionalNumber(
            cols[20]
        ); // U: Main Header Steam Pressure

    const operationalMetrics = {

        steamProfile: [
        {
            key: 'chpSteam',
            label: 'CHP Steam',
            valueKW: chpSteamKW
        },
        {
            key: 'firedBoilerSteam',
            label: 'Fired Boiler Steam',
            valueKW: boilerSteamKW
        }
    ],
        // Electrical half-hour energy in kWh
        generationKWh: elecTotal,
        importKWh: importKWh,
        exportKWh: exportKWh,

        // Electrical profile power in kW
        generationKW: generationKW,
        importKW: importKW,
        exportKW: exportKW,

        // Thermal half-hour energy in kWh
        chpSteamKWh: chpSteamKWh,
        boilerSteamKWh: boilerSteamKWh,

        chpLthwGenerated: chpLthwGeneratedKWh,
        chpLthwUtilised: chpLthwUtilisedKWh,
        chpLthwRejected: chpLthwRejectedKWh,
        chpRunHours,

        // Thermal profile power in kW
        chpSteamKW: chpSteamKW,
        boilerSteamKW: boilerSteamKW,

        chpLthwGeneratedKW: chpLthwGeneratedKW,
        chpLthwUtilisedKW: chpLthwUtilisedKW,
        chpLthwToDACKW: chpLthwToDACKW,

        // Cheltenham temperature and steam-pressure fields
        returnTemp1,
        returnTemp2,
        returnTemp3,
        steamPressure
    };


    return {
        gasM3,
        elecGenDay,
        elecGenNight,
        heatKWh,
        operationalMetrics
    };
}

// site specific parsers for pulling daily csv rows
const SITE_PARSERS = {
    cgh: parseCheltenhamCSVRow,
    christie: parseChristieCSVRow
};

function parseSiteCSVMultiple(csvTexts, siteName = state.selectedSite, options = {}) {
    // Parse and merge multiple CSVs into a single dataset
    // initial step says basically if loading one site but another site
    // is actually selexted don't show site that is loading
    const exposeRawData = options.exposeRawData !== undefined
        ? options.exposeRawData
        : siteName === state.selectedSite;
    const allRows = [];
    let headers = [];

    csvTexts.forEach((csvText) => {
        const lines = csvText.trim().split(/\r?\n/);
        if (lines.length === 0) return;

        const firstLine = lines[0].split(',');
        const isHeader = isNaN(parseFloat(firstLine[1])) && isNaN(parseFloat(firstLine[3]));
        
        if (isHeader && headers.length === 0) {
            headers = firstLine.map(h => h.trim());
        }
        
        const dataLines = isHeader ? lines.slice(1) : lines;
        allRows.push(...dataLines.filter(l => l.trim()));
    });

    if (headers.length === 0 && allRows.length > 0) {
        // Provide default technical headers if the file had none
        headers = ['Timestamp', 'Period', 'Time', 'Gas Flow (m3)', 'Elec Gen Day (kWh)', 'Elec Gen Night (kWh)', '...', 'Heat Demand (kWh)'];
        // Fill remaining columns with indices
        const colCount = allRows[0].split(',').length;
        for (let i = headers.length; i < colCount; i++) {
            headers.push(`Col ${i}`);
        }
    }

    if (exposeRawData) {
        state.rawCSVHeaders = headers;
        state.rawCSVRows = allRows.map(l => l.split(','));
    }

    const targetSite = state.data.find(s => s.name === siteName);
    
    if (targetSite) {
        // Discard any old synthetic or stale telemetry before importing 
        // the real CSV rows, prevents later synthetic date 
        // (for example September) from becoming the anchor for 
        // "Last 30 Days" when the real feed is April.

        // I guess replace with maybe (when all real data)
        // async function loadDataForSelection(siteName, timeRange) { // this line before const targetsite
        // Clear data from previous selection if it isn't being cached safely
            // targetSite.hourly = []; //this bit after if targetsite
            // targetSite.dashboardData = null;
            // targetSite.financialMetrics = null;

        // await loadTelemetry(siteName, timeRange);
        // await loadFinancialData(siteName, timeRange);

        if (isRealDataSite(siteName)) {
            targetSite.hourly = [];
            targetSite.dataError = null;
        } else if (targetSite.isMock) {
            targetSite.hourly = [];
            targetSite.dashboardData = null;
            targetSite.financialMetrics = null;
        }
        targetSite.rawHeaders = headers;
        // Filter out existing hourly records for the dates we are about to import to avoid duplicates
        // Filter dates
        const importedDates = new Set(
            allRows
                .map(line => {
                    const timestamp = line.split(',')[0];
                    const parsed = parseCSVTimestamp(timestamp);

                    return parsed ? parsed.isoDate : null;
                })
                .filter(Boolean)
        );
        
        targetSite.hourly = targetSite.hourly.filter(h => !importedDates.has(h.date));

        allRows.forEach(line => {
            const cols = line.split(',');
            if (cols.length < 15) return;

            const timestamp = cols[0];
            const parsedTimestamp = parseCSVTimestamp(timestamp);

            if (!parsedTimestamp) {
                console.warn(
                    `Unreadable CSV timestamp for ${siteName}:`,
                    timestamp
                );
                return;
            }

            const isoDate = parsedTimestamp.isoDate;

            const parserName = getSiteParser(siteName);
            const parseRow = SITE_PARSERS[parserName];

            if (!parseRow) {
                console.error(
                    `No CSV parser registered for "${siteName}" ` +
                    `(parser: "${parserName}")`
                );
                return;
            }

            const {
                gasM3,
                elecGenDay,
                elecGenNight,
                heatKWh,
                operationalMetrics
            } = parseRow(cols);

            const gasKWh = gasM3 * (CONSTANTS.GAS_CV_DEFAULT / CONSTANTS.MJ_PER_KWH);
            const totalElecKWh = elecGenDay + elecGenNight;

            const rawData = {};

            for (let i = 0; i < cols.length; i++) {
                if (headers[i]) {
                    rawData[headers[i]] = parseFloat(cols[i]) || 0;
                }
            }

            targetSite.hourly.push({
                date: isoDate,
                time: parsedTimestamp.time,
                actualGas: gasKWh / 1000,
                actualElec: totalElecKWh / 1000,
                forecastGas: (gasKWh / 1000) * 1.05,
                forecastElec: (totalElecKWh / 1000) * 0.98,
                expectedGas: gasKWh / 1000,
                expectedElec: totalElecKWh / 1000,
                heatDemand: heatKWh,
                operationalMetrics: operationalMetrics,
                rawData: rawData
            });
        });
        // Keep it sorted
        targetSite.hourly.sort((a, b) => (a.date + a.time).localeCompare(b.date + b.time));
    }
    if (exposeRawData && siteName === state.selectedSite) {
        renderRawDataTable();
    }
    // The caller decides whether the visible dashboard should render.
}

// Dropdown order: alphabetical, ignoring a leading "The " so
// "The Christie" sorts under C, not T (should work for any future sites with the as well)
function compareSiteNames(a, b) {
    const key = name => name.replace(/^the\s+/i, '');
    return key(a).localeCompare(key(b), 'en-GB', { sensitivity: 'base' });
}

function populateSiteSelect() {
    const select = document.getElementById('siteSelect');

    if (!select) {
        return;
    }

    select.innerHTML = `
        <option value="" disabled>Select a site</option>
    `;

    [...sites].sort(compareSiteNames).forEach(site => {
        const opt = document.createElement('option');

        opt.value = site;

        const siteObj = state.data.find(s => s.name === site);

        opt.textContent = siteObj && siteObj.isMock
            ? `${site} [D]`
            : site;

        select.appendChild(opt);
    });

    // Dashboard Home still temporarily uses selectedSite === 'all',
    // but "all" is no longer presented as a site option.
    select.value = state.selectedSite === 'all'
        ? ''
        : state.selectedSite;
}

// =====================================================================
// REPORTING_PERIODS_V1
// Time-range presets, all anchored to today's date:
//   24h      - last 24 hours of readings
//   month    - last 30 days
//   year     - company FINANCIAL year to date (default; starts in July)
//   calyear  - CALENDAR year to date (starts 1 January)
// Days with no readings are plotted as gaps, never as zero.
// =====================================================================

const RANGE_LABELS = {
    '24h': 'Yesterday',
    'month': 'Last 30 Days',
    'year': 'Financial Year to Date',
    'calyear': 'Calendar Year to Date'
};

// +1 needed because javacript months start at 0
function toISODateLocal(d) {
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

function parseISODateLocal(s) {
    const parts = s.split('-').map(Number);
    return new Date(parts[0], parts[1] - 1, parts[2]);
}

// get date from test mode, return if correct format or return null
function getTestModeDate() {
    try {
        const v = new URLSearchParams(window.location.search).get('asof');
        return (v && /^\d{4}-\d{2}-\d{2}$/.test(v)) ? v : null;
    } catch (e) {
        return null;
    }
}

// establishes what dashboard considers 'today'
// if test mode use test mode day or otherwise use today
function getAnchorDate() {
    const asOf = getTestModeDate();
    return asOf ? parseISODateLocal(asOf) : new Date();
}

function showTestModeBanner() {
    const asOf = getTestModeDate();
    if (!asOf || document.getElementById('testModeBanner')) return;
    const label = parseISODateLocal(asOf).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });
    const template = document.getElementById('testModeBannerTemplate');
      if (!template) {
          console.error('Missing testModeBannerTemplate');
          return;
      }
      const banner = template.content
          .cloneNode(true)
          .querySelector('#testModeBanner');
      banner.textContent =
          `Test mode: viewing as of ${label}. ` +
          'Remove ?asof= from the URL for live dates.';
      document.body.appendChild(banner);
}

// first day of the financial year containing `date`.
function getFinancialYearStart(date) {
    const startMonth = CONSTANTS.FY_START_MONTH - 1; // JS months are 0-based
    const year = date.getMonth() >= startMonth ? date.getFullYear() : date.getFullYear() - 1;
    return new Date(year, startMonth, 1);
}

// work out what day dashboard should treat as today and then
// check which time range is selected, calculate that periods start date
// but if custom box has values, use instead

// this currently controls which already-loaded telemetry is displayed
// it does NOT control which CSV files are loaded (it probably should)
function getActiveDateRange() {
    let anchor = getAnchorDate();
    let fromDate;
    switch (state.timeRange) {
        case '24h':
            fromDate = new Date(anchor);
            fromDate.setDate(fromDate.getDate() - 1);
            break;
        case 'month': {
            const monthEnd = get30DayEndDate();
            anchor = new Date(monthEnd);
            fromDate = new Date(monthEnd);
            fromDate.setDate(fromDate.getDate() - 29);
            break;
        }
        case 'contract': {
            // falls back to the financial year if the site has no contract data.
            const cy = getSelectedContractYear();
            fromDate = cy ? new Date(cy.start) : getFinancialYearStart(anchor);
            break;
        }
        case 'calyear':
            fromDate = new Date(anchor.getFullYear(), 0, 1);
            break;
        case 'year':
        default:
            fromDate = getFinancialYearStart(anchor);
    }
    const range = { from: toISODateLocal(fromDate), to: toISODateLocal(anchor), custom: false };
    const startEl = document.getElementById('dateStart');
    const endEl = document.getElementById('dateEnd');
    if (startEl && startEl.value) { range.from = startEl.value; range.custom = true; }
    if (endEl && endEl.value) { range.to = endEl.value; range.custom = true; }
    return range;
}

function shouldShowIntervalPoints() {
    const range = getActiveDateRange();

    // The Yesterday preset always shows the original interval readings.
    if (
        state.timeRange === '24h' &&
        !range.custom
    ) {
        return true;
    }

    // A custom range only switches behaviour once both dates are known.
    if (
        !range.custom ||
        !range.from ||
        !range.to
    ) {
        return false;
    }

    const startDate = new Date(
        `${range.from}T00:00:00`
    );

    const endDate = new Date(
        `${range.to}T00:00:00`
    );

    if (
        Number.isNaN(startDate.getTime()) ||
        Number.isNaN(endDate.getTime()) ||
        endDate < startDate
    ) {
        return false;
    }

    const durationDays =
        Math.floor(
            (endDate - startDate) /
            (1000 * 60 * 60 * 24)
        ) + 1;

    return durationDays <= 7;
}

// Every date in the active window, so charts get a continuous axis and
// missing days show as gaps, the 24h preset keeps a data-driven axis
function getDateAxis(fallbackKeys) {
    const r = getActiveDateRange();
    if (shouldShowIntervalPoints()) {
        return Array.from(new Set(fallbackKeys || [])).sort();
    }
    const out = [];
    const d = parseISODateLocal(r.from);
    const end = parseISODateLocal(r.to);
    while (d <= end && out.length < 1000) { // safety limit, review
        out.push(toISODateLocal(d));
        d.setDate(d.getDate() + 1);
    }
    return out;
}

// "Financial Year to Date: 01 Jul 2026 - 29 Sep 2026 - Data on 0 of 91 days"
function renderCoverageSubtitle(filteredData) {
    const el = document.getElementById('dateRangeSubtitle'); // location
    if (!el) return;
    const r = getActiveDateRange();
    const fmt = iso => parseISODateLocal(iso).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });
    const label = r.custom ? 'Custom range' : (RANGE_LABELS[state.timeRange] || 'Selected period');

    const datesInRange = new Set();
    let latest = null;
    filteredData.forEach(site => {
        (site.hourly || []).forEach(h => {
            if (!latest || h.date > latest) {
                latest = h.date;
            }
        });

        const filteredRows = getFilteredRows(site.hourly || []);

        // 24h coverage is handled separately below.
        if (state.timeRange === '24h' && !r.custom) {
            filteredRows.forEach(h => datesInRange.add(h.date));
            return;
        }

        const rowsByDate = {};

        filteredRows.forEach(h => {
            if (!rowsByDate[h.date]) {
                rowsByDate[h.date] = [];
            }

            rowsByDate[h.date].push(h);
        });

        Object.entries(rowsByDate).forEach(([date, rows]) => {
            if (hasEnoughDailyReadings(rows)) {
                datesInRange.add(date);
            }
        });
    });

    // calclate number of calender days, +1 to include start and end day
    const totalDays = Math.round((parseISODateLocal(r.to) - parseISODateLocal(r.from)) / 86400000) + 1;
    const period = `${label}: ${fmt(r.from)} – ${fmt(r.to)}`;

    // All Sites has different coverage for different sites,
    // so don't show one misleading portfolio-wide count.
    if (state.selectedSite === 'all') {
    el.textContent = `${period} · Data Coverage Varies By Site`;
    return;
    }

    // For 24h, count half-hourly readings rather than dates.
    // For 24h, show the exact rolling timestamp window and count
// genuine half-hourly readings within it.
if (state.timeRange === '24h' && !r.custom) {
    const axis = get24HourAxis();
    const periodsInRange = new Set();

    filteredData.forEach(site => {
        getFilteredRows(site.hourly || []).forEach(h => {
            periodsInRange.add(`${h.date} ${h.time || '00:00'}`);
        });
    });

    const formatDateTime = key => {
        const [date, time] = key.split(' ');
        return `${fmt(date)} ${time}`;
    };

    const windowStart = axis.length > 0
        ? formatDateTime(axis[0].key)
        : '';

    const windowEnd = axis.length > 0
        ? formatDateTime(axis[axis.length - 1].key)
        : '';

    const period24h =
        `Yesterday: ${windowStart} - ${windowEnd} ·`;

    if (periodsInRange.size === 0) {
        el.textContent =
            `${period24h}    No data in this period`
            + (latest ? ` (latest reading ${fmt(latest)})` : '');
        return;
    }

    el.textContent =
        `${period24h}    Data for ${periodsInRange.size} of `
        + `${CONSTANTS.PERIODS_PER_DAY} Expected Half-Hour Periods`;

    return;
}

    if (datesInRange.size === 0) {
        el.textContent = `${period} · No Data In This Period` + (latest ? ` (latest reading ${fmt(latest)})` : '');
        return;
    }
    const sorted = [...datesInRange].sort();
    el.textContent = `${period} · Data on ${sorted.length} of ${totalDays} days (${fmt(sorted[0])} – ${fmt(sorted[sorted.length - 1])})`;
}

// adds financial year and calender year button, uses year button
function setupReportingPeriodButtons() {
    const fyBtn = document.getElementById('timeBtn-year');
    if (!fyBtn || document.getElementById('timeBtn-calyear')) return;
    const fyMonth = new Date(2000, CONSTANTS.FY_START_MONTH - 1, 1).toLocaleString('en-GB', { month: 'long' });
    fyBtn.title = `Financial year to date (starts 1 ${fyMonth})`;
    const calBtn = fyBtn.cloneNode(true);
    calBtn.id = 'timeBtn-calyear';
    calBtn.textContent = 'Current Calendar Year';
    calBtn.title = 'Calendar year to date (starts 1 January)';
    calBtn.removeAttribute('onclick');
    calBtn.classList.remove('active');
    calBtn.addEventListener('click', () => setTimeRange('calyear'));
    fyBtn.insertAdjacentElement('afterend', calBtn);
}

// =====================================================================
// Per-site contract years, read from contract_year_info.xlsx 
// Sites link to contracts by Solutions Job No (due to name mismatches)
// =====================================================================
const CONTRACTS_FILE = 'contract_year_info.xlsx';

RANGE_LABELS.contract = 'Contract Year to Date';
let contractsByJobNo = {};

function parseContractDate(v) {
    if (v === null || v === undefined || v === '') return null;
    if (v instanceof Date && !isNaN(v)) return new Date(v.getFullYear(), v.getMonth(), v.getDate());
    if (typeof v === 'number') {
        // excel date serial
        const d = new Date(Math.round((v - 25569) * 86400000));
        return new Date(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate());
    }
    const s = String(v).trim();
    let m = s.match(/^(\d{4})-(\d{1,2})-(\d{1,2})/); //YYYY-MM-DD
    if (m) return new Date(+m[1], +m[2] - 1, +m[3]);
    //  contracts file uses UK format: DD/MM/YYYY - final fallback
    m = s.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/);
    if (m) return new Date(+m[3], +m[2] - 1, +m[1]);
    return null;
}

async function loadContracts() {
    contractsByJobNo = {};
    if (typeof XLSX === 'undefined') {
        console.error('Contract years unavailable: the XLSX library is not loaded.');
        return;
    }
    try {
        const res = await fetch(CONTRACTS_FILE);
        if (!res.ok) {
            console.error(`Contract years unavailable: could not load ${CONTRACTS_FILE} (${res.status}).`);
            return;
        }
        // conveerts workbook into rows and columns, header 1 is array, raw is preseve values and defval for empty cells
        const wb = XLSX.read(new Uint8Array(await res.arrayBuffer()), { type: 'array' });
        let rows = XLSX.utils.sheet_to_json(wb.Sheets[wb.SheetNames[0]], { header: 1, raw: true, defval: null });

        // The reporting sheet lists field names down column A, with one
        // contract per column - flips so contracts are listed in rows so 
        // we can do row by row processing
        const firstCol = rows.map(r => String((r && r[0]) || '').replace(/\s+/g, ' ').trim().toLowerCase());
        if (firstCol.some(v => /solutions job/.test(v)) && firstCol.some(v => /commencement date/.test(v))) {
            const width = Math.max(...rows.map(r => (r ? r.length : 0)));
            rows = Array.from({ length: width }, (_, c) => rows.map(r => (r ? r[c] : null)));
            console.info(`${CONTRACTS_FILE}: fields run down column A; read one contract per column.`);
        }

        const headerIdx = rows.findIndex(r => r && r.some(c => /solutions job/i.test(String(c || ''))));
        if (headerIdx < 0) {
            console.error(`${CONTRACTS_FILE}: no "Solutions Job No" header row found.`);
            return;
        }
        
        // Collapse spaces, line breaks and non-breaking spaces so headings like
        // 'Commencement\nDate' still match.
        const header = rows[headerIdx].map(c => String(c || '').replace(/\s+/g, ' ').trim().toLowerCase());
        const col = re => header.findIndex(h => re.test(h)); // find which column matches
        const cName = col(/^contract/), cJob = col(/solutions job/), // save column position for each field
              cStart = col(/commencement date/), cEnd = col(/end date/);
        if (cJob < 0 || cStart < 0) {
            console.error(`${CONTRACTS_FILE}: needs "Solutions Job No" and "Commencement Date" columns. ` + `Headings found: ${JSON.stringify(header)}`);
            return;
        }

        // skip header row and then process every contract row
        rows.slice(headerIdx + 1).forEach(r => {
            if (!r || !r[cJob]) return;
            const jobNo = String(r[cJob]).trim();
            const contract = {
                jobNo,
                name: cName >= 0 ? String(r[cName] || '').trim() : jobNo,
                start: parseContractDate(r[cStart]),
                end: cEnd >= 0 ? parseContractDate(r[cEnd]) : null
            };
            if (!contract.start) console.warn(`Contract ${contract.name} (${jobNo}): missing or unreadable commencement date.`);
            if (cEnd >= 0 && !contract.end) console.warn(`Contract ${contract.name} (${jobNo}): missing end date.`);
            contractsByJobNo[jobNo] = contract; // stored
        });

        const linked = new Set(
            Object.values(SITES)
                .map(site => site.contractJobNo)
                .filter(Boolean)
        );
        Object.values(contractsByJobNo).forEach(c => {
            if (!linked.has(c.jobNo)) console.info(`Contract ${c.name} (${c.jobNo}) has no dashboard site; ignored.`);
        });
        console.log(`Loaded ${Object.keys(contractsByJobNo).length} contracts from ${CONTRACTS_FILE}.`);
    } catch (err) {
        console.error(`Contract years unavailable: failed to read ${CONTRACTS_FILE}.`, err);
    }
}

// Finds selected site in SITES, gets its contract job number,
// then uses that to get the matching contract loaded from Excel.
//
// Works out which contract year the dashboard date falls in.
// Returns the contract, that year's start/end dates, contract year
// number and whether the overall contract has expired.
function getSelectedContractYear() {
    const site = state.selectedSite;
    if (!site || site === 'all') return null;
    const cfg = getSiteConfig(site);
    const contract = cfg && cfg.contractJobNo ? contractsByJobNo[cfg.contractJobNo] : null;
    if (!contract || !contract.start) return null;

    const anchor = getAnchorDate();
    if (anchor < contract.start) return null;

    const start = new Date(anchor.getFullYear(), contract.start.getMonth(), contract.start.getDate());
    if (start > anchor) start.setFullYear(start.getFullYear() - 1);
    const end = new Date(start.getFullYear() + 1, start.getMonth(), start.getDate() - 1);

    return {
        contract, start, end,
        number: start.getFullYear() - contract.start.getFullYear() + 1,
        expired: !!(contract.end && anchor > contract.end)
    };
}


function setupContractYearButton() {
    const calBtn = document.getElementById('timeBtn-calyear');
    if (!calBtn || document.getElementById('timeBtn-contract')) return;
    const btn = calBtn.cloneNode(true);
    btn.id = 'timeBtn-contract';
    btn.textContent = 'Current Contract Year';
    btn.classList.remove('active');
    btn.style.display = 'none';
    btn.addEventListener('click', () => setTimeRange('contract'));
    calBtn.insertAdjacentElement('afterend', btn);
}

// Shows the button only when the selected site has a contract year.
function updateContractButton() {
    const btn = document.getElementById('timeBtn-contract');
    const cy = getSelectedContractYear();
    if (!cy) {
        if (btn) btn.style.display = 'none';
        if (state.timeRange === 'contract') state.timeRange = 'year';
        RANGE_LABELS.contract = 'Contract Year to Date';
        return;
    }
    const fmt = d => d.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });
    RANGE_LABELS.contract = `Contract Year ${cy.number} to Date`;
    if (!btn) return;
    btn.style.display = '';
    btn.textContent = 'Current Contract Year';
    btn.title = `${cy.contract.name} (${cy.contract.jobNo}): ${fmt(cy.start)} – ${fmt(cy.end)}` +
        (cy.expired ? ` · contract ended ${fmt(cy.contract.end)}` : '');
}

// A day needs enough half-hourly readings to be treated as a usable
// daily total. This prevents a single trailing 00:00 reading from
// appearing as a full day's value.
//
// REVIEW: production data-quality threshold should be agreed later.
function hasEnoughDailyReadings(rows) {
    return rows && rows.length >= 12;
}

function getLatestAvailableTelemetryDate(sitesToCheck) {
    let latestDate = null;

    sitesToCheck.forEach(site => {
        (site.hourly || []).forEach(row => {
            if (!latestDate || row.date > latestDate) {
                latestDate = row.date;
            }
        });
    });

    return latestDate;
}

// DAILY / BATCH FEED - LAST 30 DAYS:
//
// A daily feed may naturally lag behind the current calendar date.
// In daily mode, anchor Last 30 Days to the latest telemetry date
// available for the current view rather than automatically using today.
//
// Single-site view:
// Use that site's latest available telemetry date.
//
// All Sites view:
// Use the NEWEST telemetry date found across any site.
// Do NOT restrict the portfolio period to the oldest/common date.
//
// Example:
// Christie latest    = 30 Apr
// Cheltenham latest  = 29 Apr
// Portfolio end date = 30 Apr
//
// Sites without data through the portfolio end date should show gaps.
// Missing dates must never cause the range to move backwards merely
// to obtain 30 populated days.
function get30DayEndDate(filteredData = null) {
    // getActiveDateRange() calls this without arguments, so work out the
    // sites in the current view here: one site, or every site in All Sites.
    const sitesToCheck = filteredData || (
        state.selectedSite === 'all'
            ? state.data
            : state.data.filter(site => site.name === state.selectedSite)
    );

    // Test mode remains explicitly controlled by ?asof=
    if (getTestModeDate()) {
        return getAnchorDate();
    }

    // Production uses daily CSVs, so anchor the period to the
    // newest telemetry date actually available for this view.
    const latestDate = getLatestAvailableTelemetryDate(sitesToCheck);

    return latestDate
        ? parseISODateLocal(latestDate)
        : getAnchorDate();
}

// Telemetry for the sites in the current view (one site, or every site in
// All Sites). Daily/batch mode uses this so EVERY chart in the view shares
// the same Yesterday end time - the newest reading across the view.
function getVisibleTelemetry() {
    let sitesInView;

    if (state.viewMode === 'compare') {
        sitesInView = getComparisonSiteData();
    } else if (state.selectedSite === 'all') {
        sitesInView = state.data;
    } else {
        sitesInView = state.data.filter(
            site => site.name === state.selectedSite
        );
    }

    return sitesInView.flatMap(
        site => site.hourly || []
    );
}

// =====================================================================
// REVIEW: LAST 24 HOURS DATA AVAILABILITY
// ---------------------------------------------------------------------
// The end of the "Yesterday" window depends on how telemetry is
// supplied in production.
//
// Option 1 - LIVE FEED:
// If the future server provides telemetry throughout the day, the window
// should end at the latest completed half-hour relative to the dashboard
// time. Missing readings within those 24 hours must remain gaps.
//
// Option 2 - DAILY / BATCH FEED:
// If the server only receives completed daily CSV files, using the current
// clock time could create a misleading mostly-empty "Yesterday" view.
// In this case, the window should end at the latest telemetry timestamp
// currently available from the feed/server.
//
// Test mode is separate: ?asof= supplies a date but no exact time, so the
// selected test date is currently treated as a completed day.
//
// IMPORTANT:
// Whichever production option is used, getFilteredRows(), get24HourAxis()
// and renderCoverageSubtitle() should all use the SAME resolved end time.
// =====================================================================
function get24HourEndTime(hourlyData = []) {
    if (getTestModeDate()) {
    // The as-of date represents the reporting day.
    // Its final half-hour period is timestamped 00:00 the following day.
    const endTime = getAnchorDate();
    endTime.setDate(endTime.getDate() + 1);
    endTime.setHours(0, 0, 0, 0);
    return endTime;
}

    // Yesterday ends at the latest telemetry timestamp available.
    if (hourlyData.length > 0) {
        const sorted = [...hourlyData].sort((a, b) =>
            `${a.date} ${a.time || '00:00'}`.localeCompare(
                `${b.date} ${b.time || '00:00'}`
            )
        );

        const latest = sorted[sorted.length - 1];
        const endTime = parseISODateLocal(latest.date);
        const [hour, minute] = (latest.time || '00:00')
            .split(':')
            .map(Number);

        endTime.setHours(hour, minute, 0, 0);
        return endTime;
    }

    return null;
}
// 24h uses a rolling window ending at the dashboard's current
// time depending on telemetry_mode
// Readings retain their genuine timestamp dates. Missing expected
// half-hours remain missing and are shown as gaps.
function getFilteredRows(hourlyData) {
    if (!hourlyData || hourlyData.length === 0) return [];

    const r = getActiveDateRange();

    if (state.timeRange === '24h' && !r.custom) {
        const endTime = get24HourEndTime(getVisibleTelemetry());

        if (!endTime) return [];

        const startTime = new Date(endTime);
        startTime.setHours(startTime.getHours() - 24);

        return hourlyData
            .filter(h => {
                const rowTime = parseISODateLocal(h.date);

                const [hour, minute] = (h.time || '00:00')
                    .split(':')
                    .map(Number);

                rowTime.setHours(hour, minute, 0, 0);

                return rowTime > startTime && rowTime <= endTime;
            })
            .sort((a, b) =>
                `${a.date} ${a.time || '00:00'}`.localeCompare(
                    `${b.date} ${b.time || '00:00'}`
                )
            );
    }

    return hourlyData.filter(
        h => h.date >= r.from && h.date <= r.to
    );
}

function updateDashboard() {
    document
        .querySelectorAll('.time-range-btn')
        .forEach(button => {
            button.classList.remove('active');
        });

    const activeRange = getActiveDateRange();

    if (!activeRange.custom) {
        const activeButton =
            document.getElementById(
                `timeBtn-${state.timeRange}`
            );

        if (activeButton) {
            activeButton.classList.add('active');
        }
    }

    const dStart = document.getElementById('dateStart');
    const dEnd = document.getElementById('dateEnd');

    if (dStart && dEnd) {
        const hasStart = dStart.value !== '';
        const hasEnd = dEnd.value !== '';

        dStart.style.backgroundColor =
            hasStart
                ? 'rgba(129, 140, 248, 0.3)'
                : 'rgba(0,0,0,0.2)';

        dEnd.style.backgroundColor =
            hasEnd
                ? 'rgba(129, 140, 248, 0.3)'
                : 'rgba(0,0,0,0.2)';

        dStart.style.borderColor =
            hasStart
                ? 'var(--primary)'
                : 'var(--border)';

        dEnd.style.borderColor =
            hasEnd
                ? 'var(--primary)'
                : 'var(--border)';
    }

    if (state.viewMode === 'compare') {
        renderCompareSitesPage();
        return;
    }
    resetNoDataStates();
    updateContractButton();
    const isAll = state.selectedSite === 'all';
    
    const filteredData = isAll 
        ? state.data 
        : state.data.filter(s => s.name === state.selectedSite);

    renderMetrics(filteredData);
    
    if (filteredData.length === 1) {
        renderFinancialSummary(filteredData[0]);
    } else {
        const container = document.getElementById('financialSummaryContainer');
        if (container) container.style.display = 'none';
    }

    renderTable();

    // Populate the Dynamic Data Explorer for a selected individual site.
    if (!isAll) {
        populateDataExplorer();
    }

    // Show Excel Dashboard section for any site with imported dashboard data, or comparison
    // TEMPORARY LEGACY SUPPORT
    const hasDashboard = filteredData.length === 1 && filteredData[0].dashboardData;
    if (isAll) {
        renderDashboardComparisonSection();
    } else if (hasDashboard) {
        renderDashboardSection(filteredData[0]);
    } else {
        // Site has no dashboard data: clear the charts and the stale markup
        // rather than leaving the previous site's dashboard hidden in the DOM.
        destroyDashboardCharts();
        const dbSection = document.getElementById('excelDashboardSection');
        if (dbSection) {
            dbSection.innerHTML = '';

            dbSection.style.display = 'none';
        }
    }

    const profileSection =
        document.getElementById(
            'siteProfileChartsSection'
        );

    if (
        !isAll &&
        filteredData.length === 1
    ) {
        const site = filteredData[0];

        renderSiteProfileChartsSection(site);

        if (
            profileSection &&
            profileSection.style.display !== 'none'
        ) {
            try {
                renderDashboardCharts(
                    site.dashboardData || null,
                    site
                );
            } catch (err) {
                console.error(
                    `Failed to render site profile charts for ${site.name}:`,
                    err
                );
            }
        }
    } else if (profileSection) {
        profileSection.style.display = 'none';

        const profileGrid =
            document.getElementById(
                'siteProfileChartsGrid'
            );

        if (profileGrid) {
            profileGrid.replaceChildren();
        }
    }
    
    const currentTitleEl = document.getElementById('currentSiteTitle');
    if (state.selectedSite === 'all') {
        currentTitleEl.textContent = 'Dashboard Home';
    } else {
        const currentSiteObj = state.data.find(s => s.name === state.selectedSite);
        if (currentSiteObj && currentSiteObj.isMock) {
            currentTitleEl.innerHTML = `${state.selectedSite} <span style="display: inline-flex; align-items: center; justify-content: center; width: 22px; height: 22px; border-radius: 50%; background: #fbbf24; color: #1e3a8a; -webkit-text-fill-color: #1e3a8a; font-size: 12px; font-weight: 800; margin-left: 0.75rem; vertical-align: middle; position: relative; top: -3px; box-shadow: 0 0 8px rgba(251, 191, 36, 0.6);" title="Dummy / Simulated Data">D</span>`;
        } else {
            currentTitleEl.textContent = state.selectedSite;
        }
    }
    
    // update the date range subtitle to show the actual range of the displayed data
    renderCoverageSubtitle(filteredData);
    
    renderRawDataTable();

    // single site dynamic explorer charts
    document.getElementById('explorerSection').style.display = isAll ? 'none' : 'block';

    if (window.lucide) lucide.createIcons();
    
    // Render CEF Contract Guarantee & Savings Tracker
    renderCefTracker();

    // Render optimization results if active
    renderOptimizationResults();
}

function renderCefTracker() {
    const container = document.getElementById('cefTrackerSection');
    if (!container) return;

    if (!state.cefData) {
        const template = document.getElementById('cefLoadingStateTemplate');
        if (!template) {
            console.error('Missing cefLoadingStateTemplate');
            return;
        }
        container.replaceChildren(template.content.cloneNode(true));
        return;
    }

    const formatCurrency = (val) => {
        if (val === undefined || val === null || isNaN(val)) return '£0';
        return '£' + Math.round(val).toLocaleString('en-GB');
    };

    const formatNumber = (val, dec = 0) => {
        if (val === undefined || val === null || isNaN(val)) return '0';
        return val.toLocaleString('en-GB', { minimumFractionDigits: dec, maximumFractionDigits: dec });
    };

    const formatPercentage = (val) => {
        if (val === undefined || val === null || isNaN(val)) return '0%';
        return (val * 100).toFixed(1) + '%';
    };

    const isAll = state.selectedSite === 'all';

    // Monthly dropdown generation
    const monthKeys = Object.keys(state.cefData || {}).sort().reverse();
    const monthNames = {
        '01': 'January', '02': 'February', '03': 'March', '04': 'April', '05': 'May', '06': 'June',
        '07': 'July', '08': 'August', '09': 'September', '10': 'October', '11': 'November', '12': 'December'
    };
    const formatMonthKey = (key) => {
        const parts = key.split('-');
        if (parts.length === 2) {
            const y = parts[0];
            const mName = monthNames[parts[1]] || parts[1];
            return `${mName} ${y}`;
        }
        return key;
    };
    let monthOptionsHtml = '';
    monthKeys.forEach(m => {
        const selectedAttr = m === state.selectedCefMonth ? 'selected' : '';
        monthOptionsHtml += `<option value="${m}" ${selectedAttr}>${formatMonthKey(m)}</option>`;
    });

    if (isAll) {
        // --- Comparison Mode: CEF Guarantees & Standings with Chart ---
        const monthData = state.cefData[state.selectedCefMonth] || {};
        const sitesData = Object.values(monthData).map(s => {
            const scorePct = s.expectedYtdSavings > 0 ? (s.adjustedYtdSavings / s.expectedYtdSavings) * 100 : 0;
            return {
                ...s,
                scorePct: scorePct
            };
        });
        
        // Sort from most behind (lowest scorePct) to best performing (highest scorePct). Not Live sites go to bottom.
        sitesData.sort((a, b) => {
            const aNotLive = a.notes && (a.notes.toLowerCase().includes('agreement not live') || a.notes.toLowerCase().includes('no guaranteed savings'));
            const bNotLive = b.notes && (b.notes.toLowerCase().includes('agreement not live') || b.notes.toLowerCase().includes('no guaranteed savings'));
            if (aNotLive && !bNotLive) return 1;
            if (!aNotLive && bNotLive) return -1;
            return a.scorePct - b.scorePct;
        });

        let rowsHtml = '';
        sitesData.forEach(s => {
            const isNotLive = s.notes && (s.notes.toLowerCase().includes('agreement not live') || s.notes.toLowerCase().includes('no guaranteed savings'));
            const isAhead = s.adjustedSavingsVariance >= 0;
            const statusText = isNotLive ? 'Not Live' : (isAhead ? 'Ahead' : 'Behind');
            const statusBadgeClass = isNotLive ? 'badge-glow-neutral' : (isAhead ? 'badge-glow-success' : 'badge-glow-danger');
            const scoreColor = isNotLive ? '#94a3b8' : (isAhead ? '#43e97b' : '#f43f5e');
            const rowClass = isNotLive ? 'clickable-row hashed-row' : 'clickable-row';

            rowsHtml += `
                <tr class="${rowClass}" onclick="drillDownToSite('${s.siteName}')" style="cursor: pointer;">
                    <td style="font-weight: 600; color: var(--primary);">${s.siteName}</td>
                    <td>${formatCurrency(s.annualTarget)}</td>
                    <td>${formatCurrency(s.expectedYtdSavings)}</td>
                    <td style="color: ${isNotLive ? '#94a3b8' : '#43e97b'}; font-weight: 600;">${formatCurrency(s.adjustedYtdSavings)}</td>
                    <td style="color: ${scoreColor}; font-weight: 600;">${isNotLive ? 'N/A' : s.scorePct.toFixed(1) + '%'}</td>
                    <td style="color: var(--text-muted);">${formatNumber(s.outageHoursYtd)} hrs</td>
                    <td style="color: #fb7185;">${formatCurrency(s.outageCostYtd)}</td>
                    <td><span class="badge ${statusBadgeClass}">${statusText}</span></td>
                </tr>
            `;
        });

        container.innerHTML = `
            <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 1.5rem; flex-wrap: wrap; gap: 1rem;">
                <div>
                    <h2 class="section-title" style="margin-bottom: 0.25rem;">CEF Contract Guarantees & Outages Tracker</h2>
                    <p class="text-muted" style="font-size: 0.85rem;">Monitors contracted annual savings targets, chronological expected YTD targets, adjusted achievements, and outage deficits.</p>
                </div>
                <div style="display: flex; align-items: center; gap: 0.5rem; background: rgba(30, 41, 59, 0.6); padding: 0.5rem 1rem; border-radius: 0.75rem; border: 1px solid var(--border);">
                    <label for="cefMonthSelect" style="font-size: 0.85rem; color: var(--text-muted); white-space: nowrap;">Reporting Month:</label>
                    <select id="cefMonthSelect" onchange="window.changeCefMonth(this.value)" class="form-select select-styled" style="padding: 0.25rem 0.75rem; border-radius: 0.35rem; background: var(--bg-card); color: white; border: 1px solid var(--border); font-family: Outfit; font-size: 0.85rem; cursor: pointer;">
                        ${monthOptionsHtml}
                    </select>
                </div>
            </div>

            <!-- Comparison Standings Chart Card -->
            <div class="card animate-fade" style="margin-bottom: 2rem; background: rgba(30, 41, 59, 0.45); border: 1px solid var(--border); border-radius: 1rem; padding: 1.5rem; backdrop-filter: blur(12px);">
                <h3 style="font-size: 0.95rem; font-weight: 600; margin-bottom: 1rem; color: #a5b4fc; display: flex; align-items: center; gap: 0.4rem;">
                    <i data-lucide="bar-chart-3" style="width: 16px; height: 16px;"></i>
                    CEF Contract Standings (% of YTD Target Achieved)
                </h3>
                <div style="height: 350px; position: relative; width: 100%;">
                    <canvas id="cefComparisonChart"></canvas>
                </div>
            </div>

            <!-- League Table -->
            <div class="table-container animate-fade">
                <table>
                    <thead>
                        <tr>
                            <th>Site Name</th>
                            <th>Contracted Target (Annual)</th>
                            <th>Expected YTD Target</th>
                            <th>Adjusted YTD Savings</th>
                            <th>YTD Achievement %</th>
                            <th>Outage Deficit (YTD)</th>
                            <th>Outage Cost (YTD)</th>
                            <th>Guarantee Status</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${rowsHtml}
                    </tbody>
                </table>
            </div>
        `;

        // Render Chart.js comparison chart comparing all sites against 100% YTD target score
        setTimeout(() => {
            const chartCtx = document.getElementById('cefComparisonChart');
            if (!chartCtx) return;

            if (cefComparisonChart) {
                cefComparisonChart.destroy();
            }

            const chartLabels = sitesData.map(s => s.siteName);
            const chartScores = sitesData.map(s => parseFloat(s.scorePct.toFixed(1)));
            
            // Dynamic bar colors: neutral if not live, red if score < 100%, green if score >= 100%
            const bgColors = sitesData.map(s => {
                const isNotLive = s.notes && (s.notes.toLowerCase().includes('agreement not live') || s.notes.toLowerCase().includes('no guaranteed savings'));
                if (isNotLive) return 'rgba(148, 163, 184, 0.35)';
                return s.scorePct >= 100 ? 'rgba(67, 233, 123, 0.7)' : 'rgba(244, 63, 94, 0.7)';
            });
            const borderColors = sitesData.map(s => {
                const isNotLive = s.notes && (s.notes.toLowerCase().includes('agreement not live') || s.notes.toLowerCase().includes('no guaranteed savings'));
                if (isNotLive) return '#94a3b8';
                return s.scorePct >= 100 ? '#43e97b' : '#f43f5e';
            });

            cefComparisonChart = new Chart(chartCtx, {
                type: 'bar',
                data: {
                    labels: chartLabels,
                    datasets: [
                        {
                            label: 'YTD Target Achieved %',
                            data: chartScores,
                            backgroundColor: bgColors,
                            borderColor: borderColors,
                            borderWidth: 1,
                            borderRadius: 4,
                            barPercentage: 0.6
                        },
                        {
                            label: 'Target Baseline (100%)',
                            type: 'line',
                            data: Array(chartLabels.length).fill(100),
                            borderColor: 'rgba(255, 255, 255, 0.55)',
                            borderWidth: 2,
                            borderDash: [5, 5],
                            pointRadius: 0,
                            fill: false,
                            tension: 0
                        }
                    ]
                },
                options: {
                    responsive: true,
                    maintainAspectRatio: false,
                    plugins: {
                        legend: {
                            labels: {
                                color: '#94a3b8',
                                usePointStyle: true,
                                generateLabels:
                                    getLegendLabelsWithDatasetStyles,
                                font: { family: 'Outfit', size: 11 }
                            }
                        },
                        tooltip: {
                            backgroundColor: 'rgba(15, 23, 42, 0.95)',
                            titleColor: '#94a3b8',
                            bodyColor: '#f8fafc',
                            borderColor: 'rgba(255,255,255,0.1)',
                            borderWidth: 1,
                            callbacks: {
                                label: function(context) {
                                    if (context.datasetIndex === 0) {
                                        const site = sitesData[context.dataIndex];
                                        const isNotLive = site.notes && (site.notes.toLowerCase().includes('agreement not live') || site.notes.toLowerCase().includes('no guaranteed savings'));
                                        if (isNotLive) {
                                            return [
                                                `Status: Agreement Not Live`,
                                                `Annual Target: ${formatCurrency(site.annualTarget)}`
                                            ];
                                        }
                                        return [
                                            `Achieved: ${context.parsed.y.toFixed(1)}%`,
                                            `Expected Target YTD: ${formatCurrency(site.expectedYtdSavings)}`,
                                            `Adjusted Savings YTD: ${formatCurrency(site.adjustedYtdSavings)}`
                                        ];
                                    }
                                    return 'Target Baseline: 100%';
                                }
                            }
                        }
                    },
                    scales: {
                        x: {
                            ticks: {
                                color: '#94a3b8',
                                maxRotation: 45,
                                minRotation: 45,
                                font: { family: 'Outfit', size: 10 }
                            },
                            grid: { color: 'rgba(255,255,255,0.03)' }
                        },
                        y: {
                            ticks: {
                                color: '#94a3b8',
                                callback: function(value) { return value + '%'; },
                                font: { family: 'Outfit', size: 10 }
                            },
                            grid: { color: 'rgba(255,255,255,0.05)' },
                            title: {
                                display: true,
                                text: 'YTD Target Achieved %',
                                color: '#64748b',
                                font: { family: 'Outfit', size: 11 }
                            }
                        }
                    }
                }
            });
        }, 100);
    } else {
        // --- Single Site Mode: Guarantee YTD Progress and Outage Timeline Card ---
        const monthData = state.cefData[state.selectedCefMonth] || {};
        const s = monthData[state.selectedSite];
        if (!s) {
            container.innerHTML = `
                <div class="card animate-fade" style="padding: 2rem; background: rgba(30, 41, 59, 0.45); border: 1px solid var(--border); border-radius: 1rem; backdrop-filter: blur(12px);">
                    <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 1rem; flex-wrap: wrap; gap: 1rem;">
                        <h2 class="section-title" style="margin: 0; font-size: 1.35rem;">CEF Contract Guarantee Tracker</h2>
                        <div style="display: flex; align-items: center; gap: 0.5rem; background: rgba(30, 41, 59, 0.6); padding: 0.5rem 1rem; border-radius: 0.75rem; border: 1px solid var(--border);">
                            <label for="cefMonthSelect" style="font-size: 0.85rem; color: var(--text-muted); white-space: nowrap;">Reporting Month:</label>
                            <select id="cefMonthSelect" onchange="window.changeCefMonth(this.value)" class="form-select select-styled" style="padding: 0.25rem 0.75rem; border-radius: 0.35rem; background: var(--bg-card); color: white; border: 1px solid var(--border); font-family: Outfit; font-size: 0.85rem; cursor: pointer;">
                                ${monthOptionsHtml}
                            </select>
                        </div>
                    </div>
                    <p class="text-muted">No contract guarantee data available for this facility in the CEF monthly summary workbook for ${formatMonthKey(state.selectedCefMonth)}.</p>
                </div>
            `;
            return;
        }

        // Calculate progress percentages relative to annual target
        const timeElapsedPct = s.progressPercentage;
        const adjustedSavingsPct = s.annualTarget > 0 ? (s.adjustedYtdSavings / s.annualTarget) * 100 : 0;

        const isNotLive = s.notes && (s.notes.toLowerCase().includes('agreement not live') || s.notes.toLowerCase().includes('no guaranteed savings'));
        const isAhead = s.adjustedSavingsVariance >= 0;
        const statusText = isNotLive ? 'Not Live' : (isAhead ? 'Ahead' : 'Behind');
        const statusBadgeClass = isNotLive ? 'badge-glow-neutral' : (isAhead ? 'badge-glow-success' : 'badge-glow-danger');

        // Parse notes into bullet points
        let notesHtml = '';
        if (s.notes) {
            const notesLines = s.notes.split(/\n|•|\*/).map(line => line.trim()).filter(line => line.length > 0);
            notesLines.forEach(line => {
                if (line.toLowerCase() === 'notes:' || line.toLowerCase() === 'notes') return;
                notesHtml += `<li>${line}</li>`;
            });
        }
        if (!notesHtml) {
            notesHtml = '<li>No extenuating circumstance comments or outage notes logged for this reporting period.</li>';
        }

        // Availability badge YTD
        let availTargetHtml = 'N/A';
        let availActualHtml = 'N/A';
        let availStatusHtml = '';

        if (s.ytdAvailTarget !== null && s.ytdAvailTarget !== undefined) {
            availTargetHtml = formatPercentage(s.ytdAvailTarget);
        }
        if (s.ytdAvailActual !== null && s.ytdAvailActual !== undefined) {
            availActualHtml = formatPercentage(s.ytdAvailActual);
            if (s.ytdAvailTarget !== null) {
                if (s.ytdAvailActual >= s.ytdAvailTarget) {
                    availStatusHtml = `<span class="badge badge-glow-success" style="font-size: 0.7rem; margin-left: 0.5rem; padding: 0.15rem 0.4rem;">Target Met</span>`;
                } else {
                    availStatusHtml = `<span class="badge badge-glow-danger" style="font-size: 0.7rem; margin-left: 0.5rem; padding: 0.15rem 0.4rem;">Deduction Risk</span>`;
                }
            }
        }

        container.innerHTML = `
            <div class="card animate-fade" style="padding: 2rem; background: rgba(30, 41, 59, 0.45); border: 1px solid var(--border); border-radius: 1rem; backdrop-filter: blur(12px);">
                <div style="display: flex; justify-content: space-between; align-items: flex-start; flex-wrap: wrap; gap: 1rem; border-bottom: 1px solid var(--border); padding-bottom: 1.5rem; margin-bottom: 1.5rem;">
                    <div>
                        <div style="display: flex; align-items: center; gap: 0.75rem; flex-wrap: wrap;">
                            <h2 class="section-title" style="margin: 0; font-size: 1.35rem;">CEF Contract Guarantee YTD Progress</h2>
                            <span class="badge ${statusBadgeClass}" style="font-size: 0.8rem; padding: 0.35rem 0.75rem;">${statusText}</span>
                        </div>
                        <p class="text-muted" style="font-size: 0.85rem; margin-top: 0.35rem;">
                            Guarantee Year: <strong>${s.startDate ? s.startDate : 'N/A'}</strong> to <strong>${s.endDate ? s.endDate : 'N/A'}</strong> 
                            • Last Report: <strong>${s.lastReportDate ? s.lastReportDate : 'N/A'}</strong>
                        </p>
                    </div>
                    <div style="display: flex; gap: 1rem; align-items: center; flex-wrap: wrap;">
                        <div style="display: flex; align-items: center; gap: 0.5rem; background: rgba(30, 41, 59, 0.6); padding: 0.5rem 1rem; border-radius: 0.75rem; border: 1px solid var(--border);">
                            <label for="cefMonthSelect" style="font-size: 0.85rem; color: var(--text-muted); white-space: nowrap;">Reporting Month:</label>
                            <select id="cefMonthSelect" onchange="window.changeCefMonth(this.value)" class="form-select select-styled" style="padding: 0.25rem 0.75rem; border-radius: 0.35rem; background: var(--bg-card); color: white; border: 1px solid var(--border); font-family: Outfit; font-size: 0.85rem; cursor: pointer;">
                                ${monthOptionsHtml}
                            </select>
                        </div>
                        <div style="text-align: right; font-size: 0.8rem; color: var(--text-muted);">
                            <div>Solutions Job No: <strong style="color: white;">${s.solutionsJobNo || 'N/A'}</strong></div>
                            <div style="margin-top: 0.15rem;">VEULS Job No: <strong style="color: white;">${s.veulsJobNo || 'N/A'}</strong></div>
                        </div>
                        <button class="btn btn-outline" style="font-size: 0.85rem; padding: 0.4rem 1rem;" onclick="drillDownToSite('all')">
                            <i data-lucide="arrow-left" style="width: 14px; height: 14px;"></i> Portfolio view
                        </button>
                    </div>
                </div>

                <!-- Synchronized Parallel Progress Bars -->
                <div style="background: rgba(15, 23, 42, 0.3); border: 1px solid var(--border); border-radius: 0.75rem; padding: 1.5rem; margin-bottom: 1.5rem;">
                    <h3 style="font-size: 0.95rem; font-weight: 600; margin-bottom: 1rem; color: #a5b4fc; display: flex; align-items: center; gap: 0.4rem;">
                        <i data-lucide="line-chart" style="width: 16px; height: 16px;"></i>
                        Savings YTD Progress vs. Timeline Target
                    </h3>
                    
                    <div style="display: flex; flex-direction: column; gap: 1.25rem;">
                        <!-- Time Elapsed Bar -->
                        <div>
                            <div style="display: flex; justify-content: space-between; font-size: 0.825rem; margin-bottom: 0.35rem;">
                                <span style="color: var(--text-muted); display: flex; align-items: center; gap: 0.35rem;">
                                    <span style="display: inline-block; width: 8px; height: 8px; border-radius: 50%; background: #4facfe;"></span>
                                    Guarantee Timeline Target (Days Elapsed)
                                </span>
                                <span style="color: var(--primary); font-weight: 600; cursor: help; border-bottom: 1px dashed rgba(255,255,255,0.25);" data-tooltip="Day ${s.elapsedDays} of ${s.fullYearDays} days elapsed in the guarantee year">${timeElapsedPct.toFixed(1)}%</span>
                            </div>
                            <div class="cef-progress-container" style="margin: 0; height: 10px;">
                                <div class="cef-progress-bar cef-bar-elapsed" style="width: ${timeElapsedPct}%"></div>
                            </div>
                        </div>

                        <!-- Savings Achieved Bar -->
                        <div>
                            <div style="display: flex; justify-content: space-between; font-size: 0.825rem; margin-bottom: 0.35rem;">
                                <span style="color: var(--text-muted); display: flex; align-items: center; gap: 0.35rem;">
                                    <span style="display: inline-block; width: 8px; height: 8px; border-radius: 50%; background: ${isNotLive ? '#94a3b8' : (isAhead ? '#43e97b' : '#f43f5e')};"></span>
                                    Savings Achieved (YTD)
                                </span>
                                <span style="color: ${isNotLive ? '#94a3b8' : (isAhead ? '#43e97b' : '#f43f5e')}; font-weight: 600; cursor: help; border-bottom: 1px dashed rgba(255,255,255,0.25);" data-tooltip="${isNotLive ? 'Agreement not live' : `${formatCurrency(s.adjustedYtdSavings)} achieved of ${formatCurrency(s.annualTarget)} contracted annual target`}">${isNotLive ? 'N/A' : adjustedSavingsPct.toFixed(1) + '%'}</span>
                            </div>
                            <div class="cef-progress-container" style="margin: 0; height: 10px;">
                                <div class="cef-progress-bar ${isNotLive ? 'cef-bar-neutral' : (isAhead ? 'cef-bar-adjusted' : 'cef-bar-actual')}" style="width: ${isNotLive ? 0 : adjustedSavingsPct}%"></div>
                            </div>
                        </div>
                    </div>
                </div>

                <!-- Two Column Details Grid -->
                <div class="cef-details-grid">
                    <!-- Column 1: Outage Tracker & Availability -->
                    <div class="cef-details-card">
                        <h3 style="font-size: 0.95rem; font-weight: 600; margin-bottom: 1rem; color: #a5b4fc; border-bottom: 1px solid var(--border); padding-bottom: 0.5rem; display: flex; align-items: center; gap: 0.4rem;">
                            <i data-lucide="clock" style="width: 16px; height: 16px;"></i>
                            Outages & CHP Availability
                        </h3>
                        
                        <div style="display: flex; flex-direction: column; gap: 0.8rem; font-size: 0.9rem;">
                            <div style="display: flex; justify-content: space-between; align-items: center;">
                                <span class="text-muted">Expected YTD CHP Run Hours:</span>
                                <span style="font-weight: 600;">${formatNumber(s.expectedRunHoursYtd)} hrs</span>
                            </div>
                            <div style="display: flex; justify-content: space-between; align-items: center;">
                                <span class="text-muted">Actual YTD CHP Run Hours:</span>
                                <span style="font-weight: 600;">${formatNumber(s.ytdRunHours)} hrs</span>
                            </div>
                            <div style="display: flex; justify-content: space-between; align-items: center; border-top: 1px dashed var(--border); padding-top: 0.5rem;">
                                <span class="text-muted">Outage Hour Deficit (YTD):</span>
                                <span style="font-weight: 700; color: #f43f5e;">${formatNumber(s.outageHoursYtd)} hrs</span>
                            </div>
                            <div style="display: flex; justify-content: space-between; align-items: center;">
                                <span class="text-muted">Outage Cost Shorts (YTD):</span>
                                <span style="font-weight: 700; color: #fb7185;">${formatCurrency(s.outageCostYtd)}</span>
                            </div>
                            <div style="display: flex; justify-content: space-between; align-items: center; border-top: 1px dashed var(--border); padding-top: 0.5rem;">
                                <span class="text-muted">CHP Availability (YTD):</span>
                                <span style="font-weight: 600; display: flex; align-items: center;">
                                    ${availActualHtml} / ${availTargetHtml} ${availStatusHtml}
                                </span>
                            </div>
                        </div>
                    </div>

                    <!-- Column 2: Reporting Team Notes -->
                    <div class="cef-details-card">
                        <h3 style="font-size: 0.95rem; font-weight: 600; margin-bottom: 1rem; color: #a5b4fc; border-bottom: 1px solid var(--border); padding-bottom: 0.5rem; display: flex; align-items: center; gap: 0.4rem;">
                            <i data-lucide="clipboard-list" style="width: 16px; height: 16px;"></i>
                            Reporting Team Comments & Excusing Causes
                        </h3>
                        <ul class="cef-notes-list">
                            ${notesHtml}
                        </ul>
                    </div>
                </div>
            </div>
        `;
    }
    if (window.lucide) lucide.createIcons();
}



function renderFinancialSummary(site) {
    const container = document.getElementById('financialSummaryContainer');
    if (!container) return;

    if (!site.financialMetrics) {
        container.style.display = 'none';
        return;
    }

    container.style.display = 'block';
    const fm = site.financialMetrics;
    const isNegMonthly = fm.monthlySavingsVariance < 0;
    const isNegYtd = fm.ytdSavingsVariance < 0;

    container.innerHTML = `
        <div style="background: rgba(30, 41, 59, 0.4); border: 1px solid var(--border); border-radius: 0.75rem; padding: 1.5rem; margin-bottom: 2rem; backdrop-filter: blur(12px);">
            <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 1.5rem;">
                <div>
                    <h3 style="font-size: 1.1rem; color: white; margin-bottom: 0.25rem;">Financial Performance Summary</h3>
                    <p style="font-size: 0.8rem; color: var(--text-muted);">Data extracted from ${new Date(fm.reportDate).toLocaleDateString(undefined, {month: 'long', year: 'numeric'})} Report</p>
                </div>
                <div style="text-align: right;">
                    <div style="font-size: 0.7rem; color: var(--text-muted); text-transform: uppercase; letter-spacing: 0.05em; margin-bottom: 0.25rem;">Month Savings Var.</div>
                    <div style="font-size: 1.25rem; font-weight: 700; color: ${isNegMonthly ? 'var(--danger)' : 'var(--success)'};">
                        ${isNegMonthly ? '-' : '+'}£${Math.abs(fm.monthlySavingsVariance).toLocaleString(undefined, {minimumFractionDigits: 2, maximumFractionDigits: 2})}
                    </div>
                </div>
            </div>
            
            <div style="display: grid; grid-template-columns: repeat(4, 1fr); gap: 1rem;">
                <div style="background: rgba(0,0,0,0.2); padding: 1rem; border-radius: 0.5rem; border: 1px solid rgba(255,255,255,0.05);">
                    <p style="font-size: 0.7rem; color: var(--text-muted); margin-bottom: 0.5rem; text-transform: uppercase;">YTD Savings Var.</p>
                    <p style="font-size: 1.1rem; font-weight: 600; color: ${isNegYtd ? 'var(--danger)' : 'var(--success)'};">
                        ${isNegYtd ? '-' : '+'}£${Math.abs(fm.ytdSavingsVariance).toLocaleString(undefined, {minimumFractionDigits: 2, maximumFractionDigits: 2})}
                    </p>
                </div>
                <div style="background: rgba(0,0,0,0.2); padding: 1rem; border-radius: 0.5rem; border: 1px solid rgba(255,255,255,0.05);">
                    <p style="font-size: 0.7rem; color: var(--text-muted); margin-bottom: 0.5rem; text-transform: uppercase;">CHP Availability</p>
                    <p style="font-size: 1.1rem; font-weight: 600; color: white;">
                        ${(fm.chpAvailabilityActual * 100).toFixed(1)}% <span style="font-size: 0.75rem; color: var(--text-muted); font-weight: 400;">/ ${(fm.chpAvailabilityPlan * 100).toFixed(1)}%</span>
                    </p>
                </div>
                <div style="background: rgba(0,0,0,0.2); padding: 1rem; border-radius: 0.5rem; border: 1px solid rgba(255,255,255,0.05);">
                    <p style="font-size: 0.7rem; color: var(--text-muted); margin-bottom: 0.5rem; text-transform: uppercase;">CHP Run Hours</p>
                    <p style="font-size: 1.1rem; font-weight: 600; color: white;">
                        ${fm.chpRunHrsActual} hrs <span style="font-size: 0.75rem; color: var(--text-muted); font-weight: 400;">/ ${fm.chpRunHrsPlan}</span>
                    </p>
                </div>
                <div style="background: rgba(0,0,0,0.2); padding: 1rem; border-radius: 0.5rem; border: 1px solid rgba(255,255,255,0.05);">
                    <p style="font-size: 0.7rem; color: var(--text-muted); margin-bottom: 0.5rem; text-transform: uppercase;">Efficiency (E/T)</p>
                    <p style="font-size: 1.1rem; font-weight: 600; color: white;">
                        ${(fm.chpElecEff * 100).toFixed(1)}% <span style="font-size: 0.75rem; color: var(--text-muted); font-weight: 400;">/ ${(fm.chpThermalEff * 100).toFixed(1)}%</span>
                    </p>
                </div>
            </div>

            <div style="margin-top: 1.5rem; display: flex; gap: 1rem; border-top: 1px solid rgba(255,255,255,0.05); padding-top: 1rem;">
                <div style="flex: 1;">
                    <p style="font-size: 0.7rem; color: var(--text-muted); margin-bottom: 0.25rem;">CHP Electricity Generated</p>
                    <p style="font-size: 0.9rem; color: white;">${(fm.chpElecGen / 1000).toFixed(1)} MWh</p>
                </div>
                <div style="flex: 1;">
                    <p style="font-size: 0.7rem; color: var(--text-muted); margin-bottom: 0.25rem;">CHP LTHW Generated</p>
                    <p style="font-size: 0.9rem; color: white;">${(fm.chpLthwGen / 1000).toFixed(1)} MWh</p>
                </div>
                <div style="flex: 1;">
                    <p style="font-size: 0.7rem; color: var(--text-muted); margin-bottom: 0.25rem;">Boiler Efficiency</p>
                    <p style="font-size: 0.9rem; color: white;">${(fm.boilerEff * 100).toFixed(1)}%</p>
                </div>
            </div>
        </div>
    `;
}

// Builds the Financial Performance Dashboard section for one site.
//
// - Clears any charts left from the previous site.
// - Hides the section if the site has no dashboardData.
// - Sends Christie to its separate Christie-specific dashboard renderer.
// - Builds KPI cards from dashboardData.
// - Builds Savings Variance and Energy Balance tables.
// - Creates the canvas elements/placeholders for the dashboard charts.
// - After the HTML exists, calls the separate chart-rendering functions.
//
// dashboardData currently comes from financial/report data.
// The actual graph values shown for the selected reporting period are
// handled later by renderDashboardCharts() and
// renderTempAndSteamCharts().
function mergeDashboardConfigInSavedOrder(existingItems, defaultItems, keyName) {
    const existing = Array.isArray(existingItems) ? existingItems : [];
    const defaults = Array.isArray(defaultItems) ? defaultItems : [];
    const defaultsByKey = new Map(
        defaults.map(item => [item[keyName], item])
    );

    const merged = [];
    const seen = new Set();

    existing.forEach(item => {
        const key = item && item[keyName];
        const fallback = defaultsByKey.get(key);
        if (!key || !fallback || seen.has(key)) return;

        merged.push({ ...fallback, ...item });
        seen.add(key);
    });

    defaults.forEach(item => {
        const key = item[keyName];
        if (seen.has(key)) return;

        merged.push({ ...item });
        seen.add(key);
    });

    return merged;
}

function renderSiteProfileChartsSection(site) {
    const section =
        document.getElementById(
            'siteProfileChartsSection'
        );

    const grid =
        document.getElementById(
            'siteProfileChartsGrid'
        );

    if (!section || !grid) {
        return;
    }

    const rows =
        site?.hourly || [];

    const hasNumericMetric = fields =>
        rows.some(row =>
            fields.some(field =>
                Number.isFinite(
                    row.operationalMetrics?.[field]
                )
            )
        );

    const hasSolarProfile =
        rows.some(row =>
            Array.isArray(
                row.operationalMetrics?.solarProfile
            ) &&
            row.operationalMetrics.solarProfile.some(
                series =>
                    series &&
                    series.key &&
                    Number.isFinite(series.valueKW)
            )
        );

    const hasBatteryProfile =
        rows.some(row => {
            const battery =
                row.operationalMetrics
                    ?.batteryProfile;

            return (
                battery &&
                (
                    Number.isFinite(
                        battery.chargeKW
                    ) ||
                    Number.isFinite(
                        battery.dischargeKW
                    ) ||
                    Number.isFinite(
                        battery.stateOfCharge
                    )
                )
            );
        });

    const chartCards = [];

    const hasChpRunHours =
    rows.some(row =>
        Number.isFinite(
            row.operationalMetrics
                ?.chpRunHours
        )
    );

    if (
        hasNumericMetric([
            'generationKW',
            'importKW',
            'exportKW'
        ])
    ) {
        chartCards.push({
            id: 'dbElecProfileChart',
            title: 'Electrical Profile'
        });
    }

    if (
        hasNumericMetric([
            'generationKW'
        ])
    ) {
        chartCards.push({
            id: 'dbChpGenerationChart',
            title: 'CHP Generated Electricity'
        });
    }

    if (hasChpRunHours) {
        chartCards.push({
            id: 'dbChpRunTimeChart',
            title: 'CHP Run Time'
        });
    }

    if (hasSolarProfile) {
        chartCards.push({
            id: 'dbSolarProfileChart',
            title: 'Solar Profile'
        });
    }

    if (hasBatteryProfile) {
        chartCards.push({
            id: 'dbBatteryChart',
            title: 'BESS Profile'
        });
    }

    if (
        hasNumericMetric([
            'chpLthwUtilisedKW',
            'chpSteamKW',
            'boilerSteamKW',
            'combiSteamKW',
            'boiler1SteamKW',
            'boiler2SteamKW',
            'boiler3SteamKW',
            'chpLthwToDACKW',
            'outsideAirTemperature'
        ])
    ) {
        chartCards.push({
            id: 'dbThermalProfileChart',
            title: 'Thermal Profile'
        });
    }

    const hasHeatPumpMetrics =
        rows.some(row => {
            const metrics =
                row.operationalMetrics;

            return (
                metrics &&
                (
                    'ashpHeatKW' in metrics ||
                    'wshpHeatKW' in metrics
                )
            );
        });

    if (hasHeatPumpMetrics) {
        chartCards.push({
            id: 'dbHeatPumpChart',
            title: 'Heat Pump Profile'
        });
    }

    const hasSteamProfile =
        rows.some(row =>
            Array.isArray(
                row.operationalMetrics?.steamProfile
            ) &&
            row.operationalMetrics.steamProfile.some(
                series =>
                    series &&
                    series.key &&
                    Number.isFinite(series.valueKW)
            )
        );

    if (hasSteamProfile) {
        chartCards.push({
            id: 'dbSteamChart',
            title: 'Detailed Steam Output'
        });
    }

   if (
        hasNumericMetric([
            'chpLthwUtilisedKW',
        ])
    ) {
        chartCards.push({
            id: 'dbLthwChart',
            title: 'LTHW Utilisation'
        });
    }

    const hasLthwSplitData =
        rows.some(row => {
            const metrics =
                row.operationalMetrics;

            return (
                Number.isFinite(
                    metrics?.chpLthwUtilised
                ) &&
                Number.isFinite(
                    metrics?.chpLthwRejected
                )
            );
        });
    if (hasLthwSplitData) {
        chartCards.push({
            id: 'dbLthwSplitChart',
            title: 'LTHW Split',
        });
    }

    if (chartCards.length === 0) {
        grid.replaceChildren();
        section.style.display = 'none';
        return;
    }

    let aggregationControls =
        document.getElementById(
            'profileAggregationControls'
        );

    if (!aggregationControls) {
        aggregationControls =
            document.createElement('div');

        aggregationControls.id =
            'profileAggregationControls';



        section.style.position = 'relative';

        aggregationControls.style.cssText = `
            position: absolute;
            top: -0.25rem;
            right: 0;
            display: flex;
            align-items: center;
            width: fit-content;
            padding: 0.3rem;
            gap: 0.3rem;
            background: rgba(15, 23, 42, 0.55);
            border: 1px solid var(--border);
            border-radius: 0.7rem;
        `;

        section.insertBefore(
            aggregationControls,
            grid
        );
    }

    aggregationControls.replaceChildren();

    if (!shouldShowIntervalPoints()) {
        const makeAggregationButton = (
            label,
            mode
        ) => {
            const button =
                document.createElement('button');

            button.type = 'button';
            button.className = 'btn';

            button.textContent = label;

            const isActive =
                state.profileAggregation === mode;

            button.style.cssText = `
                padding: 0.6rem 1rem;
                min-width: 120px;
                border-radius: 0.5rem;
                border: 1px solid ${
                    isActive
                        ? 'rgba(129, 140, 248, 0.55)'
                        : 'transparent'
                };
                background: ${
                    isActive
                        ? 'rgba(129, 140, 248, 0.18)'
                        : 'transparent'
                };
                color: ${
                    isActive
                        ? '#a5b4fc'
                        : 'var(--text-muted)'
                };
                font-family: inherit;
                font-size: 0.75rem;
                font-weight: 600;
                white-space: nowrap;
                cursor: pointer;
                box-shadow: ${
                    isActive
                        ? '0 0 10px rgba(129, 140, 248, 0.08)'
                        : 'none'
                };
            `;

            button.addEventListener(
                'click',
                () => setProfileAggregation(mode)
            );

            return button;
        };

        const totalsButton =
            makeAggregationButton(
                'Daily Totals',
                'total'
            );

        const averagesButton =
            makeAggregationButton(
                'Daily Averages',
                'average'
            );

        aggregationControls.append(
            totalsButton,
            averagesButton
        );

        aggregationControls.style.display =
            'flex';
    } else {
        aggregationControls.style.display =
            'none';
    }

    grid.replaceChildren();

    chartCards.forEach(chart => {
        const card =
            document.createElement('div');

        card.className = 'card';
        card.style.cssText = `
            padding: 1rem;
            height: 350px;
            cursor: zoom-in;
        `;

        const title =
            document.createElement('p');

        title.className = 'metric-label';
        title.textContent = chart.title;

    const chartContainer =
        document.createElement('div');

    chartContainer.style.height =
        'calc(100% - 2rem)';

    const canvas =
        document.createElement('canvas');

    canvas.id = chart.id;

    if (
        chart.id === 'dbLthwSplitChart' ||
        chart.id === 'dbChpRunTimeChart'
    ) {
        chartContainer.style.display = 'grid';
        chartContainer.style.gridTemplateColumns =
            'minmax(220px, 0.9fr) minmax(260px, 1.1fr)';
        chartContainer.style.alignItems = 'center';
        chartContainer.style.gap = '2rem';

        const canvasContainer =
            document.createElement('div');

        canvasContainer.style.cssText = `
            position: relative;
            width: 100%;
            height: 100%;
            min-height: 240px;
        `;

        const detailsContainer =
            document.createElement('div');

        detailsContainer.id =
            chart.id === 'dbLthwSplitChart'
                ? 'dbLthwSplitDetails'
                : 'dbChpRunTimeDetails';

        detailsContainer.style.cssText = `
            display: flex;
            flex-direction: column;
            justify-content: center;
            gap: 0.6rem;
            font-size: 0.76rem;
            line-height: 1.2;
            white-space: nowrap;
            height: 100%;
        `;

        canvasContainer.appendChild(canvas);

        chartContainer.append(
            canvasContainer,
            detailsContainer
        );
    } else {
        chartContainer.appendChild(canvas);
    }

    card.append(title, chartContainer);
        grid.appendChild(card);
    });

    section.style.display = 'block';
}

function renderDashboardSection(site) {
    const container = document.getElementById('excelDashboardSection');
    if (!container) return;

    // Tear down the previous site's charts before rebuilding the layout.
    // Without this, charts whose canvas doesn't exist in the new layout keep
    // the old site's title and data in chartRegistry.
    destroyDashboardCharts();

    const db = site.dashboardData;
    if (!db) {
        container.innerHTML = '';
        container.style.display = 'none';
        return;
    }
    container.style.display = 'block';

    // TEMPORARY LEGACY SUPPORT
    if (site.name === "The Christie") {
        renderChristieDashboard(site);
        return;
    }

    const fmt = (v, dec = 1) => v !== null && v !== undefined && !isNaN(v) ? Number(v).toFixed(dec) : 'N/A';
    const fmtPct = (v) => v !== null && v !== undefined && !isNaN(v) ? (Number(v) * 100).toFixed(1) + '%' : 'N/A';
    const fmtCurrency = (v) => {
        if (v === null || v === undefined || isNaN(v)) return 'N/A';
        const abs = Math.abs(v);
        const sign = v < 0 ? '-' : '+';
        return `${sign}£${abs.toLocaleString(undefined, {minimumFractionDigits: 2, maximumFractionDigits: 2})}`;
    };
    const valColor = (v) => v !== null && !isNaN(v) ? (v < 0 ? 'var(--danger)' : 'var(--success)') : 'white';

    // Initialize or heal Dashboard Config to ensure all items are present and visible
    const defaultKpis = [
        { id: 'chpRunHrs', label: 'CHP Run Hours', visible: true },
        { id: 'chpElecEff', label: 'CHP Electrical Efficiency', visible: true },
        { id: 'chpThermalEff', label: 'CHP Thermal Efficiency', visible: true },
        { id: 'boilerEff', label: 'Boiler Efficiency', visible: true },
        { id: 'availability', label: 'Availability (Plan/Actual)', visible: true },
        { id: 'chpElecGenerated', label: 'CHP Electricity Generated', visible: true },
        { id: 'chpLthwGenerated', label: 'CHP LTHW Generated', visible: true },
        { id: 'avgHourlyGen', label: 'Avg Hourly Generation', visible: true },
        { id: 'chpSteam', label: 'CHP Steam', visible: true },
        { id: 'chpLthwUtilised', label: 'CHP LTHW Utilised', visible: true },
        { id: 'elecSiteLoad', label: 'Elec Site Load (Plan/Act)', visible: true },
        { id: 'thermalSiteLoad', label: 'Thermal Site Load (Plan/Act)', visible: true },
        { id: 'chpAvailYTD', label: 'CHP Avail YTD (Plan/Act)', visible: true }
    ];

    const defaultSavings = db.savingsBreakdown ? db.savingsBreakdown.map(s => ({ label: s.label, visible: true })) : [];
    const defaultEnergy = db.energyBalance ? db.energyBalance.map(e => ({ label: e.label, visible: true })) : [];

    if (!site.dashboardConfig) {
        site.dashboardConfig = {
            kpis: defaultKpis,
            savings: defaultSavings,
            energy: defaultEnergy
        };
    } else {
        // Heal existing config by merging to ensure all items are present and set to visible: true
        site.dashboardConfig.kpis = mergeDashboardConfigInSavedOrder(
              site.dashboardConfig.kpis,
              defaultKpis,
              'id'
          );

        site.dashboardConfig.savings = mergeDashboardConfigInSavedOrder(
              site.dashboardConfig.savings,
              defaultSavings,
              'label'
          );

        site.dashboardConfig.energy = mergeDashboardConfigInSavedOrder(
              site.dashboardConfig.energy,
              defaultEnergy,
              'label'
          );
    }

    const reportDateStr = db.reportDate ? new Date(db.reportDate + 'T00:00:00').toLocaleDateString(undefined, { month: 'long', year: 'numeric' }) : 'Unknown';

    // Map KPI values based on ID
    const getKpiValue = (id) => {
        switch(id) {
            case 'chpRunHrs': return { value: `${fmt(db.chpRunHrsActual, 0)} / ${fmt(db.chpRunHrsPlan, 0)}`, sub: 'Actual / Plan' };
            case 'chpElecEff': return { value: fmtPct(db.chpElecEff) };
            case 'chpThermalEff': return { value: fmtPct(db.chpThermalEff) };
            case 'boilerEff': return { value: fmtPct(db.boilerEff) };
            case 'availability': return { value: `${fmtPct(db.availabilityActual)} / ${fmtPct(db.availabilityPlan)}` };
            case 'chpElecGenerated': return { value: `${fmt(db.chpElecGenerated / 1000, 1)} MWh` };
            case 'chpLthwGenerated': return { value: `${fmt(db.chpLthwGenerated / 1000, 1)} MWh` };
            case 'avgHourlyGen': return { value: `${fmt(db.avgHourlyGen, 1)} kWh` };
            case 'chpSteam': return { value: `${fmt(db.chpSteam / 1000, 1)} MWh` };
            case 'chpLthwUtilised': return { value: fmtPct(db.chpLthwUtilised) };
            case 'elecSiteLoad': return { value: `${fmt(db.elecSiteLoadActual / 1000, 1)} / ${fmt(db.elecSiteLoadPlan / 1000, 1)} MWh` };
            case 'thermalSiteLoad': return { value: `${fmt(db.thermalSiteLoadActual / 1000, 1)} / ${fmt(db.thermalSiteLoadPlan / 1000, 1)} MWh` };
            case 'chpAvailYTD': return { value: `${fmtPct(db.chpAvailActualYTD)} / ${fmtPct(db.chpAvailPlanYTD)}` };
            default: return null;
        }
    };

    let html = `
        <div style="display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 1.5rem;">
            <div>
                <div style="display: flex; align-items: center; gap: 1rem; margin-bottom: 0.25rem;">
                    <h2 class="section-title" style="margin: 0;">Financial Performance Dashboard</h2>
                    <button class="btn" style="padding: 0.25rem 0.6rem; font-size: 0.7rem; background: rgba(129, 140, 248, 0.1); border: 1px solid rgba(129, 140, 248, 0.2); color: var(--primary); display: flex; align-items: center; gap: 0.3rem;" onclick="openDashboardSettings()">
                        <i data-lucide="settings-2" style="width: 12px; height: 12px;"></i>
                        Customise
                    </button>
                </div>
                <p style="font-size: 0.8rem; color: var(--text-muted);">Imported from ${reportDateStr} Report — ${db.siteName || site.name}</p>
            </div>
            <div style="display: flex; gap: 1.5rem; text-align: right;">
                <div>
                    <div style="font-size: 0.65rem; color: var(--text-muted); text-transform: uppercase; letter-spacing: 0.05em;">Monthly Savings Var.</div>
                    <div style="font-size: 1.2rem; font-weight: 700; color: ${valColor(db.monthlySavingsVariance)};">${fmtCurrency(db.monthlySavingsVariance)}</div>
                </div>
                <div>
                    <div style="font-size: 0.65rem; color: var(--text-muted); text-transform: uppercase; letter-spacing: 0.05em;">YTD Savings Var.</div>
                    <div style="font-size: 1.2rem; font-weight: 700; color: ${valColor(db.ytdSavingsVariance)};">${fmtCurrency(db.ytdSavingsVariance)}</div>
                </div>
            </div>
        </div>`;

    // KPI Grid
    const visibleKpis = site.dashboardConfig.kpis.filter(k => k.visible);
    if (visibleKpis.length > 0) {
        html += `<div style="display: grid; grid-template-columns: repeat(auto-fill, minmax(200px, 1fr)); gap: 0.75rem; margin-bottom: 2rem;">`;
        visibleKpis.forEach(k => {
            const data = getKpiValue(k.id);
            if (data) {
                html += `<div style="background: rgba(0,0,0,0.2); padding: 0.8rem; border-radius: 0.5rem; border: 1px solid rgba(255,255,255,0.05);">
                    <p style="font-size: 0.65rem; color: var(--text-muted); margin-bottom: 0.3rem; text-transform: uppercase;">${k.label}</p>
                    <p style="font-size: 1rem; font-weight: 600; color: white;">${data.value}</p>
                    ${data.sub ? `<p style="font-size: 0.6rem; color: var(--text-muted);">${data.sub}</p>` : ''}
                </div>`;
            }
        });
        html += `</div>`;
    }

    // Tables Container
    html += `<div style="display: grid; grid-template-columns: 1fr 1fr; gap: 1.5rem; margin-bottom: 2rem;">`;

    // Savings Variance Breakdown
    const visibleSavings = site.dashboardConfig.savings.filter(s => s.visible);
    if (visibleSavings.length > 0) {
        html += `<div style="background: rgba(0,0,0,0.15); padding: 1.2rem; border-radius: 0.75rem; border: 1px solid rgba(255,255,255,0.05);">
            <h3 style="font-size: 0.85rem; color: var(--primary); margin-bottom: 1rem; text-transform: uppercase; letter-spacing: 0.05em;">Savings Variance Breakdown</h3>
            <table style="width: 100%; font-size: 0.8rem;">`;
        
        visibleSavings.forEach(cfg => {
            const item = db.savingsBreakdown.find(s => s.label === cfg.label);
            if (item) {
                const v = item.value;
                const color = v !== null && !isNaN(v) ? (v < 0 ? 'var(--success)' : (v > 0 ? 'var(--danger)' : 'white')) : 'var(--text-muted)';
                html += `<tr style="border-bottom: 1px solid rgba(255,255,255,0.03);">
                    <td style="padding: 0.35rem 0; color: var(--text-muted);">${item.label}</td>
                    <td style="text-align: right; font-weight: 600; color: ${color}; font-variant-numeric: tabular-nums;">${v !== null && !isNaN(v) ? fmtCurrency(v) : 'N/A'}</td>
                </tr>`;
            }
        });
        html += `</table></div>`;
    } else {
        html += `<div></div>`; // Spacer if hidden
    }

    // Energy Balance
    const visibleEnergy = site.dashboardConfig.energy.filter(e => e.visible);
    if (visibleEnergy.length > 0) {
        html += `<div style="background: rgba(0,0,0,0.15); padding: 1.2rem; border-radius: 0.75rem; border: 1px solid rgba(255,255,255,0.05);">
            <h3 style="font-size: 0.85rem; color: #fb7185; margin-bottom: 1rem; text-transform: uppercase; letter-spacing: 0.05em;">Energy Balance</h3>
            <table style="width: 100%; font-size: 0.8rem;">`;
        
        visibleEnergy.forEach(cfg => {
            const item = db.energyBalance.find(e => e.label === cfg.label);
            if (item) {
                const valStr = typeof item.value === 'number' ? `${fmt(item.value, 1)} ${item.unit}` : 'N/A';
                html += `<tr style="border-bottom: 1px solid rgba(255,255,255,0.03);">
                    <td style="padding: 0.35rem 0; color: var(--text-muted);">${item.label}</td>
                    <td style="text-align: right; font-weight: 600; color: white; font-variant-numeric: tabular-nums;">${valStr}</td>
                </tr>`;
            }
        });
        html += `</table></div>`;
    } else {
        html += `<div></div>`; // Spacer if hidden
    }
    
    html += `</div>`;

    container.innerHTML = html;
}

// 24h and custom times of a week and under groups telemetry by half-hour; other presets group by day.
function telemetryBucketKey(r) {
    return shouldShowIntervalPoints()
        ? `${r.date} ${r.time || '00:00'}`
        : r.date;
}

// takes internal bucket keys and turns into readable x-axis labels for charts
function formatBucketLabel(key) {
    if (key.includes(' ')) {
        const [date, time] = key.split(' ');
        const [year, month, day] = date.split('-');

        return getActiveDateRange().custom
            ? `${day}/${month} ${time.substring(0, 5)}`
            : time.substring(0, 5);
    }

    const [year, month, day] = key.split('-');

    return `${day}/${month}`;
}

// When the selected period has no telemetry, show an explicit message in
// place of each chart. Previously these charts silently fell back to the
// static 24h snapshot from the financial report, which looked like real
// data for the selected period.
function renderNoDataCharts(canvasIds, site) {
    const r = getActiveDateRange();

    // Uses the same labels as the reporting-period buttons
    // (keys: 24h, month, year, calyear, contract).
    const label = (r && r.custom)
        ? 'this custom range'
        : (RANGE_LABELS[state.timeRange] || 'Selected Period');

    let latest = null;

    ((site && site.hourly) || []).forEach(h => {
        if (!latest || h.date > latest) {
            latest = h.date;
        }
    });

    const fmt = iso => {
        if (!iso) return '';
        const d = parseISODateLocal(iso);

        return d.toLocaleDateString('en-GB', {
            day: '2-digit',
            month: 'short',
            year: 'numeric'
        });
    };

    // While CSVs are still loading, say so rather than "No data".
    let msg = state.telemetryLoading
        ? 'Loading telemetry...'
        : `No data for ${label}`;

    if (!state.telemetryLoading) {
        if (state.timeRange === '24h' && !r.custom) {
              const axis = get24HourAxis();
              if (axis.length > 0) {
                  const formatKey = key => {
                      const [date, time] = key.split(' ');
                      return `${fmt(date)} ${time}`;
                  };
                  msg += ` (${formatKey(axis[0].key)} - ${formatKey(axis[axis.length - 1].key)})`;
              }
          } else if (r) {
              msg += ` (${fmt(r.from)} - ${fmt(r.to)})`;
          }

        msg += latest
            ? `. Latest reading: ${fmt(latest)}.`
            : '. No readings loaded for this site.';
    }

    canvasIds.forEach(id => {
        const canvas = document.getElementById(id);

        if (!canvas || !canvas.parentElement) {
            return;
        }

        const parent = canvas.parentElement;

        // Hide rather than remove the canvas.
        // The same canvas is needed again when data becomes available.
        canvas.style.display = 'none';
        canvas.style.cursor = 'default';
        parent.style.cursor = 'default';

        let emptyState = parent.querySelector('.no-data-state');

        if (!emptyState) {
              const template = document.getElementById(
                  'chartNoDataStateTemplate'
              );
              if (!template) {
                  console.error('Missing chartNoDataStateTemplate');
                  return;
              }
              emptyState = template.content
                  .cloneNode(true)
                  .querySelector('.no-data-state');
              parent.appendChild(emptyState);
          }

        emptyState.textContent = msg;
    });
}

function restoreChartCanvas(canvasId) {
    const canvas = document.getElementById(canvasId);

    if (!canvas || !canvas.parentElement) {
        return;
    }

    canvas.style.display = '';
    canvas.style.cursor = 'zoom-in';

    if (canvas.parentElement) {
    canvas.parentElement.style.cursor = 'zoom-in';
    }
    const emptyState =
        canvas.parentElement.querySelector('.no-data-state');

    if (emptyState) {
        emptyState.remove();
    }
}

// Called at the start of every updateDashboard().
// Clears every no-data message and shows every hidden canvas, so each
// chart starts fresh. Any renderer that still has no data for the new
// selection simply hides its canvas again via renderNoDataCharts().
function resetNoDataStates() {
    document.querySelectorAll('.no-data-state').forEach(emptyState => {
        const parent = emptyState.parentElement;
        parent.style.cursor = 'default';
        const canvas = parent ? parent.querySelector('canvas') : null;

        if (canvas) {
            canvas.style.display = '';
        }

        emptyState.remove();
    });
}

function getLegendLabelsWithDatasetStyles(chart) {
    return Chart.defaults.plugins.legend.labels
        .generateLabels(chart)
        .map(label => {
            const dataset =
                chart.data.datasets[label.datasetIndex];

            const isLine =
                dataset.type === 'line' ||
                chart.config.type === 'line';

            return {
                ...label,

                pointStyle:
                    isLine
                        ? 'line'
                        : 'rect',

                lineDash:
                    isLine && Array.isArray(dataset.borderDash)
                        ? dataset.borderDash
                        : [],

                strokeStyle:
                    dataset.borderColor ||
                    label.strokeStyle
            };
        });
}

function getPaddedAxisMinimum(values) {
    const numericValues = values.filter(value =>
        Number.isFinite(value)
    );

    const lowestValue =
        numericValues.length > 0
            ? Math.min(...numericValues)
            : 0;

    if (lowestValue >= 0) {
        return 0;
    }

    const axisStep =
        Math.abs(lowestValue) >= 100
            ? 100
            : 10;

    return Math.floor(
        (lowestValue * 1.2) / axisStep
    ) * axisStep;
}

function getDashboardChartDefaults() {
    return {
        responsive: true,
        maintainAspectRatio: false,

        plugins: {
            legend: {
                display: true,
                labels: {
                    color: '#94a3b8',
                    boxWidth: 12,
                    usePointStyle: true,
                    padding: 12,
                    generateLabels:
                        getLegendLabelsWithDatasetStyles,
                    font: {
                        size: 11
                    }
                }
            }
        },

        scales: {
            x: {
                ticks: {
                    color: '#94a3b8',
                    autoSkip: true,
                    maxTicksLimit: 15,
                    font: {
                        size: 10
                    }
                },
                grid: {
                    color: 'rgba(255,255,255,0.03)'
                },
                title: {
                    display: true,
                    text: getTimeAxisTitle(),
                    color: '#64748b'
                }
            },

            y: {
                ticks: {
                    color: '#94a3b8'
                },
                grid: {
                    color: 'rgba(255,255,255,0.05)'
                }
            }
        }
    };
}

// operationalMetrics was created earlier by the site's parser.
// The chart code doesn't read CSV columns itself.
// It sums the already-processed operational measurements into
// half-hour buckets (24h) or daily buckets (longer ranges).
function renderDashboardCharts(db, site) {
    if (typeof Chart === 'undefined') return;
    // NO_DATA_EMPTY_STATE_V1: empty period -> message, not the report snapshot
        if (getFilteredRows(site ? site.hourly : []).length === 0) {
            renderNoDataCharts(
        [
            'dbElecProfileChart',
            'dbChpGenerationChart',
            'dbSolarProfileChart',
            'dbThermalProfileChart',
            'dbSteamChart',
            'dbLthwChart',
            'dbLthwSplitChart',
            'dbHeatPumpChart',
            'dbBatteryChart',
            'dbChpRunTimeChart'
        ],
        site
    );
        return;
    }
    
    const fallbackChartData =
        db?.chartData || null;

    let cd = fallbackChartData;

    let labels =
        fallbackChartData?.labels
            ? fallbackChartData.labels.map(label =>
                (
                    typeof label === 'string' &&
                    label.includes(' ')
                )
                    ? label
                        .split(' ')[1]
                        .substring(0, 5)
                    : label
            )
            : [];

    // If timeRange is not 24h, build a dynamic cd from site.hourly if available
    if (site && site.hourly && site.hourly.length > 0) {
        const rows = getFilteredRows(site.hourly);
        if (rows.length > 0) {
            // group telemetry by 30 mins for 24h or day for longer periods
            const dailyData = {};
            rows.forEach(r => {
                if (!dailyData[telemetryBucketKey(r)]) {
                    dailyData[telemetryBucketKey(r)] = {
                        count: 0,
                        metrics: {
                            solarProfile: {},
                            steamProfile: {},
                            heatPumpProfile: {},
                            batteryProfile: {}
                        },
                        metricCounts: {}
                    };
                }

                dailyData[telemetryBucketKey(r)].count++;
                if (r.operationalMetrics) {
                    const bucket =
                        dailyData[telemetryBucketKey(r)];

                    for (
                        const [key, value]
                        of Object.entries(r.operationalMetrics)
                    ) {
                        if (!Number.isFinite(value)) {
                            continue;
                        }

                        if (!Number.isFinite(bucket.metrics[key])) {
                            bucket.metrics[key] = 0;
                        }

                        if (!Number.isFinite(bucket.metricCounts[key])) {
                            bucket.metricCounts[key] = 0;
                        }

                        bucket.metrics[key] += value;
                        bucket.metricCounts[key]++;
                    }

                    const solarSeries =
                        r.operationalMetrics.solarProfile;

                    if (Array.isArray(solarSeries)) {
                        solarSeries.forEach(series => {
                            if (
                                !series ||
                                !series.key ||
                                !Number.isFinite(series.valueKW)
                            ) {
                                return;
                            }

                            if (!bucket.metrics.solarProfile[series.key]) {
                                bucket.metrics.solarProfile[series.key] = {
                                    label: series.label || series.key,
                                    totalKW: 0,
                                    count: 0
                                };
                            }

                        const accumulatedSeries =
                            bucket.metrics.solarProfile[series.key];

                        accumulatedSeries.totalKW +=
                            series.valueKW;

                        accumulatedSeries.count++;
                    });
                }

                    const steamSeries =
                        r.operationalMetrics.steamProfile;

                    if (Array.isArray(steamSeries)) {
                        steamSeries.forEach(series => {
                            if (
                                !series ||
                                !series.key ||
                                !Number.isFinite(series.valueKW)
                            ) {
                                return;
                            }

                            if (
                                !bucket.metrics
                                    .steamProfile[series.key]
                            ) {
                                bucket.metrics
                                    .steamProfile[series.key] = {
                                        label:
                                            series.label ||
                                            series.key,
                                        totalKW: 0,
                                        count: 0
                                    };
                            }

                            const accumulatedSeries =
                                bucket.metrics
                                    .steamProfile[series.key];

                            accumulatedSeries.totalKW +=
                                series.valueKW;

                            accumulatedSeries.count++;
                        });
                    }
                    const heatPumpSeries =
                        r.operationalMetrics.heatPumpProfile;

                    if (Array.isArray(heatPumpSeries)) {
                        heatPumpSeries.forEach(series => {
                            if (
                                !series ||
                                !series.key
                            ) {
                                return;
                            }

                            if (
                                !bucket.metrics
                                    .heatPumpProfile[series.key]
                            ) {
                                bucket.metrics
                                    .heatPumpProfile[series.key] = {
                                        label:
                                            series.label ||
                                            series.key,
                                        totalHeatKW: 0,
                                        heatCount: 0,
                                        totalCOP: 0,
                                        copCount: 0
                                    };
                            }

                            const accumulatedSeries =
                                bucket.metrics
                                    .heatPumpProfile[series.key];

                            if (Number.isFinite(series.heatKW)) {
                                accumulatedSeries.totalHeatKW +=
                                    series.heatKW;

                                accumulatedSeries.heatCount++;
                            }

                            if (Number.isFinite(series.cop)) {
                                accumulatedSeries.totalCOP +=
                                    series.cop;

                                accumulatedSeries.copCount++;
                            }
                        });
                    }

                    const batterySeries =
                        r.operationalMetrics.batteryProfile;

                    if (batterySeries) {
                        const accumulatedBattery =
                            bucket.metrics.batteryProfile;

                        if (
                            Number.isFinite(
                                batterySeries.chargeKW
                            )
                        ) {
                            accumulatedBattery.totalChargeKW =
                                (
                                    accumulatedBattery.totalChargeKW ??
                                    0
                                ) +
                                batterySeries.chargeKW;

                            accumulatedBattery.chargeCount =
                                (
                                    accumulatedBattery.chargeCount ??
                                    0
                                ) + 1;
                        }

                        if (
                            Number.isFinite(
                                batterySeries.dischargeKW
                            )
                        ) {
                            accumulatedBattery.totalDischargeKW =
                                (
                                    accumulatedBattery
                                        .totalDischargeKW ??
                                    0
                                ) +
                                batterySeries.dischargeKW;

                            accumulatedBattery.dischargeCount =
                                (
                                    accumulatedBattery
                                        .dischargeCount ??
                                    0
                                ) + 1;
                        }

                        if (
                            Number.isFinite(
                                batterySeries.stateOfCharge
                            )
                        ) {
                            accumulatedBattery
                                .latestStateOfCharge =
                                batterySeries.stateOfCharge;
                        }
                    }
                }
            });

            labels = getDateAxis(Object.keys(dailyData));
            // Don't treat a tiny number of readings as a valid daily total.
            // For now, require at least 12 half-hour periods (6 hours).
            // REVIEW: production data-quality threshold should be agreed later.
            const hasEnoughData = key => {
                if (!dailyData[key]) {
                    return false;
                }

                // In 24h mode each key is one half-hour period,
                // so one reading is exactly what we expect.
                if (shouldShowIntervalPoints()) {
                    return dailyData[key].count > 0;
                }

                // Longer ranges use daily totals.
                return dailyData[key].count >= 12;
            };

            const profileDisplayValue = (
                totalKW,
                readingCount
            ) => {
                if (!Number.isFinite(totalKW)) {
                    return null;
                }

                // only one reading in bucket for yesterday
                if (shouldShowIntervalPoints()) {
                    return totalKW;
                }

                // sum daily for longer time ranges
                const HOURS_PER_PERIOD =
                    24 / CONSTANTS.PERIODS_PER_DAY;

                if (state.profileAggregation === 'total') {
                    return totalKW * HOURS_PER_PERIOD;
                }

                // basically if not daily total then do average value for each day
                // sum of day KW / number of readings 
                return readingCount > 0
                    ? totalKW / readingCount
                    : null;
            };

            const profileValue = (key, field) => {
                if (!hasEnoughData(key)) {
                    return null;
                }

                const total =
                    dailyData[key].metrics[field];

                if (!Number.isFinite(total)) {
                    return null;
                }

                const metricCount =
                    dailyData[key].metricCounts[field];

                return profileDisplayValue(
                    total,
                    metricCount
                );
            };

            const averageProfileValue = (
                key,
                field
            ) => {
                if (!hasEnoughData(key)) {
                    return null;
                }

                const total =
                    dailyData[key].metrics[field];

                const readingCount =
                    dailyData[key].metricCounts[field];

                if (
                    !Number.isFinite(total) ||
                    !Number.isFinite(readingCount) ||
                    readingCount === 0
                ) {
                    return null;
                }

                if (state.timeRange === '24h') {
                    return total;
                }

                return total / readingCount;
            };

            const genArray = labels.map(key =>
                profileValue(key, 'generationKW')
            );

            const modelledChpGenerationArray =
                labels.map(key =>
                    profileValue(
                        key,
                        'modelledChpGenerationKW'
                    )
                );

            const impArray = labels.map(key =>
                profileValue(key, 'importKW')
            );

            const expArray = labels.map(key => {
                const exportKW = profileValue(key, 'exportKW');

                return exportKW === null
                    ? null
                    : -exportKW;
            });

            const solarArray = labels.map(key =>
                profileValue(key, 'solarGen')
            );

            const chpLthwUtilisedArray = labels.map(key =>
                profileValue(key, 'chpLthwUtilisedKW',)
            );

            const modelledChpLthwArray =
                labels.map(key =>
                    profileValue(
                        key,
                        'modelledChpLthwUtilisedKW'
                    )
                );

            const chpSteamArray = labels.map(key =>
                profileValue(key, 'chpSteamKW')
            );

            const boilerSteamArray = labels.map(key =>
                profileValue(key, 'boilerSteamKW')
            );

            const combiSteamArrayKW = labels.map(key =>
                profileValue(key, 'combiSteamKW')
            );

            const boiler1SteamArrayKW = labels.map(key =>
                profileValue(key, 'boiler1SteamKW')
            );

            const boiler2SteamArrayKW = labels.map(key =>
                profileValue(key, 'boiler2SteamKW')
            );

            const boiler3SteamArrayKW = labels.map(key =>
                profileValue(key, 'boiler3SteamKW')
            );

            const chpLthwToDACArrayKW = labels.map(key =>
                profileValue(key, 'chpLthwToDACKW')
            );

            const ashpHeatArrayKW = labels.map(key =>
                profileValue(key, 'ashpHeatKW')
            );

            const wshpHeatArrayKW = labels.map(key =>
                profileValue(key, 'wshpHeatKW')
            );

            const outsideAirTemperatureArray = labels.map(key =>
                averageProfileValue(
                    key,
                    'outsideAirTemperature'
                )
            );

            const solarSeriesKeys = [
                ...new Set(
                    Object.values(dailyData).flatMap(bucket =>
                        Object.keys(
                            bucket.metrics.solarProfile || {}
                        )
                    )
                )
            ];

            const solarProfile = solarSeriesKeys.map(seriesKey => {
                const firstAvailableSeries =
                    Object.values(dailyData)
                        .map(bucket =>
                            bucket.metrics.solarProfile?.[seriesKey]
                        )
                        .find(Boolean);

                return {
                    key: seriesKey,

                    label:
                        firstAvailableSeries?.label ||
                        seriesKey,

                    values: labels.map(key => {
                        if (!hasEnoughData(key)) {
                            return null;
                        }

                        const series =
                            dailyData[key]
                                .metrics
                                .solarProfile?.[seriesKey];

                        if (
                            !series ||
                            !Number.isFinite(series.totalKW) ||
                            series.count === 0
                        ) {
                            return null;
                        }

                        return profileDisplayValue(
                            series.totalKW,
                            series.count
                        );
                    })
                };
            });
            const steamSeriesKeys = [
                ...new Set(
                    Object.values(dailyData).flatMap(bucket =>
                        Object.keys(
                            bucket.metrics.steamProfile || {}
                        )
                    )
                )
            ];

            const steamProfile =
                steamSeriesKeys.map(seriesKey => {
                    const firstAvailableSeries =
                        Object.values(dailyData)
                            .map(bucket =>
                                bucket.metrics
                                    .steamProfile?.[seriesKey]
                            )
                            .find(Boolean);

                    return {
                        key: seriesKey,

                        label:
                            firstAvailableSeries?.label ||
                            seriesKey,

                        values: labels.map(key => {
                            if (!hasEnoughData(key)) {
                                return null;
                            }

                            const series =
                                dailyData[key]
                                    .metrics
                                    .steamProfile?.[seriesKey];

                            if (
                                !series ||
                                !Number.isFinite(
                                    series.totalKW
                                ) ||
                                series.count === 0
                            ) {
                                return null;
                            }

                            return profileDisplayValue(
                                series.totalKW,
                                series.count
                            );
                        })
                    };
                });

                const heatPumpSeriesKeys = [
                ...new Set(
                    Object.values(dailyData).flatMap(bucket =>
                        Object.keys(
                            bucket.metrics.heatPumpProfile || {}
                        )
                    )
                )
            ];

            const heatPumpProfile =
                heatPumpSeriesKeys.map(seriesKey => {
                    const firstAvailableSeries =
                        Object.values(dailyData)
                            .map(bucket =>
                                bucket.metrics
                                    .heatPumpProfile?.[seriesKey]
                            )
                            .find(Boolean);

                    return {
                        key: seriesKey,

                        label:
                            firstAvailableSeries?.label ||
                            seriesKey,

                        heatValues: labels.map(key => {
                            if (!hasEnoughData(key)) {
                                return null;
                            }

                            const series =
                                dailyData[key]
                                    .metrics
                                    .heatPumpProfile?.[seriesKey];

                            if (
                                !series ||
                                series.heatCount === 0
                            ) {
                                return null;
                            }

                            return profileDisplayValue(
                                series.totalHeatKW,
                                series.heatCount
                            );
                        }),

                        copValues: labels.map(key => {
                            if (!hasEnoughData(key)) {
                                return null;
                            }

                            const series =
                                dailyData[key]
                                    .metrics
                                    .heatPumpProfile?.[seriesKey];

                            if (
                                !series ||
                                series.copCount === 0
                            ) {
                                return null;
                            }

                            return (
                                series.totalCOP /
                                series.copCount
                            );
                        })
                    };
                });

            const batteryProfile = {
                chargeValues: labels.map(key => {
                    if (!hasEnoughData(key)) {
                        return null;
                    }

                    const battery =
                        dailyData[key]
                            .metrics
                            .batteryProfile;

                    if (
                        !battery ||
                        !Number.isFinite(
                            battery.totalChargeKW
                        ) ||
                        !battery.chargeCount
                    ) {
                        return null;
                    }

                    return profileDisplayValue(
                        battery.totalChargeKW,
                        battery.chargeCount
                    );
                }),

                dischargeValues: labels.map(key => {
                    if (!hasEnoughData(key)) {
                        return null;
                    }

                    const battery =
                        dailyData[key]
                            .metrics
                            .batteryProfile;

                    if (
                        !battery ||
                        !Number.isFinite(
                            battery.totalDischargeKW
                        ) ||
                        !battery.dischargeCount
                    ) {
                        return null;
                    }

                    const dischargeValue =
                        profileDisplayValue(
                            battery.totalDischargeKW,
                            battery.dischargeCount
                        );

                    return dischargeValue === null
                        ? null
                        : -dischargeValue;
                }),

                stateOfChargeValues: labels.map(key => {
                    if (!hasEnoughData(key)) {
                        return null;
                    }

                    const battery =
                        dailyData[key]
                            .metrics
                            .batteryProfile;

                    if (
                        !battery ||
                        !Number.isFinite(
                            battery.latestStateOfCharge
                        )
                    ) {
                        return null;
                    }

                    return battery.latestStateOfCharge;
                })
            };
        
            // Re-map labels from YYYY-MM-DD to DD/MM
            labels = labels.map(formatBucketLabel);

            cd = {
                electricalProfile: {generationKW: genArray, modelledChpGenerationKW: modelledChpGenerationArray, importKW: impArray, exportKW: expArray, solarGen: solarArray},
                solarProfile,
                thermalProfile: {
                    // Shared thermal series
                    chpLthwUtilisedKW: chpLthwUtilisedArray,
                    modelledChpLthwKW: modelledChpLthwArray,

                    chpSteamKW: chpSteamArray,
                    boilerSteamKW: boilerSteamArray,

                    // Optional thermal series
                    combiSteamKW: combiSteamArrayKW,

                    boiler1SteamKW: boiler1SteamArrayKW,
                    boiler2SteamKW: boiler2SteamArrayKW,
                    boiler3SteamKW: boiler3SteamArrayKW,

                    chpLthwToDACKW: chpLthwToDACArrayKW,

                    ashpHeatKW: ashpHeatArrayKW,
                    wshpHeatKW: wshpHeatArrayKW,
                    outsideAirTemperature: outsideAirTemperatureArray
                },
                steamProfile,
                heatPumpProfile,
                batteryProfile
            };
        }
    }

    const chartDefaults =
        getDashboardChartDefaults();

        const profileUnit =
            !shouldShowIntervalPoints() &&
            state.profileAggregation === 'total'
                ? 'kWh'
                : 'kW';

        const profileValueType =
            profileUnit === 'kWh'
                ? 'Energy'
                : 'Power';

        const outsideAirLabel =
            shouldShowIntervalPoints()
                ? 'Outside Air Temperature'
                : 'Average Outside Air Temperature';

        const thermalColours = {
            chpLthw: '#5f31cc',
            chpLthwToDAC: '#fc133a',

            chpSteam: '#8d4ea7',
            combiSteam: '#34d399',

            boiler1Steam: '#ff951b',
            boiler2Steam: '#fdcd51',
            boiler3Steam: '#ee8f9f',
            firedBoilerSteam: '#df8593',

            ashp: '#2926ce',
            ashp1: '#2f5ad1',
            ashp2: '#7b7deb',
            wshp: '#0ea5e9'
        };

        const electricalColours = {
            chpGeneration: '#818cf8',
            importedElectricity: '#fbbf24',
            exportedElectricity: '#fb7185',
            solarGeneration: '#34d399'
        };

    // Chart 1: Electrical Profile
    const elecCtx = document.getElementById('dbElecProfileChart');
    if (elecCtx) {
        const elecDatasets = [
        {
            label: 'CHP Generated Electricity',
            data: cd.electricalProfile.generationKW,
            backgroundColor: electricalColours.chpGeneration
        },
        {
            label: 'Imported Electricity',
            data: cd.electricalProfile.importKW,
            backgroundColor: electricalColours.importedElectricity
        },
        {
            label: 'Exported Electricity',
            data: cd.electricalProfile.exportKW,
            backgroundColor: electricalColours.exportedElectricity
        }
    ];
        if (
            Array.isArray(
                cd.electricalProfile.solarGen
            ) &&
            cd.electricalProfile.solarGen.some(value =>
                Number.isFinite(value)
            )
        ) {
            elecDatasets.push({
                label: 'Solar Generation',
                data: cd.electricalProfile.solarGen,
                backgroundColor: electricalColours.solarGeneration
            });
        }
        const electricalAxisMin =
            getPaddedAxisMinimum(
                cd.electricalProfile.exportKW || []
            );

        dbElecProfileChart = new Chart(elecCtx, {
            type: 'bar',
            data: {
                labels,
                datasets: elecDatasets
            },
            options: {
                ...chartDefaults,
                scales: {
                    ...chartDefaults.scales,
                    x: {
                        ...chartDefaults.scales.x,
                        stacked: true
                    }, 
                    y: {
                        ...chartDefaults.scales.y,
                        stacked: true,
                        min: electricalAxisMin,
                        title: {
                            display: true,
                            text:
                                `Electrical ${profileValueType} (${profileUnit})`,
                            color: '#64748b'
                        }
                    }
                }
            }
        });
        registerChart(
            'dbElecProfileChart',
            dbElecProfileChart,
            `Electrical ${profileValueType} (${profileUnit})`
        );
    }

    // Chart 2: CHP Generated Electricity
    const chpGenerationCtx =
        document.getElementById(
            'dbChpGenerationChart'
        );

    if (
        chpGenerationCtx &&
        cd?.electricalProfile
    ) {
        const actualGeneration =
            cd.electricalProfile
                .generationKW;

        const hasActualGeneration =
            Array.isArray(actualGeneration) &&
            actualGeneration.some(value =>
                Number.isFinite(value)
            );

        if (hasActualGeneration) {
            const generationDatasets = [
                {
                    label:
                        'Actual CHP Generated Electricity',

                    data:
                        actualGeneration,

                    type: 'bar',

                    backgroundColor:
                        electricalColours.chpGeneration,

                    borderWidth: 0,
                    order: 1
                }
            ];

            const modelledGeneration =
                cd.electricalProfile
                    .modelledChpGenerationKW;

            const hasModelledGeneration =
                Array.isArray(
                    modelledGeneration
                ) &&
                modelledGeneration.some(value =>
                    Number.isFinite(value)
                );

            if (hasModelledGeneration) {
                generationDatasets.push({
                    label:
                        'Modelled CHP Generated Electricity',

                    data:
                        modelledGeneration,

                    type: 'line',

                    borderColor:
                        '#f8fafc',

                    backgroundColor:
                        'transparent',

                    borderWidth: 2,
                    borderDash: [5, 4],

                    pointRadius:
                        state.timeRange === '24h'
                            ? 2
                            : 0,

                    tension: 0.3,
                    fill: false,
                    spanGaps: false,
                    order: 0
                });
            }

            dbChpGenerationChart =
                new Chart(
                    chpGenerationCtx,
                    {
                        type: 'bar',

                        data: {
                            labels,
                            datasets:
                                generationDatasets
                        },

                        options: {
                            ...chartDefaults,

                            scales: {
                                ...chartDefaults.scales,

                                x: {
                                    ...chartDefaults
                                        .scales.x,

                                    stacked: false
                                },

                                y: {
                                    ...chartDefaults
                                        .scales.y,

                                    beginAtZero: true,

                                    title: {
                                        display: true,

                                        text:
                                            `CHP Generated Electricity ` +
                                            `${profileValueType} ` +
                                            `(${profileUnit})`,

                                        color: '#64748b'
                                    }
                                }
                            }
                        }
                    }
                );

            registerChart(
                'dbChpGenerationChart',
                dbChpGenerationChart,
                `CHP Generated Electricity ` +
                    `(${profileUnit})`
            );
        } else {
            renderNoDataCharts(
                ['dbChpGenerationChart'],
                site
            );
        }
    }

    // Chart 3: CHP Run Time
    const chpRunTimeCtx =
        document.getElementById(
            'dbChpRunTimeChart'
        );

    if (chpRunTimeCtx && site) {
        const periodRows =
            getFilteredRows(site.hourly || []);

        const rowsByDate = {};

        periodRows.forEach(row => {
            if (!rowsByDate[row.date]) {
                rowsByDate[row.date] = [];
            }

            rowsByDate[row.date].push(row);
        });

        const validDates =
            Object.keys(rowsByDate)
                .filter(date =>
                    state.timeRange === '24h' ||
                    hasEnoughDailyReadings(
                        rowsByDate[date]
                    )
                );

        const validRows =
            validDates.flatMap(date =>
                rowsByDate[date]
            );

        const runHourValues =
            validRows
                .map(row =>
                    row.operationalMetrics
                        ?.chpRunHours
                )
                .filter(value =>
                    Number.isFinite(value)
                );

        if (runHourValues.length > 0) {
            const runningHours =
                runHourValues.reduce(
                    (total, value) =>
                        total + value,
                    0
                );

            const coveredHours =
                state.timeRange === '24h'
                    ? validRows.length / 2
                    : validDates.length * 24;

            const notRunningHours =
                Math.max(
                    0,
                    coveredHours - runningHours
                );

            const totalHours =
                runningHours +
                notRunningHours;

            const runningPercentage =
                totalHours > 0
                    ? runningHours /
                    totalHours *
                    100
                    : 0;

            const notRunningPercentage =
                totalHours > 0
                    ? notRunningHours /
                    totalHours *
                    100
                    : 0;

            const runTimeColours = {
                running: '#37a79d',
                notRunning: '#d37013'
            };

            dbChpRunTimeChart =
                new Chart(chpRunTimeCtx, {
                    type: 'doughnut',

                    data: {
                        labels: [
                            'Running',
                            'Not Running'
                        ],

                        datasets: [{
                            data: [
                                runningHours,
                                notRunningHours
                            ],

                            backgroundColor: [
                                runTimeColours.running,
                                runTimeColours.notRunning
                            ],

                            borderColor:
                                'rgba(15, 23, 42, 0.9)',

                            borderWidth: 2
                        }]
                    },

                    options: {
                        responsive: true,
                        maintainAspectRatio: false,
                        cutout: '65%',

                        plugins: {
                            legend: {
                                display: false
                            },

                            tooltip: {
                                callbacks: {
                                    label(context) {
                                        const percentage =
                                            totalHours > 0
                                                ? (
                                                    context.raw /
                                                    totalHours *
                                                    100
                                                ).toFixed(1)
                                                : '0.0';

                                        return (
                                            `${context.label}: ` +
                                            `${context.raw.toLocaleString(
                                                'en-GB',
                                                {
                                                    maximumFractionDigits: 1
                                                }
                                            )} hours ` +
                                            `(${percentage}%)`
                                        );
                                    }
                                }
                            }
                        }
                    }
                });

            const detailsContainer =
                document.getElementById(
                    'dbChpRunTimeDetails'
                );

            if (detailsContainer) {
                const formatHours = value =>
                    value.toLocaleString(
                        'en-GB',
                        {
                            maximumFractionDigits: 1
                        }
                    );

                detailsContainer.innerHTML = `
                    <div style="
                        display: grid;
                        grid-template-columns:
                            10px minmax(0, 1fr) auto;
                        gap: 0.5rem;
                        align-items: center;
                    ">
                        <span style="
                            width: 10px;
                            height: 10px;
                            border-radius: 3px;
                            background:
                                ${runTimeColours.running};
                        "></span>

                        <span style="
                            color: #cbd5e1;
                            font-size: 0.82rem;
                        ">
                            Running
                        </span>

                        <strong style="
                            color: #f8fafc;
                            font-size: 0.88rem;
                            white-space: nowrap;
                        ">
                            ${formatHours(
                                runningHours
                            )} hrs
                            (${runningPercentage.toFixed(1)}%)
                        </strong>
                    </div>

                    <div style="
                        display: grid;
                        grid-template-columns:
                            10px minmax(0, 1fr) auto;
                        gap: 0.5rem;
                        align-items: center;
                    ">
                        <span style="
                            width: 10px;
                            height: 10px;
                            border-radius: 3px;
                            background:
                                ${runTimeColours.notRunning};
                        "></span>

                        <span style="
                            color: #cbd5e1;
                            font-size: 0.82rem;
                        ">
                            Not Running
                        </span>

                        <strong style="
                            color: #f8fafc;
                            font-size: 0.88rem;
                            white-space: nowrap;
                        ">
                            ${formatHours(
                                notRunningHours
                            )} hrs
                            (${notRunningPercentage.toFixed(1)}%)
                        </strong>
                    </div>

                    <div style="
                        margin-top: 0.35rem;
                        padding-top: 0.65rem;
                        border-top:
                            1px solid
                            rgba(255,255,255,0.08);
                        display: flex;
                        justify-content: space-between;
                        gap: 0.75rem;
                    ">
                        <span style="
                            color: #94a3b8;
                            font-size: 0.82rem;
                        ">
                            Covered Period
                        </span>

                        <strong style="
                            color: #f8fafc;
                            font-size: 0.88rem;
                            white-space: nowrap;
                        ">
                            ${formatHours(
                                totalHours
                            )} hrs
                        </strong>
                    </div>
                `;
            }

            registerChart(
                'dbChpRunTimeChart',
                dbChpRunTimeChart,
                'CHP Run Time'
            );
        } else {
            renderNoDataCharts(
                ['dbChpRunTimeChart'],
                site
            );
        }
    }

    // Chart 4: Solar Profile
    const solarCtx =
        document.getElementById(
            'dbSolarProfileChart'
        );

    if (
        solarCtx &&
        Array.isArray(cd?.solarProfile) &&
        cd.solarProfile.length > 0
    ) {
        const solarColours = [
            'rgba(255, 150, 13, 0.8)',
            'rgba(105, 166, 20, 0.8)',
            'rgba(98, 232, 212, 0.8)',
            'rgba(142, 109, 244, 0.8)',
            'rgba(251, 113, 133, 0.80)',
            'rgba(68, 34, 238, 0.8)'
        ];

        const solarDatasets =
            cd.solarProfile
                .filter(series =>
                    Array.isArray(series.values) &&
                    series.values.some(value =>
                        Number.isFinite(value)
                    )
                )
                .map((series, index) => ({
                    label: series.label,
                    data: series.values,

                    backgroundColor:
                        solarColours[
                            index %
                            solarColours.length
                        ],

                    borderWidth: 0,
                    stack: 'solar'
                }));

        if (solarDatasets.length > 0) {
            dbSolarProfileChart =
                new Chart(solarCtx, {
                    type: 'bar',

                    data: {
                        labels,
                        datasets: solarDatasets
                    },

                    options: {
                        ...chartDefaults,

                        scales: {
                            ...chartDefaults.scales,

                            x: {
                                ...chartDefaults.scales.x,
                                stacked: true
                            },

                            y: {
                                ...chartDefaults.scales.y,
                                stacked: true,
                                beginAtZero: true,

                                title: {
                                    display: true,
                                    text:
                                        `Solar ${profileValueType} (${profileUnit})`,
                                    color: '#64748b'
                                }
                            }
                        }
                    }
                });

            registerChart(
                'dbSolarProfileChart',
                dbSolarProfileChart,
                `Solar ${profileValueType} (${profileUnit})`
            );
        }
    }

    // Chart 5: BESS Profile
    const batteryCtx =
        document.getElementById(
            'dbBatteryChart'
        );

    if (
        batteryCtx &&
        cd.batteryProfile
    ) {
        const batteryDatasets = [];

        const hasChargeValues =
            cd.batteryProfile
                .chargeValues
                .some(value =>
                    Number.isFinite(value)
                );

        const hasDischargeValues =
            cd.batteryProfile
                .dischargeValues
                .some(value =>
                    Number.isFinite(value)
                );

        const hasStateOfChargeValues =
            cd.batteryProfile
                .stateOfChargeValues
                .some(value =>
                    Number.isFinite(value)
                );

        if (hasChargeValues) {
            batteryDatasets.push({
                label: 'BESS Charging',
                data:
                    cd.batteryProfile
                        .chargeValues,
                type: 'bar',
                stack: 'battery',
                backgroundColor: '#3f661e',
                borderWidth: 0,
                yAxisID: 'y',
                order: 2,
            });
        }

        if (hasDischargeValues) {
            batteryDatasets.push({
                label: 'BESS Discharging',
                data:
                    cd.batteryProfile
                        .dischargeValues,
                type: 'bar',
                stack: 'battery',
                backgroundColor: '#8d2d2d',
                borderWidth: 0,
                yAxisID: 'y',
                order: 2,
            });
        }

        if (hasStateOfChargeValues) {
            batteryDatasets.push({
                label: 'State of Charge',
                data:
                    cd.batteryProfile
                        .stateOfChargeValues,
                type: 'line',
                borderColor: '#c09c0d',
                backgroundColor: 'transparent',
                pointRadius: 3,
                pointHoverRadius: 5,
                tension: 0.3,
                fill: false,
                spanGaps: false,
                yAxisID: 'stateOfChargeAxis',
                order: 1
            });
        }
        const batteryAxisMin =
            getPaddedAxisMinimum(
                cd.batteryProfile
                    .dischargeValues || []
            );

        if (batteryDatasets.length > 0) {
            dbBatteryChart =
                new Chart(batteryCtx, {
                    type: 'bar',

                    data: {
                        labels,
                        datasets:
                            batteryDatasets
                    },

                    options: {
                        ...chartDefaults,

                        scales: {
                            ...chartDefaults.scales,

                            x: {
                                ...chartDefaults.scales.x,
                                stacked: true
                            },

                           y: {
                            ...chartDefaults.scales.y,
                            stacked: true,
                            min: batteryAxisMin,

                            title: {
                                    display: true,
                                    text:
                                        `BESS ${profileValueType} (${profileUnit})`,
                                    color: '#64748b'
                                }
                            },

                            stateOfChargeAxis: {
                                position: 'right',
                                min: 0,
                                max: 100,

                                grid: {
                                    drawOnChartArea:
                                        false
                                },

                                ticks: {
                                    color: '#b7a96b9c'
                                },

                                title: {
                                    display: true,
                                    text:
                                        'State of Charge (%)',
                                    color: '#b7a96b9c',
                                }
                            }
                        }
                    }
                });

            registerChart(
                'dbBatteryChart',
                dbBatteryChart,
                `BESS ${profileValueType} (${profileUnit})`
            );
        } else {
            renderNoDataCharts(
                ['dbBatteryChart'],
                site
            );
        }
    }

    // Chart 6: Thermal Profile
    const thermCtx = document.getElementById('dbThermalProfileChart');
    if (thermCtx) {
        const hasValues = values =>
            Array.isArray(values) &&
            values.some(value =>
                Number.isFinite(value)
            );

        const thermalDatasets = [];

        if (hasValues(cd.thermalProfile.chpLthwUtilisedKW)) {
            thermalDatasets.push({
                label: 'CHP LTHW Utilised',
                data: cd.thermalProfile.chpLthwUtilisedKW,
                // CHP LTHW Utilised
                backgroundColor:
                    thermalColours.chpLthw,
            });
        }

        if (hasValues(cd.thermalProfile.chpLthwToDACKW)) {
            thermalDatasets.push({
                label: 'CHP LTHW to DAC',
                data: cd.thermalProfile.chpLthwToDACKW,
                // CHP LTHW to DAC
                backgroundColor:
                    thermalColours.chpLthwToDAC,

            });
        }

        if (hasValues(cd.thermalProfile.chpSteamKW)) {
            thermalDatasets.push({
                label: 'CHP Steam',
                data: cd.thermalProfile.chpSteamKW,
                // CHP Steam
                backgroundColor:
                    thermalColours.chpSteam,
            });
        }

        if (hasValues(cd.thermalProfile.combiSteamKW)) {
            thermalDatasets.push({
                label: 'Combi-Fired Steam',
                data: cd.thermalProfile.combiSteamKW,
                // Combi-Fired Steam
                backgroundColor:
                    thermalColours.combiSteam,
            });
        }

        if (
            hasValues(
                cd.thermalProfile.ashpHeatKW
            )
        ) {
            thermalDatasets.push({
                label: 'ASHP Heat',
                data:
                    cd.thermalProfile
                        .ashpHeatKW,
                // ASHP Heat
                backgroundColor:
                    thermalColours.ashp,
            });
        }

        if (
            hasValues(
                cd.thermalProfile.wshpHeatKW
            )
        ) {
            thermalDatasets.push({
                label: 'WSHP Heat',
                data:
                    cd.thermalProfile
                        .wshpHeatKW,
                // WSHP Heat
                backgroundColor:
                    thermalColours.wshp,
            });
        }

        const hasIndividualBoilers =
            hasValues(cd.thermalProfile.boiler1SteamKW) ||
            hasValues(cd.thermalProfile.boiler2SteamKW) ||
            hasValues(cd.thermalProfile.boiler3SteamKW);

        if (hasIndividualBoilers) {
            if (hasValues(cd.thermalProfile.boiler1SteamKW)) {
                thermalDatasets.push({
                    label: 'Boiler 1 Steam',
                    data: cd.thermalProfile.boiler1SteamKW,
                    // Boiler 1
                    backgroundColor:
                        thermalColours.boiler1Steam,
                });
            }

            if (hasValues(cd.thermalProfile.boiler2SteamKW)) {
                thermalDatasets.push({
                    label: 'Boiler 2 Steam',
                    data: cd.thermalProfile.boiler2SteamKW,
                    // Boiler 2
                    backgroundColor:
                        thermalColours.boiler2Steam,
                });
            }

            if (hasValues(cd.thermalProfile.boiler3SteamKW)) {
                thermalDatasets.push({
                    label: 'Boiler 3 Steam',
                    data: cd.thermalProfile.boiler3SteamKW,
                    // Boiler 3
                    backgroundColor:
                        thermalColours.boiler3Steam,
                });
            }
        } else if (hasValues(cd.thermalProfile.boilerSteamKW)) {
            thermalDatasets.push({
                label: 'Fired Boiler Steam',
                data: cd.thermalProfile.boilerSteamKW,
                // Fired Boiler Steam
                backgroundColor:
                    thermalColours.firedBoilerSteam,

            });
        }

        const hasOutsideAirTemperature =
            hasValues(
                cd.thermalProfile.outsideAirTemperature
            );

        if (hasOutsideAirTemperature) {
            thermalDatasets.push({
                label: outsideAirLabel,
                data:
                    cd.thermalProfile
                        .outsideAirTemperature,
                type: 'line',
                borderColor: '#c6f79e',
                backgroundColor:
                    'rgba(198, 247, 158, 0.1)',
                tension: 0.3,
                fill: false,
                yAxisID: 'temperatureAxis',
                order: -1
            });
        }

        const thermalAxisMin =
            getPaddedAxisMinimum(
                thermalDatasets
                    .filter(dataset =>
                        dataset.yAxisID !== 'temperatureAxis'
                    )
                    .flatMap(dataset =>
                        dataset.data || []
                    )
            );

        dbThermalProfileChart = new Chart(thermCtx, {
            type: 'bar',
            data: {
                labels,
                datasets: thermalDatasets
            },
            options: {
                ...chartDefaults,
                scales: {
                    ...chartDefaults.scales,

                    x: {
                        ...chartDefaults.scales.x,
                        stacked: true
                    },

                    y: {
                        ...chartDefaults.scales.y,
                        stacked: true,
                        min: thermalAxisMin,
                        title: {
                            display: true,
                            text: `Thermal ${profileValueType} (${profileUnit})`,
                            color: '#64748b'
                        }
                    },

                    ...(hasOutsideAirTemperature
                        ? {
                            temperatureAxis: {
                                position: 'right',
                                grid: {
                                    drawOnChartArea: false
                                },
                                ticks: {
                                    color: '#b0bba4bd'
                                },
                                title: {
                                    display: true,
                                    text: 'Outside Air Temperature (°C)',
                                    color: '#b0bba4bd'
                                }
                            }
                        }
                        : {})
                }
            }
        });

        registerChart(
            'dbThermalProfileChart',
            dbThermalProfileChart,
            `Thermal ${profileValueType} (${profileUnit})`
        );
    }

    // Chart 7: Steam
    const steamCtx = document.getElementById('dbSteamChart');
        if (steamCtx) {
    
            const steamDatasets =
                (cd.steamProfile || [])
                    .filter(series =>
                        Array.isArray(series.values) &&
                        series.values.some(value =>
                            Number.isFinite(value)
                        )
                    )
                    .map((series) => ({
                        label: series.label,
                        data: series.values,

                        backgroundColor:
                            thermalColours[series.key] ||
                            '#94a3b8',

                        borderWidth: 0,
                        stack: 'steam'
                    }));

        dbSteamChart = new Chart(steamCtx, {
            type: 'bar',
            data: { labels, datasets: steamDatasets },
            options: {
                    ...chartDefaults,

                    scales: {
                    ...chartDefaults.scales,

                    x: {
                        ...chartDefaults.scales.x,
                        stacked: true
                    },

                    y: {
                        ...chartDefaults.scales.y,
                        stacked: true,
                        beginAtZero: true,

                        title: {
                            display: true,
                            text:`Steam ${profileValueType} (${profileUnit})`,
                            color: '#64748b'
                        }
                    }
                }
            }
        });
        registerChart(
            'dbSteamChart',
            dbSteamChart,
            `Detailed Steam ${profileValueType} (${profileUnit})`
        );
    }

    // Chart 8: Heat Pump Profile
    const heatPumpCtx =
        document.getElementById(
            'dbHeatPumpChart'
        );

    if (
        heatPumpCtx &&
        Array.isArray(cd.heatPumpProfile)
    ) {
    
        const heatPumpDatasets =
            (cd.heatPumpProfile || [])
                .filter(series =>
                    Array.isArray(series.heatValues) &&
                    series.heatValues.some(value =>
                        Number.isFinite(value)
                    )
                )
                .map((series) => ({
                    label:
                        `${series.label} Heat Output`,

                    data:
                        series.heatValues,

                    type: 'line',

                    borderColor:
                        thermalColours[series.key] ||
                        '#94a3b8',

                    backgroundColor:
                        'transparent',

                    tension: 0.3,
                    fill: false,
                    spanGaps: false,
                    yAxisID: 'y'
                }));

        if (heatPumpDatasets.length > 0) {
            dbHeatPumpChart =
                new Chart(heatPumpCtx, {
                    type: 'line',

                    data: {
                        labels,
                        datasets:
                            heatPumpDatasets
                    },

                    options: {
                        ...chartDefaults,

                        scales: {
                            ...chartDefaults.scales,

                            x: {
                                ...chartDefaults.scales.x,
                                stacked: false
                            },

                            y: {
                                ...chartDefaults.scales.y,
                                beginAtZero: true,

                                title: {
                                    display: true,
                                    text: `Heat Pump ${profileValueType} (${profileUnit})`,
                                    color: '#64748b'
                                }
                            }
                        }
                    }
                });

            registerChart(
                'dbHeatPumpChart',
                dbHeatPumpChart,
                `Heat Pump ${profileValueType} (${profileUnit})`
            );
        } else {
            renderNoDataCharts(
                ['dbHeatPumpChart'],
                site
            );
        }
    }

    // Chart 9: LTHW Utilisation
    const lthwCtx =
        document.getElementById(
            'dbLthwChart'
        );

    if (
        lthwCtx &&
        cd.thermalProfile
    ) {
        const lthwDatasets = [
            {
                label: 'Actual LTHW Utilised',
                data:
                    cd.thermalProfile
                        .chpLthwUtilisedKW,
                type: 'bar',
                backgroundColor:
                    thermalColours.chpLthw,
                borderWidth: 0,
                order: 1
            }
        ];

        const modelledValues =
            cd.thermalProfile
                .modelledChpLthwKW;

        const hasModelledValues =
            Array.isArray(modelledValues) &&
            modelledValues.some(value =>
                Number.isFinite(value)
            );

        if (hasModelledValues) {
            lthwDatasets.push({
                label: 'Modelled LTHW Utilised',
                data: modelledValues,
                type: 'line',
                borderColor: '#f8fafc',
                backgroundColor: 'transparent',
                borderWidth: 2,
                borderDash: [5, 4],
                pointRadius:
                    state.timeRange === '24h'
                        ? 2
                        : 0,
                tension: 0.3,
                fill: false,
                order: 0
            });
        }

        dbLthwChart =
            new Chart(lthwCtx, {
                type: 'bar',

                data: {
                    labels,
                    datasets: lthwDatasets
                },

                options: {
                    ...chartDefaults,

                    scales: {
                        ...chartDefaults.scales,

                        x: {
                            ...chartDefaults.scales.x,
                            stacked: false
                        },

                        y: {
                            ...chartDefaults.scales.y,
                            beginAtZero: true,

                            title: {
                                display: true,
                                text: `LTHW ${profileValueType} (${profileUnit})`,
                                color: '#64748b'
                            }
                        }
                    }
                }
            });

        registerChart(
            'dbLthwChart',
            dbLthwChart,
            `LTHW Utilisation (${profileUnit})`
        );
    }

    // Chart 10: LTHW Utilised vs Rejected
    const lthwSplitCtx =
        document.getElementById(
            'dbLthwSplitChart'
        );

    if (lthwSplitCtx && site) {
        const periodRows =
    getFilteredRows(site.hourly || []);

const rowsByDate = {};

periodRows.forEach(row => {
    if (!rowsByDate[row.date]) {
        rowsByDate[row.date] = [];
    }

    rowsByDate[row.date].push(row);
});

const validRows =
    state.timeRange === '24h'
        ? periodRows
            : Object.values(rowsByDate)
                .filter(rows =>
                    hasEnoughDailyReadings(rows)
                )
                .flat();

    const validDayCount =
        state.timeRange === '24h'
            ? 1
            : Object.values(rowsByDate)
                .filter(rows =>
                    hasEnoughDailyReadings(rows)
                )
                .length;

    let utilisedKWh = 0;
    let rejectedKWh = 0;

    let hasUtilisedData = false;
    let hasRejectedData = false;

    validRows.forEach(row => {
        const metrics =
            row.operationalMetrics;

        if (!metrics) {
            return;
        }

        if (
            Number.isFinite(
                metrics.chpLthwUtilised
            )
        ) {
            utilisedKWh +=
                metrics.chpLthwUtilised;

            hasUtilisedData = true;
        }

        if (
            Number.isFinite(
                metrics.chpLthwRejected
            )
        ) {
            rejectedKWh +=
                metrics.chpLthwRejected;

            hasRejectedData = true;
        }
    });

    const showDailyAverage =
        state.timeRange !== '24h' &&
        state.profileAggregation === 'average';

    if (
        showDailyAverage &&
        validDayCount > 0
    ) {
        utilisedKWh /= validDayCount;
        rejectedKWh /= validDayCount;
    }

    const splitEnergyUnit =
        showDailyAverage
            ? 'kWh/day'
            : 'kWh';

    const generatedLabel =
        showDailyAverage
            ? 'Average Daily CHP LTHW Generated'
            : 'Total CHP LTHW Generated';

        if (
            hasUtilisedData &&
            hasRejectedData &&
            utilisedKWh + rejectedKWh > 0
        ) {
            dbLthwSplitChart =
                new Chart(lthwSplitCtx, {
                    type: 'doughnut',

                    data: {
                        labels: [
                            'CHP LTHW Utilised',
                            'CHP LTHW Rejected / to DAC'
                        ],

                        datasets: [{
                            data: [
                                utilisedKWh,
                                rejectedKWh
                            ],

                            backgroundColor: [
                                thermalColours.chpLthw,
                                thermalColours.chpLthwToDAC
                            ],

                            borderColor:
                                'rgba(15, 23, 42, 0.9)',

                            borderWidth: 2
                        }]
                    },

                    options: {
                        responsive: true,
                        maintainAspectRatio: false,
                        cutout: '65%',

                        plugins: {
                            legend: {
                                display: false
                            },

                            tooltip: {
                                callbacks: {
                                    label(context) {
                                        const total =
                                            context.dataset.data
                                                .reduce(
                                                    (sum, value) =>
                                                        sum + value,
                                                    0
                                                );

                                        const value =
                                            context.raw;

                                        const percentage =
                                            total > 0
                                                ? (
                                                    value /
                                                    total *
                                                    100
                                                ).toFixed(1)
                                                : '0.0';

                                        return (
                                            `${context.label}: ` +
                                            `${value.toLocaleString(
                                                'en-GB',
                                                {
                                                    maximumFractionDigits: 1
                                                }
                                            )} ${splitEnergyUnit} ` +
                                            `(${percentage}%)`
                                        );
                                    }
                                }
                            }
                        }
                    }
                });

            const generatedKWh =
                utilisedKWh + rejectedKWh;

            const utilisationPercentage =
                generatedKWh > 0
                    ? utilisedKWh / generatedKWh * 100
                    : 0;

            const rejectedPercentage =
                generatedKWh > 0
                    ? rejectedKWh / generatedKWh * 100
                    : 0;

            const detailsContainer =
                document.getElementById(
                    'dbLthwSplitDetails'
                );

            if (detailsContainer) {
                const formatEnergy = value =>
                    value.toLocaleString(
                        'en-GB',
                        {
                            maximumFractionDigits: 1
                        }
                    );

                detailsContainer.innerHTML = `
                    <div style="
                        display: grid;
                        grid-template-columns: 12px 1fr auto;
                        gap: 0.65rem;
                        align-items: center;
                    ">
                        <span style="
                            width: 12px;
                            height: 12px;
                            border-radius: 3px;
                            background: ${thermalColours.chpLthw};
                        "></span>

                        <span style="color: #cbd5e1;">
                            CHP LTHW Utilised
                        </span>

                        <strong style="color: #f8fafc;">
                            ${formatEnergy(utilisedKWh)} ${splitEnergyUnit}
                            (${utilisationPercentage.toFixed(1)}%)
                        </strong>
                    </div>

                    <div style="
                        display: grid;
                        grid-template-columns: 12px 1fr auto;
                        gap: 0.65rem;
                        align-items: center;
                    ">
                        <span style="
                            width: 12px;
                            height: 12px;
                            border-radius: 3px;
                            background: ${thermalColours.chpLthwToDAC};
                        "></span>

                        <span style="color: #cbd5e1;">
                            CHP LTHW Rejected / to DAC
                        </span>

                        <strong style="color: #f8fafc;">
                            ${formatEnergy(rejectedKWh)} ${splitEnergyUnit}
                            (${rejectedPercentage.toFixed(1)}%)
                        </strong>
                    </div>

                    <div style="
                        margin-top: 0.4rem;
                        padding-top: 0.9rem;
                        border-top: 1px solid rgba(255,255,255,0.08);
                        display: flex;
                        justify-content: space-between;
                        gap: 1rem;
                    ">
                        <span style="color: #94a3b8;">
                            ${generatedLabel}
                        </span>

                        <strong style="color: #f8fafc;">
                            ${formatEnergy(generatedKWh)} ${splitEnergyUnit}
                        </strong>
                    </div>

                    <div style="
                        display: flex;
                        justify-content: space-between;
                        gap: 1rem;
                    ">
                        <span style="color: #94a3b8;">
                            LTHW Utilisation
                        </span>

                        <strong style="
                            color: ${thermalColours.chpLthw};
                            font-size: 1.1rem;
                        ">
                            ${utilisationPercentage.toFixed(1)}%
                        </strong>
                    </div>
                `;
            }

            registerChart(
                'dbLthwSplitChart',
                dbLthwSplitChart,
                'LTHW Utilised vs Rejected'
            );
        } else {
            renderNoDataCharts(
                ['dbLthwSplitChart'],
                site
            );
        }
    }
}

// --- Metric Calculation Engine ---
// Calculates summary statistics for one site over the active reporting range.
// Optimisation can replace the default potential-savings estimate.
// Uses filtered half-hourly telemetry to calculate:
// - actual gas and day/night electricity volumes
// - actual and contractual energy costs
// - CCL
// - carbon
// - expected energy
// - modelled savings/potential
function getSiteStats(site) {
    const periodRows = getFilteredRows(site.hourly);
    const cclElecRate = CONSTANTS.CCL_ELEC;
    const cclGasRate = CONSTANTS.CCL_GAS;
    // set up variables
    let elecDayVol = 0, elecNightVol = 0, gasVol = 0;
    let elecCost = 0, gasCost = 0;
    let totalExpectedGas = 0, totalExpectedElec = 0, totalContractualCost = 0;

    periodRows.forEach(h => {
        totalExpectedGas += h.expectedGas || 0;
        totalExpectedElec += h.expectedElec || 0;
        gasVol += h.actualGas;

        const gasPrice = (site.metrics ? (state.actualTariffs ? site.metrics.actualPriceGas : site.metrics.contractualPriceGas) : CONSTANTS.DEFAULT_PRICE_GAS) || CONSTANTS.DEFAULT_PRICE_GAS;
        const elecPrice = (site.metrics ? (state.actualTariffs ? site.metrics.actualPriceElec : site.metrics.contractualPriceElec) : CONSTANTS.DEFAULT_PRICE_ELEC) || CONSTANTS.DEFAULT_PRICE_ELEC;
        
        let ePrice = elecPrice;
        if (h.time) {
            const hour = parseInt(h.time.split(':')[0] || 0);
            // Night rate applies 00:00-07:59. (The old condition also tested
            // `hour >= 24`, which can never be true - hours are 0-23.)
            if (hour < 8) {
                elecNightVol += h.actualElec;
                ePrice = elecPrice * CONSTANTS.NIGHT_TARIFF_FACTOR; // 30% discount for night rate
            } else {
                elecDayVol += h.actualElec;
            }
        } else {
            elecDayVol += h.actualElec;
        }
        // X 1000 converts to kWh
        elecCost += (h.actualElec * 1000 * (ePrice + cclElecRate));
        gasCost += (h.actualGas * 1000 * (gasPrice + cclGasRate));
        
        // probably don't want contractual prices hardcoded?
        const contractualGasPrice = (site.metrics ? site.metrics.contractualPriceGas : 0.035) || 0.035;
        const contractualElecPrice = (site.metrics ? site.metrics.contractualPriceElec : 0.15) || 0.15;
        totalContractualCost += (h.expectedGas * 1000 * (contractualGasPrice + cclGasRate)) + (h.expectedElec * 1000 * (contractualElecPrice + cclElecRate));
    });

    const energyVal = gasVol + elecDayVol + elecNightVol;
    // Carbon factors now come from the site's own metrics, falling back to
    // the global constants. Previously these were hardcoded here while
    // site.metrics.carbonFactorGas/Elec were set in 6 places and read in 0.
    const cfGas = (site.metrics && site.metrics.carbonFactorGas) || CONSTANTS.CARBON_GAS;
    const cfElec = (site.metrics && site.metrics.carbonFactorElec) || CONSTANTS.CARBON_ELEC;
    const carbonVal = (gasVol * cfGas) + ((elecDayVol + elecNightVol) * cfElec);
    const costVal = elecCost + gasCost;
    const savingsVal = costVal * 0.12; // hardcoded assumption
    let potentialVal = costVal * 0.08; // hardcoded assumption
    
    // Override with optimized savings if active
    if (site.name !== 'all' && (state.liveModel || state.actualTariffs) && state.optParams) {
        const opt = runSiteOptimization(site, state.optParams);
        potentialVal = opt.totalSavings;
    }
    let deductionsVal = 0;
    let deductionPoints = 0;
    let deductionIncidents = [];

    // =================================================================
    // Availability deductions.
    //
    // These figures are SIMULATED. They used to be hardcoded for
    // Cheltenham - a site flagged isMock: false - so invented incident
    // logs ("Boiler 2 Trip - Sensor Failure", etc.) rendered in the
    // deductions deep-dive and portfolio table with no simulated marker.
    //
    // They are now generated only for synthetic sites, and every
    // incident carries `simulated: true` so the UI can label it.
    // When real deduction data arrives, read it here instead.
    // =================================================================
    if (isSyntheticSite(site.name)) {
        // Deterministic simulation based on site name hash so it remains stable on reload
        const hash = site.name.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0);
        const pointMultiplier = (hash % 3) + 1; // 1, 2, or 3
        
        if (pointMultiplier === 1) {
            deductionPoints = 10;
            deductionsVal = 1600;
            deductionIncidents = [
                { date: '08/04/2026', time: '11:00', reason: 'BMS Connection Outage', points: 5, cost: 800, simulated: true },
                { date: '22/04/2026', time: '16:45', reason: 'Auxiliary Water Pump Air Lock', points: 5, cost: 800, simulated: true }
            ];
        } else if (pointMultiplier === 2) {
            deductionPoints = 15;
            deductionsVal = 2450;
            deductionIncidents = [
                { date: '05/04/2026', time: '03:30', reason: 'Grid Voltage Fluctuation Trip', points: 5, cost: 810, simulated: true },
                { date: '19/04/2026', time: '13:15', reason: 'Boiler 1 Forced Shutdown - Inspection', points: 10, cost: 1640, simulated: true }
            ];
        } else {
            deductionPoints = 20;
            deductionsVal = 3280;
            deductionIncidents = [
                { date: '10/04/2026', time: '08:00', reason: 'Gas Valve Regulator Failure', points: 10, cost: 1630, simulated: true },
                { date: '24/04/2026', time: '20:10', reason: 'ASHP Controller Communication Loss', points: 10, cost: 1650, simulated: true }
            ];
        }
    }

    return { 
        energyVal, carbonVal, costVal, savingsVal, deductionsVal, deductionPoints, deductionIncidents, potentialVal, 
        rows: periodRows,
        gasVol,
        elecDayVol,
        elecNightVol,
        elecCost,
        gasCost,
        totalCCL_Elec: (elecDayVol + elecNightVol) * 1000 * cclElecRate,
        totalCCL_Gas: gasVol * 1000 * cclGasRate,
        expGas: totalExpectedGas,
        expElec: totalExpectedElec,
        actualCost: costVal,
        contractualCost: totalContractualCost
    };
}

function renderMetrics(filteredData) {
    let aggEnergy = 0, aggCarbon = 0, aggCost = 0, aggSavings = 0, aggDeductions = 0, aggPotential = 0, aggPoints = 0, aggExpectedGas = 0, aggExpectedElec = 0;

    filteredData.forEach(site => {
        const stats = getSiteStats(site);
        aggEnergy += stats.energyVal;
        aggCarbon += stats.carbonVal;
        aggCost += stats.costVal;
        aggSavings += stats.savingsVal;
        aggDeductions += stats.deductionsVal;
        aggPotential += stats.potentialVal;
        aggPoints += stats.deductionPoints;
        aggExpectedGas += stats.expGas;
        aggExpectedElec += stats.expElec;
    });

    document.getElementById('totalEnergyValue').textContent = `${(aggEnergy).toFixed(1)} MWh`;
    document.getElementById('totalCarbonValue').textContent = `${(aggCarbon).toFixed(1)} tCO2e`;
    document.getElementById('totalCostValue').textContent = `£${(aggCost / 1000).toFixed(1)}k`;
    document.getElementById('savingsValue').textContent = `£${(aggPotential / 1000).toFixed(1)}k`;
    document.getElementById('deductionsValue').textContent = `£${(aggDeductions / 1000).toFixed(1)}k`;
    document.getElementById('deductionPoints').textContent = aggPoints;
    document.getElementById('avoidedCostsValue').textContent = `£${(aggSavings / 1000).toFixed(1)}k`;

    // Difference calculations (compared to expected/budget)
    const energyDiffEl = document.getElementById('energyDiff');
    const expectedEnergy = aggExpectedGas + aggExpectedElec;
    const energyVar = (
        (aggEnergy / (expectedEnergy || 1)) - 1
    ) * 100;
    energyDiffEl.innerHTML = `<span class="${energyVar > 0 ? 'diff-up' : 'diff-down'}">${energyVar > 0 ? '+' : ''}${energyVar.toFixed(1)}%</span> vs Expected`;
}

// Builds the 48 expected half-hour positions for the rolling
// Yesterday window ending at the dashboard's "as of" time.
//
// These are axis positions only. A position with no matching telemetry
// will be plotted as null rather than being filled with invented data.
function get24HourAxis() {
    // Same end time as getFilteredRows(), so the axis, the filtered rows
    // and the coverage subtitle always describe the same window.
    const endTime = get24HourEndTime(getVisibleTelemetry())

    if (!endTime) return [];

    const axis = [];

    for (let p = CONSTANTS.PERIODS_PER_DAY - 1; p >= 0; p--) {
        const pointTime = new Date(endTime);

        pointTime.setMinutes(
            pointTime.getMinutes() - (p * 30)
        );

        const date = toISODateLocal(pointTime);

        const time =
            `${String(pointTime.getHours()).padStart(2, '0')}:` +
            `${String(pointTime.getMinutes()).padStart(2, '0')}`;

        axis.push({
            key: `${date} ${time}`,
            label: time
        });
    }

    return axis;
}

function getTimeAxisTitle() {
    if (shouldShowIntervalPoints()) {
        return getActiveDateRange().custom
            ? 'Date and Time'
            : 'Time (hours)';
    }

    return 'Date (days)';
}

function handleSort(column) {
    if (state.sortCol === column) {
        state.sortDir = state.sortDir === 'asc' ? 'desc' : 'asc';
    } else {
        state.sortCol = column;
        state.sortDir = 'desc'; // Default to desc for new column
    }
    renderTable();
}

function renderTable() {
    const tbody = document.getElementById('tableBody');
    tbody.innerHTML = '';
    const priorityBadge = document.getElementById('priorityBadge');

    // Clear all sort indicators
    ['name', 'actual', 'exp', 'varPct', 'carbon', 'contractualCost', 'actualCost', 'excusing', 'statusScore'].forEach(id => {
        const el = document.getElementById(`sort-${id}`);
        if (el) {
            el.innerHTML = '&nbsp;'; // Reserve space
            el.style.opacity = '0.2'; // Subtle placeholder
        }
    });

    // Update current sort indicator
    const currentIndicator = document.getElementById(`sort-${state.sortCol}`);
    if (currentIndicator) {
        currentIndicator.innerHTML = state.sortDir === 'asc' ? '↑' : '↓';
        currentIndicator.style.opacity = '1';
    }

    // Calculate metrics for each site.
    // Uses getSiteStats() so the table matches the KPI cards exactly
    // (same prices, CCL, night tariff and site carbon factors).
    const sitePerformance = state.data.map(site => {
        const stats = getSiteStats(site);

        const actual = stats.energyVal;
        const exp = stats.expGas + stats.expElec;
        const actualCost = stats.actualCost;
        const contractualCost = stats.contractualCost;
        const carbon = stats.carbonVal;

        // REVIEW: real sites have no independent expected/forecast data yet.
        // The CSV parser copies actual into expected, so variance and status
        // would always be ~100% and meaningless

        // need to fix in general how Christie and Cheltenham fake expected
        // data is used in the dashboard so this is a quick fix for now
        // since seeing some of the forecast/expected stuff visually
        // at least tells me it works as intended even if values wrong
        const siteConfig =
            getSiteConfig(site.name);

        const hasExpected =
            isSyntheticSite(site.name) ||
            siteConfig?.hasExpectedData === true;
        const varPct = hasExpected && exp > 0
            ? ((actual / exp) - 1) * 100
            : null;
        const statusScore = hasExpected && contractualCost > 0
            ? (actualCost / contractualCost) * 100
            : null;

        // Excusing causes come from the CEF report for the selected CEF month
        const monthData = state.cefData ? state.cefData[state.selectedCefMonth] : null;
        const cefSite = monthData ? monthData[site.name] : null;
        const excusing = cefSite ? (cefSite.ytdExcusing || 0) : 0;

        return { ...site, actual, exp, varPct, carbon, actualCost, contractualCost, excusing, statusScore, hasExpected };
    });

    // High priority = Amber or Red (status >= 97%). Sites with no status are excluded.
    const isHighPriority = s => s.statusScore !== null && s.statusScore >= 97;
    const highPriorityCount = sitePerformance.filter(isHighPriority).length;

    // Filter display sites if the high priority toggle is active
    let displaySites = [...sitePerformance];
    if (state.filterHighPriority) {
        displaySites = displaySites.filter(isHighPriority);
    }

    // Sort displaySites based on state.sortCol and state.sortDir
    displaySites.sort((a, b) => {
        let valA = a[state.sortCol];
        let valB = b[state.sortCol];

        // N/A values always go to the bottom
        if (valA === null && valB === null) return 0;
        if (valA === null) return 1;
        if (valB === null) return -1;

        if (typeof valA === 'string') {
            valA = valA.toLowerCase();
            valB = valB.toLowerCase();
        }
        if (valA < valB) return state.sortDir === 'asc' ? -1 : 1;
        if (valA > valB) return state.sortDir === 'asc' ? 1 : -1;
        return 0;
    });

    displaySites.forEach(site => {
        const row = document.createElement('tr');

        // Higher than 103% -> Red, 97% to 103% -> Amber, less than 97% -> Green.
        // N/A when the site has no independent expected data.
        const hasStatus = site.statusScore !== null;
        const statusClass = !hasStatus ? 'badge-glow-neutral'
            : site.statusScore > 103 ? 'badge-danger'
            : site.statusScore >= 97 ? 'badge-warning'
            : 'badge-success';
        const statusLabel = hasStatus ? site.statusScore.toFixed(1) + '%' : 'N/A';

        const statusTooltip = !hasStatus
            ? 'No independent expected data for this site yet, so status cannot be calculated.'
            : `Status Score: ${site.statusScore.toFixed(1)}% of expected costs occurred.<br>` +
              (site.statusScore > 103
                  ? "Critical: Cost exceeds 103% of expectation."
                  : site.statusScore >= 97
                      ? "Review: Cost is within expected variance (97% - 103%)."
                      : "Healthy: Cost is below 97% of expectation.");

        if (site.isMock) {
            row.style.background = 'rgba(79, 172, 254, 0.08)';
            row.style.borderLeft = '6px solid var(--primary)';
            row.setAttribute('data-tooltip', 'This site uses simulated (Mock) data');
        }

        const noForecast = '<span class="text-muted">No forecast</span>';
        const varCell = site.varPct === null
            ? '<td class="text-muted">N/A</td>'
            : `<td class="${site.varPct > 0 ? 'diff-up' : 'diff-down'}">${site.varPct > 0 ? '+' : ''}${site.varPct.toFixed(1)}%</td>`;

        row.innerHTML = `
            <td>${site.name} ${site.isMock ? '<span style="display: inline-flex; align-items: center; justify-content: center; width: 16px; height: 16px; border-radius: 50%; background: #fbbf24; color: #1e3a8a; -webkit-text-fill-color: #1e3a8a; font-size: 10px; font-weight: 800; margin-left: 0.5rem; vertical-align: middle; position: relative; top: -1px; box-shadow: 0 0 4px rgba(251, 191, 36, 0.5);" title="Dummy / Simulated Data">D</span>' : ''}</td>
            <td>${site.actual.toFixed(1)}</td>
            <td ${site.hasExpected ? '' : 'data-tooltip="No independent expected/forecast data for this site yet."'}>${site.hasExpected ? site.exp.toFixed(1) : noForecast}</td>
            ${varCell}
            <td>${site.carbon.toFixed(1)}</td>
            <td ${site.hasExpected ? '' : 'data-tooltip="No contractual baseline for this site yet."'}>${site.hasExpected ? '£' + (site.contractualCost / 1000).toFixed(1) + 'k' : noForecast}</td>
            <td>£${(site.actualCost / 1000).toFixed(1)}k</td>
            <td data-tooltip="Year-to-Date Excusing Causes: £${Math.round(site.excusing).toLocaleString()}">${site.excusing === 0 ? '£0' : '£' + (site.excusing / 1000).toFixed(1) + 'k'}</td>
            <td data-tooltip="${statusTooltip}"><span class="badge ${statusClass}">${statusLabel}</span></td>
        `;

        // Add click listener for deep dive
        row.style.cursor = 'pointer';
        row.classList.add('clickable-row');
        row.addEventListener('click', async () => {
            state.selectedSite = site.name;
            document.getElementById('siteSelect').value = site.name;
            await loadSiteCSV(site.name, { exposeRawData: true });
            if (state.selectedSite !== site.name) return;
            updateDashboard();
            saveState();
            window.scrollTo({ top: 0, behavior: 'smooth' });
        });

        tbody.appendChild(row);
    });

    // Explain why real sites show "No forecast" / N/A
    let tableNote = document.getElementById('tableForecastNote');
    if (!tableNote) {
        tableNote = document.createElement('p');
        tableNote.id = 'tableForecastNote';
        tableNote.className = 'text-muted';
        tableNote.style.cssText = 'font-size: 0.75rem; margin-top: 0.75rem;';
        tbody.closest('table').insertAdjacentElement('afterend', tableNote);
    }
    const noForecastSites = sitePerformance.filter(s => !s.hasExpected).map(s => s.name);
    tableNote.textContent = noForecastSites.length
        ? `Expected, Contractual Cost, Variance and Status are not available for ${noForecastSites.join(', ')}: no forecast data is loaded for these sites yet. Mock [D] sites use simulated expected values.`
        : '';

    // Update Priority Badge
    if (priorityBadge) {
        priorityBadge.textContent = `High Priority: ${highPriorityCount} Sites`;
        priorityBadge.style.display = highPriorityCount > 0 ? 'inline-block' : 'none';

        if (state.filterHighPriority) {
            priorityBadge.style.background = "rgba(246, 211, 101, 0.8)";
            priorityBadge.style.color = "#1e293b";
            priorityBadge.style.boxShadow = "0 0 12px rgba(246, 211, 101, 0.6)";
            priorityBadge.style.border = "1px solid var(--warning)";
        } else {
            priorityBadge.style.background = "rgba(246, 211, 101, 0.2)";
            priorityBadge.style.color = "var(--warning)";
            priorityBadge.style.boxShadow = "none";
            priorityBadge.style.border = "none";
        }

        priorityBadge.setAttribute('data-tooltip', "Triage Tool: Flags sites requiring immediate attention (Red or Amber).<br>Click this badge to filter table to only show High Priority sites!");
    }
}

function toggleHighPriorityFilter() {
    state.filterHighPriority = !state.filterHighPriority;
    renderTable();
}

function setComparisonAggregation(mode) {
    if (
        mode !== 'total' &&
        mode !== 'average'
    ) {
        return;
    }

    state.profileAggregation = mode;

    renderCompareSitesPage();
    saveState();
}

// --- Utilities ---
function setProfileAggregation(mode) {
    if (
        mode !== 'total' &&
        mode !== 'average'
    ) {
        return;
    }

    state.profileAggregation = mode;

    updateDashboard();
    saveState();
}

function setTimeRange(range) {
    state.timeRange = range;

    const dStart =
        document.getElementById('dateStart');

    const dEnd =
        document.getElementById('dateEnd');

    if (dStart) {
        dStart.value = '';
    }

    if (dEnd) {
        dEnd.value = '';
    }

    updateDashboard();
    saveState();
}

function openCompareSites() {
    state.viewMode = 'compare';

    // Start with the site currently selected in normal site mode.
    if (
        state.selectedSite &&
        state.selectedSite !== 'all'
    ) {
        state.comparisonSites = [state.selectedSite];
    } else if (state.comparisonSites.length === 0) {
        state.comparisonSites = [DEFAULT_SITE];
    }

    showDashboardPage('compare');
    renderCompareSitesPage();
    saveState();

    window.scrollTo({
        top: 0,
        behavior: 'smooth'
    });
}

function getComparisonSiteData() {
    return state.comparisonSites
        .map(name => state.data.find(site => site.name === name))
        .filter(Boolean);
}

const COMPARISON_SITE_COLORS = [
    '#6366f1',
    '#f43f5e',
    '#10b981',
    '#f59e0b',
    '#8b5cf6',
    '#06b6d4',
    '#eab308',
    '#d946ef',
    '#ff7a00',
    '#14b8a6',
    '#ec4899',
    '#22c55e',
    '#3b82f6',
    '#f97316',
    '#a855f7',
    '#0ea5e9',
    '#84cc16',
    '#f472b6',
    '#fbbf24',
    '#4facfe'
];

function getComparisonSiteColor(site, fallbackIndex = 0) {
    const siteIndex = state.data.findIndex(
        item => item.name === site.name
    );

    const colorIndex =
        siteIndex >= 0
            ? siteIndex
            : fallbackIndex;

    return COMPARISON_SITE_COLORS[
        colorIndex % COMPARISON_SITE_COLORS.length
    ];
}

function getComparisonChartTitle(canvas) {
    const card = canvas.closest('.card, .table-container, .comparison-section');
    const label = card
        ? card.querySelector('.metric-label, .section-title, h2, h3')
        : null;

    if (label && label.textContent.trim()) {
        return label.textContent.trim();
    }
    return 'Comparison Chart';
}

function enableAllComparisonChartZoom() {
    const comparePage = document.getElementById('compareSitesPage');
    if (!comparePage || typeof Chart === 'undefined') return;

    comparePage.querySelectorAll('canvas').forEach(canvas => {
        canvas.style.cursor = 'zoom-in';
        canvas.title = 'Click to enlarge chart';

        // onclick replaces any earlier comparison-only handler, so each click
        // opens the modal once rather than accumulating duplicate listeners.
        canvas.onclick = () => {
            const chart = typeof Chart.getChart === 'function'
                ? Chart.getChart(canvas)
                : null;

            if (!chart) return;

            const title = getComparisonChartTitle(canvas);
            if (typeof registerChart === 'function') {
                registerChart(canvas.id, chart, title);
            }
            openZoomModal(canvas.id);
        };
    });
}

function renderComparisonFinancialSummary() {
    const container = document.getElementById(
        'comparisonFinancialSummaryCards'
    );

    const section = document.getElementById(
        'comparisonFinancialSummarySection'
    );

    if (!container || !section) {
        return;
    }

    const selectedSites = getComparisonSiteData();

    container.replaceChildren();

    const sitesWithFinancialData = selectedSites.filter(site =>
        site.dashboardData || site.financialMetrics
    );

    section.style.display =
        sitesWithFinancialData.length > 0
            ? 'block'
            : 'none';

    sitesWithFinancialData.forEach((site, index) => {
        const financialData =
            site.dashboardData ||
            site.financialMetrics;

        const colour = getComparisonSiteColor(site, index);

        const formatCurrency = value => {
            if (
                value === null ||
                value === undefined ||
                !Number.isFinite(Number(value))
            ) {
                return 'N/A';
            }

            const numericValue = Number(value);
            const sign = numericValue < 0 ? '-' : '+';

            return (
                `${sign}£` +
                Math.abs(numericValue).toLocaleString(
                    'en-GB',
                    {
                        minimumFractionDigits: 2,
                        maximumFractionDigits: 2
                    }
                )
            );
        };

        const valueColour = value => {
            if (
                value === null ||
                value === undefined ||
                !Number.isFinite(Number(value))
            ) {
                return 'var(--text-muted)';
            }

            return Number(value) < 0
                ? 'var(--danger)'
                : 'var(--success)';
        };

        const card = document.createElement('div');

        card.style.cssText = `
            background: rgba(30, 41, 59, 0.4);
            border: 1px solid var(--border);
            border-radius: 0.75rem;
            padding: 1.2rem;
            backdrop-filter: blur(12px);
        `;

        const title = document.createElement('h3');

        title.style.cssText = `
            font-size: 0.9rem;
            color: ${colour};
            margin-bottom: 1rem;
            text-transform: uppercase;
            letter-spacing: 0.05em;
            display: flex;
            align-items: center;
            gap: 0.5rem;
        `;

        const colourMarker = document.createElement('span');

        colourMarker.style.cssText = `
            display: inline-block;
            width: 8px;
            height: 8px;
            flex: 0 0 8px;
            border-radius: 50%;
            background: ${colour};
        `;

        const siteName = document.createElement('span');
        siteName.textContent = site.name;

        title.append(colourMarker, siteName);

        const values = document.createElement('div');

        values.style.cssText = `
            display: grid;
            grid-template-columns: 1fr 1fr;
            gap: 1rem;
        `;

        const addValue = (label, value) => {
            const block = document.createElement('div');

            const labelElement = document.createElement('p');
            labelElement.textContent = label;

            labelElement.style.cssText = `
                font-size: 0.65rem;
                color: var(--text-muted);
                text-transform: uppercase;
            `;

            const valueElement = document.createElement('p');
            valueElement.textContent = formatCurrency(value);

            valueElement.style.cssText = `
                font-size: 1.25rem;
                font-weight: 700;
                color: ${valueColour(value)};
            `;

            block.append(labelElement, valueElement);
            values.appendChild(block);
        };

        addValue(
            'Monthly Savings Var.',
            financialData.monthlySavingsVariance
        );

        addValue(
            'YTD Savings Var.',
            financialData.ytdSavingsVariance
        );

        card.append(title, values);
        container.appendChild(card);
    });
}

function renderComparisonKpiSummary() {
    const section = document.getElementById(
        'comparisonKpiSummarySection'
    );

    const head = document.getElementById(
        'comparisonKpiSummaryHead'
    );

    const body = document.getElementById(
        'comparisonKpiSummaryBody'
    );

    if (!section || !head || !body) {
        return;
    }

    const selectedSites = getComparisonSiteData();

    const sitesWithKpiData = selectedSites.filter(
        site => site.dashboardData
    );

    section.style.display =
        sitesWithKpiData.length > 0
            ? 'block'
            : 'none';

    head.replaceChildren();
    body.replaceChildren();

    if (sitesWithKpiData.length === 0) {
        return;
    }

    const headerRow = document.createElement('tr');

    const metricHeading = document.createElement('th');

    metricHeading.textContent = 'KPI Metric';

    metricHeading.style.cssText = `
        padding: 0.75rem;
        text-align: left;
        color: var(--text-muted);
        border-bottom: 1px solid rgba(255,255,255,0.1);
        min-width: 220px;
    `;

    headerRow.appendChild(metricHeading);

    sitesWithKpiData.forEach((site, index) => {
        const siteHeading = document.createElement('th');
        const colour = getComparisonSiteColor(site, index);

        siteHeading.textContent = site.name;

        siteHeading.style.cssText = `
            padding: 0.75rem;
            text-align: left;
            color: ${colour};
            border-bottom: 1px solid rgba(255,255,255,0.1);
            min-width: 180px;
        `;

        headerRow.appendChild(siteHeading);
    });

    head.appendChild(headerRow);

    const formatNumber = (value, decimals = 1) => {
        if (
            value === null ||
            value === undefined ||
            !Number.isFinite(Number(value))
        ) {
            return 'N/A';
        }

        return Number(value).toFixed(decimals);
    };

    const formatPercentage = value => {
        if (
            value === null ||
            value === undefined ||
            !Number.isFinite(Number(value))
        ) {
            return 'N/A';
        }

        return `${(Number(value) * 100).toFixed(1)}%`;
    };

    const kpis = [
        {
            label: 'CHP Run Hours',

            value: db => {
                const actual = formatNumber(
                    db.chpRunHrsActual,
                    0
                );

                const plan = formatNumber(
                    db.chpRunHrsPlan,
                    0
                );

                if (
                    actual === 'N/A' &&
                    plan === 'N/A'
                ) {
                    return 'N/A';
                }

                return `${actual} hrs / ${plan} plan`;
            }
        },
        {
            label: 'CHP Electrical Efficiency',

            value: db =>
                formatPercentage(db.chpElecEff)
        },
        {
            label: 'CHP Thermal Efficiency',

            value: db =>
                formatPercentage(db.chpThermalEff)
        },
        {
            label: 'CHP Electricity Generated',

            value: db => {
                const generation =
                    Number(db.chpElecGenerated);

                if (!Number.isFinite(generation)) {
                    return 'N/A';
                }

                return (
                    `${formatNumber(
                        generation / 1000,
                        1
                    )} MWh`
                );
            }
        },
        {
            label: 'CHP LTHW Generated',

            value: db => {
                const generation =
                    Number(db.chpLthwGenerated);

                if (!Number.isFinite(generation)) {
                    return 'N/A';
                }

                return (
                    `${formatNumber(
                        generation / 1000,
                        1
                    )} MWh`
                );
            }
        },
        {
            label: 'Average Hourly Generation',

            value: db => {
                const value = formatNumber(
                    db.avgHourlyGen,
                    1
                );

                return value === 'N/A'
                    ? 'N/A'
                    : `${value} kW`;
            }
        }
    ];

    kpis.forEach(kpi => {
        const row = document.createElement('tr');

        const labelCell = document.createElement('td');

        labelCell.textContent = kpi.label;

        labelCell.style.cssText = `
            padding: 0.75rem;
            font-weight: 600;
            color: white;
            border-bottom: 1px solid rgba(255,255,255,0.03);
        `;

        row.appendChild(labelCell);

        sitesWithKpiData.forEach(site => {
            const valueCell =
                document.createElement('td');

            valueCell.textContent = kpi.value(
                site.dashboardData
            );

            valueCell.style.cssText = `
                padding: 0.75rem;
                color: white;
                border-bottom:
                    1px solid rgba(255,255,255,0.03);
                font-variant-numeric: tabular-nums;
            `;

            row.appendChild(valueCell);
        });

        body.appendChild(row);
    });
}

function renderCompareSitesPage() {
    const selectedSites = getComparisonSiteData();
    const chips = document.getElementById('comparisonSiteChips');
    const select = document.getElementById('comparisonSiteSelect');
    const emptyState = document.getElementById('comparisonEmptyState');
    const content = document.getElementById('comparisonContent');

    if (chips) {
        chips.replaceChildren();
        selectedSites.forEach(site => {
            const template = document.getElementById('comparisonSiteChipTemplate');
            const fragment = template.content.cloneNode(true);
            fragment.querySelector('.comparison-site-chip-name').textContent = site.name;
            const removeButton = fragment.querySelector('.comparison-site-chip-remove');
            removeButton.title = `Remove ${site.name}`;
            removeButton.addEventListener('click', () => removeComparisonSite(site.name));
            chips.appendChild(fragment);
        });
    }

    if (select) {
        select.replaceChildren(new Option('Choose another site', ''));
        [...sites]
            .filter(name => !state.comparisonSites.includes(name))
            .sort(compareSiteNames)
            .forEach(name => select.add(new Option(name, name)));
    }

    const canCompare = selectedSites.length >= 2;
    if (emptyState) emptyState.style.display = canCompare ? 'none' : 'block';
    if (content) content.style.display = canCompare ? 'block' : 'none';

    const aggregationControls =
        document.getElementById(
            'comparisonAggregationControls'
        );

    const totalsButton =
        document.getElementById(
            'comparisonTotalsButton'
        );

    const averagesButton =
        document.getElementById(
            'comparisonAveragesButton'
        );

    if (aggregationControls) {
        aggregationControls.style.display =
            shouldShowIntervalPoints()
                ? 'none'
                : 'flex';
    }

    const styleAggregationButton = (
        button,
        active
    ) => {
        if (!button) {
            return;
        }

        button.style.padding =
            '0.6rem 1rem';

        button.style.minWidth =
            '120px';

        button.style.borderRadius =
            '0.5rem';

        button.style.border =
            active
                ? '1px solid rgba(129, 140, 248, 0.55)'
                : '1px solid transparent';

        button.style.background =
            active
                ? 'rgba(129, 140, 248, 0.18)'
                : 'transparent';

        button.style.color =
            active
                ? '#a5b4fc'
                : 'var(--text-muted)';

        button.style.fontSize =
            '0.75rem';

        button.style.fontWeight =
            '600';
    };

    styleAggregationButton(
        totalsButton,
        state.profileAggregation === 'total'
    );

    styleAggregationButton(
        averagesButton,
        state.profileAggregation === 'average'
    );

    const currentTitleEl = document.getElementById('currentSiteTitle');
    if (currentTitleEl) currentTitleEl.textContent = 'Site Comparison';
    const subtitle = document.getElementById('dateRangeSubtitle');
    if (subtitle) {
        subtitle.textContent = canCompare
            ? `Comparing ${selectedSites.length} selected sites`
            : 'Select at least two sites';
    }

    if (canCompare) {
        renderComparisonFinancialSummary();
        renderComparisonKpiSummary();
        renderSelectedKpiComparisonCharts();
        enableAllComparisonChartZoom();
    }
    if (window.lucide) lucide.createIcons();
}

function setComparisonKpiChartHeights(
    selectedSites,
    maxSeriesPerSite = 2
) {
    const wrappers =
        document.querySelectorAll(
            '#comparisonKpiChartsSection ' +
            '.comparison-chart-medium'
        );

    if (wrappers.length === 0) {
        return;
    }

    const firstWrapper =
        wrappers[0];

    const availableWidth =
        firstWrapper.clientWidth || 600;

    // Allow more width for site names such as
    // Cheltenham General Hospital.
    const estimatedLegendItemWidth = 220;

    const itemsPerRow =
        Math.max(
            1,
            Math.floor(
                availableWidth /
                estimatedLegendItemWidth
            )
        );

    // Size every chart for the busiest expected chart.
    // At present that is up to two lines per site.
    const maximumDatasetCount =
        selectedSites.length *
        maxSeriesPerSite;

    const legendRows =
        Math.max(
            1,
            Math.ceil(
                maximumDatasetCount /
                itemsPerRow
            )
        );

    // Preserve roughly 330px for the actual plot.
    const chartHeight =
        370 +
        Math.max(
            0,
            legendRows - 1
        ) * 30;

    wrappers.forEach(wrapper => {
        wrapper.style.height =
            `${chartHeight}px`;
    });
}

function updateComparisonChartDataNote(
    canvasId,
    selectedSiteCount,
    capableSiteCount,
    sitesWithoutData
) {
    const canvas =
        document.getElementById(
            canvasId
        );

    const card =
        canvas?.closest('.card');

    if (!card) {
        return;
    }

    let note =
        card.querySelector(
            '.comparison-data-note'
        );

    if (!note) {
        note =
            document.createElement('p');

        note.className =
            'comparison-data-note';

        note.style.cssText = `
            margin: 0.35rem 0 0;
            color: #fbbf24;
            font-size: 0.72rem;
            line-height: 1.35;
        `;

        const title =
            card.querySelector(
                '.metric-label'
            );

        title?.insertAdjacentElement(
            'afterend',
            note
        );
    }

    const messages = [];

    if (
        capableSiteCount <
        selectedSiteCount
    ) {
        messages.push(
            `Metric available for ` +
            `${capableSiteCount} of ` +
            `${selectedSiteCount} selected sites.`
        );
    }

    if (
        Array.isArray(sitesWithoutData) &&
        sitesWithoutData.length > 0
    ) {
        messages.push(
            `No data for selected period: ` +
            `${sitesWithoutData.join(', ')}.`
        );
    }

    if (messages.length === 0) {
        note.textContent = '';
        note.style.display = 'none';
        return;
    }

    note.textContent =
        messages.join(' ');

    note.style.display = 'block';
}

function renderSelectedKpiComparisonCharts() {
    if (typeof Chart === 'undefined') {
        return;
    }

    const selectedSites = getComparisonSiteData();

    if (selectedSites.length < 2) {
        return;
    }

    resetNoDataStates();

    setComparisonKpiChartHeights(
        selectedSites,
        2
    );

    const oldCharts = [
        comparisonElectricalProfileChart,
        comparisonChpRunTimeChart,
        comparisonSolarGenerationChart,
        comparisonBessProfileChart,
        comparisonHeatPumpProfileChart,
        comparisonSteamOutputChart,
        comparisonLthwProfileChart,
        comparisonLthwSplitChart
    ];

    oldCharts.forEach(chart => {
        if (chart) {
            chart.destroy();
        }
    });

    comparisonElectricalProfileChart = null;
    comparisonChpRunTimeChart = null;
    comparisonSolarGenerationChart = null;
    comparisonBessProfileChart = null;
    comparisonHeatPumpProfileChart = null;
    comparisonSteamOutputChart = null;
    comparisonLthwProfileChart = null;
    comparisonLthwSplitChart = null;

    const comparisonAxisKeys =
        selectedSites.flatMap(site =>
            getFilteredRows(site.hourly || [])
                .map(row => telemetryBucketKey(row))
        );

    const axisKeys =
        getDateAxis(comparisonAxisKeys);

    const labels =
        axisKeys.map(formatBucketLabel);

    function buildSiteMetricSeries(
        site,
        metricSource,
        aggregationType = 'energy'
    ) {
        const groups = {};

        getFilteredRows(
            site.hourly || []
        ).forEach(row => {
            const key =
                shouldShowIntervalPoints()
                    ? `${row.date} ${row.time || '00:00'}`
                    : row.date;

            if (!groups[key]) {
                groups[key] = [];
            }

            groups[key].push(row);
        });

        return axisKeys.map(key => {
            const rows = groups[key];

            if (!rows) {
                return null;
            }

            if (
                !shouldShowIntervalPoints() &&
                !hasEnoughDailyReadings(rows)
            ) {
                return null;
            }

            const values = rows
                .map(row => {
                    const metrics =
                        row.operationalMetrics;

                    if (!metrics) {
                        return null;
                    }

                    const value =
                        typeof metricSource === 'function'
                            ? metricSource(metrics)
                            : metrics[metricSource];

                    return Number.isFinite(value)
                        ? value
                        : null;
                })
                .filter(value => value !== null);

            if (values.length === 0) {
                return null;
            }

            const total =
                values.reduce(
                    (sum, value) =>
                        sum + value,
                    0
                );

            if (shouldShowIntervalPoints()) {
                if (aggregationType === 'latest') {
                    return values[
                        values.length - 1
                    ];
                }

                if (aggregationType === 'average') {
                    return total / values.length;
                }

                return total;
            }

            if (aggregationType === 'power') {
                return state.profileAggregation ===
                    'total'
                    ? total * 0.5
                    : total / values.length;
            }

            if (aggregationType === 'average') {
                return total / values.length;
            }

            if (aggregationType === 'latest') {
                return values[
                    values.length - 1
                ];
            }

            // Energy and run-hours values
            // are already quantities to sum.
            return total;
        });
    }

    const commonOptions = (unit, extraScales = {}) => ({
        responsive: true,
        maintainAspectRatio: false,

        interaction: {
            mode: 'index',
            intersect: false
        },

        plugins: {
            legend: {
                position: 'top',
                align: 'start',

                labels: {
                    color: '#94a3b8',
                    boxWidth: 12,
                    boxHeight: 12,
                    padding: 18,
                    usePointStyle: true,
                    generateLabels: getLegendLabelsWithDatasetStyles,

                    font: {
                        family: 'Outfit',
                        size: 12
                    }
                }
            },

            tooltip: {
                backgroundColor:
                    'rgba(15, 23, 42, 0.95)',
                titleColor: '#94a3b8',
                bodyColor: '#f8fafc'
            }
        },

        scales: {
            x: {
                ticks: {
                    color: '#94a3b8',
                    autoSkip: true,
                    maxTicksLimit:
                        shouldShowIntervalPoints()
                            ? 14
                            : state.timeRange === 'month'
                                ? 30
                                : 14,
                    maxRotation:
                        shouldShowIntervalPoints() ||
                        state.timeRange === 'month'
                            ? 45
                            : 0,
                    minRotation:
                        shouldShowIntervalPoints() ||
                        state.timeRange === 'month'
                            ? 45
                            : 0
                },

                grid: {
                    color: 'rgba(255,255,255,0.03)'
                },
                title: {
                    display: true,
                    text: getTimeAxisTitle(),
                    color: '#64748b'
                }
            },

            y: {
                beginAtZero: true,

                ticks: {
                    color: '#94a3b8'
                },

                grid: {
                    color: 'rgba(255,255,255,0.05)'
                },

                title: {
                    display: true,
                    text: unit,
                    color: '#64748b'
                }
            },

            ...extraScales
        }
    });

    // Compare Chart 1: CHP Generated Electricity
    const chpGenerationCapableSites =
        selectedSites.filter(site =>
            (site.hourly || []).some(row =>
                Number.isFinite(
                    row.operationalMetrics
                        ?.generationKW
                )
            )
        );

    const chpGenerationDatasets =
        chpGenerationCapableSites.map(site => {
            const index =
                selectedSites.indexOf(site);
            const colour =
                getComparisonSiteColor(
                    site,
                    index
                );

            return {
                label: site.name,

                data: buildSiteMetricSeries(
                    site,
                    'generationKW',
                    'power'
                ),

                borderColor: colour,
                backgroundColor:
                    `${colour}18`,

                borderWidth: 2,
                fill: false,
                tension: 0.3,

                pointRadius:
                    state.timeRange === '24h'
                        ? 2
                        : 0,

                spanGaps: false
            };
        });

    const plottedChpGenerationDatasets =
        chpGenerationDatasets.filter(dataset =>
            dataset.data.some(value =>
                Number.isFinite(value)
            )
        );

    const electricalCanvas =
        document.getElementById(
            'comparisonElectricalProfileChart'
        );

    const chpGenerationSitesWithoutData =
        chpGenerationDatasets
            .filter(dataset =>
                !dataset.data.some(value =>
                    Number.isFinite(value)
                )
            )
            .map(dataset =>
                dataset.label
            );

    updateComparisonChartDataNote(
        'comparisonElectricalProfileChart',
        selectedSites.length,
        chpGenerationCapableSites.length,
        chpGenerationSitesWithoutData
    );

    function renderComparisonChartEmptyState(
        canvasId,
        selectedSiteCount,
        capableSiteCount,
        sitesWithoutData
    ) {
        const canvas =
            document.getElementById(canvasId);

        if (!canvas?.parentElement) {
            return;
        }

        const parent =
            canvas.parentElement;

        canvas.style.display = 'none';
        canvas.style.cursor = 'default';
        parent.style.cursor = 'default';

        let emptyState =
            parent.querySelector(
                '.no-data-state'
            );

        if (!emptyState) {
            const template =
                document.getElementById(
                    'chartNoDataStateTemplate'
                );

            if (!template) {
                console.error(
                    'Missing chartNoDataStateTemplate'
                );
                return;
            }

            emptyState =
                template.content
                    .cloneNode(true)
                    .querySelector(
                        '.no-data-state'
                    );

            parent.appendChild(emptyState);
        }

        const messages = [];

        if (
            capableSiteCount <
            selectedSiteCount
        ) {
            messages.push(
                `Metric available for ` +
                `${capableSiteCount} of ` +
                `${selectedSiteCount} selected sites.`
            );
        }

        if (
            Array.isArray(sitesWithoutData) &&
            sitesWithoutData.length > 0
        ) {
            messages.push(
                `No data for selected period: ` +
                `${sitesWithoutData.join(', ')}.`
            );
        }

        emptyState.textContent =
            messages.length > 0
                ? messages.join(' ')
                : 'No data for the selected period.';
    }
 
    if (
        electricalCanvas &&
        plottedChpGenerationDatasets.length > 0
    ) {
        const unit =
            state.timeRange !== '24h' &&
            state.profileAggregation === 'total'
                ? 'kWh'
                : 'kW';

        comparisonElectricalProfileChart =
            new Chart(
                electricalCanvas,
                {
                    type: 'line',

                    data: {
                        labels,
                        datasets:
                            plottedChpGenerationDatasets
                    },

                    options:
                        commonOptions(
                            `CHP Generated Electricity (${unit})`
                        )
                }
            );

        comparisonElectricalProfileChart
            .plottedSiteCount =
                plottedChpGenerationDatasets.length;

        comparisonElectricalProfileChart.capableSiteCount =
            chpGenerationCapableSites.length;

        comparisonElectricalProfileChart
            .sitesWithoutData =
                chpGenerationSitesWithoutData;

        registerChart(
            'comparisonElectricalProfileChart',
            comparisonElectricalProfileChart,
            'CHP Generated Electricity',
            null
        );
    } else if (electricalCanvas) {
        renderComparisonChartEmptyState(
            'comparisonElectricalProfileChart',
            selectedSites.length,
            chpGenerationCapableSites.length,
            chpGenerationSitesWithoutData
        );
    }

    // Compare Chart 2: CHP Run Time
    const chpRunTimeCanvas =
        document.getElementById(
            'comparisonChpRunTimeChart'
        );

    if (chpRunTimeCanvas) {
        const runTimeCapableSites =
            selectedSites
                .map((site, index) => {
                    const supportsRunTime =
                        (site.hourly || []).some(row =>
                            Number.isFinite(
                                row.operationalMetrics
                                    ?.chpRunHours
                            )
                        );

                    if (!supportsRunTime) {
                        return null;
                    }

                    return {
                        site,
                        index
                    };
                })
                .filter(Boolean);

        const runTimeSites =
            runTimeCapableSites
                .map(({ site, index }) => {
                    const periodRows =
                        getFilteredRows(
                            site.hourly || []
                        );

                    const rowsByDate = {};

                    periodRows.forEach(row => {
                        if (!rowsByDate[row.date]) {
                            rowsByDate[row.date] = [];
                        }

                        rowsByDate[row.date].push(row);
                    });

                    const validDates =
                        Object.keys(rowsByDate)
                            .filter(date =>
                                state.timeRange === '24h' ||
                                hasEnoughDailyReadings(
                                    rowsByDate[date]
                                )
                            );

                    const validRows =
                        validDates.flatMap(date =>
                            rowsByDate[date]
                        );

                    const runHourValues =
                        validRows
                            .map(row =>
                                row.operationalMetrics
                                    ?.chpRunHours
                            )
                            .filter(value =>
                                Number.isFinite(value)
                            );

                    if (runHourValues.length === 0) {
                        return {
                            name: site.name,

                            colour:
                                getComparisonSiteColor(
                                    site,
                                    index
                                ),

                            runningHours: null,
                            coveredHours: null,
                            runningPercentage: null
                        };
                    }

                    const runningHours =
                        runHourValues.reduce(
                            (total, value) =>
                                total + value,
                            0
                        );

                    const coveredHours =
                        state.timeRange === '24h'
                            ? 24
                            : validDates.length * 24;

                    const runningPercentage =
                        coveredHours > 0
                            ? runningHours /
                            coveredHours *
                            100
                            : null;

                    if (
                        !Number.isFinite(
                            runningPercentage
                        )
                    ) {
                        return null;
                    }

                    return {
                        name: site.name,
                        colour:
                            getComparisonSiteColor(
                                site,
                                index
                            ),
                        runningHours,
                        coveredHours,
                        runningPercentage
                    };
                });
        
            const chpRunTimeCard =
                chpRunTimeCanvas.closest('.card');

            if (runTimeCapableSites.length === 0) {
                if (chpRunTimeCard) {
                    chpRunTimeCard.style.display =
                        'none';
                }
            } else {
                if (chpRunTimeCard) {
                    chpRunTimeCard.style.display =
                        '';
                }
            }
        updateComparisonChartDataNote(
            'comparisonChpRunTimeChart',
            selectedSites.length,
            runTimeCapableSites.length,

            runTimeSites
                .filter(item =>
                    !Number.isFinite(
                        item.runningPercentage
                    )
                )
                .map(item => item.name)
        );

        const sitesWithRunTimeData =
                        runTimeSites.filter(item =>
                            Number.isFinite(
                                item.runningPercentage
                            )
                        );

        if (sitesWithRunTimeData.length > 0) {
            comparisonChpRunTimeChart =
                new Chart(
                    chpRunTimeCanvas,
                    {
                        type: 'bar',

                        data: {
                            labels:
                                sitesWithRunTimeData.map(item => {
                                    const words =
                                        item.name.split(' ');

                                    const lines = [];
                                    let currentLine = '';

                                    words.forEach(word => {
                                        const proposedLine =
                                            currentLine
                                                ? `${currentLine} ${word}`
                                                : word;

                                        if (
                                            proposedLine.length > 18 &&
                                            currentLine
                                        ) {
                                            lines.push(currentLine);
                                            currentLine = word;
                                        } else {
                                            currentLine =
                                                proposedLine;
                                        }
                                    });

                                    if (currentLine) {
                                        lines.push(currentLine);
                                    }

                                    return lines;
                                }),

                            datasets: [{
                                label: 'CHP Running',

                                data:
                                    sitesWithRunTimeData.map(
                                        item =>
                                            item
                                                .runningPercentage
                                    ),

                                backgroundColor:
                                    sitesWithRunTimeData.map(item =>
                                        Number.isFinite(
                                            item.runningPercentage
                                        )
                                            ? item.colour
                                            : '#475569'
                                    ),

                                borderWidth: 0,
                                borderRadius: 4,
                                maxBarThickness: 90,
                                categoryPercentage: 0.72,
                                barPercentage: 0.8
                            }]
                        },

                        options: {
                            responsive: true,
                            maintainAspectRatio: false,

                            layout: {
                                padding: {
                                    top: 14,
                                }
                            },

                            plugins: {
                                legend: {
                                    display: false
                                },

                                tooltip: {
                                    callbacks: {
                                        label(context) {
                                            const item =
                                                sitesWithRunTimeData[
                                                    context.dataIndex
                                                ];
                                                if (
                                                    !Number.isFinite(
                                                        item.runningPercentage
                                                    )
                                                ) {
                                                    return 'No CHP run-hours data';
                                                }

                                            return [
                                                `Running: ${
                                                    item
                                                        .runningPercentage
                                                        .toFixed(1)
                                                }%`,
                                                `${
                                                    item.runningHours
                                                        .toLocaleString(
                                                            'en-GB',
                                                            {
                                                                maximumFractionDigits: 1
                                                            }
                                                        )
                                                } of ${
                                                    item.coveredHours
                                                        .toLocaleString(
                                                            'en-GB',
                                                            {
                                                                maximumFractionDigits: 1
                                                            }
                                                        )
                                                } hours`
                                            ];
                                        }
                                    }
                                }
                            },

                            scales: {
                                x: {
                                    ticks: {
                                        color: '#94a3b8',

                                        font: {
                                            family: 'Outfit',
                                            size: 10
                                        },

                                        autoSkip: false,
                                        minRotation: 0,
                                        maxRotation: 0,
                                        padding: 8
                                    },
                                },

                            y: {
                                beginAtZero: true,
                                max: 100,

                                ticks: {
                                    color: '#94a3b8',
                                    callback(value) {
                                        return `${value}%`;
                                    }
                                },

                                grid: {
                                    color:
                                        'rgba(255,255,255,0.05)'
                                },

                                title: {
                                    display: true,
                                    text: 'CHP Running Time (%)',
                                    color: '#64748b'
                                }
                            }
                        }
                    }
                }
            );

            comparisonChpRunTimeChart.sitesWithoutData =
                runTimeSites
                    .filter(item =>
                        !Number.isFinite(
                            item.runningPercentage
                        )
                    )
                    .map(item => item.name);

            comparisonChpRunTimeChart.plottedSiteCount =
                sitesWithRunTimeData.length;
            
            comparisonChpRunTimeChart.capableSiteCount =
                runTimeCapableSites.length;

            registerChart(
                'comparisonChpRunTimeChart',
                comparisonChpRunTimeChart,
                'CHP Run Time',
                null
            );
        } else {
            const missingSiteNames =
                runTimeSites
                    .filter(item =>
                        !Number.isFinite(
                            item.runningPercentage
                        )
                    )
                    .map(item => item.name);

            renderComparisonChartEmptyState(
                'comparisonChpRunTimeChart',
                selectedSites.length,
                runTimeCapableSites.length,
                missingSiteNames
            );
        }
    }

    // Compare Chart 3: Solar Generation
    const solarGenerationCanvas =
        document.getElementById(
            'comparisonSolarGenerationChart'
        );

    if (solarGenerationCanvas) {
        const solarGenerationCard =
            solarGenerationCanvas.closest('.card');

        const solarCapableSites =
            selectedSites
                .map((site, index) => {
                    const hasSolarProfile =
                        (site.hourly || []).some(row =>
                            Array.isArray(
                                row.operationalMetrics
                                    ?.solarProfile
                            ) &&
                            row.operationalMetrics
                                .solarProfile
                                .some(series =>
                                    Number.isFinite(
                                        series?.valueKW
                                    )
                                )
                        );

                    if (!hasSolarProfile) {
                        return null;
                    }

                    return {
                        site,
                        index
                    };
                })
                .filter(Boolean);

        if (solarCapableSites.length === 0) {
            if (solarGenerationCard) {
                solarGenerationCard.style.display =
                    'none';
            }
        } else {
            if (solarGenerationCard) {
                solarGenerationCard.style.display =
                    '';
            }

            const solarGenerationDatasets =
                solarCapableSites.map(
                    ({ site, index }) => {
                        const colour =
                            getComparisonSiteColor(
                                site,
                                index
                            );

                        const data =
                            buildSiteMetricSeries(
                                site,

                                metrics => {
                                    const solarProfile =
                                        metrics.solarProfile;

                                    if (
                                        !Array.isArray(
                                            solarProfile
                                        )
                                    ) {
                                        return null;
                                    }

                                    const values =
                                        solarProfile
                                            .map(series =>
                                                series?.valueKW
                                            )
                                            .filter(value =>
                                                Number.isFinite(
                                                    value
                                                )
                                            );

                                    if (
                                        values.length === 0
                                    ) {
                                        return null;
                                    }

                                    return values.reduce(
                                        (total, value) =>
                                            total + value,
                                        0
                                    );
                                },

                                'power'
                            );

                        return {
                            label: site.name,
                            data,
                            borderColor: colour,

                            backgroundColor:
                                `${colour}18`,

                            borderWidth: 2,
                            fill: false,
                            tension: 0.3,

                            pointRadius:
                                state.timeRange === '24h'
                                    ? 2
                                    : 0,

                            spanGaps: false
                        };
                    }
                );

            const solarSitesWithoutPeriodData =
                solarGenerationDatasets
                    .filter(dataset =>
                        !dataset.data.some(value =>
                            Number.isFinite(value)
                        )
                    )
                    .map(dataset =>
                        dataset.label
                    );

            updateComparisonChartDataNote(
                'comparisonSolarGenerationChart',
                selectedSites.length,
                solarCapableSites.length,
                solarSitesWithoutPeriodData
            );

            const plottedSolarDatasets =
                solarGenerationDatasets.filter(
                    dataset =>
                        dataset.data.some(value =>
                            Number.isFinite(value)
                        )
                );

            if (plottedSolarDatasets.length > 0) {
                const solarUnit =
                    state.timeRange !== '24h' &&
                    state.profileAggregation ===
                        'total'
                        ? 'kWh'
                        : 'kW';

                comparisonSolarGenerationChart =
                    new Chart(
                        solarGenerationCanvas,
                        {
                            type: 'line',

                            data: {
                                labels,
                                datasets:
                                    plottedSolarDatasets
                            },

                            options:
                                commonOptions(
                                    `Solar Generation (${solarUnit})`
                                )
                        }
                    );

                comparisonSolarGenerationChart
                    .sitesWithoutData =
                        solarSitesWithoutPeriodData;

                comparisonSolarGenerationChart.capableSiteCount =
                    solarCapableSites.length;

                comparisonSolarGenerationChart.plottedSiteCount =
                    plottedSolarDatasets.length;

                registerChart(
                    'comparisonSolarGenerationChart',
                    comparisonSolarGenerationChart,
                    'Solar Generation',
                    null
                );
            } else {
                renderComparisonChartEmptyState(
                    'comparisonSolarGenerationChart',
                    selectedSites.length,
                    solarCapableSites.length,
                    solarSitesWithoutPeriodData
                );
            }
        }
    }

    // Compare Chart 4: BESS State of Charge
    const bessProfileCanvas =
        document.getElementById(
            'comparisonBessProfileChart'
        );

    if (bessProfileCanvas) {
        const bessProfileCard =
            bessProfileCanvas.closest('.card');

        // Include only sites whose telemetry source actually
        // supplies State of Charge somewhere.
        const stateOfChargeCapableSites =
            selectedSites
                .map((site, index) => {
                    const supportsStateOfCharge =
                        (site.hourly || []).some(row =>
                            Number.isFinite(
                                row.operationalMetrics
                                    ?.batteryProfile
                                    ?.stateOfCharge
                            )
                        );

                    if (!supportsStateOfCharge) {
                        return null;
                    }

                    return {
                        site,
                        index
                    };
                })
                .filter(Boolean);

        if (
            stateOfChargeCapableSites.length === 0
        ) {
            if (bessProfileCard) {
                bessProfileCard.style.display =
                    'none';
            }
        } else {
            if (bessProfileCard) {
                bessProfileCard.style.display =
                    '';
            }

            const stateOfChargeDatasets =
                stateOfChargeCapableSites.map(
                    ({ site, index }) => {
                        const colour =
                            getComparisonSiteColor(
                                site,
                                index
                            );

                        return {
                            label: site.name,

                            data:
                                buildSiteMetricSeries(
                                    site,

                                    metrics =>
                                        metrics
                                            .batteryProfile
                                            ?.stateOfCharge,

                                    'latest'
                                ),

                            borderColor: colour,

                            backgroundColor:
                                `${colour}18`,

                            borderWidth: 2,
                            fill: false,
                            tension: 0.3,
                            spanGaps: false,

                            pointRadius:
                                state.timeRange === '24h'
                                    ? 2
                                    : 0
                        };
                    }
                );

            const stateOfChargeSitesWithoutData =
                stateOfChargeDatasets
                    .filter(dataset =>
                        !dataset.data.some(value =>
                            Number.isFinite(value)
                        )
                    )
                    .map(dataset =>
                        dataset.label
                    );

            updateComparisonChartDataNote(
                'comparisonBessProfileChart',
                selectedSites.length,
                stateOfChargeCapableSites.length,
                stateOfChargeSitesWithoutData
            );

            const plottedStateOfChargeDatasets =
                stateOfChargeDatasets.filter(
                    dataset =>
                        dataset.data.some(value =>
                            Number.isFinite(value)
                        )
                );

            if (
                plottedStateOfChargeDatasets.length > 0
            ) {
                comparisonBessProfileChart =
                    new Chart(
                        bessProfileCanvas,
                        {
                            type: 'line',

                            data: {
                                labels,

                                datasets:
                                    plottedStateOfChargeDatasets
                            },

                            options: {
                                ...commonOptions(
                                    'BESS State of Charge (%)'
                                ),

                                scales: {
                                    ...commonOptions(
                                        'BESS State of Charge (%)'
                                    ).scales,

                                    y: {
                                        ...commonOptions(
                                            'BESS State of Charge (%)'
                                        ).scales.y,

                                        min: 0,
                                        max: 100,

                                        ticks: {
                                            color: '#94a3b8',

                                            callback(value) {
                                                return `${value}%`;
                                            }
                                        },

                                        title: {
                                            display: true,
                                            text:
                                                'BESS State of Charge (%)',
                                            color: '#64748b'
                                        }
                                    }
                                }
                            }
                        }
                    );

                comparisonBessProfileChart
                    .sitesWithoutData =
                        stateOfChargeSitesWithoutData;

                comparisonBessProfileChart.capableSiteCount =
                    stateOfChargeCapableSites.length;

                comparisonBessProfileChart
                    .plottedSiteCount =
                        plottedStateOfChargeDatasets
                            .length;

                registerChart(
                    'comparisonBessProfileChart',
                    comparisonBessProfileChart,
                    'BESS State of Charge',
                    null
                );
            } else {
                renderComparisonChartEmptyState(
                    'comparisonBessProfileChart',
                    selectedSites.length,
                    stateOfChargeCapableSites.length,
                    stateOfChargeSitesWithoutData
                );
            }
        }
    }

    // Compare Chart 5: Combined Heat Pump Output
    const heatPumpProfileCanvas =
        document.getElementById(
            'comparisonHeatPumpProfileChart'
        );

    if (heatPumpProfileCanvas) {
        const heatPumpProfileCard =
            heatPumpProfileCanvas.closest('.card');

        // A site supports this chart when its telemetry
        // contains at least one heat-pump heat-output field.
        const heatPumpCapableSites =
            selectedSites
                .map((site, index) => {
                    const supportsHeatPumps =
                        (site.hourly || []).some(row => {
                            const heatPumps =
                                row.operationalMetrics
                                    ?.heatPumpProfile;

                            return (
                                Array.isArray(heatPumps) &&
                                heatPumps.some(heatPump =>
                                    Number.isFinite(
                                        heatPump?.heatKW
                                    )
                                )
                            );
                        });

                    if (!supportsHeatPumps) {
                        return null;
                    }

                    return {
                        site,
                        index
                    };
                })
                .filter(Boolean);

        if (heatPumpCapableSites.length === 0) {
            if (heatPumpProfileCard) {
                heatPumpProfileCard.style.display =
                    'none';
            }
        } else {
            if (heatPumpProfileCard) {
                heatPumpProfileCard.style.display =
                    '';
            }

            const heatPumpDatasets =
                heatPumpCapableSites.map(
                    ({ site, index }) => {
                        const colour =
                            getComparisonSiteColor(
                                site,
                                index
                            );

                        const data =
                            buildSiteMetricSeries(
                                site,

                                metrics => {
                                    const heatPumps =
                                        metrics.heatPumpProfile;

                                    if (
                                        !Array.isArray(
                                            heatPumps
                                        )
                                    ) {
                                        return null;
                                    }

                                    const heatValues =
                                        heatPumps
                                            .map(heatPump =>
                                                heatPump?.heatKW
                                            )
                                            .filter(value =>
                                                Number.isFinite(
                                                    value
                                                )
                                            );

                                    // All heat-pump readings are missing.
                                    if (
                                        heatValues.length === 0
                                    ) {
                                        return null;
                                    }

                                    // Genuine zeroes remain part of the sum.
                                    return heatValues.reduce(
                                        (total, value) =>
                                            total + value,
                                        0
                                    );
                                },

                                'power'
                            );

                        return {
                            label: site.name,
                            data,
                            borderColor: colour,

                            backgroundColor:
                                `${colour}18`,

                            borderWidth: 2,
                            fill: false,
                            tension: 0.3,
                            spanGaps: false,

                            pointRadius:
                                state.timeRange === '24h'
                                    ? 2
                                    : 0
                        };
                    }
                );

            const heatPumpSitesWithoutData =
                heatPumpDatasets
                    .filter(dataset =>
                        !dataset.data.some(value =>
                            Number.isFinite(value)
                        )
                    )
                    .map(dataset =>
                        dataset.label
                    );

            updateComparisonChartDataNote(
                'comparisonHeatPumpProfileChart',
                selectedSites.length,
                heatPumpCapableSites.length,
                heatPumpSitesWithoutData
            );

            const plottedHeatPumpDatasets =
                heatPumpDatasets.filter(dataset =>
                    dataset.data.some(value =>
                        Number.isFinite(value)
                    )
                );

            if (
                plottedHeatPumpDatasets.length > 0
            ) {
                const heatPumpUnit =
                    state.timeRange !== '24h' &&
                    state.profileAggregation ===
                        'total'
                        ? 'kWh'
                        : 'kW';

                comparisonHeatPumpProfileChart =
                    new Chart(
                        heatPumpProfileCanvas,
                        {
                            type: 'line',

                            data: {
                                labels,

                                datasets:
                                    plottedHeatPumpDatasets
                            },

                            options:
                                commonOptions(
                                    `Combined Heat Pump Output (${heatPumpUnit})`
                                )
                        }
                    );

                comparisonHeatPumpProfileChart
                    .sitesWithoutData =
                        heatPumpSitesWithoutData;

                comparisonHeatPumpProfileChart.capableSiteCount =
                    heatPumpCapableSites.length;

                comparisonHeatPumpProfileChart
                    .plottedSiteCount =
                        plottedHeatPumpDatasets.length;

                registerChart(
                    'comparisonHeatPumpProfileChart',
                    comparisonHeatPumpProfileChart,
                    'Heat Pump Output',
                    null
                );
            } else {
                renderComparisonChartEmptyState(
                    'comparisonHeatPumpProfileChart',
                    selectedSites.length,
                    heatPumpCapableSites.length,
                    heatPumpSitesWithoutData
                );
            }
        }
    }

    // Compare Chart 6: Steam Output
    const steamCanvas =
        document.getElementById(
            'comparisonSteamOutputChart'
        );

    if (steamCanvas) {
        const steamCard =
            steamCanvas.closest('.card');

        const steamCapableSites =
            selectedSites
                .map((site, index) => {
                    const supportsSteam =
                        (site.hourly || []).some(row => {
                            const steamProfile =
                                row.operationalMetrics
                                    ?.steamProfile;

                            return (
                                Array.isArray(
                                    steamProfile
                                ) &&
                                steamProfile.some(series =>
                                    Number.isFinite(
                                        series?.valueKW
                                    )
                                )
                            );
                        });

                    if (!supportsSteam) {
                        return null;
                    }

                    return {
                        site,
                        index
                    };
                })
                .filter(Boolean);

        if (steamCapableSites.length === 0) {
            if (steamCard) {
                steamCard.style.display =
                    'none';
            }
        } else {
            if (steamCard) {
                steamCard.style.display =
                    '';
            }

            const steamSiteSeries =
                steamCapableSites.map(
                    ({ site, index }) => {
                        const colour =
                            getComparisonSiteColor(
                                site,
                                index
                            );

                        const chpSteamData =
                            buildSiteMetricSeries(
                                site,

                                metrics => {
                                    const steamProfile =
                                        metrics.steamProfile;

                                    if (
                                        !Array.isArray(
                                            steamProfile
                                        )
                                    ) {
                                        return null;
                                    }

                                    const chpSteam =
                                        steamProfile.find(
                                            series =>
                                                series?.key ===
                                                    'chpSteam'
                                        );

                                    return Number.isFinite(
                                        chpSteam?.valueKW
                                    )
                                        ? chpSteam.valueKW
                                        : null;
                                },

                                'power'
                            );

                        const nonChpSteamData =
                            buildSiteMetricSeries(
                                site,

                                metrics => {
                                    const steamProfile =
                                        metrics.steamProfile;

                                    if (
                                        !Array.isArray(
                                            steamProfile
                                        )
                                    ) {
                                        return null;
                                    }

                                    const nonChpValues =
                                        steamProfile
                                            .filter(series =>
                                                series?.key !==
                                                    'chpSteam'
                                            )
                                            .map(series =>
                                                series?.valueKW
                                            )
                                            .filter(value =>
                                                Number.isFinite(
                                                    value
                                                )
                                            );

                                    if (
                                        nonChpValues.length === 0
                                    ) {
                                        return null;
                                    }

                                    return nonChpValues.reduce(
                                        (total, value) =>
                                            total + value,
                                        0
                                    );
                                },

                                'power'
                            );

                        const hasChpSteamData =
                            chpSteamData.some(value =>
                                Number.isFinite(value)
                            );

                        const hasNonChpSteamData =
                            nonChpSteamData.some(value =>
                                Number.isFinite(value)
                            );

                        return {
                            name: site.name,
                            colour,
                            chpSteamData,
                            nonChpSteamData,
                            hasChpSteamData,
                            hasNonChpSteamData,

                            hasPeriodData:
                                hasChpSteamData ||
                                hasNonChpSteamData
                        };
                    }
                );

            const steamSitesWithoutData =
                steamSiteSeries
                    .filter(item =>
                        !item.hasPeriodData
                    )
                    .map(item =>
                        item.name
                    );

            updateComparisonChartDataNote(
                'comparisonSteamOutputChart',
                selectedSites.length,
                steamCapableSites.length,
                steamSitesWithoutData
            );

            const plottedSteamSites =
                steamSiteSeries.filter(item =>
                    item.hasPeriodData
                );

            const steamDatasets = [];

            plottedSteamSites.forEach(item => {
                if (item.hasChpSteamData) {
                    steamDatasets.push({
                        label:
                            `${item.name} CHP Steam`,

                        data:
                            item.chpSteamData,

                        borderColor:
                            item.colour,

                        backgroundColor:
                            `${item.colour}18`,

                        borderWidth: 2,
                        borderDash: [],
                        fill: false,
                        tension: 0.3,
                        spanGaps: false,

                        pointRadius:
                            state.timeRange === '24h'
                                ? 2
                                : 0
                    });
                }

                if (item.hasNonChpSteamData) {
                    steamDatasets.push({
                        label:
                            `${item.name} Boiler Steam`,

                        data:
                            item.nonChpSteamData,

                        borderColor:
                            item.colour,

                        backgroundColor:
                            'transparent',

                        borderWidth: 2,
                        borderDash: [5, 5],
                        fill: false,
                        tension: 0.3,
                        spanGaps: false,

                        pointRadius:
                            state.timeRange === '24h'
                                ? 2
                                : 0
                    });
                }
            });

            if (
                plottedSteamSites.length > 0 &&
                steamDatasets.length > 0
            ) {
                const steamUnit =
                    state.timeRange !== '24h' &&
                    state.profileAggregation ===
                        'total'
                        ? 'kWh'
                        : 'kW';

                comparisonSteamOutputChart =
                    new Chart(
                        steamCanvas,
                        {
                            type: 'line',

                            data: {
                                labels,
                                datasets:
                                    steamDatasets
                            },

                            options:
                                commonOptions(
                                    `Steam Output (${steamUnit})`
                                )
                        }
                    );

                comparisonSteamOutputChart
                    .sitesWithoutData =
                        steamSitesWithoutData;

                comparisonSteamOutputChart.capableSiteCount =
                    steamCapableSites.length;

                comparisonSteamOutputChart
                    .plottedSiteCount =
                        plottedSteamSites.length;

                registerChart(
                    'comparisonSteamOutputChart',
                    comparisonSteamOutputChart,
                    'Steam Output',
                    null
                );
            } else {
                renderComparisonChartEmptyState(
                    'comparisonSteamOutputChart',
                    selectedSites.length,
                    steamCapableSites.length,
                    steamSitesWithoutData
                );
            }
        }
    }

    // Compare Chart 7: LTHW Utilised
    const lthwCanvas =
        document.getElementById(
            'comparisonLthwProfileChart'
        );

    if (lthwCanvas) {
        const lthwCard =
            lthwCanvas.closest('.card');

        const getLthwUtilisedKW =
            metrics => {
                if (
                    Number.isFinite(
                        metrics
                            ?.chpLthwUtilisedKW
                    )
                ) {
                    return metrics
                        .chpLthwUtilisedKW;
                }

                // Temporary support for synthetic sites,
                // whose utilised value is half-hour energy.
                if (
                    Number.isFinite(
                        metrics
                            ?.chpLthwUtilised
                    )
                ) {
                    return (
                        metrics
                            .chpLthwUtilised *
                        2
                    );
                }

                return null;
            };

        const lthwCapableSites =
            selectedSites
                .map((site, index) => {
                    const supportsLthwUtilised =
                        (site.hourly || [])
                            .some(row =>
                                Number.isFinite(
                                    getLthwUtilisedKW(
                                        row.operationalMetrics
                                    )
                                )
                            );

                    if (!supportsLthwUtilised) {
                        return null;
                    }

                    return {
                        site,
                        index
                    };
                })
                .filter(Boolean);

        if (lthwCapableSites.length === 0) {
            if (lthwCard) {
                lthwCard.style.display =
                    'none';
            }
        } else {
            if (lthwCard) {
                lthwCard.style.display =
                    '';
            }

            const lthwDatasets =
                lthwCapableSites.map(
                    ({ site, index }) => {
                        const colour =
                            getComparisonSiteColor(
                                site,
                                index
                            );

                        return {
                            label: site.name,

                            data:
                                buildSiteMetricSeries(
                                    site,
                                    getLthwUtilisedKW,
                                    'power'
                                ),

                            borderColor: colour,

                            backgroundColor:
                                `${colour}18`,

                            borderWidth: 2,
                            fill: false,
                            tension: 0.3,
                            spanGaps: false,

                            pointRadius:
                                state.timeRange === '24h'
                                    ? 2
                                    : 0
                        };
                    }
                );

            const lthwSitesWithoutData =
                lthwDatasets
                    .filter(dataset =>
                        !dataset.data.some(value =>
                            Number.isFinite(value)
                        )
                    )
                    .map(dataset =>
                        dataset.label
                    );

            updateComparisonChartDataNote(
                'comparisonLthwProfileChart',
                selectedSites.length,
                lthwCapableSites.length,
                lthwSitesWithoutData
            );

            const plottedLthwDatasets =
                lthwDatasets.filter(dataset =>
                    dataset.data.some(value =>
                        Number.isFinite(value)
                    )
                );

            if (
                plottedLthwDatasets.length > 0
            ) {
                const lthwUnit =
                    state.timeRange !== '24h' &&
                    state.profileAggregation ===
                        'total'
                        ? 'kWh'
                        : 'kW';

                comparisonLthwProfileChart =
                    new Chart(
                        lthwCanvas,
                        {
                            type: 'line',

                            data: {
                                labels,

                                datasets:
                                    plottedLthwDatasets
                            },

                            options:
                                commonOptions(
                                    `LTHW Utilised (${lthwUnit})`
                                )
                        }
                    );

                comparisonLthwProfileChart
                    .sitesWithoutData =
                        lthwSitesWithoutData;

                comparisonLthwProfileChart
                    .capableSiteCount =
                        lthwCapableSites.length;

                comparisonLthwProfileChart
                    .plottedSiteCount =
                        plottedLthwDatasets.length;

                registerChart(
                    'comparisonLthwProfileChart',
                    comparisonLthwProfileChart,
                    'LTHW Utilised',
                    null
                );
            } else {
                renderComparisonChartEmptyState(
                    'comparisonLthwProfileChart',
                    selectedSites.length,
                    lthwCapableSites.length,
                    lthwSitesWithoutData
                );
            }
        }
    }

    // Compare Chart 8: LTHW Utilised vs Rejected
    const lthwSplitCanvas =
        document.getElementById(
            'comparisonLthwSplitChart'
        );

    if (lthwSplitCanvas) {
        const lthwSplitCard =
            lthwSplitCanvas.closest('.card');

        const lthwSplitCapableSites =
            selectedSites
                .map((site, index) => {
                    const supportsLthwSplit =
                        (site.hourly || []).some(row => {
                            const metrics =
                                row.operationalMetrics;

                            return (
                                Number.isFinite(
                                    metrics
                                        ?.chpLthwUtilised
                                ) &&
                                Number.isFinite(
                                    metrics
                                        ?.chpLthwRejected
                                )
                            );
                        });

                    if (!supportsLthwSplit) {
                        return null;
                    }

                    return {
                        site,
                        index
                    };
                })
                .filter(Boolean);

        if (
            lthwSplitCapableSites.length === 0
        ) {
            if (lthwSplitCard) {
                lthwSplitCard.style.display =
                    'none';
            }
        } else {
            if (lthwSplitCard) {
                lthwSplitCard.style.display =
                    '';
            }

            const lthwSplitSites =
                lthwSplitCapableSites.map(
                    ({ site, index }) => {
                        const periodRows =
                            getFilteredRows(
                                site.hourly || []
                            );

                        const rowsByDate = {};

                        periodRows.forEach(row => {
                            if (!rowsByDate[row.date]) {
                                rowsByDate[row.date] = [];
                            }

                            rowsByDate[row.date].push(
                                row
                            );
                        });

                        const validRows =
                            state.timeRange === '24h'
                                ? periodRows
                                : Object.values(
                                    rowsByDate
                                )
                                    .filter(rows =>
                                        hasEnoughDailyReadings(
                                            rows
                                        )
                                    )
                                    .flat();

                        let utilisedKWh = 0;
                        let rejectedKWh = 0;

                        let hasUtilisedData =
                            false;

                        let hasRejectedData =
                            false;

                        validRows.forEach(row => {
                            const metrics =
                                row.operationalMetrics;

                            const utilised =
                                metrics
                                    ?.chpLthwUtilised;

                            const rejected =
                                metrics
                                    ?.chpLthwRejected;

                            if (
                                Number.isFinite(
                                    utilised
                                )
                            ) {
                                utilisedKWh +=
                                    utilised;

                                hasUtilisedData =
                                    true;
                            }

                            if (
                                Number.isFinite(
                                    rejected
                                )
                            ) {
                                rejectedKWh +=
                                    rejected;

                                hasRejectedData =
                                    true;
                            }
                        });

                        const generatedKWh =
                            utilisedKWh +
                            rejectedKWh;

                        const hasPeriodData =
                            hasUtilisedData &&
                            hasRejectedData &&
                            generatedKWh > 0;

                        return {
                            name: site.name,

                            colour:
                                getComparisonSiteColor(
                                    site,
                                    index
                                ),

                            utilisedPercentage:
                                hasPeriodData
                                    ? (
                                        utilisedKWh /
                                        generatedKWh
                                    ) * 100
                                    : null,

                            rejectedPercentage:
                                hasPeriodData
                                    ? (
                                        rejectedKWh /
                                        generatedKWh
                                    ) * 100
                                    : null,

                            utilisedKWh:
                                hasPeriodData
                                    ? utilisedKWh
                                    : null,

                            rejectedKWh:
                                hasPeriodData
                                    ? rejectedKWh
                                    : null,

                            generatedKWh:
                                hasPeriodData
                                    ? generatedKWh
                                    : null,

                            hasPeriodData
                        };
                    }
                );

            const lthwSplitSitesWithoutData =
                lthwSplitSites
                    .filter(item =>
                        !item.hasPeriodData
                    )
                    .map(item =>
                        item.name
                    );

            updateComparisonChartDataNote(
                'comparisonLthwSplitChart',
                selectedSites.length,
                lthwSplitCapableSites.length,
                lthwSplitSitesWithoutData
            );

            const plottedLthwSplitSites =
                lthwSplitSites.filter(item =>
                    item.hasPeriodData
                );

            if (
                plottedLthwSplitSites.length > 0
            ) {
                const wrappedSiteLabels =
                    plottedLthwSplitSites.map(
                        item => {
                            const words =
                                item.name.split(' ');

                            const lines = [];
                            let currentLine = '';

                            words.forEach(word => {
                                const proposedLine =
                                    currentLine
                                        ? (
                                            `${currentLine} ` +
                                            word
                                        )
                                        : word;

                                if (
                                    proposedLine.length >
                                        18 &&
                                    currentLine
                                ) {
                                    lines.push(
                                        currentLine
                                    );

                                    currentLine =
                                        word;
                                } else {
                                    currentLine =
                                        proposedLine;
                                }
                            });

                            if (currentLine) {
                                lines.push(
                                    currentLine
                                );
                            }

                            return lines;
                        }
                    );

                const lthwSplitBarThickness =
                    Math.min(
                        90,
                        Math.max(
                            24,
                            180 /
                                plottedLthwSplitSites.length
                        )
                    );

                comparisonLthwSplitChart =
                    new Chart(
                        lthwSplitCanvas,
                        {
                            type: 'bar',

                            data: {
                                labels:
                                    wrappedSiteLabels,

                                datasets: [
                                    {
                                        label:
                                            'LTHW Utilised',

                                        data:
                                            plottedLthwSplitSites
                                                .map(item =>
                                                    item
                                                        .utilisedPercentage
                                                ),

                                        backgroundColor:
                                            plottedLthwSplitSites.map(
                                                item => item.colour
                                            ),

                                        borderWidth: 0,
                                        stack: 'lthw',
                                        barThickness:
                                            lthwSplitBarThickness,
                                        maxBarThickness: 90
                                    },
                                    {
                                        label:
                                            'LTHW Rejected / to DAC',

                                        data:
                                            plottedLthwSplitSites
                                                .map(item =>
                                                    item
                                                        .rejectedPercentage
                                                ),

                                        backgroundColor:
                                            plottedLthwSplitSites.map(
                                                item => `${item.colour}66`
                                            ),


                                        borderWidth: 0,
                                        stack: 'lthw',
                                        borderRadius: 3,
                                        barThickness:
                                            lthwSplitBarThickness,
                                        maxBarThickness: 90
                                    }
                                ]
                            },

                            options: {
                                responsive: true,

                                maintainAspectRatio:
                                    false,

                                interaction: {
                                    mode: 'index',
                                    intersect: false
                                },

                                plugins: {
                                    legend: {
                                        display: false
                                    },

                                    tooltip: {
                                        backgroundColor:
                                            'rgba(15, 23, 42, 0.95)',

                                        titleColor:
                                            '#94a3b8',

                                        bodyColor:
                                            '#f8fafc',

                                        callbacks: {
                                            title(context) {
                                                const item =
                                                    plottedLthwSplitSites[
                                                        context[0]
                                                            .dataIndex
                                                    ];

                                                return item.name;
                                            },

                                            label(context) {
                                                const item =
                                                    plottedLthwSplitSites[
                                                        context
                                                            .dataIndex
                                                    ];

                                                const isUtilised =
                                                    context
                                                        .datasetIndex ===
                                                    0;

                                                const energy =
                                                    isUtilised
                                                        ? item
                                                            .utilisedKWh
                                                        : item
                                                            .rejectedKWh;

                                                return (
                                                    `${context.dataset.label}: ` +
                                                    `${context.raw.toFixed(1)}% ` +
                                                    `(${energy.toLocaleString(
                                                        'en-GB',
                                                        {
                                                            maximumFractionDigits:
                                                                1
                                                        }
                                                    )} kWh)`
                                                );
                                            },

                                            afterBody(context) {
                                                const item =
                                                    plottedLthwSplitSites[
                                                        context[0]
                                                            .dataIndex
                                                    ];

                                                return (
                                                    `Total generated: ` +
                                                    `${item.generatedKWh.toLocaleString(
                                                        'en-GB',
                                                        {
                                                            maximumFractionDigits:
                                                                1
                                                        }
                                                    )} kWh`
                                                );
                                            }
                                        }
                                    }
                                },

                                scales: {
                                    x: {
                                        stacked: true,

                                        ticks: {
                                            color:
                                                '#94a3b8',

                                            autoSkip: false,

                                            minRotation: 0,
                                            maxRotation: 0,
                                            padding: 8,

                                            font: {
                                                family:
                                                    'Outfit',

                                                size: 10
                                            }
                                        },

                                        grid: {
                                            display: false
                                        }
                                    },

                                    y: {
                                        stacked: true,
                                        beginAtZero: true,
                                        min: 0,
                                        max: 100,

                                        ticks: {
                                            color:
                                                '#94a3b8',

                                            callback(value) {
                                                return `${value}%`;
                                            }
                                        },

                                        grid: {
                                            color:
                                                'rgba(255,255,255,0.05)'
                                        },

                                        title: {
                                            display: true,

                                            text:
                                                'LTHW Generated (%)',

                                            color:
                                                '#64748b'
                                        }
                                    }
                                }
                            }
                        }
                    );

                comparisonLthwSplitChart
                    .sitesWithoutData =
                        lthwSplitSitesWithoutData;

                comparisonLthwSplitChart
                    .capableSiteCount =
                        lthwSplitCapableSites.length;

                comparisonLthwSplitChart
                    .plottedSiteCount =
                        plottedLthwSplitSites.length;

                comparisonLthwSplitChart.chartDescription =
                    'Bright = LTHW utilised • Muted = LTHW rejected / to DAC';

                registerChart(
                    'comparisonLthwSplitChart',
                    comparisonLthwSplitChart,
                    'LTHW Utilised vs Rejected',
                    null
                );
            } else {
                renderComparisonChartEmptyState(
                    'comparisonLthwSplitChart',
                    selectedSites.length,
                    lthwSplitCapableSites.length,
                    lthwSplitSitesWithoutData
                );
            }
        }
    }
}

async function addSelectedComparisonSite() {
    const select = document.getElementById('comparisonSiteSelect');

    if (!select || !select.value) {
        return;
    }

    const siteName = select.value;

    if (state.comparisonSites.includes(siteName)) {
        return;
    }

    const site = state.data.find(s => s.name === siteName);

    // Only fetch telemetry when this comparison site is selected.
    if (
        site &&
        isRealDataSite(siteName) &&
        (!site.hourly || site.hourly.length === 0)
    ) {
        await loadSiteCSV(siteName, {
            exposeRawData: false
        });
    }

    state.comparisonSites.push(siteName);

    renderCompareSitesPage();
    saveState();
}

function removeComparisonSite(siteName) {
    state.comparisonSites = state.comparisonSites.filter(
        name => name !== siteName
    );

    renderCompareSitesPage();
    saveState();
}

function exitComparisonMode() {
    state.viewMode = 'site';

    if (
        !state.selectedSite ||
        state.selectedSite === 'all'
    ) {
        state.selectedSite =
            state.comparisonSites[0] ||
            DEFAULT_SITE;
    }

    const select = document.getElementById('siteSelect');

    if (select) {
        select.value = state.selectedSite;
    }

    showDashboardPage('site');
    updateDashboard();
    saveState();
}

function openDashboardHome() {
    state.viewMode = 'home';
    state.selectedSite = 'all';

    const select = document.getElementById('siteSelect');

    if (select) {
        select.value = '';
    }

    showDashboardPage('home');

    resetOptimization();
    updateDashboard();
    saveState();

    window.scrollTo({
        top: 0,
        behavior: 'smooth'
    });
}

function showDashboardPage(pageName) {
    const standardPage = document.getElementById('standardDashboardPage');
    const comparePage = document.getElementById('compareSitesPage');

    if (standardPage) {
        standardPage.style.display =
            pageName === 'compare' ? 'none' : 'block';
    }

    if (comparePage) {
        comparePage.style.display =
            pageName === 'compare' ? 'block' : 'none';
    }

    const extractButton =
        document.getElementById('extractDataButton');

    if (extractButton) {
        extractButton.style.display =
            pageName === 'site'
                ? ''
                : 'none';
    }
}

async function exportPDF() {
    const { jsPDF } = window.jspdf;
    const doc = new jsPDF('p', 'mm', 'a4');
    const content = document.querySelector('.main-content');
    
    // Add user comments to the top of the PDF logic if needed or append at end
    const comments = document.getElementById('userComments').value;
    
    await html2canvas(content, {
        backgroundColor: '#0f172a',
        scale: 2
    }).then(canvas => {
        const imgData = canvas.toDataURL('image/png');
        const imgProps = doc.getImageProperties(imgData);
        const pdfWidth = doc.internal.pageSize.getWidth();
        const pdfHeight = (imgProps.height * pdfWidth) / imgProps.width;
        
        doc.addImage(imgData, 'PNG', 0, 0, pdfWidth, pdfHeight);
        
        if (comments) {
            doc.addPage();
            doc.setTextColor(0, 0, 0);
            doc.text("Analyst Comments:", 10, 10);
            doc.text(comments, 10, 20, { maxWidth: 180 });
        }
        
        doc.save(`Vital_Report_${state.selectedSite}_${new Date().toISOString().split('T')[0]}.pdf`);
    });
}

function extractData() {
    if (
        state.viewMode !== 'site' ||
        !state.selectedSite ||
        state.selectedSite === 'all'
    ) {
        alert(
            'Select an individual site before exporting data.'
        );
        return;
    }

    const site = state.data.find(
        item => item.name === state.selectedSite
    );

    if (!site) {
        alert('The selected site could not be found.');
        return;
    }

    const rows = getFilteredRows(
        site.hourly || []
    );

    if (rows.length === 0) {
        alert(
            'No telemetry is available for this site in the selected period.'
        );
        return;
    }

    const sumProfileValues = (
        profile,
        valueField
    ) => {
        if (!Array.isArray(profile)) {
            return null;
        }

        const values = profile
            .map(item => item?.[valueField])
            .filter(value =>
                Number.isFinite(value)
            );

        if (values.length === 0) {
            return null;
        }

        return values.reduce(
            (total, value) => total + value,
            0
        );
    };

    const getProfileSeries = (
        profile,
        seriesKey
    ) => {
        if (!Array.isArray(profile)) {
            return null;
        }

        return (
            profile.find(
                series =>
                    series?.key === seriesKey
            ) || null
        );
    };

    const siteSupportsMetric = (
        fieldName
    ) => {
        return rows.some(row => {
            const metrics =
                row.operationalMetrics;

            return (
                metrics &&
                fieldName in metrics
            );
        });
    };

    const siteSupportsBatteryMetric = (
        fieldName
    ) => {
        return rows.some(row => {
            const battery =
                row.operationalMetrics
                    ?.batteryProfile;

            return (
                battery &&
                fieldName in battery
            );
        });
    };

    const siteSupportsProfileSeries = (
        profileName,
        seriesKey
    ) => {
        return rows.some(row => {
            const profile =
                row.operationalMetrics
                    ?.[profileName];

            return (
                Array.isArray(profile) &&
                profile.some(series =>
                    series?.key === seriesKey
                )
            );
        });
    };

    const exportColumns = [
        {
            header:
                'CHP Generated Electricity (kW)',
            supported:
                siteSupportsMetric(
                    'generationKW'
                ),
            getValue: metrics =>
                metrics.generationKW
        },
        {
            header:
                'Imported Electricity (kW)',
            supported:
                siteSupportsMetric(
                    'importKW'
                ),
            getValue: metrics =>
                metrics.importKW
        },
        {
            header:
                'Exported Electricity (kW)',
            supported:
                siteSupportsMetric(
                    'exportKW'
                ),
            getValue: metrics =>
                metrics.exportKW
        },
        {
            header:
                'CHP Run Hours',
            supported:
                siteSupportsMetric(
                    'chpRunHours'
                ),
            getValue: metrics =>
                metrics.chpRunHours
        },
        {
            header:
                'Solar Generation (kW)',
            supported:
                siteSupportsProfileSeries(
                    'solarProfile',
                    'solar1'
                ) ||
                siteSupportsProfileSeries(
                    'solarProfile',
                    'solar2'
                ) ||
                siteSupportsProfileSeries(
                    'solarProfile',
                    'solar3'
                ) ||
                siteSupportsProfileSeries(
                    'solarProfile',
                    'solar4'
                ),
            getValue: metrics =>
                sumProfileValues(
                    metrics.solarProfile,
                    'valueKW'
                )
        },
        {
            header:
                'BESS Charging (kW)',
            supported:
                siteSupportsBatteryMetric(
                    'chargeKW'
                ),
            getValue: metrics =>
                metrics.batteryProfile
                    ?.chargeKW
        },
        {
            header:
                'BESS Discharging (kW)',
            supported:
                siteSupportsBatteryMetric(
                    'dischargeKW'
                ),
            getValue: metrics =>
                metrics.batteryProfile
                    ?.dischargeKW
        },
        {
            header:
                'BESS State of Charge (%)',
            supported:
                siteSupportsBatteryMetric(
                    'stateOfCharge'
                ),
            getValue: metrics =>
                metrics.batteryProfile
                    ?.stateOfCharge
        },
        {
            header:
                'ASHP 1 Heat Output (kW)',
            supported:
                siteSupportsProfileSeries(
                    'heatPumpProfile',
                    'ashp1'
                ),
            getValue: metrics =>
                getProfileSeries(
                    metrics.heatPumpProfile,
                    'ashp1'
                )?.heatKW
        },
        {
            header:
                'ASHP 1 COP',
            supported:
                siteSupportsProfileSeries(
                    'heatPumpProfile',
                    'ashp1'
                ),
            getValue: metrics =>
                getProfileSeries(
                    metrics.heatPumpProfile,
                    'ashp1'
                )?.cop
        },
        {
            header:
                'ASHP 2 Heat Output (kW)',
            supported:
                siteSupportsProfileSeries(
                    'heatPumpProfile',
                    'ashp2'
                ),
            getValue: metrics =>
                getProfileSeries(
                    metrics.heatPumpProfile,
                    'ashp2'
                )?.heatKW
        },
        {
            header:
                'ASHP 2 COP',
            supported:
                siteSupportsProfileSeries(
                    'heatPumpProfile',
                    'ashp2'
                ),
            getValue: metrics =>
                getProfileSeries(
                    metrics.heatPumpProfile,
                    'ashp2'
                )?.cop
        },
        {
            header:
                'WSHP Heat Output (kW)',
            supported:
                siteSupportsProfileSeries(
                    'heatPumpProfile',
                    'wshp'
                ),
            getValue: metrics =>
                getProfileSeries(
                    metrics.heatPumpProfile,
                    'wshp'
                )?.heatKW
        },
        {
            header:
                'WSHP COP',
            supported:
                siteSupportsProfileSeries(
                    'heatPumpProfile',
                    'wshp'
                ),
            getValue: metrics =>
                getProfileSeries(
                    metrics.heatPumpProfile,
                    'wshp'
                )?.cop
        },
        {
            header:
                'CHP Steam Output (kW)',
            supported:
                siteSupportsProfileSeries(
                    'steamProfile',
                    'chpSteam'
                ),
            getValue: metrics =>
                getProfileSeries(
                    metrics.steamProfile,
                    'chpSteam'
                )?.valueKW
        },
        {
            header:
                'Combi Steam Output (kW)',
            supported:
                siteSupportsProfileSeries(
                    'steamProfile',
                    'combiSteam'
                ),
            getValue: metrics =>
                getProfileSeries(
                    metrics.steamProfile,
                    'combiSteam'
                )?.valueKW
        },
        {
            header:
                'Boiler 1 Steam Output (kW)',
            supported:
                siteSupportsProfileSeries(
                    'steamProfile',
                    'boiler1Steam'
                ),
            getValue: metrics =>
                getProfileSeries(
                    metrics.steamProfile,
                    'boiler1Steam'
                )?.valueKW
        },
        {
            header:
                'Boiler 2 Steam Output (kW)',
            supported:
                siteSupportsProfileSeries(
                    'steamProfile',
                    'boiler2Steam'
                ),
            getValue: metrics =>
                getProfileSeries(
                    metrics.steamProfile,
                    'boiler2Steam'
                )?.valueKW
        },
        {
            header:
                'Boiler 3 Steam Output (kW)',
            supported:
                siteSupportsProfileSeries(
                    'steamProfile',
                    'boiler3Steam'
                ),
            getValue: metrics =>
                getProfileSeries(
                    metrics.steamProfile,
                    'boiler3Steam'
                )?.valueKW
        },
        {
            header:
                'Fired Boiler Steam Output (kW)',
            supported:
                siteSupportsProfileSeries(
                    'steamProfile',
                    'firedBoilerSteam'
                ),
            getValue: metrics =>
                getProfileSeries(
                    metrics.steamProfile,
                    'firedBoilerSteam'
                )?.valueKW
        },
        {
            header:
                'CHP LTHW Generated (kW)',
            supported:
                siteSupportsMetric(
                    'chpLthwGeneratedKW'
                ),
            getValue: metrics =>
                metrics.chpLthwGeneratedKW
        },
        {
            header:
                'CHP LTHW Utilised (kW)',
            supported:
                siteSupportsMetric(
                    'chpLthwUtilisedKW'
                ),
            getValue: metrics =>
                metrics.chpLthwUtilisedKW
        },
        {
            header:
                'CHP LTHW Rejected / to DAC (kW)',
            supported:
                siteSupportsMetric(
                    'chpLthwToDACKW'
                ),
            getValue: metrics => {
                const value =
                    metrics.chpLthwToDACKW;

                return Number.isFinite(value)
                    ? Math.abs(value)
                    : value;
            }
        },
        {
            header:
                'Outside Air Temperature (°C)',
            supported:
                siteSupportsMetric(
                    'outsideAirTemperature'
                ),
            getValue: metrics =>
                metrics.outsideAirTemperature
        }
        ].filter(column =>
            column.supported
        );

        const headers = [
            'Site',
            'Date',
            'Time',
            ...exportColumns.map(
                column => column.header
            )
        ];

    const worksheetRows = [
        headers
    ];

    rows.forEach(row => {
        const metrics =
            row.operationalMetrics || {};

        const metricValues =
            exportColumns.map(column =>
                column.getValue(metrics)
            );

        worksheetRows.push([
            site.name,
            row.date,
            row.time || '00:00',
            ...metricValues.map(value => {
                if (
                    value === null ||
                    value === undefined
                ) {
                    return null;
                }

                const numericValue =
                    Number(value);

                return Number.isFinite(numericValue)
                    ? numericValue
                    : null;
            })
        ]);
    });

    const worksheet =
        XLSX.utils.aoa_to_sheet(
            worksheetRows
        );

    worksheet['!autofilter'] = {
        ref: worksheet['!ref']
    };

    worksheet['!cols'] =
        headers.map((header, index) => ({
            wch:
                index === 0
                    ? 28
                    : index < 3
                        ? 14
                        : Math.max(
                            14,
                            Math.min(
                                header.length + 2,
                                32
                            )
                        )
        }));

    const workbook =
        XLSX.utils.book_new();

    XLSX.utils.book_append_sheet(
        workbook,
        worksheet,
        'Operational Data'
    );

    const range =
        getActiveDateRange();

    const safeSiteName =
        site.name
            .replace(
                /[^a-z0-9]+/gi,
                '_'
            )
            .replace(
                /^_+|_+$/g,
                ''
            );

    XLSX.writeFile(
        workbook,
        `${safeSiteName}_Operational_Data_` +
        `${range.from}_to_${range.to}.xlsx`
    );
}

// Load CSV telemetry for every site the registry marks as real-data.
// Runs sequentially so the fetch batches don't overwhelm a local server,
// and restores the user's selected site afterwards.
// Load real-site telemetry without touching state.selectedSite.
// Data loading and UI selection are deliberately separate concerns.
async function loadAllRealSiteCSVs() {
    const realSites = Object.keys(SITES).filter(name => isRealDataSite(name));

    for (const siteName of realSites) {
        try {
            await loadSiteCSV(siteName, { exposeRawData: false });
        } catch (err) {
            console.error(`Failed to load CSV data for ${siteName}:`, err);
        }
    }

    // Populate the raw-data panel only for the site the user is actually viewing.
    const visibleSite = state.selectedSite;
    if (visibleSite !== 'all' && isRealDataSite(visibleSite)) {
        await loadSiteCSV(visibleSite, { exposeRawData: true });
    } else {
        state.rawCSVHeaders = [];
        state.rawCSVRows = [];
        renderRawDataTable();
    }
}

async function loadSiteCSV(siteName = state.selectedSite, options = {}) {
    // CSV_RACE_FIX_V1: controllers are per site. Loading Christie must not
    // cancel Cheltenham, and neither may change the user's selection.
    window.activeCSVAbortControllers = window.activeCSVAbortControllers || {};
    const previousController = window.activeCSVAbortControllers[siteName];
    if (previousController) {
        try { previousController.abort(); } catch (e) {}
    }
    const controller = new AbortController();
    window.activeCSVAbortControllers[siteName] = controller;
    const signal = controller.signal;
    const exposeRawData = options.exposeRawData !== undefined
        ? options.exposeRawData
        : siteName === state.selectedSite;

    if (siteName === 'all') {
        if (siteName === state.selectedSite) {
            state.rawCSVHeaders = [];
            state.rawCSVRows = [];
            renderRawDataTable();
        }
        return;
    }

    // Build the list of candidate CSV filenames from the registry pattern.
    // Replaces four near-identical hardcoded blocks. Adding a real site is
    // now a `source.pattern` entry in SITES, not new code here.
    const filesToTry = [];
    const siteCfg = getSiteConfig(siteName);

    if (siteCfg && siteCfg.source.type === 'csv') {
        // DATA_MONTHS lists which months to look for. Extend this (or read
        // it from a manifest) as more months of data arrive.
        DATA_MONTHS.forEach(({ year, month }) => {
            const daysInMonth = new Date(year, month, 0).getDate();
            filesToTry.push(...buildCsvFilenames(siteName, year, month, daysInMonth));
        });
    }

    if (siteName === "The Christie") {
        try {
            let jsonUrl = 'christie_dashboard_data.json';
            if (window.location.origin && window.location.origin !== "null") {
                jsonUrl = `${window.location.origin}/christie_dashboard_data.json`;
            }
            const res = await fetch(jsonUrl, { signal });
            if (res.ok) {
                const christieJson = await res.json();
                const christieSite = state.data.find(s => s.name === "The Christie");
                if (christieSite) {
                    christieSite.dashboardData = christieJson.dashboardData;
                    christieSite.calorificValues = christieJson.calorificValues;
                    christieSite.indexationValues = christieJson.indexationValues;
                }
            }
        } catch (e) {
            if (e.name !== 'AbortError') {
                console.error("Fetch failed, loading from embedded fallback:", e);
                const christieSite = state.data.find(s => s.name === "The Christie");
                if (christieSite && !christieSite.dashboardData) {
                    const dataObj = JSON.parse(christieFallbackData);
                    christieSite.dashboardData = dataObj.dashboardData;
                    christieSite.calorificValues = dataObj.calorificValues;
                    christieSite.indexationValues = dataObj.indexationValues;
                }
            }
        }
    }

    if (signal.aborted) return;

    // Attempt to discover which files exist via a directory listing to avoid heavy 404 queries
    let filesToFetch = [...filesToTry];
    try {
        let rootUrl = '/';
        if (window.location.origin && window.location.origin !== "null") {
            rootUrl = `${window.location.origin}/`;
        }
        const rootRes = await fetch(rootUrl, { signal });
        if (rootRes.ok) {
            const html = await rootRes.text();
            const parser = new DOMParser();
            const doc = parser.parseFromString(html, 'text/html');
            const links = Array.from(doc.querySelectorAll('a'));
            const existingFiles = new Set(
                links
                    .map(a => {
                        const href = a.getAttribute('href') || '';
                        try {
                            return decodeURIComponent(href).split('/').pop();
                        } catch (err) {
                            return href.split('/').pop();
                        }
                    })
                    .filter(name => name.endsWith('.csv'))
            );
            if (existingFiles.size > 0) {
                filesToFetch = filesToTry.filter(f => existingFiles.has(f));
                console.log(`Directory scanning filtered list from ${filesToTry.length} to ${filesToFetch.length} existing CSV files.`);
            }
        }
    } catch (e) {
        if (e.name !== 'AbortError') {
            console.log("Failed to fetch directory listing, falling back to brute-force list:", e);
        }
    }

    if (signal.aborted) return;

    // Fetch all files in batches of 5 to avoid clogging the single-threaded local server's concurrent connection limit
    const results = [];
    const chunkSize = 5;
    for (let i = 0; i < filesToFetch.length; i += chunkSize) {
        if (signal.aborted) break;
        const chunk = filesToFetch.slice(i, i + chunkSize);
        const chunkResults = await Promise.all(
            chunk.map(async filename => {
                if (signal.aborted) return null;
                try {
                    let url = filename;
                    if (window.location.origin && window.location.origin !== "null") {
                        url = `${window.location.origin}/${filename}`;
                    }
                    const fetchUrl = `${url}?v=${Date.now()}`;

                    const response = await fetch(fetchUrl, {
                        signal,
                        cache: "no-store"
                    });
                    if (response.ok) {
                        return { filename, text: await response.text() };
                    }
                } catch (e) { }
                return null;
            })
        );
        if (signal.aborted) break;
        results.push(...chunkResults);
    }

    if (signal.aborted) return;

    // Filter out nulls, deduplicate by content (in case both a corrected and normal file exist for same day, prefer corrected)
    const seenDays = new Set();
    const validFiles = [];
    for (const result of results) {
        if (!result) continue;
        // Extract the date key from the filename (supporting DD-MM-YYYY and YYYY-MM-DD)
        const dateMatch = result.filename.match(/(\d{2}-\d{2}-\d{4})/) || result.filename.match(/(\d{4}-\d{2}-\d{2})/);
        const dayKey = dateMatch ? dateMatch[1] : result.filename;
        // 'corrected' files appear after plain ones in the list, so they will overwrite
        if (seenDays.has(dayKey)) {
            // Replace the previous entry for this day
            const idx = validFiles.findIndex(f => f.dayKey === dayKey);
            if (idx >= 0) validFiles[idx] = { ...result, dayKey };
        } else {
            seenDays.add(dayKey);
            validFiles.push({ ...result, dayKey });
        }
    }

    // Sort by date (parsing dayKey DD-MM-YYYY or YYYY-MM-DD)
    validFiles.sort((a, b) => {
        const parseDate = (s) => {
            if (s.match(/^\d{4}-\d{2}-\d{2}$/)) {
                const p = s.split('-');
                return new Date(p[0], p[1]-1, p[2]);
            }
            if (s.match(/^\d{2}-\d{2}-\d{4}$/)) {
                const p = s.split('-');
                return new Date(p[2], p[1]-1, p[0]);
            }
            const m1 = s.match(/(\d{2})-(\d{2})-(\d{4})/);
            if (m1) return new Date(m1[3], m1[2]-1, m1[1]);
            const m2 = s.match(/(\d{4})-(\d{2})-(\d{2})/);
            if (m2) return new Date(m2[1], m2[2]-1, m2[3]);
            return new Date();
        };
        return parseDate(a.dayKey) - parseDate(b.dayKey);
    });

    if (validFiles.length === 0) {
        console.log(`No CSV found for ${siteName}`);
        
        // A real-data site with no CSV files is an ERROR STATE, not a cue to
        // invent data. The old code generated ~1,440 rows of fake half-hourly
        // readings here, indistinguishable from measured data.
        //
        // We now fail loudly and leave the site empty so the UI can show an
        // honest "no data" message.
        if (isRealDataSite(siteName)) {
            console.error(
                `No CSV files found for real-data site "${siteName}". ` +
                `Expected files matching "${getSiteConfig(siteName).source.pattern}". ` +
                `Check the files are present and the server is running.`
            );

            const targetSite = state.data.find(s => s.name === siteName);
            if (targetSite) {
                targetSite.hourly = [];
                targetSite.dataError = 'CSV files not found';
            }
        }


        state.rawCSVHeaders = [];
        state.rawCSVRows = [];
        renderRawDataTable();
        return;
    }

    // Parse and merge all files
    parseSiteCSVMultiple(
        validFiles.map(f => f.text),
        siteName,
        { exposeRawData }
    );

console.log(`Loaded ${validFiles.length} CSV file(s) for ${siteName}`);

} // closes loadSiteCSV()

function toggleRawData() {
    state.showRawData = !state.showRawData;
    const container = document.getElementById('rawDataContainer');
    const text = document.getElementById('toggleText');
    container.style.display = state.showRawData ? 'block' : 'none';
    text.textContent = state.showRawData ? 'Hide Raw Data' : 'Show Raw Data';
}

function isParsedCsvTimestampInActiveRange(parsedTimestamp) {
    const range = getActiveDateRange();

    if (state.timeRange !== '24h' || range.custom) {
        const isoDate = parsedTimestamp.isoDate;
        if (range.from && isoDate < range.from) return false;
        if (range.to && isoDate > range.to) return false;
        return true;
    }

    const endTime = get24HourEndTime(getVisibleTelemetry());
    if (!endTime) return false;

    const startTime = new Date(endTime);
    startTime.setHours(startTime.getHours() - 24);

    const rowTime = new Date(
        parsedTimestamp.year,
        parsedTimestamp.month - 1,
        parsedTimestamp.day
    );
    const [hour, minute] = (parsedTimestamp.time || '00:00')
        .split(':')
        .map(Number);
    rowTime.setHours(hour, minute, 0, 0);

    return rowTime > startTime && rowTime <= endTime;
}

function renderRawDataTable() {
    const header = document.getElementById('csvHeader');
    const body = document.getElementById('csvBody');
    const dateStart = document.getElementById('dateStart').value;
    const dateEnd = document.getElementById('dateEnd').value;
    
    header.innerHTML = '';
    body.innerHTML = '';

    if (state.rawCSVHeaders.length === 0) {

        if (state.selectedSite === 'all') {
            // REVIEW: Raw Data fallback exposes forecastGas / forecastElec. 
            // Confirm source of genuine real-site forecast data. 
            // Don't present copied/derived placeholders as real forecasts.
            const fallbackHeaders = ['Site Name', 'Date', 'Time', 'Actual Gas (MWh)', 'Actual Elec (MWh)', 'Forecast Gas (MWh)', 'Forecast Elec (MWh)', 'Heat Demand (kWh)'];
            
            // Render Headers
            const hRow = document.createElement('tr');
            fallbackHeaders.forEach(h => {
                const th = document.createElement('th');
                th.textContent = h;
                hRow.appendChild(th);
            });
            header.appendChild(hRow);

            // Filter and Render Rows from all sites
            let allRows = [];
            state.data.forEach(s => {
                if (s.hourly && s.hourly.length > 0) {
                    const rows = getFilteredRows(s.hourly);
                    rows.forEach(h => {
                        allRows.push({
                            siteName: s.name,
                            ...h
                        });
                    });
                }
            });

            // Sort by Date & Time descending
            allRows.sort((a, b) => (b.date + ' ' + b.time).localeCompare(a.date + ' ' + a.time));

            if (allRows.length === 0) {
                const emptyTemplate = document.getElementById('rawDataEmptyRowTemplate');
                if (!emptyTemplate) {
                    console.error('Missing rawDataEmptyRowTemplate');
                    return;
                }
                body.replaceChildren(emptyTemplate.content.cloneNode(true));
                return;
            }

            // Render up to 500 rows for performance
            allRows.slice(0, 500).forEach(h => {
                const tr = document.createElement('tr');
                const values = [
                    h.siteName,
                    h.date, 
                    h.time || '-', 
                    (h.actualGas || 0).toFixed(4), 
                    (h.actualElec || 0).toFixed(4),
                    (h.forecastGas || 0).toFixed(4),
                    (h.forecastElec || 0).toFixed(4),
                    (h.heatDemand || 0).toFixed(1)
                ];
                values.forEach(v => {
                    const td = document.createElement('td');
                    td.textContent = v;
                    tr.appendChild(td);
                });
                body.appendChild(tr);
            });
            return;
        }

        const site = state.data.find(s => s.name === state.selectedSite);
        if (site && site.hourly && site.hourly.length > 0) {
            const fallbackHeaders = ['Date', 'Time', 'Actual Gas (MWh)', 'Actual Elec (MWh)', 'Forecast Gas (MWh)', 'Forecast Elec (MWh)', 'Heat Demand (kWh)'];
            
            // Render Headers
            const hRow = document.createElement('tr');
            fallbackHeaders.forEach(h => {
                const th = document.createElement('th');
                th.textContent = h;
                hRow.appendChild(th);
            });
            header.appendChild(hRow);

            // Filter and Render Rows
            const rows = getFilteredRows(site.hourly);

            rows.slice(0, 500).forEach(h => {
                const tr = document.createElement('tr');
                const values = [
                    h.date, 
                    h.time || '-', 
                    (h.actualGas || 0).toFixed(4), 
                    (h.actualElec || 0).toFixed(4),
                    (h.forecastGas || 0).toFixed(4),
                    (h.forecastElec || 0).toFixed(4),
                    (h.heatDemand || 0).toFixed(1)
                ];
                values.forEach(v => {
                    const td = document.createElement('td');
                    td.textContent = v;
                    tr.appendChild(td);
                });
                body.appendChild(tr);
            });
            return;
        } else {
            body.innerHTML = '<tr><td colspan="100%" style="text-align: center; padding: 2rem; color: var(--text-muted);">No data available for this selection.</td></tr>';
            return;
        }
    }

    // Render Headers for CSV Data
    const hRow = document.createElement('tr');
    state.rawCSVHeaders.forEach(h => {
        const th = document.createElement('th');
        th.textContent = h.replace('CGH.', '').replace('CH ', '').replace(/\(.*\)/, '').trim();
        hRow.appendChild(th);
    });
    header.appendChild(hRow);

    // Filter and Render Rows
    let filteredRows = state.rawCSVRows;
    let dateFrom = dateStart || null;
    let dateTo = dateEnd || null;

    if (!dateFrom && !dateTo) {
        const r = getActiveDateRange();
        dateFrom = r.from;
        dateTo = r.to;
    }
    if (dateFrom || dateTo) {
        filteredRows = state.rawCSVRows.filter(row => {
            const timestamp = row[0];
            if (!timestamp) return false;
            const parsedTimestamp = parseCSVTimestamp(timestamp);
            if (!parsedTimestamp) return false;
            if (state.timeRange === '24h' && !getActiveDateRange().custom) {
                  return isParsedCsvTimestampInActiveRange(parsedTimestamp);
              }
              const isoDate = parsedTimestamp.isoDate;
              if (dateFrom && isoDate < dateFrom) return false;
              if (dateTo && isoDate > dateTo) return false;
              return true;
        });
    }

    if (filteredRows.length === 0) {
          const emptyTemplate = document.getElementById('rawDataEmptyRowTemplate');
          if (!emptyTemplate) {
              console.error('Missing rawDataEmptyRowTemplate');
              return;
          }
          body.replaceChildren(emptyTemplate.content.cloneNode(true));
          return;
      }

    // Render up to 500 rows for performance
    filteredRows.slice(0, 500).forEach(cols => {
        const tr = document.createElement('tr');
        cols.forEach(c => {
            const td = document.createElement('td');
            td.textContent = c.trim();
            tr.appendChild(td);
        });
        body.appendChild(tr);
    });
}

function closeDeepDive() {
    document.getElementById('deepDiveModal').style.display = 'none';
}

function formatMetricValue(val, type) {
    switch (type) {
        case 'energy':
            return val.toFixed(1) + ' MWh';
        case 'carbon':
            return val.toFixed(1) + ' tCO2e';
        case 'financial':
        case 'deductions':
        case 'savings':
        case 'potential':
            return '£' + (val / 1000).toFixed(1) + 'k';
        default:
            return val.toFixed(1);
    }
}

window.drillDownToSite = async function(siteName) {
    state.selectedSite = siteName;
    const select = document.getElementById('siteSelect');
    if (select) {
        select.value = siteName;
    }
    closeDeepDive();
    await loadSiteCSV(siteName, { exposeRawData: true });
    if (state.selectedSite !== siteName) {
        return;
    }
    updateDashboard();
    saveState();
};

function renderPortfolioDeepDive(type, title, content) {
    let typeLabel = '';
    switch (type) {
        case 'energy': typeLabel = 'Total Energy Consumption'; break;
        case 'carbon': typeLabel = 'Carbon Emissions'; break;
        case 'financial': typeLabel = 'Financial Cost'; break;
        case 'deductions': typeLabel = 'Availability Deductions'; break;
        case 'savings': typeLabel = 'Avoided Costs (Savings)'; break;
        case 'potential': typeLabel = 'Potential Savings'; break;
    }
    
    title.innerHTML = `Portfolio Contribution: <span style="color: var(--primary)">${typeLabel}</span>`;

    // Calculate site contributions
    const siteStats = state.data.map(site => {
        const stats = getSiteStats(site);
        let val = 0;
        let detailText = '';
        switch (type) {
            case 'energy':
                val = stats.energyVal;
                detailText = `Gas: ${stats.gasVol.toFixed(1)} MWh | Elec: ${(stats.elecDayVol + stats.elecNightVol).toFixed(1)} MWh`;
                break;
            case 'carbon': {
                const gasCarbonFactor =
                    site.metrics?.carbonFactorGas ??
                    CONSTANTS.CARBON_GAS;

                const elecCarbonFactor =
                    site.metrics?.carbonFactorElec ??
                    CONSTANTS.CARBON_ELEC;

                val = stats.carbonVal;

                detailText =
                    `Gas CO2: ${
                        (
                            stats.gasVol *
                            gasCarbonFactor
                        ).toFixed(1)
                    }t | Elec CO2: ${
                        (
                            (
                                stats.elecDayVol +
                                stats.elecNightVol
                            ) *
                            elecCarbonFactor
                        ).toFixed(1)
                    }t`;

                break;
            }
            case 'financial':
                val = stats.costVal;
                detailText = `Gas: £${(stats.gasCost / 1000).toFixed(1)}k | Elec: £${(stats.elecCost / 1000).toFixed(1)}k`;
                break;
            case 'deductions':
                val = stats.deductionsVal;
                detailText = `Points: ${stats.deductionPoints}`;
                break;
            case 'savings':
                val = stats.savingsVal;
                detailText = `CHP Self-Gen: £${(stats.savingsVal * 0.47 / 1000).toFixed(1)}k | Recovery: £${(stats.savingsVal * 0.29 / 1000).toFixed(1)}k`;
                break;
            case 'potential':
                val = stats.potentialVal;
                detailText = `CHP Mod: £${(stats.potentialVal * 0.3 / 1000).toFixed(1)}k | Storage: £${(stats.potentialVal * 0.2 / 1000).toFixed(1)}k`;
                break;
        }
        return { site, val, detailText };
    });

    // Sort in descending order
    siteStats.sort((a, b) => b.val - a.val);

    const totalVal = siteStats.reduce((sum, item) => sum + item.val, 0);

    // Dynamic Colors for top 5 contributors
    const colors = [
        '#6366f1', // indigo
        '#f43f5e', // rose
        '#10b981', // emerald
        '#f59e0b', // amber
        '#8b5cf6', // purple
    ];
    const otherColor = '#64748b'; // slate grey for other sites

    // Grouping contributors for the visual stacked bar
    const visualSegments = [];
    let otherSum = 0;

    siteStats.forEach(item => {
        if (item.val <= 0) return;
        if (visualSegments.length < 5) {
            visualSegments.push({
                name: item.site.name,
                val: item.val,
                color: colors[visualSegments.length]
            });
        } else {
            otherSum += item.val;
        }
    });

    if (otherSum > 0) {
        visualSegments.push({
            name: 'Other Sites',
            val: otherSum,
            color: otherColor
        });
    }

    let segmentsHtml = '';
    let legendHtml = '';

    if (totalVal <= 0) {
        segmentsHtml = `<div style="width: 100%; background: #475569; height: 100%; display: flex; align-items: center; justify-content: center; font-size: 0.8rem; color: #cbd5e1;">No active data for this metric in selected period</div>`;
    } else {
        visualSegments.forEach(item => {
            const pct = (item.val / totalVal) * 100;
            segmentsHtml += `
                <div style="width: ${pct}%; background-color: ${item.color}; height: 100%; transition: all 0.3s;" 
                     title="${item.name}: ${pct.toFixed(1)}% (${formatMetricValue(item.val, type)})"></div>`;
            
            legendHtml += `
                <div style="display: flex; align-items: center; gap: 0.4rem; font-size: 0.8rem; background: rgba(255,255,255,0.03); border: 1px solid var(--border); padding: 0.3rem 0.6rem; border-radius: 9999px;">
                    <div style="width: 8px; height: 8px; border-radius: 50%; background-color: ${item.color};"></div>
                    <span style="color: var(--text-muted);">${item.name} <strong style="color: white; margin-left: 0.2rem;">${pct.toFixed(1)}%</strong></span>
                </div>`;
        });
    }

    let html = `
        <div style="margin-bottom: 2rem; background: rgba(255, 255, 255, 0.02); border: 1px solid var(--border); padding: 1.5rem; border-radius: 1rem; backdrop-filter: blur(8px);">
            <div style="display: flex; justify-content: space-between; font-size: 0.85rem; color: var(--text-muted); margin-bottom: 0.8rem; font-family: 'Outfit', sans-serif;">
                <span>Metric Contribution Distribution</span>
                <span>Portfolio Total: <strong style="color: white; font-size: 1rem;">${formatMetricValue(totalVal, type)}</strong></span>
            </div>
            <div style="display: flex; height: 16px; border-radius: 9999px; overflow: hidden; background: rgba(0,0,0,0.4); border: 1px solid rgba(255,255,255,0.05); margin-bottom: 1.2rem; box-shadow: inset 0 2px 4px rgba(0,0,0,0.3);">
                ${segmentsHtml}
            </div>
            <div style="display: flex; flex-wrap: wrap; gap: 0.6rem; justify-content: start;">
                ${legendHtml}
            </div>
        </div>

        <div class="table-container" style="padding: 1rem; max-height: 380px; overflow-y: auto; border: 1px solid var(--border); border-radius: 1rem; background: rgba(15, 23, 42, 0.2);">
            <table style="width: 100%; border-collapse: collapse;">
                <thead>
                    <tr style="border-bottom: 1px solid var(--border);">
                        <th style="width: 8%; text-align: left; padding: 0.8rem;">Rank</th>
                        <th style="width: 32%; text-align: left; padding: 0.8rem;">Site</th>
                        <th style="width: 25%; text-align: right; padding: 0.8rem;">Contribution</th>
                        <th style="width: 15%; text-align: right; padding: 0.8rem;">% Share</th>
                        <th style="width: 20%; text-align: right; padding: 0.8rem;">Explore</th>
                    </tr>
                </thead>
                <tbody>`;

    siteStats.forEach((item, idx) => {
        const pct = totalVal > 0 ? (item.val / totalVal) * 100 : 0;
        
        // Find legend color if it was top 5
        let pillColor = 'rgba(255, 255, 255, 0.15)';
        const matchedSeg = visualSegments.find(vs => vs.name === item.site.name);
        if (matchedSeg) {
            pillColor = matchedSeg.color;
        } else if (item.val > 0) {
            pillColor = otherColor;
        }

        html += `
            <tr style="border-bottom: 1px solid rgba(255, 255, 255, 0.02); transition: background-color 0.2s; cursor: pointer;" 
                onclick="drillDownToSite('${item.site.name.replace(/'/g, "\\'")}')"
                onmouseover="this.style.backgroundColor='rgba(255, 255, 255, 0.02)'" 
                onmouseout="this.style.backgroundColor='transparent'">
                <td style="padding: 0.8rem; font-weight: bold; color: var(--text-muted);">#${idx + 1}</td>
                <td style="padding: 0.8rem; display: flex; align-items: center; gap: 0.5rem; font-weight: 600; color: white;">
                    <div style="width: 6px; height: 6px; border-radius: 50%; background-color: ${pillColor};"></div>
                    ${item.site.name}
                </td>
                <td style="padding: 0.8rem; text-align: right; font-weight: bold;">
                    <div>${formatMetricValue(item.val, type)}</div>
                    <div style="font-size: 0.75rem; color: var(--text-muted); font-weight: normal; margin-top: 0.1rem;">${item.detailText}</div>
                </td>
                <td style="padding: 0.8rem; text-align: right; font-weight: bold; color: ${pct > 0 ? 'var(--primary)' : 'var(--text-muted)'};">
                    ${pct.toFixed(1)}%
                </td>
                <td style="padding: 0.8rem; text-align: right;">
                    <button class="btn btn-outline" style="padding: 0.3rem 0.6rem; font-size: 0.75rem; border-radius: 0.5rem; transition: all 0.2s;" 
                            onclick="event.stopPropagation(); drillDownToSite('${item.site.name.replace(/'/g, "\\'")}')">
                        Drill Down
                    </button>
                </td>
            </tr>`;
    });

    html += `
                </tbody>
            </table>
        </div>`;

    content.innerHTML = html;
}

function openDeepDive(type) {
    const siteName = state.selectedSite;
    const modal = document.getElementById('deepDiveModal');
    const title = document.getElementById('deepDiveTitle');
    const content = document.getElementById('deepDiveContent');

    if (siteName === 'all') {
        renderPortfolioDeepDive(
            type,
            title,
            content
        );
        modal.style.display = 'flex';
        return;
    }

    let site = state.data.find(
        s => s.name === siteName
    );

    if (!site) {
    site =
        state.data.find(
            s => s.name === DEFAULT_SITE
        ) ||
        state.data[0];
}

    if (!site) {
        alert("Please select or add a site first.");
        return;
    }

    modal.style.display = 'flex';
    const loadingTemplate = document.getElementById('deepDiveLoadingTemplate');
      if (!loadingTemplate) {
          console.error('Missing deepDiveLoadingTemplate');
          return;
      }
      content.replaceChildren(loadingTemplate.content.cloneNode(true));

    switch(type) {
        case 'energy':
            renderEnergyDeepDive(site, title, content);
            break;
        case 'carbon':
            renderCarbonDeepDive(site, title, content);
            break;
        case 'financial':
            renderFinancialDeepDive(site, title, content);
            break;
        case 'deductions':
            renderDeductionsDeepDive(site, title, content);
            break;
        case 'savings':
            renderSavingsDeepDive(site, title, content);
            break;
        case 'potential':
            renderPotentialDeepDive(site, title, content);
            break;
    }
}

function renderRemainingDeepDiveNoTelemetry(
      content,
      message,
      iconName = 'info'
  ) {
      const template = document.getElementById(
          'remainingDeepDiveNoTelemetryTemplate'
      );
      if (!template) {
          console.error('Missing remainingDeepDiveNoTelemetryTemplate');
          return;
      }
      const fragment = template.content.cloneNode(true);
      const icon = fragment.querySelector('[data-lucide]');
      const text = fragment.querySelector(
          '.remaining-deep-dive-no-telemetry-message'
      );
      icon.setAttribute('data-lucide', iconName);
      text.textContent = message;
      content.replaceChildren(fragment);
      if (window.lucide) lucide.createIcons();
  }
  function renderEnergyDeepDive(site, title, content) {
    title.innerHTML = `Energy Consumption Deep Dive: <span style="color: var(--primary)">${site.name}</span>`;
    
    const stats = getSiteStats(site);
    const segments = {
        'Morning (06:00-12:00)': { actual: 0, exp: 0 },
        'Afternoon (12:00-18:00)': { actual: 0, exp: 0 },
        'Evening (18:00-00:00)': { actual: 0, exp: 0 },
        'Night (00:00-06:00)': { actual: 0, exp: 0 }
    };

    if (!stats.rows || stats.rows.length === 0) {
        const emptyTemplate = document.getElementById(
              'deepDiveNoEnergyDataTemplate'
          );
          if (!emptyTemplate) {
              console.error('Missing deepDiveNoEnergyDataTemplate');
              return;
          }
          content.replaceChildren(emptyTemplate.content.cloneNode(true));
        if (window.lucide) lucide.createIcons();
        return;
    }

    stats.rows.forEach(h => {
        if (!h.time) return;
        const hour = parseInt(h.time.split(':')[0] || 0);
        let seg = '';
        if (hour >= 6 && hour < 12) seg = 'Morning (06:00-12:00)';
        else if (hour >= 12 && hour < 18) seg = 'Afternoon (12:00-18:00)';
        else if (hour >= 18 && hour < 24) seg = 'Evening (18:00-00:00)';
        else seg = 'Night (00:00-06:00)';
        
        segments[seg].actual += (parseFloat(h.actualGas) || 0) + (parseFloat(h.actualElec) || 0);
        segments[seg].exp += (parseFloat(h.expectedGas) || 0) + (parseFloat(h.expectedElec) || 0);
    });

    let html = `
        <div class="table-container" style="padding: 1.5rem;">
            <table style="width: 100%;">
                <thead>
                    <tr>
                        <th style="text-align: left;">Time Segment</th>
                        <th style="text-align: right;">Actual (MWh)</th>
                        <th style="text-align: right;">Expected (MWh)</th>
                        <th style="text-align: right;">Variance</th>
                    </tr>
                </thead>
                <tbody>`;
    
    Object.keys(segments).forEach(seg => {
        const s = segments[seg];
        const exp = s.exp || 1; // Prevent division by zero
        const varPct = ((s.actual / exp) - 1) * 100;
        const color = varPct > 0 ? 'var(--danger)' : 'var(--success)';
        html += `
            <tr>
                <td>${seg}</td>
                <td style="text-align: right; font-weight: bold;">${s.actual.toFixed(1)}</td>
                <td style="text-align: right;">${s.exp.toFixed(1)}</td>
                <td style="text-align: right; color: ${color};">${varPct > 0 ? '+' : ''}${varPct.toFixed(1)}%</td>
            </tr>`;
    });

    html += `</tbody>
        <tfoot>
            <tr style="border-top: 2px solid var(--border); font-weight: bold;">
                <td>Total Energy</td>
                <td style="text-align: right;">${stats.energyVal.toFixed(1)} MWh</td>
                <td style="text-align: right;">${(stats.expGas + stats.expElec).toFixed(1)} MWh</td>
                <td style="text-align: right; color: ${((stats.energyVal / (stats.expGas + stats.expElec)) - 1) > 0 ? 'var(--danger)' : 'var(--success)'};">
                    ${(((stats.energyVal / (stats.expGas + stats.expElec || 1)) - 1) * 100).toFixed(1)}%
                </td>
            </tr>
        </tfoot>
    </table></div>`;
    content.innerHTML = html;
}

function renderCarbonDeepDive(site, title, content) {
    title.innerHTML = `Carbon Emissions Breakdown: <span style="color: #10b981">${site.name}</span>`;
    
    const stats = getSiteStats(site);
      if (!stats.rows || stats.rows.length === 0) {
          renderRemainingDeepDiveNoTelemetry(
              content,
              'No carbon data available for this site in the selected time range.',
              'leaf'
          );
          return;
      }
    const gasCarbonFactor = site.metrics?.carbonFactorGas ?? CONSTANTS.CARBON_GAS;
    const elecCarbonFactor = site.metrics?.carbonFactorElec ?? CONSTANTS.CARBON_ELEC;

    
    const segments = {
        'Morning (06:00-12:00)': { actual: 0, target: 0 },
        'Day / Afternoon (12:00-18:00)': { actual: 0, target: 0 },
        'Evening (18:00-00:00)': { actual: 0, target: 0 },
        'Night (00:00-06:00)': { actual: 0, target: 0 }
    };

    stats.rows.forEach(h => {
        if (!h.time) return;
        const hour = parseInt(h.time.split(':')[0] || 0);
        let segKey = 'Night (00:00-06:00)';
        if (hour >= 6 && hour < 12) segKey = 'Morning (06:00-12:00)';
        else if (hour >= 12 && hour < 18) segKey = 'Day / Afternoon (12:00-18:00)';
        else if (hour >= 18 && hour < 24) segKey = 'Evening (18:00-00:00)';

        const actualCarbon =
            (h.actualGas * gasCarbonFactor) +
            (h.actualElec * elecCarbonFactor);

        const targetCarbon =
            (h.expectedGas * gasCarbonFactor) +
            (h.expectedElec * elecCarbonFactor);

        segments[segKey].actual += actualCarbon;
        segments[segKey].target += targetCarbon;
    });

    const fmt = (v) => v !== null && v !== undefined && !isNaN(v) ? v.toFixed(1) : '0.0';

    let html = `
        <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 2rem;">
            <div class="table-container" style="padding: 1.5rem;">
                <h3 style="margin-bottom: 1.5rem; color: #10b981; font-size: 1.1rem; display: flex; align-items: center; gap: 0.5rem;">
                    <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="color: #10b981;"><path d="M12 2v20M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/></svg>
                    Emissions by Source
                </h3>
                <table style="width: 100%; border-collapse: collapse;">
                    <tr style="border-bottom: 1px solid var(--border);">
                        <td style="padding: 0.8rem 0;">Electricity (Grid)</td>
                        <td style="text-align: right; font-weight: bold; padding: 0.8rem 0; color: white;">${(((stats.elecDayVol + stats.elecNightVol) * elecCarbonFactor).toFixed(1))} tCO2e</td>
                    </tr>
                    <tr style="border-bottom: 1px solid var(--border);">
                        <td style="padding: 0.8rem 0;">Natural Gas</td>
                        <td style="text-align: right; font-weight: bold; padding: 0.8rem 0; color: white;">${(stats.gasVol * gasCarbonFactor).toFixed(1)} tCO2e</td>
                    </tr>
                    <tr style="font-size: 1.1rem; font-weight: bold; color: #10b981;">
                        <td style="padding: 1rem 0;">Total Emissions</td>
                        <td style="text-align: right; padding: 1rem 0;">${stats.carbonVal.toFixed(1)} tCO2e</td>
                    </tr>
                </table>
            </div>
            <div class="table-container" style="padding: 1.5rem;">
                <h3 style="margin-bottom: 1.5rem; color: #10b981; font-size: 1.1rem; display: flex; align-items: center; gap: 0.5rem;">
                    <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="color: #10b981;"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>
                    Segmented Performance
                </h3>
                <table style="width: 100%; border-collapse: collapse;">
                    <thead>
                        <tr style="border-bottom: 2px solid rgba(255,255,255,0.1); color: var(--text-muted); font-size: 0.85rem; text-align: left;">
                            <th style="padding: 0.6rem 0.5rem;">Time Period</th>
                            <th style="padding: 0.6rem 0.5rem; text-align: right;">Actual (tCO2e)</th>
                            <th style="padding: 0.6rem 0.5rem; text-align: right;">Target (tCO2e)</th>
                        </tr>
                    </thead>
                    <tbody style="font-size: 0.85rem;">`;
    
    Object.keys(segments).forEach(key => {
        html += `
            <tr style="border-bottom: 1px solid rgba(255,255,255,0.05); color: var(--text-main);">
                <td style="padding: 0.8rem 0.5rem; font-weight: 600; color: white;">${key}</td>
                <td style="padding: 0.8rem 0.5rem; text-align: right; color: #10b981; font-weight: bold;">${fmt(segments[key].actual)}</td>
                <td style="padding: 0.8rem 0.5rem; text-align: right; color: var(--text-muted);">${fmt(segments[key].target)}</td>
            </tr>`;
    });

    html += `
                    </tbody>
                    <tfoot>
                        <tr style="font-weight: bold; border-top: 2px solid rgba(255,255,255,0.15); color: #10b981;">
                            <td style="padding: 0.8rem 0.5rem;">Total Sum</td>
                            <td style="padding: 0.8rem 0.5rem; text-align: right;">${stats.carbonVal.toFixed(1)}</td>
                            <td style="padding: 0.8rem 0.5rem; text-align: right; color: var(--text-muted);">${(Object.values(segments).reduce((sum, seg) => sum + seg.target, 0)).toFixed(1)}</td>
                        </tr>
                    </tfoot>
                </table>
            </div>
        </div>`;
    content.innerHTML = html;
}

function renderFinancialDeepDive(site, title, content) {
    title.innerHTML = `Financial Deep Dive: <span style="color: #f59e0b">${site.name}</span>`;
    
    const stats = getSiteStats(site);
    
    if (!stats.rows || stats.rows.length === 0) {
        content.innerHTML = `<div style="padding: 3rem; text-align: center; color: var(--text-muted);">
            <i data-lucide="banknote" style="width: 48px; height: 48px; margin-bottom: 1rem; opacity: 0.5;"></i>
            <p>No financial records available for this site in the selected time range.</p>
        </div>`;
        if (window.lucide) lucide.createIcons();
        return;
    }

    const html = `
        <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 2rem;">
            <div class="table-container" style="padding: 1.5rem;">
                <h3 style="margin-bottom: 1.5rem; color: #818cf8;">Electricity Consumption & Cost</h3>
                <table style="width: 100%;">
                    <tr><td>Day Volume (08:00 - 00:00)</td><td style="text-align: right; font-weight: bold;">${stats.elecDayVol.toFixed(1)} MWh</td></tr>
                    <tr><td>Night Volume (00:00 - 08:00)</td><td style="text-align: right; font-weight: bold;">${stats.elecNightVol.toFixed(1)} MWh</td></tr>
                    <tr style="border-top: 1px solid var(--border);"><td colspan="2" style="padding-top: 1rem; color: var(--text-muted);">Uplifted Actual Costs (Indexation Applied)</td></tr>
                    <tr><td>Day/Night Supply Cost</td><td style="text-align: right; font-weight: bold;">£${((stats.elecCost - stats.totalCCL_Elec) / 1000).toFixed(1)}k</td></tr>
                    <tr><td>CCL Charge (Total)</td><td style="text-align: right; font-weight: bold;">£${(stats.totalCCL_Elec / 1000).toFixed(1)}k</td></tr>
                    <tr style="color: var(--primary); font-weight: bold;"><td>Total Electricity Cost</td><td style="text-align: right;">£${(stats.elecCost / 1000).toFixed(1)}k</td></tr>
                </table>
            </div>
            <div class="table-container" style="padding: 1.5rem;">
                <h3 style="margin-bottom: 1.5rem; color: #fb7185;">Gas Consumption & Cost</h3>
                <table style="width: 100%;">
                    <tr><td>Total Gas Volume</td><td style="text-align: right; font-weight: bold;">${stats.gasVol.toFixed(1)} MWh</td></tr>
                    <tr style="border-top: 1px solid var(--border);"><td colspan="2" style="padding-top: 1rem; color: var(--text-muted);">Uplifted Actual Costs (Indexation Applied)</td></tr>
                    <tr><td>Gas Supply Cost</td><td style="text-align: right; font-weight: bold;">£${((stats.gasCost - stats.totalCCL_Gas) / 1000).toFixed(1)}k</td></tr>
                    <tr><td>CCL Charge (Gas)</td><td style="text-align: right; font-weight: bold;">£${(stats.totalCCL_Gas / 1000).toFixed(1)}k</td></tr>
                    <tr style="color: #fb7185; font-weight: bold;"><td>Total Gas Cost</td><td style="text-align: right;">£${(stats.gasCost / 1000).toFixed(1)}k</td></tr>
                </table>
            </div>
        </div>
        <div style="margin-top: 2rem; background: rgba(99, 102, 241, 0.1); padding: 1.5rem; border-radius: 0.5rem; border: 1px solid var(--primary); text-align: center;">
            <p style="font-size: 1.1rem; color: var(--primary);"><strong>Total Financial Expenditure: £${(stats.costVal / 1000).toFixed(1)}k</strong></p>
            <p style="font-size: 0.8rem; color: var(--text-muted); margin-top: 0.5rem;">All values include Indexation Applied and CCL based on current settings.</p>
        </div>`;
    content.innerHTML = html;
}

function renderDeductionsDeepDive(site, title, content) {
    const stats = getSiteStats(site);
      if (!stats.rows || stats.rows.length === 0) {
          renderRemainingDeepDiveNoTelemetry(
              content,
              'No availability data available for this site in the selected time range.',
              'alert-triangle'
          );
          return;
      }
    title.innerHTML = `Availability Deductions: <span style="color: var(--danger)">${site.name}</span>`;
    
    let html = `
        <div class="table-container" style="padding: 1.5rem;">
            <h3 style="margin-bottom: 1.5rem; color: #fb7185; font-size: 1.1rem; display: flex; align-items: center; gap: 0.5rem;">
                <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="color: #fb7185;"><path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z"/><line x1="12" x2="12" y1="9" y2="13"/><line x1="12" x2="12.01" y1="17" y2="17"/></svg>
                Availability Incident Breakdown
            </h3>`;
    
    if (stats.deductionIncidents && stats.deductionIncidents.length > 0) {
        html += `
            <table style="width: 100%; border-collapse: collapse; text-align: left;">
                <thead>
                    <tr style="border-bottom: 2px solid rgba(255,255,255,0.1); color: var(--text-muted); font-size: 0.85rem;">
                        <th style="padding: 0.8rem 0.5rem; width: 25%;">Date/Time</th>
                        <th style="padding: 0.8rem 0.5rem; width: 45%;">Incident Reason / Description</th>
                        <th style="padding: 0.8rem 0.5rem; width: 15%; text-align: right;">Points Deducted</th>
                        <th style="padding: 0.8rem 0.5rem; width: 15%; text-align: right;">Cost Impact</th>
                    </tr>
                </thead>
                <tbody style="font-size: 0.85rem;">`;
        
        stats.deductionIncidents.forEach(inc => {
            html += `
                <tr style="border-bottom: 1px solid rgba(255,255,255,0.05); color: var(--text-main);">
                    <td style="padding: 0.8rem 0.5rem; font-weight: 500; color: var(--text-muted);">${inc.date} ${inc.time}</td>
                    <td style="padding: 0.8rem 0.5rem; font-weight: 600; color: white;">${inc.reason}</td>
                    <td style="padding: 0.8rem 0.5rem; text-align: right; color: #fb7185; font-weight: bold;">${inc.points} pts</td>
                    <td style="padding: 0.8rem 0.5rem; text-align: right; color: #fb7185; font-weight: bold;">£${inc.cost.toLocaleString()}</td>
                </tr>`;
        });
        
        html += `
                </tbody>
            </table>
            <div style="margin-top: 1.5rem; padding: 1rem; background: rgba(251, 113, 133, 0.08); border: 1px solid rgba(251, 113, 133, 0.2); border-radius: 0.5rem; text-align: center; color: #fb7185; font-size: 0.9rem;">
                <strong>Aggregate Penalty: ${stats.deductionPoints} Points (Financial Deduction: £${stats.deductionsVal.toLocaleString()})</strong>
            </div>`;
    } else {
        html += `
            <div style="padding: 3rem; text-align: center; color: var(--text-muted);">
                <svg xmlns="http://www.w3.org/2000/svg" width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="margin-bottom: 1rem; opacity: 0.5; color: var(--success);"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/></svg>
                <p style="font-size: 1rem; font-weight: 600; color: white;">No Availability Deductions Recorded</p>
                <p style="font-size: 0.8rem; margin-top: 0.25rem;">This site has achieved 100% contractual availability for the selected range.</p>
            </div>`;
    }
    
    html += `</div>`;
    content.innerHTML = html;
}

function renderSavingsDeepDive(site, title, content) {
    const stats = getSiteStats(site);
      if (!stats.rows || stats.rows.length === 0) {
          renderRemainingDeepDiveNoTelemetry(
              content,
              'No avoided-cost data available for this site in the selected time range.',
              'circle-dollar-sign'
          );
          return;
      }
    
    const totalSavings = stats.savingsVal;
    const chpSavings = totalSavings * 0.47; 
    const lthwSavings = totalSavings * 0.29; 
    const tariffSavings = totalSavings * 0.24; 

    title.innerHTML = `Avoided Costs (Savings): <span style="color: var(--success)">${site.name}</span>`;
    
    let html = `
        <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 2rem; align-items: center;">
            <div class="table-container" style="padding: 1.5rem;">
                <h3 style="margin-bottom: 1.5rem; color: var(--success); font-size: 1.1rem; display: flex; align-items: center; gap: 0.5rem;">
                    <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="color: var(--success);"><rect width="20" height="12" x="2" y="6" rx="2"/><circle cx="12" cy="12" r="2"/><path d="M6 12h.01M18 12h.01"/></svg>
                    Savings by Category
                </h3>
                <table style="width: 100%; border-collapse: collapse;">
                    <tr style="border-bottom: 1px solid var(--border);">
                        <td style="padding: 0.8rem 0;">CHP Self-Generation</td>
                        <td style="text-align: right; font-weight: bold; padding: 0.8rem 0; color: white;">£${(chpSavings / 1000).toFixed(1)}k</td>
                    </tr>
                    <tr style="border-bottom: 1px solid var(--border);">
                        <td style="padding: 0.8rem 0;">LTHW Heat Recovery</td>
                        <td style="text-align: right; font-weight: bold; padding: 0.8rem 0; color: white;">£${(lthwSavings / 1000).toFixed(1)}k</td>
                    </tr>
                    <tr style="border-bottom: 1px solid var(--border);">
                        <td style="padding: 0.8rem 0;">Tariff Modelling</td>
                        <td style="text-align: right; font-weight: bold; padding: 0.8rem 0; color: white;">£${(tariffSavings / 1000).toFixed(1)}k</td>
                    </tr>
                    <tr style="font-size: 1.1rem; font-weight: bold; color: var(--success);">
                        <td style="padding: 1rem 0;">Total Net Gain</td>
                        <td style="text-align: right; padding: 1rem 0;">£${(totalSavings / 1000).toFixed(1)}k</td>
                    </tr>
                </table>
            </div>
            <div class="table-container" style="padding: 1.5rem; display: flex; flex-direction: column; justify-content: center; align-items: center; min-height: 250px;">
                <h3 style="margin-bottom: 1rem; color: var(--primary); font-size: 1.1rem; align-self: flex-start; display: flex; align-items: center; gap: 0.5rem;">
                    <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="color: var(--primary);"><path d="M21.21 15.89A10 10 0 1 1 8 2.83"/><path d="M22 12A10 10 0 0 0 12 2v10z"/></svg>
                    Savings Contribution
                </h3>
                <div style="position: relative; width: 100%; max-width: 220px; height: 180px;">
                    <canvas id="savingsBreakdownChart"></canvas>
                </div>
            </div>
        </div>`;
    content.innerHTML = html;

    // Instantiate Chart.js doughnut chart for the breakdown
    const ctx = document.getElementById('savingsBreakdownChart');
    if (ctx && typeof Chart !== 'undefined') {
        new Chart(ctx, {
            type: 'doughnut',
            data: {
                labels: ['CHP Self-Gen', 'LTHW Recovery', 'Tariff Model.'],
                datasets: [{
                    data: [chpSavings, lthwSavings, tariffSavings],
                    backgroundColor: ['#4facfe', '#43e97b', '#f59e0b'],
                    borderWidth: 1,
                    borderColor: 'rgba(30, 41, 59, 0.8)'
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: {
                        display: true,
                        position: 'bottom',
                        labels: {
                            color: '#94a3b8',
                            font: { size: 10, family: "'Outfit', sans-serif" },
                            boxWidth: 8,
                            padding: 10,
                            usePointStyle: true,
                            generateLabels: getLegendLabelsWithDatasetStyles
                        }
                    },
                    tooltip: {
                        callbacks: {
                            label: function(context) {
                                const val = context.raw;
                                return ` £${(val / 1000).toFixed(1)}k (${((val / totalSavings) * 100).toFixed(0)}%)`;
                            }
                        }
                    }
                },
                cutout: '65%'
            }
        });
    }
}

function renderPotentialDeepDive(site, title, content) {
    const stats = getSiteStats(site);
      if (!stats.rows || stats.rows.length === 0) {
          renderRemainingDeepDiveNoTelemetry(
              content,
              'No telemetry is available to calculate potential savings for this site in the selected time range.',
              'lightbulb'
          );
          return;
      }
    title.innerHTML = `Potential Savings: <span style="color: var(--primary)">Tariff Scenario Model</span>`;
    
    const chpPotential = stats.potentialVal * 0.3;
    const thermalPotential = stats.potentialVal * 0.2;
    const dsrPotential = stats.potentialVal * 0.5;

    let html = `
        <div class="table-container" style="padding: 1.5rem;">
            <p style="margin-bottom: 1.5rem;">The following potential savings have been identified by the <strong>Tariff Scenario Model</strong> but have not yet been executed on site.</p>
            <table style="width: 100%;">
                <thead>
                    <tr>
                        <th>Modelled Scenario</th>
                        <th>Opportunity</th>
                        <th style="text-align: right;">Est. Monthly Saving</th>
                    </tr>
                </thead>
                <tbody>
                    <tr>
                        <td>CHP Modulation Shift</td>
                        <td>Shift 1.2MW from 14:00 to 19:00</td>
                        <td style="text-align: right; color: var(--success); font-weight: bold;">£${(chpPotential / 1000).toFixed(1)}k</td>
                    </tr>
                    <tr>
                        <td>Thermal Storage Pre-Heat</td>
                        <td>Charge buffer 2h earlier</td>
                        <td style="text-align: right; color: var(--success); font-weight: bold;">£${(thermalPotential / 1000).toFixed(1)}k</td>
                    </tr>
                    <tr>
                        <td>Demand Side Response</td>
                        <td>Trim non-essential peak load</td>
                        <td style="text-align: right; color: var(--success); font-weight: bold;">£${(dsrPotential / 1000).toFixed(1)}k</td>
                    </tr>
                    <tr style="border-top: 1px solid var(--border);">
                        <td colspan="2"><strong>Total Potential Saving</strong></td>
                        <td style="text-align: right; color: var(--success); font-weight: bold;">£${(stats.potentialVal / 1000).toFixed(1)}k</td>
                    </tr>
                </tbody>
            </table>
        </div>`;
    content.innerHTML = html;
}

// --- Management Logic ---
let currentConfirmAction = null;

function showConfirmModal(title, text, onConfirm) {
    document.getElementById('confirmModalTitle').textContent = title;
    document.getElementById('confirmModalText').textContent = text;
    currentConfirmAction = onConfirm;
    document.getElementById('confirmModal').style.display = 'flex';
    
    document.getElementById('confirmModalCancel').onclick = closeConfirmModal;
    document.getElementById('confirmModalOk').onclick = () => {
        if (currentConfirmAction) currentConfirmAction();
        closeConfirmModal();
    };
}

function closeConfirmModal() {
    document.getElementById('confirmModal').style.display = 'none';
    currentConfirmAction = null;
}

async function handleFinancialReportImport(event, siteName) {
    const file = event.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (e) => {
        try {
            const data = new Uint8Array(e.target.result);
            const workbook = XLSX.read(data, { type: 'array' });
            
            const site = state.data.find(s => s.name === siteName);
            if (!site) return;
            if (site.isMock) {
                site.hourly = []; // Delete mock hourly telemetry
                site.isMock = false; // Mark as real-world
            }

            // Helper: safely get cell value from sheet_to_json row data
            const getCell = (rows, rowIdx, colIdx) => {
                if (!rows || !rows[rowIdx]) return null;
                const v = rows[rowIdx][colIdx];
                return v !== undefined ? v : null;
            };

            // Helper: parse Excel date serial or string to ISO date
            const parseExcelDate = (v) => {
                if (!v) return null;
                if (typeof v === 'number') {
                    // Excel serial date
                    const d = new Date((v - 25569) * 86400 * 1000);
                    return d.toISOString().split('T')[0];
                }
                if (v instanceof Date || (typeof v === 'object' && v.getTime)) {
                    return v.toISOString().split('T')[0];
                }
                return String(v).split(' ')[0]; // "2026-03-31 00:00:00" -> "2026-03-31"
            };

            // ============================
            // 1. COMPREHENSIVE DASHBOARD EXTRACTION
            // ============================
            const dashSheetName = workbook.SheetNames.find(name => name === 'Dashboard' || name === 'Daily Dashboard');
            if (dashSheetName) {
                const dashSheet = workbook.Sheets[dashSheetName];
                const dashData = XLSX.utils.sheet_to_json(dashSheet, { header: 1 });
                const isChristie = dashSheetName === 'Daily Dashboard' || (getCell(dashData, 0, 0) && String(getCell(dashData, 0, 0)).toLowerCase().includes('christie'));

                // TEMPORARY LEGACY SUPPORT
                if (isChristie) {
                    const db = {
                        siteName: getCell(dashData, 0, 0) || 'The Christie Hospital',
                        reportDate: parseExcelDate(getCell(dashData, 0, 8)) || '2026-04-23',
                        monthlySavingsVariance: 0,
                        ytdSavingsVariance: 0,
                        
                        chpRunHrsPlan: 0,
                        chpRunHrsActual: getCell(dashData, 2, 2) || 24,
                        chpElecEff: getCell(dashData, 2, 6) || 0.3505,
                        chpThermalEff: getCell(dashData, 2, 10) || 0.3395,
                        combiEfficiency: getCell(dashData, 2, 12),
                        
                        chpElecGenerated: getCell(dashData, 3, 2) || 32076,
                        exportElectricity: getCell(dashData, 3, 6) || 12293,
                        chpLthwGenerated: getCell(dashData, 3, 10) || 15991,
                        boiler1Eff: getCell(dashData, 3, 14),
                        
                        avgHourlyGen: getCell(dashData, 4, 2) || 1336.5,
                        importElectricity: getCell(dashData, 4, 6) || 45140,
                        chpLthwRejected: getCell(dashData, 4, 10) || 4455,
                        boiler2Eff: getCell(dashData, 4, 14),
                        
                        chpOutput: getCell(dashData, 5, 2) || 0.4985,
                        solarGeneration: getCell(dashData, 5, 6) || 1283,
                        chpLthwUtilisedPct: getCell(dashData, 5, 10) || 0.7214,
                        boiler3Eff: getCell(dashData, 5, 14),
                        
                        invertor1Gen: getCell(dashData, 2, 18),
                        invertor2Gen: getCell(dashData, 3, 18),
                        invertor3Gen: getCell(dashData, 4, 18),
                        invertor4Gen: getCell(dashData, 5, 18),
                        
                        chpGas: getCell(dashData, 24, 2),
                        combiGas: getCell(dashData, 25, 2),
                        boiler1Gas: getCell(dashData, 26, 2),
                        boiler2Gas: getCell(dashData, 27, 2),
                        boiler3Gas: getCell(dashData, 28, 2),
                        
                        chpSteam: getCell(dashData, 24, 6),
                        fsCombiSteam: getCell(dashData, 25, 6),
                        boiler1Steam: getCell(dashData, 26, 6),
                        boiler2Steam: getCell(dashData, 27, 6),
                        boiler3Steam: getCell(dashData, 28, 6),
                        
                        ashp1Gen: getCell(dashData, 25, 10),
                        ashp1Cons: getCell(dashData, 26, 10),
                        ashp1Cop: getCell(dashData, 27, 10),
                        
                        ashp2Gen: getCell(dashData, 30, 10),
                        ashp2Cons: getCell(dashData, 31, 10),
                        ashp2Cop: getCell(dashData, 32, 10),
                        
                        wshpGen: getCell(dashData, 25, 14),
                        wshpCons: getCell(dashData, 26, 14),
                        wshpCop: getCell(dashData, 27, 14)
                    };
                    
                    db.savingsBreakdown = [];
                    db.energyBalance = [
                        { label: 'CHP Gas Input', unit: 'kWh', value: db.chpGas },
                        { label: 'Combi Gas Input', unit: 'kWh', value: db.combiGas },
                        { label: 'Boiler 1 Gas Input', unit: 'kWh', value: db.boiler1Gas },
                        { label: 'Boiler 2 Gas Input', unit: 'kWh', value: db.boiler2Gas },
                        { label: 'Boiler 3 Gas Input', unit: 'kWh', value: db.boiler3Gas },
                        { label: 'CHP Steam Output', unit: 'kWh', value: db.chpSteam },
                        { label: 'F/S Combi Steam', unit: 'kWh', value: db.fsCombiSteam },
                        { label: 'Boiler 1 Steam', unit: 'kWh', value: db.boiler1Steam },
                        { label: 'Boiler 2 Steam', unit: 'kWh', value: db.boiler2Steam },
                        { label: 'Boiler 3 Steam', unit: 'kWh', value: db.boiler3Steam }
                    ].filter(e => e.value !== null && e.value !== undefined);
                    
                    site.dashboardData = db;
                    site.financialMetrics = {
                        reportDate: db.reportDate,
                        monthlySavingsVariance: 0,
                        ytdSavingsVariance: 0,
                        chpRunHrsPlan: 0,
                        chpRunHrsActual: db.chpRunHrsActual,
                        chpElecEff: db.chpElecEff,
                        chpThermalEff: db.chpThermalEff,
                        boilerEff: db.boiler1Eff || 0.8,
                        chpElecGen: db.chpElecGenerated,
                        chpLthwGen: db.chpLthwGenerated,
                        chpAvailabilityPlan: 0.9,
                        chpAvailabilityActual: 0.9
                    };
                } else {
                    site.financialMetrics = {
                        reportDate: parseExcelDate(getCell(dashData, 1, 5)),
                        monthlySavingsVariance: getCell(dashData, 1, 14),
                        ytdSavingsVariance: getCell(dashData, 1, 18),
                        chpRunHrsPlan: getCell(dashData, 2, 2),
                        chpRunHrsActual: getCell(dashData, 2, 3),
                        chpElecEff: getCell(dashData, 2, 7),
                        chpThermalEff: getCell(dashData, 2, 11),
                        boilerEff: getCell(dashData, 2, 15),
                        chpElecGen: getCell(dashData, 4, 7),
                        chpLthwGen: getCell(dashData, 4, 11),
                        chpAvailabilityPlan: getCell(dashData, 6, 17),
                        chpAvailabilityActual: getCell(dashData, 6, 18)
                    };

                // --- Full Dashboard Data (new comprehensive object) ---
                const db = {};

                // KPI Block (Rows 1-9)
                db.siteName = getCell(dashData, 1, 1);
                db.reportDate = parseExcelDate(getCell(dashData, 1, 5));
                db.monthlySavingsVariance = getCell(dashData, 1, 14);
                db.ytdSavingsVariance = getCell(dashData, 1, 18);
                
                db.chpRunHrsPlan = getCell(dashData, 2, 2);
                db.chpRunHrsActual = getCell(dashData, 2, 3);
                db.chpElecEff = getCell(dashData, 2, 7);
                db.chpThermalEff = getCell(dashData, 2, 11);
                db.boilerEff = getCell(dashData, 2, 15);
                
                db.availabilityPlan = getCell(dashData, 4, 2);
                db.availabilityActual = getCell(dashData, 4, 3);
                db.chpElecGenerated = getCell(dashData, 4, 7);
                db.chpLthwGenerated = getCell(dashData, 4, 11);
                
                db.chpAvailPlanYTD = getCell(dashData, 6, 17);
                db.chpAvailActualYTD = getCell(dashData, 6, 18);
                
                db.elecSiteLoadPlan = getCell(dashData, 6, 2);
                db.elecSiteLoadActual = getCell(dashData, 6, 3);
                db.avgHourlyGen = getCell(dashData, 6, 7);
                db.chpSteam = getCell(dashData, 6, 11);
                
                db.thermalSiteLoadPlan = getCell(dashData, 8, 2);
                db.thermalSiteLoadActual = getCell(dashData, 8, 3);
                db.loadFactorMCR = getCell(dashData, 8, 7);
                db.chpLthwUtilised = getCell(dashData, 8, 11);

                // --- Savings Variance Breakdown (Rows 12-31, cols 18-19) ---
                db.savingsBreakdown = [];
                const breakdownRows = [
                    { row: 13, label: 'Displaced electricity day' },
                    { row: 14, label: 'Displaced electricity night' },
                    { row: 15, label: 'Export electricity day' },
                    { row: 16, label: 'Export electricity night' },
                    { row: 17, label: 'CHP steam from WHB' },
                    { row: 18, label: 'CHP LTHW' },
                    { row: 19, label: 'CHP gas input' },
                    { row: 20, label: 'CCL saving' },
                    { row: 21, label: 'Boiler efficiency improvement' },
                    { row: 22, label: 'Carbon savings' },
                    { row: 23, label: 'DUoS savings' },
                    { row: 24, label: 'CHP downtime Excusing Cause' },
                    { row: 25, label: 'Reduced thermal demand Excusing Cause' },
                    { row: 26, label: 'High return temp Excusing Cause' },
                    { row: 27, label: 'Lighting upgrade savings' },
                    { row: 28, label: 'Controls and BMS savings' },
                    { row: 29, label: 'TNUoS savings' },
                    { row: 30, label: 'Avoided costs' }
                ];
                breakdownRows.forEach(({ row, label }) => {
                    const cellLabel = getCell(dashData, row, 17);
                    const cellValue = getCell(dashData, row, 18);
                    if (cellLabel || cellValue !== null) {
                        db.savingsBreakdown.push({
                            label: cellLabel || label,
                            value: cellValue
                        });
                    }
                });

                // --- Energy Balance (Rows 34-37) ---
                db.energyBalance = [];
                // Row 34 (index 33)
                const energyItems = [
                    { items: [
                        { label: getCell(dashData, 33, 1), unit: getCell(dashData, 33, 2), value: getCell(dashData, 33, 3) },
                        { label: getCell(dashData, 33, 5), unit: getCell(dashData, 33, 6), value: getCell(dashData, 33, 7) },
                        { label: getCell(dashData, 33, 9), unit: getCell(dashData, 33, 10), value: getCell(dashData, 33, 11) },
                        { label: getCell(dashData, 33, 13), unit: getCell(dashData, 33, 14), value: getCell(dashData, 33, 15) }
                    ]},
                    { items: [
                        { label: getCell(dashData, 34, 1), unit: getCell(dashData, 34, 2), value: getCell(dashData, 34, 3) },
                        { label: getCell(dashData, 34, 5), unit: getCell(dashData, 34, 6), value: getCell(dashData, 34, 7) },
                        { label: getCell(dashData, 34, 9), unit: getCell(dashData, 34, 10), value: getCell(dashData, 34, 11) },
                        { label: getCell(dashData, 34, 13), unit: getCell(dashData, 34, 14), value: getCell(dashData, 34, 15) }
                    ]},
                    { items: [
                        { label: getCell(dashData, 35, 1), unit: getCell(dashData, 35, 2), value: getCell(dashData, 35, 3) },
                        { label: getCell(dashData, 35, 5), unit: getCell(dashData, 35, 6), value: getCell(dashData, 35, 7) },
                        { label: getCell(dashData, 35, 9), unit: getCell(dashData, 35, 10), value: getCell(dashData, 35, 11) },
                        { label: getCell(dashData, 35, 13), unit: getCell(dashData, 35, 14), value: getCell(dashData, 35, 15) }
                    ]},
                    { items: [
                        { label: getCell(dashData, 36, 1), unit: getCell(dashData, 36, 2), value: getCell(dashData, 36, 3) }
                    ]}
                ];
                energyItems.forEach(group => {
                    group.items.forEach(item => {
                        if (item.label && item.value !== null && item.value !== undefined) {
                            db.energyBalance.push({
                                label: String(item.label).trim(),
                                unit: item.unit ? String(item.unit).trim() : 'kWh',
                                value: item.value
                            });
                        }
                    });
                });

                // Steam shortfall (row 38)
                const shortfallLabel = getCell(dashData, 38, 9);
                const shortfallVal = getCell(dashData, 38, 11);
                if (shortfallLabel && shortfallVal !== null) {
                    db.energyBalance.push({ label: String(shortfallLabel).trim(), unit: 'kWh', value: shortfallVal });
                }

                // --- HH Operational Profiles (Rows 12-59, cols 21-28) ---
                db.hhProfiles = { times: [], steamPressure: [], mcrPct: [], importKWh: [], exportKWh: [], temp1: [], temp2: [], temp3: [] };
                for (let r = 11; r < 59; r++) {
                    const timeVal = getCell(dashData, r, 20);
                    if (!timeVal) continue;
                    let timeStr = '';
                    if (typeof timeVal === 'number') {
                        const totalMinutes = Math.round(timeVal * 24 * 60);
                        const hours = Math.floor(totalMinutes / 60) % 24;
                        const mins = totalMinutes % 60;
                        timeStr = `${String(hours).padStart(2, '0')}:${String(mins).padStart(2, '0')}`;
                    } else {
                        timeStr = String(timeVal).replace(/.*(\d{2}:\d{2}).*/, '$1');
                    }
                    
                    db.hhProfiles.times.push(timeStr);
                    db.hhProfiles.steamPressure.push(getCell(dashData, r, 21) || 0);
                    db.hhProfiles.mcrPct.push(getCell(dashData, r, 22) || 0);
                    db.hhProfiles.importKWh.push(getCell(dashData, r, 23) || 0);
                    db.hhProfiles.exportKWh.push(getCell(dashData, r, 24) || 0);
                    db.hhProfiles.temp1.push(getCell(dashData, r, 25) || 0);
                    db.hhProfiles.temp2.push(getCell(dashData, r, 26) || 0);
                    db.hhProfiles.temp3.push(getCell(dashData, r, 27) || 0);
                }

                // --- Temperature labels from row 2 ---
                db.tempLabels = {
                    temp1: getCell(dashData, 1, 25) || 'Temperature Sensor 1',
                    temp2: getCell(dashData, 1, 26) || 'Temperature Sensor 2',
                    temp3: getCell(dashData, 1, 27) || 'Temperature Sensor 3'
                };

                // --- Monthly CHP Availability Grid (rows 12-42, cols 34-46) ---
                const monthHeaders = [];
                for (let c = 34; c <= 45; c++) {
                    monthHeaders.push(getCell(dashData, 1, c) || `Month ${c - 33}`);
                }
                db.monthlyAvailability = { months: monthHeaders, days: [] };
                for (let r = 11; r <= 41; r++) {
                    const dayNum = getCell(dashData, r, 29);
                    if (dayNum === null || dayNum === undefined) continue;
                    const dayData = { day: dayNum, planned: getCell(dashData, r, 30) || 0, hours: {} };
                    for (let c = 34; c <= 45; c++) {
                        const val = getCell(dashData, r, c);
                        dayData.hours[monthHeaders[c - 34]] = val;
                    }
                    db.monthlyAvailability.days.push(dayData);
                }
                // Monthly totals (row 43)
                db.monthlyAvailability.totals = {};
                for (let c = 34; c <= 45; c++) {
                    const total = getCell(dashData, 43, c);
                    if (total !== null) db.monthlyAvailability.totals[monthHeaders[c - 34]] = total;
                }

                site.dashboardData = db;
            }
            }

            // ============================
            // 2. CHART DATA FROM 'daily csv'
            // ============================
            const csvSheetName = workbook.SheetNames.find(name => name === 'daily csv' || name === 'Daily CSV');
            if (csvSheetName) {
                const csvSheet = workbook.Sheets[csvSheetName];
                const csvData = XLSX.utils.sheet_to_json(csvSheet, { header: 1 });
                
                if (!site.dashboardData) site.dashboardData = {};
                
                // Get headers from row 2 (index 1)
                const headers = csvData[1] || [];
                
                // Build time labels from col 42 (AP) - these are HH period times
                const chartLabels = [];
                for (let r = 2; r < Math.min(50, csvData.length); r++) {
                    const timeVal = csvData[r]?.[41]; // col 42 = index 41
                    if (timeVal) {
                        if (typeof timeVal === 'number') {
                            const totalMinutes = Math.round(timeVal * 24 * 60);
                            const hours = Math.floor(totalMinutes / 60) % 24;
                            const mins = totalMinutes % 60;
                            chartLabels.push(`${String(hours).padStart(2, '0')}:${String(mins).padStart(2, '0')}`);
                        } else {
                            chartLabels.push(String(timeVal));
                        }
                    } else {
                        chartLabels.push(`Period ${r - 1}`);
                    }
                }

                // Extract chart series data (cols matched by header search)
                const findCol = (searchTerm) => {
                    const idx = headers.findIndex(h => h && String(h).toLowerCase().includes(searchTerm.toLowerCase()));
                    return idx;
                };

                const getColData = (colIdx) => {
                    if (colIdx < 0) return [];
                    const values = [];
                    for (let r = 2; r < Math.min(50, csvData.length); r++) {
                        values.push(csvData[r]?.[colIdx] || 0);
                    }
                    return values;
                };

                // Chart 1: Electrical Profile
                const genElecIdx = findCol('Generation kWh');
                const importElecIdx = findCol('Import kWh');
                const exportElecIdx = findCol('Export kWh');
                
                // Chart 2: Thermal Profile
                const chpSteamIdx = findCol('CHP steam kWh');
                const boilerSteamIdx = findCol('Boiler steam kWh');

                // Chart 3: Steam
                // Uses same CHP steam data

                // Chart 4: LTHW Generated
                const lthwGenIdx = findCol('CHP LTHW Generated');

                // Also get modelled data for comparison
                const modelElecGenIdx = findCol('Modelled electrical Generation');
                const modelThermalLoadIdx = findCol('Modelled thermal');
                const modelLthwIdx = findCol('Modelled LTHW');
                const modelSteamIdx = findCol('Modelled steam at electrical');

                const isChristie = dashSheetName === 'Daily Dashboard' || getSiteParser(siteName) === 'christie';
                if (isChristie) {
                    const getColDataChristie = (colIdx) => {
                        const values = [];
                        for (let r = 2; r < Math.min(50, csvData.length); r++) {
                            values.push(parseFloat(csvData[r]?.[colIdx]) || 0);
                        }
                        return values;
                    };
                    site.dashboardData.chartData = {
                        labels: chartLabels,
                        electricalProfile: {
                            generationKWh: getColDataChristie(98),
                            importKWh: getColDataChristie(99),
                            exportKWh: getColDataChristie(100),
                            solarGen: getColDataChristie(110)
                        },
                        thermalProfile: {
                            chpLthwUtilisedKWh: getColDataChristie(103),
                            chpSteamKWh: getColDataChristie(104),
                            boilerSteamKWh: getColDataChristie(132).map((v, i) => v + (parseFloat(csvData[i+2]?.[133]) || 0) + (parseFloat(csvData[i+2]?.[134]) || 0) + (parseFloat(csvData[i+2]?.[105]) || 0))
                        },
                        steam: {
                            chpSteamKWh: getColDataChristie(104),
                            fsCombiSteamKWh: getColDataChristie(105),
                            boiler1SteamKWh: getColDataChristie(132),
                            boiler2SteamKWh: getColDataChristie(133),
                            boiler3SteamKWh: getColDataChristie(134)
                        },
                        lthw: {
                            chpLthwGenerated: getColDataChristie(74),
                            chpLthwRejected: getColDataChristie(75),
                            chpLthwUtilised: getColDataChristie(103)
                        },
                        heatPumps: {
                            ashp1Heat: getColDataChristie(136),
                            ashp1Elec: getColDataChristie(137),
                            ashp2Heat: getColDataChristie(139),
                            ashp2Elec: getColDataChristie(140),
                            wshpHeat: getColDataChristie(142),
                            wshpElec: getColDataChristie(143)
                        }
                    };
                    site.dashboardData.hhProfiles = {
                        times: chartLabels,
                        steamPressure: getColDataChristie(157),
                        mcrPct: getColDataChristie(101),
                        importKWh: getColDataChristie(99),
                        exportKWh: getColDataChristie(100),
                        temp1: getColDataChristie(77),
                        temp2: getColDataChristie(78),
                        temp3: getColDataChristie(79)
                    };
                    site.dashboardData.tempLabels = {
                        temp1: "Outside Air Temp (°C)",
                        temp2: "ASHP1 Flow Temp (°C)",
                        temp3: "ASHP2 Flow Temp (°C)"
                    };
                } else {
                    site.dashboardData.chartData = {
                        labels: chartLabels,
                        electricalProfile: {
                            generationKWh: getColData(genElecIdx >= 0 ? genElecIdx : 44),
                            importKWh: getColData(importElecIdx >= 0 ? importElecIdx : 45),
                            exportKWh: getColData(exportElecIdx >= 0 ? exportElecIdx : 46)
                        },
                    thermalProfile: {
                        chpLthwUtilisedKWh: getColData(chpLthwUtilisedIdx >= 0 ? chpLthwUtilisedIdx : 51),
                        chpSteamKWh: getColData(chpSteamIdx >= 0 ? chpSteamIdx : 50),
                        boilerSteamKWh: getColData(boilerSteamIdx >= 0 ? boilerSteamIdx : 52)
                    },
                    steam: {
                        chpSteamKWh: getColData(chpSteamIdx >= 0 ? chpSteamIdx : 50)
                    },
                    lthw: {
                        chpLthwGenerated: getColData(lthwGenIdx >= 0 ? lthwGenIdx : 55)
                    },
                    modelled: {
                        elecGen: getColData(modelElecGenIdx >= 0 ? modelElecGenIdx : 42),
                        thermalLoad: getColData(modelThermalLoadIdx >= 0 ? modelThermalLoadIdx : 48),
                        lthw: getColData(modelLthwIdx >= 0 ? modelLthwIdx : 56),
                        steam: getColData(modelSteamIdx >= 0 ? modelSteamIdx : 53)
                    }
                };
                console.log(`Chart data extracted: ${chartLabels.length} periods`);
            }
            }

            // ============================
            // 3. Extract CV of Gas
            // ============================
            if (workbook.SheetNames.includes('c.v. of Gas')) {
                const cvSheet = workbook.Sheets['c.v. of Gas'];
                const cvData = XLSX.utils.sheet_to_json(cvSheet, { header: 1 });
                site.calorificValues = site.calorificValues || {};
                
                cvData.forEach(row => {
                    if (row[2] && row[13]) {
                        const date = new Date(row[2]);
                        if (!isNaN(date)) {
                            const key = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
                            site.calorificValues[key] = parseFloat(row[13]);
                        }
                    }
                });
            }

            // ============================
            // 4. Extract Indexation
            // ============================
            if (workbook.SheetNames.includes('Indexation')) {
                const idxSheet = workbook.Sheets['Indexation'];
                const idxData = XLSX.utils.sheet_to_json(idxSheet, { header: 1 });
                site.indexationValues = site.indexationValues || {};
                
                const headerRow = idxData[0];
                const valueRow = idxData[1];
                
                const yearMap = {
                    'Y12': 2026, 'Y11': 2025, 'Y10': 2024, 'Y9': 2023, 
                    'Yr8': 2022, 'Yr7': 2021, 'Yr6': 2020, 'Yr5': 2019,
                    'Yr4': 2018, 'Yr3': 2017, 'Yr2': 2016, 'BaseYr': 2015
                };

                headerRow.forEach((h, i) => {
                    if (yearMap[h]) {
                        site.indexationValues[yearMap[h]] = parseFloat(valueRow[i]);
                    }
                });
            }

            saveState();
            renderManageList();
            updateDashboard();
            alert(`Financial data imported successfully for ${siteName}.\n\nDashboard data: ${site.dashboardData ? '✓ All KPIs, charts, and breakdowns extracted' : '✗ Dashboard sheet not found'}`);
        } catch (err) {
            console.error('Error parsing Excel:', err);
            alert('Error parsing Excel file. Please ensure it is a valid Financial Performance report.');
        }
    };
    reader.readAsArrayBuffer(file);
}

function openManageModal() {
    document.getElementById('manageModal').style.display = 'flex';
    renderManageList();
}

function closeManageModal() {
    document.getElementById('manageModal').style.display = 'none';
}

function renderManageList() {
    const container = document.getElementById('siteListContainer');
    container.innerHTML = '';
    
    const currentDate = new Date();
    const currentYear = currentDate.getFullYear();
    const currentMonthKey = `${currentYear}-${String(currentDate.getMonth() + 1).padStart(2, '0')}`;
    
    state.data.forEach(site => {
        const template = document.getElementById('manageSiteItemTemplate');
if (!template) {
    console.error('Missing manageSiteItemTemplate');
    return;
}

const fragment = template.content.cloneNode(true);
const item = fragment.querySelector('.site-item');
const nameSpan = fragment.querySelector('.manage-site-name');
const editBtn = fragment.querySelector('.manage-site-settings');
const removeBtn = fragment.querySelector('.manage-site-remove');

nameSpan.textContent = site.name;
removeBtn.addEventListener('click', event => {
    event.preventDefault();
    handleRemoveSite(site.name);
});
        
        const panelTemplate = document.getElementById(
    'manageSiteSettingsPanelTemplate'
);
if (!panelTemplate) {
    console.error('Missing manageSiteSettingsPanelTemplate');
    return;
}
const settingsPanel = panelTemplate.content
    .cloneNode(true)
    .querySelector('.manage-site-settings-panel');
        
        if (!site.indexationValues) {
            site.indexationValues = {};
            if (site.indexationValue !== undefined) {
                site.indexationValues[currentYear] = site.indexationValue;
            }
        }
        if (!site.calorificValues) site.calorificValues = {};
        if (!site.financialMetrics) site.financialMetrics = null;
        
        settingsPanel.innerHTML = `
            <div style="margin-bottom: 1.5rem; padding-bottom: 1rem; border-bottom: 1px solid rgba(255,255,255,0.05);">
                <label style="display: block; font-size: 0.8rem; color: var(--primary); font-weight: 600; margin-bottom: 0.6rem; text-transform: uppercase; letter-spacing: 0.05em;">Financial Performance Report</label>
                <div style="display: flex; flex-direction: column; gap: 0.5rem;">
                    <p style="font-size: 0.75rem; color: var(--text-muted); line-height: 1.4;">Import data from this site's Financial Performance workbook to update indexation, calorific values, and monthly performance metrics.</p>
                    <input type="file" class="financial-import-input" accept=".xlsm,.xlsx" style="display: none;">
                    <button class="btn btn-outline financial-import-btn" style="width: 100%; display: flex; align-items: center; justify-content: center; gap: 0.5rem;">
                        <i data-lucide="file-spreadsheet" style="width: 16px; height: 16px;"></i>
                        Import Financial Report
                    </button>
                    ${site.financialMetrics ? `
                        <div style="margin-top: 0.5rem; padding: 0.5rem; background: rgba(67, 233, 123, 0.1); border-radius: 0.4rem; border: 1px solid rgba(67, 233, 123, 0.2);">
                            <p style="font-size: 0.7rem; color: var(--success); font-weight: 600;">✓ Data Active: ${new Date(site.financialMetrics.reportDate).toLocaleDateString(undefined, {month: 'long', year: 'numeric'})}</p>
                        </div>
                    ` : ''}
                </div>
            </div>
            <div style="margin-bottom: 1.5rem;">
                <label style="display: block; font-size: 0.8rem; color: var(--text-muted); margin-bottom: 0.4rem;">Yearly Indexation Value</label>
                <div style="display: flex; gap: 0.5rem; align-items: center;">
                    <input type="number" class="site-year-select" value="${currentYear}" min="2000" max="2100" style="padding: 0.6rem; background: rgba(255, 255, 255, 0.05); border: 1px solid var(--border); color: white; border-radius: 0.4rem; flex: 1;">
                    <input type="number" class="site-index-input" step="0.01" style="padding: 0.6rem; background: rgba(255, 255, 255, 0.05); border: 1px solid var(--border); color: white; border-radius: 0.4rem; flex: 2;" placeholder="Enter value">
                </div>
                <div class="idx-history" style="display: flex; gap: 0.5rem; flex-wrap: wrap; margin-top: 0.8rem;"></div>
            </div>
            <div>
                <label style="display: block; font-size: 0.8rem; color: var(--text-muted); margin-bottom: 0.4rem;">Gas Calorific Value (Monthly)</label>
                <div style="display: flex; gap: 0.5rem; align-items: center;">
                    <div style="display: flex; gap: 0.25rem; flex: 1;">
                        <select class="site-month-val" style="padding: 0.6rem; background: rgba(255, 255, 255, 0.05); border: 1px solid var(--border); color: white; border-radius: 0.4rem; flex: 1; min-width: 0;">
                            ${['01','02','03','04','05','06','07','08','09','10','11','12'].map((m, i) => `<option value="${m}" ${currentMonthKey.endsWith('-'+m) ? 'selected' : ''}>${new Date(2000, i).toLocaleString('default', { month: 'short' })}</option>`).join('')}
                        </select>
                        <input type="number" class="site-month-year-val" value="${currentMonthKey.split('-')[0]}" min="2000" max="2100" style="padding: 0.6rem; background: rgba(255, 255, 255, 0.05); border: 1px solid var(--border); color: white; border-radius: 0.4rem; flex: 1; min-width: 0;">
                    </div>
                    <input type="number" class="site-cal-input" step="0.1" style="padding: 0.6rem; background: rgba(255, 255, 255, 0.05); border: 1px solid var(--border); color: white; border-radius: 0.4rem; flex: 2;" placeholder="Enter value">
                </div>
                <div class="cal-warning" style="font-size: 0.8rem; color: #fbbf24; margin-top: 0.4rem; display: none;">⚠️ Using previous month's value</div>
                <div class="cal-history" style="display: flex; gap: 0.5rem; flex-wrap: wrap; margin-top: 0.8rem;"></div>
            </div>
        `;
        
        const yearSelect = settingsPanel.querySelector('.site-year-select');
        const idxInput = settingsPanel.querySelector('.site-index-input');
        const idxHistory = settingsPanel.querySelector('.idx-history');
        
        const monthVal = settingsPanel.querySelector('.site-month-val');
        const monthYearVal = settingsPanel.querySelector('.site-month-year-val');
        const calInput = settingsPanel.querySelector('.site-cal-input');
        
        const getSelectedMonth = () => {
            const yearStr = monthYearVal.value || new Date().getFullYear();
            return `${yearStr}-${monthVal.value}`;
        };
        const calWarning = settingsPanel.querySelector('.cal-warning');
        const calHistory = settingsPanel.querySelector('.cal-history');
        
        const renderIdxHistory = () => {
            idxHistory.innerHTML = '';
            const years = Object.keys(site.indexationValues).sort((a,b) => b - a);
            years.forEach(y => {
                const badge = document.createElement('span');
                badge.className = 'badge badge-success';
                badge.style.display = 'inline-flex';
                badge.style.alignItems = 'center';
                badge.style.gap = '0.3rem';
                badge.style.background = 'rgba(67, 233, 123, 0.1)';
                badge.innerHTML = `${y}: <strong>${site.indexationValues[y]}</strong>`;
                
                const delBtn = document.createElement('span');
                delBtn.innerHTML = '&times;';
                delBtn.style.cursor = 'pointer';
                delBtn.style.color = 'var(--text-muted)';
                delBtn.style.fontSize = '1.2em';
                delBtn.style.lineHeight = '1';
                delBtn.title = 'Remove';
                
                delBtn.onclick = () => {
                    showConfirmModal(
                        'Delete Indexation Value', 
                        `Are you sure you want to delete the indexation value for ${y}?`, 
                        () => {
                            delete site.indexationValues[y];
                            saveState();
                            renderIdxHistory();
                            if (yearSelect.value === y) updateIdxInput();
                        }
                    );
                };
                
                badge.appendChild(delBtn);
                idxHistory.appendChild(badge);
            });
        };

        const renderCalHistory = () => {
            calHistory.innerHTML = '';
            const months = Object.keys(site.calorificValues).sort().reverse();
            months.forEach(m => {
                const badge = document.createElement('span');
                badge.className = 'badge badge-warning';
                badge.style.display = 'inline-flex';
                badge.style.alignItems = 'center';
                badge.style.gap = '0.3rem';
                badge.style.background = 'rgba(246, 211, 101, 0.1)';
                badge.innerHTML = `${m}: <strong>${site.calorificValues[m]}</strong>`;
                
                const delBtn = document.createElement('span');
                delBtn.innerHTML = '&times;';
                delBtn.style.cursor = 'pointer';
                delBtn.style.color = 'var(--text-muted)';
                delBtn.style.fontSize = '1.2em';
                delBtn.style.lineHeight = '1';
                delBtn.title = 'Remove';
                
                delBtn.onclick = () => {
                    showConfirmModal(
                        'Delete Calorific Value', 
                        `Are you sure you want to delete the calorific value for ${m}?`, 
                        () => {
                            delete site.calorificValues[m];
                            saveState();
                            renderCalHistory();
                            if (getSelectedMonth() === m) updateCalInput();
                        }
                    );
                };
                
                badge.appendChild(delBtn);
                calHistory.appendChild(badge);
            });
        };
        
        const updateIdxInput = () => {
            const selectedYear = yearSelect.value;
            const val = site.indexationValues[selectedYear];
            idxInput.value = val !== undefined ? val : '';
        };

        updateIdxInput();
        renderIdxHistory();
        
        yearSelect.addEventListener('change', updateIdxInput);
        
        idxInput.addEventListener('input', () => {
            const selectedYear = yearSelect.value;
            const newIdxVal = parseFloat(idxInput.value);
            if (!isNaN(newIdxVal)) {
                site.indexationValues[selectedYear] = newIdxVal;
            } else {
                delete site.indexationValues[selectedYear];
            }
            saveState();
            renderIdxHistory();
        });
        
        const updateCalInput = () => {
            const selectedMonth = getSelectedMonth();
            let val = site.calorificValues[selectedMonth];
            if (val !== undefined) {
                calInput.value = val;
                calInput.style.color = 'white';
                calInput.style.borderColor = 'var(--border)';
                calWarning.style.display = 'none';
            } else {
                let prevVal = '';
                const sortedMonths = Object.keys(site.calorificValues).sort().reverse();
                for (let m of sortedMonths) {
                    if (m < selectedMonth) {
                        prevVal = site.calorificValues[m];
                        break;
                    }
                }
                calInput.value = prevVal;
                calInput.style.color = '#fbbf24';
                calInput.style.borderColor = '#fbbf24';
                calWarning.style.display = prevVal !== '' ? 'block' : 'none';
            }
        };
        
        updateCalInput();
        renderCalHistory();
        
        monthVal.addEventListener('change', updateCalInput);
        monthYearVal.addEventListener('input', updateCalInput);
        
        calInput.addEventListener('input', () => {
            const selectedMonth = getSelectedMonth();
            calInput.style.color = 'white';
            calInput.style.borderColor = 'var(--border)';
            calWarning.style.display = 'none';
            
            const newCalVal = parseFloat(calInput.value);
            if (!isNaN(newCalVal)) {
                site.calorificValues[selectedMonth] = newCalVal;
            } else {
                delete site.calorificValues[selectedMonth];
            }
            saveState();
            renderCalHistory();
        });

        calInput.addEventListener('blur', () => {
            const newCalVal = parseFloat(calInput.value);
            if (isNaN(newCalVal)) {
                updateCalInput();
            }
        });
        
        editBtn.addEventListener('click', (e) => {
            e.preventDefault();
            settingsPanel.style.display = settingsPanel.style.display === 'none' ? 'block' : 'none';
        });

        const importBtn = settingsPanel.querySelector('.financial-import-btn');
        const importInput = settingsPanel.querySelector('.financial-import-input');
        
        if (importBtn && importInput) {
            importBtn.onclick = (e) => {
                e.stopPropagation();
                importInput.click();
            };
            importInput.onchange = (e) => handleFinancialReportImport(e, site.name);
        }
        
        if (window.lucide) lucide.createIcons({ props: { settingsPanel } });
        
        item.appendChild(settingsPanel);
        container.appendChild(fragment);
    });
}

async function handleAddSite(e) {
    e.preventDefault();
    const name = document.getElementById('newSiteName').value;
    const gas = parseFloat(document.getElementById('newSiteGas').value);
    const elec = parseFloat(document.getElementById('newSiteElec').value);
    const fileInput = document.getElementById('newSiteFiles');

    if (state.data.find(s => s.name === name)) {
        alert("Site already exists!");
        return;
    }

    const newSite = {
        id: Date.now(),
        name: name,
        isMock: fileInput.files.length === 0,
        hourly: [],
        metrics: {
            expectedGas: gas,
            expectedElec: elec,
            carbonFactorGas: CONSTANTS.CARBON_GAS,
            carbonFactorElec: CONSTANTS.CARBON_ELEC,
            contractualPriceGas: CONSTANTS.DEFAULT_PRICE_GAS,
            contractualPriceElec: CONSTANTS.DEFAULT_PRICE_ELEC,
            actualPriceGas: CONSTANTS.DEFAULT_PRICE_GAS,
            actualPriceElec: CONSTANTS.DEFAULT_PRICE_ELEC,
        }
    };

    if (fileInput.files.length > 0) {
        const files = Array.from(fileInput.files);
        const fileContents = await Promise.all(files.map(file => {
            return new Promise((resolve) => {
                const reader = new FileReader();
                reader.onload = (ev) => resolve(ev.target.result);
                reader.readAsText(file);
            });
        }));

        const hourlyData = [];
        // FIX: `rawHeaders` is declared OUT here so it is still in scope after
        // the loop. Previously the code tried to read `lines` after the loop,
        // but `lines` only exists inside it -> ReferenceError on every add.
        let rawHeaders = [];

        fileContents.forEach(csvText => {
            const lines = csvText.trim().split('\n');
            if (lines.length === 0) return;

            const firstLineCols = lines[0].split(',');
            const isHeader = isNaN(parseFloat(firstLineCols[1])) || isNaN(parseFloat(firstLineCols[2]));
            const dataLines = isHeader ? lines.slice(1) : lines;

            dataLines.forEach(line => {
                const cols = line.split(',');
                if (cols.length < 29) return;

                const timestamp = cols[0];
                // Same timestamp parser as the main CSV loader (handles both date formats)
                const parsedTimestamp = parseCSVTimestamp(timestamp);
                if (!parsedTimestamp) return;   // skip rows with an unreadable timestamp
                const isoDate = parsedTimestamp.isoDate;

                const gasM3 = parseFloat(cols[3]) || 0;
                const elecDay = parseFloat(cols[4]) || 0;
                const elecNight = parseFloat(cols[5]) || 0;
                const heatKWh = parseFloat(cols[28]) || 0;

                const gasKWh =
                    gasM3 *
                    (
                        CONSTANTS.GAS_CV_DEFAULT /
                        CONSTANTS.MJ_PER_KWH
                    );

                const totalElecKWh =
                    elecDay + elecNight;
                
                const rawData = {};
                if (isHeader) {
                    lines[0].split(',').forEach((h, i) => rawData[h.trim()] = parseFloat(cols[i]) || 0);
                }

                hourlyData.push({
                    date: isoDate,
                    time: parsedTimestamp.time,
                    provenance: 'measured',
                    actualGas: gasKWh / 1000,
                    actualElec: totalElecKWh / 1000,

                    forecastGas: gasKWh / 1000,
                    forecastElec: totalElecKWh / 1000,
                    expectedGas: (gas / CONSTANTS.MOCK_DAYS / CONSTANTS.PERIODS_PER_DAY),
                    expectedElec: (elec / CONSTANTS.MOCK_DAYS / CONSTANTS.PERIODS_PER_DAY),
                    heatDemand: heatKWh,
                    rawData: rawData
                });
            });

            // Capture headers from the first file that has them.
            if (rawHeaders.length === 0 && isHeader) {
                rawHeaders = lines[0].split(',');
            }
        });

        newSite.hourly = hourlyData;
        if (rawHeaders.length > 0) newSite.rawHeaders = rawHeaders;
    } else {
        const siteScale = getSiteScale(name);
        newSite.metrics.expectedGas = Math.round(gas * siteScale);
        newSite.metrics.expectedElec = Math.round(elec * siteScale);
        newSite.hourly = generateHourlyTelemetry(newSite.metrics.expectedGas, newSite.metrics.expectedElec, newSite.name);
        newSite.rawHeaders = ['Generated Gas (kWh)', 'Generated Elec (kWh)', 'Generated Heat (kWh)'];
    }

    state.data.push(newSite);
    if (!sites.includes(name)) sites.push(name);
    
    saveState();
    populateSiteSelect();
    updateDashboard();
    renderManageList();
    e.target.reset();
}

function addMockSite() {
    const prefixes = ["West", "East", "Central", "Regional", "Primary"];
    const suffixes = ["Energy Hub", "Clinic", "Station", "Research", "District"];
    const randomName = `${prefixes[Math.floor(Math.random()*prefixes.length)]} ${suffixes[Math.floor(Math.random()*suffixes.length)]} #${Math.floor(Math.random()*999)}`;
    
    // Auto-fill form and submit
    document.getElementById('newSiteName').value = randomName;
    document.getElementById('newSiteGas').value = (Math.random() * 2000 + 500).toFixed(0);
    document.getElementById('newSiteElec').value = (Math.random() * 1000 + 200).toFixed(0);
    
    // Trigger handleAddSite via event simulation or direct call
    const mockEvent = { preventDefault: () => {} };
    handleAddSite(mockEvent);
}

function handleRemoveSite(name) {
    const cfg = getSiteConfig(name);
    if (cfg && cfg.protected) {
        alert("Protected site cannot be removed.");
        return;
    }
    
    // Filter both the data array and the global name list
    state.data = state.data.filter(s => s.name !== name);
    sites = sites.filter(s => s !== name);
    
    // Reset selection if the removed site was active
    if (state.selectedSite === name) {
        state.selectedSite = 'all';
    }
    
    // Persist and refresh UI
    saveState();
    populateSiteSelect();
    updateDashboard();
    renderManageList();
}

function saveState() {
    try {
        // localStorage holds CONFIG ONLY - never telemetry.
        // Synthetic telemetry is regenerated on load; real telemetry is
        // re-fetched by loadSiteCSV(). 
        const dataToSave = state.data.map(site => {
            const copy = { ...site };
            delete copy.hourly;
            return copy;
        });

        localStorage.setItem('vital_dashboard_state', JSON.stringify({
            sites: sites,
            data: dataToSave,
            selectedSite: state.selectedSite,
            explorerConfigs: state.explorerConfigs,
            profileAggregation: state.profileAggregation,
            liveModel: state.liveModel,
            actualTariffs: state.actualTariffs
        }));
    } catch (e) {
        console.error("Storage Error: LocalStorage might be full.", e);
        // Fallback: Try to save just the site names and metrics
        try {
            const minimalData = state.data.map(s => ({ name: s.name, metrics: s.metrics, isMock: s.isMock, financialMetrics: s.financialMetrics, dashboardData: s.dashboardData, calorificValues: s.calorificValues, indexationValues: s.indexationValues }));
            localStorage.setItem('vital_dashboard_state', JSON.stringify({
                sites: sites,
                data: minimalData,
                selectedSite: state.selectedSite,
                explorerConfigs: state.explorerConfigs,
                timeRange: state.timeRange,
                profileAggregation: state.profileAggregation,
                liveModel: state.liveModel,
                actualTariffs: state.actualTariffs
            }));
        } catch (e2) {
            alert("Warning: Browser storage is full. Changes may not be saved.");
        }
    }
}

function loadState() {
    try {
        const saved = localStorage.getItem('vital_dashboard_state');
        if (saved) {
        const parsed = JSON.parse(saved);
        // Robust structural validation of saved state
        if (!parsed || !parsed.data || !Array.isArray(parsed.data) || parsed.data.length === 0 || parsed.data.some(s => !s || !s.name)) {
            throw new Error("Invalid or corrupt site data structure in localStorage");
        }
        if (parsed.data) {
            state.data = parsed.data;

            // Migrate any old/renamed site names using the registry aliases.
            // Replaces the hand-written rename lines.
            state.data.forEach(site => {
                site.name = canonicalSiteName(site.name);
            });

            // Restore user-added sites (any persisted site not in the
            // registry) instead of silently deleting them.
            // The old code filtered state.data against the static `sites`
            // list, which undid handleAddSite() on every reload.
            (parsed.sites || []).forEach(name => {
                if (!sites.includes(name)) sites.push(name);
            });

            const activeSiteNames = new Set(sites);
            state.data = state.data.filter(s => activeSiteNames.has(s.name));
            if (!state.data.some(s => s.name === "The Christie")) {
                const index = sites.indexOf("The Christie");
                state.data.push({
                    id: index >= 0 ? index : state.data.length,
                    name: "The Christie",
                    isMock: false,
                    hourly: [],
                    metrics: {
                        expectedGas: 600,
                        expectedElec: 400,
                        carbonFactorGas: CONSTANTS.CARBON_GAS,
                        carbonFactorElec: CONSTANTS.CARBON_ELEC,
                        contractualPriceGas: CONSTANTS.DEFAULT_PRICE_GAS,
                        contractualPriceElec: 0.16,
                        actualPriceGas: 0.04,
                        actualPriceElec: 0.16,
                    }
                });
            }
        }
        
        state.selectedSite = canonicalSiteName(parsed.selectedSite || DEFAULT_SITE);
        state.explorerConfigs = parsed.explorerConfigs || [];
        state.timeRange = parsed.timeRange || 'year';
        state.profileAggregation =
            parsed.profileAggregation === 'average'
                ? 'average'
                : 'total';
        state.liveModel = parsed.liveModel || false;
        state.actualTariffs = parsed.actualTariffs || false;
        
        // Migration & Regeneration Logic
        state.data.forEach(site => {
        // The registry is the source of truth for whether a site is real
        // or synthetic. Do this before deciding whether to generate telemetry.
        site.isMock = isSyntheticSite(site.name);

        // Metrics come from the registry defaults when they are missing.
        if (!site.metrics) {
            site.metrics = getSiteDefaultMetrics(site.name);
        }

        // Synthetic sites regenerate their telemetry after reload.
        // Real sites remain empty until loadSiteCSV() loads genuine telemetry.
        if (site.isMock) {
            site.hourly = generateHourlyTelemetry(
                site.metrics.expectedGas,
                site.metrics.expectedElec,
                site.name
            );
        } else {
            site.hourly = [];
        }

            // TEMPORARY LEGACY SUPPORT
            if (site.name === "Cheltenham General Hospital") {
                // Ensure historical data and metrics are present for Cheltenham
                const reportCVs = {
                    "2026-03": 38.88, "2026-02": 38.93, "2026-01": 39.11, "2025-12": 38.87, "2025-11": 38.95
                };
                site.calorificValues = site.calorificValues || {};
                // Add report values if they are missing
                Object.keys(reportCVs).forEach(key => {
                    if (!site.calorificValues[key]) site.calorificValues[key] = reportCVs[key];
                });

                if (!site.indexationValues || Object.keys(site.indexationValues).length < 5) {
                    site.indexationValues = {
                        "2026": 0.0427, "2025": 0.0341, "2024": 0.0606, "2023": 0.1417, "2022": 0.0601, 
                        "2021": 0.025, "2020": 0.025, "2019": 0.0334, "2018": 0.0396, "2017": 0.025, "2016": 0.025, "2015": 0.0
                    };
                }
                if (!site.financialMetrics) {
                    site.financialMetrics = {
                        reportDate: "2026-03-31",
                        monthlySavingsVariance: -5623.75,
                        ytdSavingsVariance: -4769.09,
                        chpRunHrsPlan: 672,
                        chpRunHrsActual: 529,
                        chpElecEff: 0.3731,
                        chpThermalEff: 0.3781,
                        boilerEff: 0.746,
                        chpElecGen: 495128,
                        chpLthwGen: 254382,
                        chpAvailabilityPlan: 0.928,
                        chpAvailabilityActual: 0.901
                    };
                    console.log("Migration: Applied Cheltenham Financial Metrics");
                }

                // TEMPORARY LEGACY SUPPORT
                // Migrate financialMetrics → dashboardData for existing CGH data
                if ((!site.dashboardData || !site.dashboardData.chartData || !site.dashboardData.hhProfiles) && site.financialMetrics) {
                    const fm = site.financialMetrics;
                    site.dashboardData = {
                        siteName: 'Cheltenham General Hospital',
                        reportDate: fm.reportDate,
                        monthlySavingsVariance: fm.monthlySavingsVariance,
                        ytdSavingsVariance: fm.ytdSavingsVariance,
                        chpRunHrsPlan: fm.chpRunHrsPlan,
                        chpRunHrsActual: fm.chpRunHrsActual,
                        chpElecEff: fm.chpElecEff,
                        chpThermalEff: fm.chpThermalEff,
                        boilerEff: fm.boilerEff,
                        availabilityPlan: 0.903,
                        availabilityActual: 0.711,
                        chpElecGenerated: fm.chpElecGen,
                        chpLthwGenerated: fm.chpLthwGen,
                        chpAvailPlanYTD: fm.chpAvailabilityPlan,
                        chpAvailActualYTD: fm.chpAvailabilityActual,
                        elecSiteLoadPlan: 760861,
                        elecSiteLoadActual: 705928,
                        avgHourlyGen: 936.0,
                        chpSteam: 274921,
                        thermalSiteLoadPlan: 1641819,
                        thermalSiteLoadActual: 1245511,
                        chpLthwUtilised: 0.892,
                        savingsBreakdown: [
                            { label: 'Displaced electricity day', value: -14707.79 },
                            { label: 'Displaced electricity night', value: -3522.46 },
                            { label: 'Export electricity day', value: 0 },
                            { label: 'Export electricity night', value: 0 },
                            { label: 'CHP steam from WHB', value: -4587.52 },
                            { label: 'CHP LTHW', value: -7101.51 },
                            { label: 'CHP gas input', value: 20810.67 },
                            { label: 'CCL saving', value: -399.82 },
                            { label: 'Boiler efficiency improvement', value: -1297.29 },
                            { label: 'Carbon savings', value: -1195.07 },
                            { label: 'DUoS savings', value: -771.55 },
                            { label: 'CHP downtime Excusing Cause', value: 2966.05 },
                            { label: 'Reduced thermal demand Excusing Cause', value: 4308.01 },
                            { label: 'High return temp Excusing Cause', value: 1.39 },
                            { label: 'Lighting upgrade savings', value: -126.86 },
                            { label: 'Controls and BMS savings', value: 0 },
                            { label: 'TNUoS savings', value: 0 },
                            { label: 'Avoided costs', value: 0 }
                        ],
                        energyBalance: [
                            { label: 'CHP parasitic electricity', unit: 'kWh', value: 10233 },
                            { label: 'HRSG steam', unit: 'kWh', value: 274921 },
                            { label: 'CHP LTHW generated', unit: 'kWh', value: 254382 },
                            { label: 'Main gas', unit: 'kWh', value: 2324035 },
                            { label: 'Exported Electricity', unit: 'kWh', value: 0 },
                            { label: 'Fired boiler steam', unit: 'kWh', value: 743723 },
                            { label: 'Utilised CHP LTHW', unit: 'kWh', value: 226868 },
                            { label: 'CHP Gas', unit: 'kWh', value: 1327046 },
                            { label: 'CHP Displaced electricity', unit: 'kWh', value: 484895 },
                            { label: 'Total hospital steam', unit: 'kWh', value: 1018643 },
                            { label: 'LTHW to DAC', unit: 'kWh', value: 27514 },
                            { label: 'Boiler gas', unit: 'kWh', value: 996989 },
                            { label: 'Imported Electricity', unit: 'kWh', value: 210800 },
                            { label: 'Steam Shortfall', unit: 'kWh', value: -586 }
                        ],
                        tempLabels: {
                            temp1: 'College Road E1 LTHW return',
                            temp2: 'College Road E2 DHW return',
                            temp3: 'Day Surgery LTHW return'
                        },
                        chartData: {
                            labels: ["00:30","01:00","01:30","02:00","02:30","03:00","03:30","04:00","04:30","05:00","05:30","06:00","06:30","07:00","07:30","08:00","08:30","09:00","09:30","10:00","10:30","11:00","11:30","12:00","12:30","13:00","13:30","14:00","14:30","15:00","15:30","16:00","16:30","17:00","17:30","18:00","18:30","19:00","19:30","20:00","20:30","21:00","21:30","22:00","22:30","23:00","23:30","00:00"],
                            electricalProfile: {
                                generationKWh: [794,776,774,772,758,740,736,730,735,740,742,750,760,780,820,850,880,900,920,930,940,945,950,950,950,945,940,930,920,910,900,890,880,870,860,850,840,830,820,810,800,795,790,785,780,775,770,765],
                                importKWh: [0,20,0,0,40,60,80,100,120,140,150,160,170,180,190,200,210,220,230,240,250,255,260,260,260,255,250,240,230,220,210,200,190,180,170,160,150,140,130,120,110,100,90,80,70,60,50,40],
                                exportKWh: [20,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0]
                            },
                            thermalProfile: {
                                chpLthwUtilisedKWh: [372,368,364,368,356,350,345,340,342,345,348,350,355,360,370,380,390,400,410,415,420,422,425,425,425,422,420,415,410,405,400,395,390,385,380,375,370,365,360,355,350,345,340,335,330,325,320,315],
                                chpSteamKWh: [468,470,471,468,466,464,462,460,462,464,466,468,470,475,480,485,490,495,500,505,510,512,515,515,515,512,510,505,500,495,490,485,480,475,470,465,460,455,450,445,440,435,430,425,420,415,410,405],
                                boilerSteamKWh: [743,876,875,743,880,900,920,940,930,920,910,900,880,860,840,820,800,780,760,740,720,700,680,660,640,620,600,580,560,540,520,500,480,460,440,420,400,380,360,340,320,300,280,260,240,220,200,180]
                            },
                            steam: {
                                chpSteamKWh: [468,470,471,468,466,464,462,460,462,464,466,468,470,475,480,485,490,495,500,505,510,512,515,515,515,512,510,505,500,495,490,485,480,475,470,465,460,455,450,445,440,435,430,425,420,415,410,405]
                            },
                            lthw: {
                                chpLthwGenerated: [186,191,188,189,182,180,178,175,177,180,182,185,188,192,200,205,210,215,220,222,225,226,228,228,228,226,225,222,220,218,215,212,210,208,205,202,200,198,195,192,190,188,185,182,180,178,175,172]
                            }
                        },
                        hhProfiles: { 
                            times: ["00:30","01:00","01:30","02:00","02:30","03:00","03:30","04:00","04:30","05:00","05:30","06:00","06:30","07:00","07:30","08:00","08:30","09:00","09:30","10:00","10:30","11:00","11:30","12:00","12:30","13:00","13:30","14:00","14:30","15:00","15:30","16:00","16:30","17:00","17:30","18:00","18:30","19:00","19:30","20:00","20:30","21:00","21:30","22:00","22:30","23:00","23:30","00:00"], 
                            steamPressure: [6.67,6.93,6.51,6.8,6.77,6.91,7,7,6.96,6.8,6.86,7.01,6.55,6.81,6.72,6.89,6.89,6.74,6.59,6.8,6.81,6.65,6.85,6.76,6.54,6.85,6.66,6.74,6.81,6.97,6.9,6.79,6.92,6.72,7.13,6.72,7.07,6.79,6.93,7.01,7.1,6.85,6.87,6.91,6.81,6.96,7.02,7.07], 
                            mcrPct: [61.9,60.5,60.3,60.2,59.1,57.5,60.8,57.4,58.6,59.1,59.1,59.2,61.9,62.5,65.5,74.8,80.0,90.0,43.5,0,0,0,0,70.0,93.6,56.6,66.3,68.6,96.8,99.0,97.9,96.8,93.7,95.1,93.9,90.7,86.2,82.6,78.7,76.4,72.8,67.3,62.0,64.4,62.8,62.5,62.2,62.2], 
                            importKWh: [0,20,0,0,40,20,20,0,0,20,20,0,0,20,0,0,20,20,0,640,1220,1220,1220,1220,380,60,520,420,360,20,40,20,0,20,0,0,20,0,0,20,0,20,0,0,20,0,0,20], 
                            exportKWh: [20,0,0,0,0,20,0,0,0,20,0,0,0,20,0,0,20,20,20,20,20,20,20,20,20,40,20,20,20,20,40,20,20,40,20,20,20,20,20,20,20,20,20,20,20,20,20,20], 
                            temp1: [70.2,70.7,70.7,69.4,70.7,70.7,70.7,67.9,67.8,62.7,58.9,56.4,57.2,67.6,69,67.1,69.8,70.3,70.3,70.1,69.1,70,70.2,69.8,70.7,72,72.4,72.6,72.9,73.7,74.4,74.7,74.6,74.9,74.9,75.2,74.4,74.7,71.9,70.8,72.2,72.4,71.5,71.5,70.8,71.1,71,71.2], 
                            temp2: [62.7,62.6,62.8,62.6,62.7,62.7,62.7,62.6,62.7,62.6,62.4,62.2,62.4,63.3,63.3,63.1,62.6,61.7,61.4,57.1,54.2,53.2,50.5,61.2,69.7,64.8,61,62.5,61.9,62.7,63,63,62.9,62.4,62.6,62.7,62,61.9,60.5,63,62.5,62.7,62.3,62.8,62.6,62.9,62.9,62.4], 
                            temp3: [66.4,66.4,66.2,66.2,65.9,65.2,65.5,65.5,65.2,64.7,63.6,63.2,62.8,62.7,63.5,63.9,64,63.7,64.4,62.8,63.1,62.7,63,63.5,66.6,69,71.4,71.3,74.5,75.7,75.7,76.2,76.2,77.1,76.7,77.2,76.9,76.2,75.9,75.1,75.4,76.1,75.7,75.7,74.9,74.5,73.9,73.1] 
                        }
                    };
                    console.log("Migration: Created dashboardData from financialMetrics for CGH");
                }
                
                // Force a one-time save if we just migrated
                if (!site.financialMetrics || Object.keys(site.calorificValues).length < 2 || !site.dashboardData || !site.dashboardData.chartData) {
                    console.log("Migration: Triggering state save for Cheltenham data");
                    setTimeout(() => {
                        saveState();
                        updateDashboard();
                    }, 500);
                }
            }

            if (site.name === "The Christie") {
                if (!site.dashboardData || !site.dashboardData.chartData || !site.dashboardData.hhProfiles) {
                    try {
                        const dataObj = JSON.parse(christieFallbackData);
                        site.dashboardData = dataObj.dashboardData;
                        site.calorificValues = dataObj.calorificValues;
                        site.indexationValues = dataObj.indexationValues;
                        console.log("Migration: Healed Christie dashboardData from christieFallbackData");
                    } catch (e) {
                        console.error("Migration: Error healing Christie dashboardData", e);
                    }
                }
                
                // Force a one-time save if we just migrated
                if (!site.financialMetrics || !site.dashboardData || !site.dashboardData.chartData) {
                    site.financialMetrics = site.financialMetrics || {
                        reportDate: "2026-04-30",
                        monthlySavingsVariance: site.dashboardData ? site.dashboardData.monthlySavingsVariance : 0,
                        ytdSavingsVariance: site.dashboardData ? site.dashboardData.ytdSavingsVariance : 0,
                        chpRunHrsPlan: 720, chpRunHrsActual: 680, chpElecEff: 0.36, chpThermalEff: 0.38, boilerEff: 0.78, chpElecGen: 300000, chpLthwGen: 150000, chpAvailabilityPlan: 0.90, chpAvailabilityActual: 0.88
                    };
                    console.log("Migration: Triggering state save for Christie data");
                    setTimeout(() => {
                        saveState();
                        updateDashboard();
                    }, 500);
                }
            }
            // Resilient check: If it is a mock site and does not have dashboardData, sync its default values
            if (site.isMock && defaultSiteData[site.name] && (!site.dashboardData || !site.dashboardData.monthlySavingsVariance)) {
                const defaults = defaultSiteData[site.name];
                site.financialMetrics = {
                    reportDate: "2026-04-30",
                    monthlySavingsVariance: defaults.monthly,
                    ytdSavingsVariance: defaults.ytd,
                    chpRunHrsPlan: 720, chpRunHrsActual: 680, chpElecEff: 0.36, chpThermalEff: 0.38, boilerEff: 0.78, chpElecGen: 300000, chpLthwGen: 150000, chpAvailabilityPlan: 0.90, chpAvailabilityActual: 0.88
                };
                site.dashboardData = {
                    siteName: site.name, reportDate: "2026-04-30", monthlySavingsVariance: defaults.monthly, ytdSavingsVariance: defaults.ytd,
                    chpRunHrsPlan: 720, chpRunHrsActual: 680, chpElecEff: 0.36, chpThermalEff: 0.38, boilerEff: 0.78, availabilityPlan: 0.90, availabilityActual: 0.88,
                    chpElecGenerated: 300000, chpLthwGenerated: 150000, chpAvailPlanYTD: 0.92, chpAvailActualYTD: 0.90, elecSiteLoadPlan: 500000, elecSiteLoadActual: 480000,
                    avgHourlyGen: 800.0, chpSteam: 200000, thermalSiteLoadPlan: 1000000, thermalSiteLoadActual: 950000, chpLthwUtilised: 0.85,
                    savingsBreakdown: [{ label: 'Displaced electricity day', value: defaults.monthly * 0.6 }, { label: 'CHP LTHW', value: defaults.monthly * 0.2 }, { label: 'CHP Gas Input', value: -defaults.monthly * 0.4 }],
                    energyBalance: [{ label: 'Utilised CHP LTHW', unit: 'kWh', value: 150000 }, { label: 'Imported Electricity', unit: 'kWh', value: 100000 }],
                    chartData: {
                        labels: ["00:30","01:00","01:30","02:00","02:30","03:00","03:30","04:00","04:30","05:00","05:30","06:00","06:30","07:00","07:30","08:00","08:30","09:00","09:30","10:00","10:30","11:00","11:30","12:00","12:30","13:00","13:30","14:00","14:30","15:00","15:30","16:00","16:30","17:00","17:30","18:00","18:30","19:00","19:30","20:00","20:30","21:00","21:30","22:00","22:30","23:00","23:30","00:00"],
                        electricalProfile: { generationKWh: Array.from({length: CONSTANTS.PERIODS_PER_DAY}, () => 600), importKWh: Array.from({length: CONSTANTS.PERIODS_PER_DAY}, () => 100), exportKWh: Array.from({length: CONSTANTS.PERIODS_PER_DAY}, () => 0) },
                        thermalProfile: { chpLthwUtilisedKWh: Array.from({length: CONSTANTS.PERIODS_PER_DAY}, () => 200), chpSteamKWh: Array.from({length: CONSTANTS.PERIODS_PER_DAY}, () => 300), boilerSteamKWh: Array.from({length: CONSTANTS.PERIODS_PER_DAY}, () => 400) },
                        steam: { chpSteamKWh: Array.from({length: CONSTANTS.PERIODS_PER_DAY}, () => 300) },
                        lthw: { chpLthwGenerated: Array.from({length: CONSTANTS.PERIODS_PER_DAY}, () => 150) }
                    }
                };
            }

            // Ensure all sites have data (regenerate if missing or too small)
            // REVIEW: will always happen because hourly data not saved?
            // synthetic hourly data for real sites after reload, real data not used until that site is
            // then reselected? I think this is a potential major issue.
            // =========================================================
            // BUG FIX: this block used to regenerate synthetic telemetry
            // for EVERY site, because saveState() strips `hourly` before
            // writing to localStorage. That meant The Christie and
            // Cheltenham silently reloaded as fake data while still
            // reporting isMock === false.
            //
            // Telemetry is now regenerated ONLY for synthetic sites.
            // Real sites are left with an empty `hourly` array, which is
            // correct: loadSiteCSV() is what fills them.
            //
            // Note we check the registry, not the row count. A real site
            // with a part-month of CSVs has < 5000 rows and its genuine
            // data must not be thrown away.
            // =========================================================
            if (isSyntheticSite(site.name)) {
                if (!site.hourly || site.hourly.length === 0) {
                    const defaults = getSiteDefaultMetrics(site.name);
                    const metrics = site.metrics || {};
                    const gas = metrics.expectedGas || defaults.expectedGas;
                    const elec = metrics.expectedElec || defaults.expectedElec;

                    if (site.metrics) {
                        site.metrics.expectedGas = gas;
                        site.metrics.expectedElec = elec;
                    }

                    site.hourly = generateHourlyTelemetry(gas, elec, site.name);
                }
            } else if (!site.hourly) {
                // Real site: start empty, wait for loadSiteCSV().
                site.hourly = [];
            }
        });
    }
    } catch (e) {
        console.warn("Storage warning: Local storage is corrupt or unavailable. Resetting state.", e);
        try {
            localStorage.removeItem('vital_dashboard_state');
        } catch (e2) {}
        state.data = [];
    }
}

// --- Custom Tooltip Logic ---
document.addEventListener('mousemove', (e) => {
    const tooltip = document.getElementById('customTooltip');
    if (!tooltip) return;

    // Search for the closest element with a tooltip attribute in the event path
    const path = e.composedPath();
    const target = path.find(el => el.getAttribute && el.getAttribute('data-tooltip'));
    
    if (target) {
        const text = target.getAttribute('data-tooltip');
        if (tooltip.innerHTML !== text) tooltip.innerHTML = text;
        tooltip.style.display = 'block';
        
        const x = e.clientX + 15;
        const y = e.clientY + 15;
        
        // Keep in viewport
        const width = tooltip.offsetWidth;
        const height = tooltip.offsetHeight;
        const finalX = (x + width > window.innerWidth) ? e.clientX - width - 15 : x;
        const finalY = (y + height > window.innerHeight) ? e.clientY - height - 15 : y;
        
        tooltip.style.left = finalX + 'px';
        tooltip.style.top = finalY + 'px';
    } else {
        tooltip.style.display = 'none';
    }
});

// Start App

// --- Dynamic Multi-Chart Explorer ---
let chartInstances = {};

function initExplorerState() {
    if (!state.explorerConfigs || state.explorerConfigs.length === 0) {
        state.explorerConfigs = [
            { id: 'exp_' + Date.now(), colName: 'Actual Gas', type: 'line' }
        ];
    }
}

function addExplorerChart() {
    const id = 'exp_' + Date.now();
    state.explorerConfigs.push({ id, colName: 'Actual Gas', type: 'line' });
    populateDataExplorer();
    saveState();
}

function removeExplorerChart(id) {
    state.explorerConfigs = state.explorerConfigs.filter(c => c.id !== id);
    if (chartInstances[id]) {
        chartInstances[id].destroy();
        delete chartInstances[id];
    }
    populateDataExplorer();
    saveState();
}

function updateExplorerConfig(id, key, value) {
    const config = state.explorerConfigs.find(c => c.id === id);
    if (config) {
        config[key] = value;
        renderChartInstance(id);
        saveState();
    }
}

function populateDataExplorer() {
    const container = document.getElementById('explorerChartsContainer');
    const emptyState = document.getElementById('explorerEmptyState');
    if (!container) return;
    
    // Resolve active explorer site & update dynamic badges
    const activeSite = state.data.find(s => s.name === state.selectedSite) || state.data.find(s => s.name === DEFAULT_SITE) || state.data[0];
    const activeSiteName = activeSite ? activeSite.name : 'Unknown Site';
    
    const siteNameEl = document.getElementById('explorerSiteName');
    if (siteNameEl) {
        siteNameEl.textContent = activeSiteName;
    }
    
    const comparisonNoteEl = document.getElementById('explorerComparisonNote');
    if (comparisonNoteEl) {
        comparisonNoteEl.style.display = 'none'; // We now support direct comparison, hide the warning note
    }
    
    if (window.lucide) {
        lucide.createIcons();
    }
    
    if (!state.explorerConfigs || state.explorerConfigs.length === 0) {
        container.innerHTML = '';
        if (emptyState) emptyState.style.display = 'flex';
        return;
    }
    if (emptyState) emptyState.style.display = 'none';

    // Toggle visibility of the entire section if needed
    const explorerSection = document.getElementById('explorerSection');

    // Headers for dropdown
    let headers = [];
    
            const site = state.data.find(
                s => s.name === state.selectedSite
            );

            if (site && site.rawHeaders) {
                headers = site.rawHeaders.filter(h => {
                    const cleanHeader = h
                        .replace('CGH.', '')
                        .replace('CH ', '')
                        .trim()
                        .toLowerCase();

                    return cleanHeader !== 'timestamp' &&
                        cleanHeader !== 'period' &&
                        cleanHeader !== 'time' &&
                        cleanHeader !== 'xaxisvalue' &&
                        cleanHeader !== 'xaxisvalues' &&
                        cleanHeader !== 'interval';
                });

            } else if (
                state.rawCSVHeaders &&
                state.rawCSVHeaders.length > 0
            ) {
                headers = state.rawCSVHeaders.filter(h => {
                    const cleanHeader = h
                        .replace('CGH.', '')
                        .replace('CH ', '')
                        .trim()
                        .toLowerCase();

                    return cleanHeader !== 'timestamp' &&
                        cleanHeader !== 'period' &&
                        cleanHeader !== 'time' &&
                        cleanHeader !== 'xaxisvalue' &&
                        cleanHeader !== 'xaxisvalues' &&
                        cleanHeader !== 'interval';
                });
            }
        

        if (
            headers.length === 0
        ) {
            headers = [
                'Actual Gas',
                'Actual Electricity',
                'Forecast Gas',
                'Forecast Electricity',
                'Heat Demand'
            ];
        }
    
    
    if (explorerSection) {
        explorerSection.style.display = 'block';
    }

    // Build cards for existing configs if they don't exist
    state.explorerConfigs.forEach(config => {
        let card = document.getElementById(`card_${config.id}`);
        if (!card) {
            card = document.createElement('div');
            card.id = `card_${config.id}`;
            card.className = 'table-container';
            card.style.padding = '1.5rem';
            card.style.position = 'relative';
            card.style.minHeight = '450px';
            
                          const template = document.getElementById('siteExplorerCardTemplate');
              const fragment = template.content.cloneNode(true);
              const metricSelect = fragment.querySelector('.site-explorer-metric');
              metricSelect.innerHTML = '';
              headers.forEach(header => {
                  const option = new Option(
                      header
                        .replace('CGH.', '')
                        .replace(/^CH\s+/, '')
                        .replace(/\(.*\)/, '')
                        .trim(),
                      header
                  );
                  option.selected = header === config.colName;
                  metricSelect.add(option);
              });
              metricSelect.addEventListener('change', event =>
                  updateExplorerConfig(config.id, 'colName', event.target.value)
              );
              const typeSelect = fragment.querySelector('.site-explorer-type');
              typeSelect.value = config.type;
              typeSelect.addEventListener('change', event =>
                  updateExplorerConfig(config.id, 'type', event.target.value)
              );
              fragment.querySelector('.site-explorer-remove')
                  .addEventListener('click', () => removeExplorerChart(config.id));
              fragment.querySelector('canvas').id = `canvas_${config.id}`;
              card.appendChild(fragment);
container.appendChild(card);
            if (window.lucide) lucide.createIcons();
        }

        // Refresh metric options in case the selected site has changed.
        const metricSelect = card.querySelector('select');

        if (metricSelect) {
            const previousValue = config.colName;

            metricSelect.innerHTML = headers.map(h =>
                `<option value="${h.replace(/"/g, '&quot;')}">
                    ${h
                        .replace('CGH.', '')
                        .replace(/^CH\s+/, '')
                        .replace(/\(.*\)/, '')
                        .trim()}
                </option>`
            ).join('');

            // Keep the existing metric if it is available for this site.
            if (headers.includes(previousValue)) {
                metricSelect.value = previousValue;
            } else if (headers.length > 0) {
                // Otherwise switch the config to the first valid metric.
                config.colName = headers[0];
                metricSelect.value = headers[0];
            }
        }
        
        // Always render/update
        renderChartInstance(config.id);
    });

    // Remove cards that are no longer in state
    const currentIds = state.explorerConfigs.map(c => `card_${c.id}`);
    Array.from(container.children).forEach(child => {
        if (!currentIds.includes(child.id)) {
            container.removeChild(child);
        }
    });
}

function renderChartInstance(id) {
    if (typeof Chart === 'undefined') return;
    const config = state.explorerConfigs.find(c => c.id === id);
    if (!config) return;
    
    const canvas = document.getElementById(`canvas_${id}`);
    if (!canvas) return;
    
    const ctx = canvas.getContext('2d');
    
    const site = state.data.find(
        s => s.name === state.selectedSite
    );

    if (
        !site ||
        !site.hourly ||
        site.hourly.length === 0
    ) {
        return;
    }

    const rowsBase =
        getFilteredRows(site.hourly);
        if (rowsBase.length === 0) {
        if (chartInstances[id]) {
            chartInstances[id].destroy();
            delete chartInstances[id];
        }

        if (canvas.parentElement) {
            renderNoDataCharts(
                [`canvas_${id}`],
                site
            );
        }

        return;
    }

    const colName = config.colName || 'Actual Gas';

    const standardMap = {
        'Actual Gas': 'actualGas',
        'Actual Electricity': 'actualElec',
        'Forecast Gas': 'forecastGas',
        'Forecast Electricity': 'forecastElec',
        'Heat Demand': 'heatDemand'
    };

    const is24h = state.timeRange === '24h';

    let axisKeys;
    let labels;

    if (is24h) {
        // Use the same expected 48 half-hour positions as the other 24h charts.
        // Missing readings remain gaps instead of disappearing from the x-axis.
        const axis = get24HourAxis();

        
        axisKeys = axis.map(p => p.key);
        labels = axis.map(p => p.label);

    } else {
        // Longer ranges use one position per calendar day,
        // including days where data is missing.
        axisKeys = getDateAxis(rowsBase.map(h => h.date));

        labels = axisKeys.map(date => {
            const parts = date.split('-');
            return `${parts[2]}/${parts[1]}`;
        });
    }

    if (chartInstances[id]) chartInstances[id].destroy();

    const cleanColName = colName
        .replace('CGH.', '')
        .replace(/^CH\s+/, '')
        .replace(/\(.*\)/, '')
        .trim();
    const yLabel = cleanColName.toLowerCase().includes('heat') ? 'kWh' : 'MWh';

    const datasets = [site].map(site => {
        const rows = rowsBase;
        let plotData;

        if (is24h) {
            // Keep half-hourly readings for the 24h view.
            const rowsByTime = {};

            rows.forEach(h => {
                rowsByTime[`${h.date} ${h.time}`] = h;
            });

            plotData = axisKeys.map(key => {
                const h = rowsByTime[key];

                if (!h) {
                    return null;
                }

                if (h.rawData && h.rawData[colName] !== undefined) {
                    return h.rawData[colName];
                }

                const standardField = standardMap[colName];

                return standardField && h[standardField] !== undefined
                    ? h[standardField]
                    : null;
            });

        } else {
            // Longer periods are displayed as daily values.
            const rowsByDate = {};

            rows.forEach(h => {
                if (!rowsByDate[h.date]) {
                    rowsByDate[h.date] = [];
                }

                rowsByDate[h.date].push(h);
            });

            plotData = axisKeys.map(date => {
                const dayRows = rowsByDate[date];

                if (!hasEnoughDailyReadings(dayRows)) {
                    return null;
                }

                let total = 0;
                let validValues = 0;

                dayRows.forEach(h => {
                    let value = null;

                    if (h.rawData && h.rawData[colName] !== undefined) {
                        value = Number(h.rawData[colName]);
                    } else {
                        const standardField = standardMap[colName];

                        if (
                            standardField &&
                            h[standardField] !== undefined &&
                            h[standardField] !== null
                        ) {
                            value = Number(h[standardField]);
                        }
                    }

                    if (Number.isFinite(value)) {
                        total += value;
                        validValues++;
                    }
                });

                return validValues > 0
                    ? total / validValues
                    : null;
                }
            );
        }

        return {
            label: colName,
            data: plotData,
            borderColor: '#818cf8',
            backgroundColor:
                'rgba(129, 140, 248, 0.2)',
            fill: config.type === 'line',
            tension: 0.3,
            pointRadius: rowsBase.length > 50 ? 0 : 3
        };
    });

    chartInstances[id] = new Chart(ctx, {
        type: config.type,
        data: {
            labels,
            datasets: datasets
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            animation: { duration: 400 },
            plugins: {
                legend: {
                    display: false,
                    labels: { color: '#94a3b8', usePointStyle: true,
                    generateLabels: getLegendLabelsWithDatasetStyles, font: { family: 'Outfit', size: 10 } }
                }
            },
            scales: {
                x: {
                    ticks: {
                        color: '#94a3b8',

                        // Last 30 Days is wide enough to show every date.
                        // Longer ranges still automatically skip labels.
                        autoSkip: state.timeRange !== 'month',

                        maxTicksLimit:
                            state.timeRange === 'month'
                                ? 30
                                : 20,

                        maxRotation: state.timeRange === 'month' ? 45 : 0,
                        minRotation: state.timeRange === 'month' ? 45 : 0
                    },

                    grid: {
                        display: false
                    },
                    title: {
                    display: true,
                    text: getTimeAxisTitle(),
                    color: '#64748b'
                }
                },
                y: { 
                    ticks: { color: '#94a3b8' }, 
                    grid: { color: 'rgba(255,255,255,0.05)' },
                    title: { display: true, text: yLabel, color: '#64748b', font: { family: 'Outfit', size: 10, weight: 'bold' } }
                }
            }
        }
    });
    registerChart(
        `canvas_${id}`,
        chartInstances[id],
        `Explorer: ${cleanColName}`
    );
}

// --- Dashboard Customisation Logic ---
let currentDashboardConfig = null;

function openDashboardSettings() {
    const site = state.data.find(s => s.name === state.selectedSite);
    if (!site || !site.dashboardConfig) return;

    // Deep clone the config so we can cancel changes
    currentDashboardConfig = JSON.parse(JSON.stringify(site.dashboardConfig));
    
    document.getElementById('dashboardSettingsModal').style.display = 'flex';
    renderAllConfigSections();
}

function closeDashboardSettings() {
    document.getElementById('dashboardSettingsModal').style.display = 'none';
    currentDashboardConfig = null;
}

const sectionTitles = {
    kpis: 'KPI Cards',
    savings: 'Savings Variance Breakdown',
    energy: 'Energy Balance',
    gasSteam: 'Gas Input & Steam Output',
    solarHeatPumps: 'Solar & Heat Pumps'
};

function renderAllConfigSections() {
    const container = document.getElementById('config-sections-container');
    if (!container) return;
    
    container.innerHTML = '';
    
    if (!currentDashboardConfig) return;

    Object.keys(currentDashboardConfig).forEach(key => {
        const title = sectionTitles[key] || key;
        const items = currentDashboardConfig[key];
        
        const template = document.getElementById(
              'dashboardSettingsSectionTemplate'
          );
          if (!template) {
              console.error('Missing dashboardSettingsSectionTemplate');
              return;
          }

          const fragment = template.content.cloneNode(true);
          const heading = fragment.querySelector(
              '.dashboard-settings-section-title'
          );
          const itemsContainer = fragment.querySelector(
              '.dashboard-settings-section-items'
          );

          heading.textContent = title;
          itemsContainer.id = `config-${key}`;
          container.appendChild(fragment);
        
        renderConfigSection(key, items, `config-${key}`);
    });
    
    if (window.lucide) lucide.createIcons();
}

function renderConfigSection(type, items, containerId) {
      const container = document.getElementById(containerId);
      if (!container) return;

      container.replaceChildren();
      const template = document.getElementById('dashboardSettingsRowTemplate');
      if (!template) {
          console.error('Missing dashboardSettingsRowTemplate');
          return;
      }

      items.forEach((item, index) => {
          const fragment = template.content.cloneNode(true);
          const row = fragment.querySelector('.dashboard-settings-row');
          const checkbox = fragment.querySelector('.dashboard-settings-visible');
          const label = fragment.querySelector('.dashboard-settings-label');
          const moveUp = fragment.querySelector('.dashboard-settings-up');
          const moveDown = fragment.querySelector('.dashboard-settings-down');

          checkbox.checked = Boolean(item.visible);
          checkbox.addEventListener('change', event => {
              toggleDashboardConfigItem(type, index, event.target.checked);
          });

          label.textContent = item.label || item.id;
          label.style.color = item.visible ? 'white' : 'var(--text-muted)';

          moveUp.disabled = index === 0;
          moveUp.style.opacity = moveUp.disabled ? '0.2' : '1';
          moveUp.style.cursor = moveUp.disabled ? 'default' : 'pointer';
          moveUp.addEventListener('click', () => {
              if (!moveUp.disabled) {
                  moveDashboardConfigItem(type, index, -1);
              }
          });

          moveDown.disabled = index === items.length - 1;
          moveDown.style.opacity = moveDown.disabled ? '0.2' : '1';
          moveDown.style.cursor = moveDown.disabled ? 'default' : 'pointer';
          moveDown.addEventListener('click', () => {
              if (!moveDown.disabled) {
                  moveDashboardConfigItem(type, index, 1);
              }
          });

          container.appendChild(row);
      });
  }
  function toggleDashboardConfigItem(type, index, visible) {
    if (currentDashboardConfig && currentDashboardConfig[type]) {
        currentDashboardConfig[type][index].visible = visible;
        renderAllConfigSections();
    }
}

function moveDashboardConfigItem(type, index, direction) {
    if (!currentDashboardConfig || !currentDashboardConfig[type]) return;
    
    const items = currentDashboardConfig[type];
    const newIndex = index + direction;
    
    if (newIndex >= 0 && newIndex < items.length) {
        const temp = items[index];
        items[index] = items[newIndex];
        items[newIndex] = temp;
        renderAllConfigSections();
    }
}

function saveDashboardSettings() {
    const site = state.data.find(s => s.name === state.selectedSite);
    if (!site || !currentDashboardConfig) return;
    
    site.dashboardConfig = currentDashboardConfig;
    saveState();
    updateDashboard();
    closeDashboardSettings();
}

// Start App
init();

// TEMPORARY LEGACY SUPPORT
function renderChristieDashboard(site) {
    const container = document.getElementById('excelDashboardSection');

    const db = site.dashboardData;
    
    const fmt = (v, dec = 1) => v !== null && v !== undefined && !isNaN(v) ? Number(v).toFixed(dec) : 'N/A';
    const fmtPct = (v) => v !== null && v !== undefined && !isNaN(v) ? (Number(v) * 100).toFixed(1) + '%' : 'N/A';
    const reportDateStr = db.reportDate ? new Date(db.reportDate + 'T00:00:00').toLocaleDateString(undefined, { month: 'long', year: 'numeric' }) : 'Unknown';

    // 1. Define Defaults for The Christie
    const defaultKpis = [
        { id: 'chpRunHrs', label: 'CHP Run Hours', visible: true },
        { id: 'chpElecEff', label: 'Electrical Efficiency', visible: true },
        { id: 'chpThermalEff', label: 'CHP Thermal Efficiency', visible: true },
        { id: 'avgHourlyGen', label: 'Avg Hourly Generation', visible: true },
        { id: 'chpElecGenerated', label: 'CHP Elec Generated', visible: true },
        { id: 'chpLthwGenerated', label: 'CHP LTHW Generated', visible: true },
        { id: 'ashp2Cons', label: 'ASHP 2 Consumption', visible: true },
        { id: 'solarGen', label: 'Solar Generation', visible: true }
    ];

    const defaultGasSteam = [
        { label: 'CHP', visible: true },
        { label: 'Combi Boiler', visible: true },
        { label: 'Boiler 1', visible: true },
        { label: 'Boiler 2', visible: true },
        { label: 'Boiler 3', visible: true }
    ];

    const defaultSolarHeatPumps = [
        { label: 'ASHP 1', visible: true },
        { label: 'ASHP 2', visible: true },
        { label: 'WSHP', visible: true },
        { label: 'Solar Generation', visible: true }
    ];

    // 2. Initialize or Heal Dashboard Config
    if (!site.dashboardConfig) {
        site.dashboardConfig = {
            kpis: defaultKpis,
            gasSteam: defaultGasSteam,
            solarHeatPumps: defaultSolarHeatPumps
        };
    } else {
        site.dashboardConfig.kpis = mergeDashboardConfigInSavedOrder(
              site.dashboardConfig.kpis,
              defaultKpis,
              'id'
          );
        site.dashboardConfig.gasSteam = mergeDashboardConfigInSavedOrder(
              site.dashboardConfig.gasSteam,
              defaultGasSteam,
              'label'
          );
        site.dashboardConfig.solarHeatPumps = mergeDashboardConfigInSavedOrder(
              site.dashboardConfig.solarHeatPumps,
              defaultSolarHeatPumps,
              'label'
          );
    }

    // Map KPI values based on ID
    const getKpiValue = (id) => {
        switch(id) {
            case 'chpRunHrs': return { value: `${fmt(db.chpRunHrsActual, 0)} hours` };
            case 'chpElecEff': return { value: fmtPct(db.chpElecEff) };
            case 'chpThermalEff': return { value: fmtPct(db.chpThermalEff) };
            case 'avgHourlyGen': return { value: `${fmt(db.avgHourlyGen, 1)} kWh` };
            case 'chpElecGenerated': return { value: `${fmt(db.chpElecGenerated / 1000, 1)} MWh` };
            case 'chpLthwGenerated': return { value: `${fmt(db.chpLthwGenerated / 1000, 1)} MWh` };
            case 'ashp2Cons': return { value: `${fmt(db.ashp2Cons, 0)} kWh` };
            case 'solarGen': return { value: `${fmt(db.solarGeneration, 0)} kWh` };
            default: return null;
        }
    };

    let html = `
        <div style="display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 1.5rem;">
            <div>
                <div style="display: flex; align-items: center; gap: 1rem; margin-bottom: 0.25rem;">
                    <h2 class="section-title" style="margin: 0;">Daily Dashboard — The Christie</h2>
                    <button class="btn" style="padding: 0.25rem 0.6rem; font-size: 0.7rem; background: rgba(129, 140, 248, 0.1); border: 1px solid rgba(129, 140, 248, 0.2); color: var(--primary); display: flex; align-items: center; gap: 0.3rem;" onclick="openDashboardSettings()">
                        <i data-lucide="settings-2" style="width: 12px; height: 12px;"></i>
                        Customise
                    </button>
                </div>
                <p style="font-size: 0.8rem; color: var(--text-muted);">Daily Operations Report — ${reportDateStr}</p>
            </div>
        </div>`;
        
    // KPI Grid
    const visibleKpis = site.dashboardConfig.kpis.filter(k => k.visible);
    if (visibleKpis.length > 0) {
        html += `<div style="display: grid; grid-template-columns: repeat(auto-fill, minmax(200px, 1fr)); gap: 0.75rem; margin-bottom: 2rem;">`;
        visibleKpis.forEach(k => {
            const data = getKpiValue(k.id);
            if (data) {
                html += `<div style="background: rgba(0,0,0,0.2); padding: 0.8rem; border-radius: 0.5rem; border: 1px solid rgba(255,255,255,0.05);">
                    <p style="font-size: 0.65rem; color: var(--text-muted); margin-bottom: 0.3rem; text-transform: uppercase;">${k.label}</p>
                    <p style="font-size: 1.2rem; font-weight: 600; color: white;">${data.value}</p>
                </div>`;
            }
        });
        html += `</div>`;
    }

    // Asset Performance Tables
    html += `<div style="display: grid; grid-template-columns: 1fr 1fr; gap: 1.5rem; margin-bottom: 2rem;">`;

    // Gas Input & Steam Output
    const visibleGasSteam = site.dashboardConfig.gasSteam.filter(s => s.visible);
    if (visibleGasSteam.length > 0) {
        html += `
            <div style="background: rgba(0,0,0,0.15); padding: 1.2rem; border-radius: 0.75rem; border: 1px solid rgba(255,255,255,0.05);">
                <h3 style="font-size: 0.85rem; color: var(--primary); margin-bottom: 1rem; text-transform: uppercase; letter-spacing: 0.05em;">Gas Input & Steam Output</h3>
                <table style="width: 100%; font-size: 0.8rem;">
                    <thead>
                        <tr style="border-bottom: 1px solid rgba(255,255,255,0.1); text-align: left;">
                            <th style="padding: 0.35rem 0; color: var(--text-muted);">Asset</th>
                            <th style="padding: 0.35rem 0; text-align: right; color: var(--text-muted);">Gas Input (kWh)</th>
                            <th style="padding: 0.35rem 0; text-align: right; color: var(--text-muted);">Steam Output (kWh)</th>
                        </tr>
                    </thead>
                    <tbody>`;
        
        const getGasSteamValues = (label) => {
            switch(label) {
                case 'CHP': return [db.chpGas, db.chpSteam, null];
                case 'Combi Boiler': return [db.combiGas, db.fsCombiSteam, null];
                case 'Boiler 1': return [db.boiler1Gas, db.boiler1Steam, `(Eff: ${fmtPct(db.boiler1Eff)})`];
                case 'Boiler 2': return [db.boiler2Gas, db.boiler2Steam, `(Eff: ${fmtPct(db.boiler2Eff)})`];
                case 'Boiler 3': return [db.boiler3Gas, db.boiler3Steam, null];
                default: return [null, null, null];
            }
        };

        visibleGasSteam.forEach(cfg => {
            const [gas, steam, sub] = getGasSteamValues(cfg.label);
            html += `
                        <tr style="border-bottom: 1px solid rgba(255,255,255,0.03);">
                            <td style="padding: 0.5rem 0; font-weight: 600; color: white;">${cfg.label} ${sub ? sub : ''}</td>
                            <td style="text-align: right; color: white;">${fmt(gas, 0)}</td>
                            <td style="text-align: right; color: white;">${fmt(steam, 0)}</td>
                        </tr>`;
        });
        
        html += `
                    </tbody>
                </table>
            </div>`;
    } else {
        html += `<div></div>`;
    }

    // Solar & Heat Pumps
    const visibleSolarHeatPumps = site.dashboardConfig.solarHeatPumps.filter(s => s.visible);
    if (visibleSolarHeatPumps.length > 0) {
        html += `
            <div style="background: rgba(0,0,0,0.15); padding: 1.2rem; border-radius: 0.75rem; border: 1px solid rgba(255,255,255,0.05);">
                <h3 style="font-size: 0.85rem; color: #fb7185; margin-bottom: 1rem; text-transform: uppercase; letter-spacing: 0.05em;">Solar & Heat Pumps</h3>
                <table style="width: 100%; font-size: 0.8rem;">
                    <thead>
                        <tr style="border-bottom: 1px solid rgba(255,255,255,0.1); text-align: left;">
                            <th style="padding: 0.35rem 0; color: var(--text-muted);">Asset</th>
                            <th style="padding: 0.35rem 0; text-align: right; color: var(--text-muted);">Elec Input (kWh)</th>
                            <th style="padding: 0.35rem 0; text-align: right; color: var(--text-muted);">Heat Output (kWh)</th>
                            <th style="padding: 0.35rem 0; text-align: right; color: var(--text-muted);">COP</th>
                        </tr>
                    </thead>
                    <tbody>`;

        const getSolarHpValues = (label) => {
            switch(label) {
                case 'ASHP 1': return [db.ashp1Cons, db.ashp1Output, db.ashp1Cop, false];
                case 'ASHP 2': return [db.ashp2Cons, db.ashp2Output, db.ashp2Cop, false];
                case 'WSHP': return [db.wshpCons, db.wshpOutput, db.wshpCop, false];
                case 'Solar Generation': return [null, db.solarGeneration, null, true];
                default: return [null, null, null, false];
            }
        };

        visibleSolarHeatPumps.forEach(cfg => {
            const [elec, heat, cop, isSolar] = getSolarHpValues(cfg.label);
            if (isSolar) {
                html += `
                        <tr style="border-bottom: 1px solid rgba(255,255,255,0.03);">
                            <td style="padding: 0.5rem 0; font-weight: 600; color: white;">${cfg.label}</td>
                            <td style="text-align: right; color: white;">-</td>
                            <td style="text-align: right; color: white;">${fmt(heat, 0)}</td>
                            <td style="text-align: right; color: white;">-</td>
                        </tr>
                        <tr>
                            <td colspan="4" style="padding: 0.2rem 0; font-size: 0.7rem; color: var(--text-muted);">
                                <div style="display: flex; justify-content: space-between;">
                                    <span>Inverter 1: ${fmt(db.inv1Gen, 0)} kWh</span>
                                    <span>Inverter 2: ${fmt(db.inv2Gen, 0)} kWh</span>
                                    <span>Inverter 3: ${fmt(db.inv3Gen, 0)} kWh</span>
                                    <span>Inverter 4: ${fmt(db.inv4Gen, 0)} kWh</span>
                                </div>
                            </td>
                        </tr>`;
            } else {
                html += `
                        <tr style="border-bottom: 1px solid rgba(255,255,255,0.03);">
                            <td style="padding: 0.5rem 0; font-weight: 600; color: white;">${cfg.label}</td>
                            <td style="text-align: right; color: white;">${fmt(elec, 0)}</td>
                            <td style="text-align: right; color: white;">${fmt(heat, 0)}</td>
                            <td style="text-align: right; color: white;">${fmt(cop, 1)}</td>
                        </tr>`;
            }
        });

        html += `
                    </tbody>
                </table>
            </div>`;
    } else {
        html += `<div></div>`;
    }

    html += `</div>`;
    
    container.innerHTML = html;
}

function renderDashboardComparisonSection() {
    const container = document.getElementById('excelDashboardSection');
    if (!container) return;
    destroyDashboardCharts();
    container.style.display = 'block';

    // 1. Title section
    let html = `
        <div style="display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 1.5rem;">
            <div>
                <h2 class="section-title" style="margin: 0;"> Portfolio Reporting Overview</h2>
                <p style="font-size: 0.8rem; color: var(--text-muted);">Portfolio-level financial, regional and operational reporting overview</p>
            </div>
        </div>
    `;

    // Dynamic Regional savings data computed directly from state.data
    const regionalDetails = {
        "North East": [],
        "Midlands/South West": [],
        "North West": [],
        "Scotland": [],
        "London": []
    };

    const regionalSums = {
        "Midlands/South West": { monthly: 0, ytd: 0 },
        "Scotland": { monthly: 0, ytd: 0 },
        "North East": { monthly: 0, ytd: 0 },
        "North West": { monthly: 0, ytd: 0 },
        "London": { monthly: 0, ytd: 0 }
    };

    state.data.forEach(site => {
        const displayName = getRegionalReportName(site.name);
        const region = getSiteRegion(site.name);
        if (!region || !regionalDetails[region]) return;
                if (!hasSavingsReport(site.name)) {
            regionalDetails[region].push({ site: displayName, monthly: null, ytd: null });
            return;
        }

        let monthly = 0;
        let ytd = 0;

        if (site.dashboardData) {
            monthly = site.dashboardData.monthlySavingsVariance || 0;
            ytd = site.dashboardData.ytdSavingsVariance || 0;
        } else if (site.financialMetrics) {
            monthly = site.financialMetrics.monthlySavingsVariance || 0;
            ytd = site.financialMetrics.ytdSavingsVariance || 0;
        }

        regionalDetails[region].push({
            site: displayName,
            monthly: monthly,
            ytd: ytd
        });

        regionalSums[region].monthly += monthly;
        regionalSums[region].ytd += ytd;
    });

    // Regions where no site has a savings report show N/A, not £0
    for (const region in regionalSums) {
        if (!regionalDetails[region].some(r => r.monthly !== null)) {
            regionalSums[region] = { monthly: null, ytd: null };
        }
    }

    // Add total row to each regional details list
    for (const region in regionalDetails) {
        regionalDetails[region].push({
            site: "Total Savings",
            monthly: regionalSums[region].monthly,
            ytd: regionalSums[region].ytd,
            isTotal: true
        });
    }

    const regionalData = {
        title: "Financial performance by region: April 2026",
        summary: [
            { region: "Midlands & South West", monthly: regionalSums["Midlands/South West"].monthly, ytd: regionalSums["Midlands/South West"].ytd },
            { region: "Scotland", monthly: regionalSums["Scotland"].monthly, ytd: regionalSums["Scotland"].ytd },
            { region: "North East", monthly: regionalSums["North East"].monthly, ytd: regionalSums["North East"].ytd },
            { region: "North West", monthly: regionalSums["North West"].monthly, ytd: regionalSums["North West"].ytd },
            { region: "London", monthly: regionalSums["London"].monthly, ytd: regionalSums["London"].ytd },
            { 
                region: "Total Savings", 
                monthly: Object.values(regionalSums).reduce((sum, r) => sum + r.monthly, 0), 
                ytd: Object.values(regionalSums).reduce((sum, r) => sum + r.ytd, 0), 
                isTotal: true 
            }
        ],
        details: regionalDetails
    };

    const fmtRegCur = (v) => {
        if (v === null || v === undefined || isNaN(v)) return 'N/A';
        const abs = Math.abs(v);
        const sign = v < 0 ? '-' : '';
        return `${sign}£${abs.toLocaleString(undefined, {maximumFractionDigits: 0})}`;
    };
    const regValColor = (v) => v < 0 ? 'var(--danger)' : 'var(--text-main)';
    
    html += `
        <div style="margin-top: 3rem; margin-bottom: 3rem; background: rgba(30, 41, 59, 0.25); border: 1px solid var(--border); border-radius: 1rem; padding: 2rem;">
            <h2 class="section-title" style="margin-bottom: 1.5rem; text-align: left; background: linear-gradient(to right, var(--primary), var(--primary-alt)); -webkit-background-clip: text; -webkit-text-fill-color: transparent;">
                Financial Performance by Region: April 2026
            </h2>
            
            <!-- Side-by-Side: Summary Table and Chart Container -->
            <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(450px, 1fr)); gap: 2rem; margin-bottom: 2rem; align-items: stretch;">
                <!-- Summary Table Card -->
                <div style="background: rgba(15, 23, 42, 0.4); border: 1px solid var(--border); border-radius: 0.75rem; padding: 1.5rem; backdrop-filter: blur(12px); display: flex; flex-direction: column; justify-content: center; height: 100%;">
                    <table style="width: 100%; border-collapse: collapse; font-size: 0.85rem; text-align: left;">
                        <thead>
                            <tr style="border-bottom: 2px solid rgba(255,255,255,0.1); color: var(--text-muted); font-weight: 600;">
                                <th style="padding: 0.6rem 0.5rem; font-weight: 600; color: white;">All EPSx April 2026</th>
                                <th style="padding: 0.6rem 0.5rem; text-align: right; font-weight: 600; color: white;">Monthly savings</th>
                                <th style="padding: 0.6rem 0.5rem; text-align: right; font-weight: 600; color: white;">Contractual YTD savings</th>
                            </tr>
                        </thead>
                        <tbody>
    `;
    
    regionalData.summary.forEach(row => {
        const isTotal = row.isTotal;
        const borderStyle = isTotal 
            ? 'border-top: 2px solid rgba(255,255,255,0.25);' 
            : 'border-bottom: 1px solid rgba(255,255,255,0.05);';
        const fontWeight = isTotal ? '700' : 'normal';
        const color = isTotal ? 'white' : 'var(--text-main)';
        
        html += `
            <tr style="${borderStyle} font-weight: ${fontWeight}; color: ${color};">
                <td style="padding: 0.6rem 0.5rem; font-weight: ${isTotal ? '700' : '600'};">${row.region}</td>
                <td style="padding: 0.6rem 0.5rem; text-align: right; color: ${isTotal ? 'white' : regValColor(row.monthly)}; font-variant-numeric: tabular-nums;">${fmtRegCur(row.monthly)}</td>
                <td style="padding: 0.6rem 0.5rem; text-align: right; color: ${isTotal ? 'white' : regValColor(row.ytd)}; font-variant-numeric: tabular-nums;">${fmtRegCur(row.ytd)}</td>
            </tr>
        `;
    });
    
    html += `
                        </tbody>
                    </table>
                </div>
                
                <!-- Regional Savings Chart Card -->
                <div style="background: rgba(15, 23, 42, 0.4); border: 1px solid var(--border); border-radius: 0.75rem; padding: 1.5rem; backdrop-filter: blur(12px); display: flex; flex-direction: column; min-height: 320px; height: 100%;">
                    <h3 style="font-size: 0.85rem; color: var(--primary); margin-top: 0; margin-bottom: 1rem; text-transform: uppercase; letter-spacing: 0.05em; font-weight: 600;">
                        Regional Savings Variance Overview
                    </h3>
                    <div style="flex: 1; position: relative; width: 100%; height: 100%;">
                        <canvas id="regionalSavingsChart"></canvas>
                    </div>
                </div>
            </div>
            
            <!-- Grid for Regional Sub-tables -->
            <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 2rem;">
                <!-- Column 1: North East, North West, London -->
                <div style="display: flex; flex-direction: column; gap: 2rem;">
    `;
    
    const renderSubTable = (regionName, rows) => {
        let subHtml = `
            <div style="background: rgba(15, 23, 42, 0.3); border: 1px solid var(--border); border-radius: 0.75rem; padding: 1.2rem; backdrop-filter: blur(12px);">
                <table style="width: 100%; border-collapse: collapse; font-size: 0.8rem; text-align: left;">
                    <thead>
                        <tr style="border-bottom: 2px solid rgba(255,255,255,0.1); color: var(--text-muted);">
                            <th style="padding: 0.5rem 0.4rem; font-weight: 700; color: var(--primary); font-size: 0.85rem; width: 45%;">${regionName}</th>
                            <th style="padding: 0.5rem 0.4rem; text-align: right; font-weight: 600; color: white;">Monthly Guaranteed Savings<br><span style="font-size: 0.7rem; font-weight: normal; color: var(--text-muted);">variance</span></th>
                            <th style="padding: 0.5rem 0.4rem; text-align: right; font-weight: 600; color: white;">Contractual YTD<br><span style="font-size: 0.7rem; font-weight: normal; color: var(--text-muted);">Guaranteed Savings variance</span></th>
                        </tr>
                    </thead>
                    <tbody>
        `;
        
        rows.forEach(row => {
            const isTotal = row.isTotal;
            const borderStyle = isTotal 
                ? 'border-top: 2px solid rgba(255,255,255,0.25);' 
                : 'border-bottom: 1px solid rgba(255,255,255,0.03);';
            const fontWeight = isTotal ? '700' : 'normal';
            const color = isTotal ? 'white' : 'var(--text-main)';
            
            subHtml += `
                <tr style="${borderStyle} font-weight: ${fontWeight}; color: ${color};">
                    <td style="padding: 0.5rem 0.4rem; font-weight: ${isTotal ? '700' : 'normal'}; color: ${isTotal ? 'white' : 'var(--text-muted)'};">${row.site}</td>
                    <td style="padding: 0.5rem 0.4rem; text-align: right; color: ${isTotal ? 'white' : regValColor(row.monthly)}; font-variant-numeric: tabular-nums;">${fmtRegCur(row.monthly)}</td>
                    <td style="padding: 0.5rem 0.4rem; text-align: right; color: ${isTotal ? 'white' : regValColor(row.ytd)}; font-variant-numeric: tabular-nums;">${fmtRegCur(row.ytd)}</td>
                </tr>
            `;
        });
        
        subHtml += `
                    </tbody>
                </table>
            </div>
        `;
        return subHtml;
    };
    
    html += renderSubTable("North East", regionalData.details["North East"]);
    html += renderSubTable("North West", regionalData.details["North West"]);
    html += renderSubTable("London", regionalData.details["London"]);
    
    html += `
                </div>
                
                <!-- Column 2: Midlands/South West, Scotland -->
                <div style="display: flex; flex-direction: column; gap: 2rem;">
    `;
    
    html += renderSubTable("Midlands/South West", regionalData.details["Midlands/South West"]);
    html += renderSubTable("Scotland", regionalData.details["Scotland"]);
    
    html += `
                </div>
            </div>
        </div>
    `;

    container.innerHTML = html;
    renderRegionalSavingsChart();


}


// --- Tariff Scenario Helpers & Modals ---
function renderRegionalSavingsChart() {
    if (typeof Chart === 'undefined') return;

    const canvas = document.getElementById('regionalSavingsChart');
    if (!canvas) return;

    if (window.regionalSavingsChart instanceof Chart) {
        window.regionalSavingsChart.destroy();
    }

    const regionalSums = {
        'Midlands/South West': { monthly: 0, ytd: 0 },
        'Scotland': { monthly: 0, ytd: 0 },
        'North East': { monthly: 0, ytd: 0 },
        'North West': { monthly: 0, ytd: 0 },
        'London': { monthly: 0, ytd: 0 }
    };

    const reportedRegions = new Set();

    state.data.forEach(site => {
        const region = getSiteRegion(site.name);
        if (!region || !regionalSums[region]) return;
        if (!hasSavingsReport(site.name)) return;

        let monthly = 0;
        let ytd = 0;

        if (site.dashboardData) {
            monthly = site.dashboardData.monthlySavingsVariance || 0;
            ytd = site.dashboardData.ytdSavingsVariance || 0;
        } else if (site.financialMetrics) {
            monthly = site.financialMetrics.monthlySavingsVariance || 0;
            ytd = site.financialMetrics.ytdSavingsVariance || 0;
        }

        regionalSums[region].monthly += monthly;
        regionalSums[region].ytd += ytd;
        reportedRegions.add(region);
    });

    Object.keys(regionalSums).forEach(region => {
        if (!reportedRegions.has(region)) {
            regionalSums[region] = { monthly: null, ytd: null };
        }
    });

    const regionKeys = [
        'Midlands/South West',
        'Scotland',
        'North East',
        'North West',
        'London'
    ];

    window.regionalSavingsChart = new Chart(canvas, {
        type: 'bar',
        data: {
            labels: [
                'Midlands & S. West',
                'Scotland',
                'North East',
                'North West',
                'London'
            ],
            datasets: [
                {
                    label: 'Monthly Savings Variance',
                    data: regionKeys.map(region => regionalSums[region].monthly),
                    backgroundColor: '#38bdf8',
                    borderRadius: 4,
                    borderWidth: 0
                },
                {
                    label: 'Contractual YTD Variance',
                    data: regionKeys.map(region => regionalSums[region].ytd),
                    backgroundColor: '#818cf8',
                    borderRadius: 4,
                    borderWidth: 0
                }
            ]
        },
        options: {
            indexAxis: 'y',
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    position: 'bottom',
                    labels: {
                        color: '#94a3b8',
                        boxWidth: 12,
                        usePointStyle: true,
                        generateLabels: getLegendLabelsWithDatasetStyles,
                        font: { size: 11, family: 'Outfit' }
                    }
                },
                tooltip: {
                    callbacks: {
                        label(context) {
                            const value = context.parsed.x;
                            if (value === null) return `${context.dataset.label}: N/A`;
                            const sign = value < 0 ? '-' : '';
                            return `${context.dataset.label}: ${sign}£${Math.abs(value).toLocaleString()}`;
                        }
                    }
                }
            },
            scales: {
                x: {
                    ticks: {
                        color: '#94a3b8',
                        font: { size: 10, family: 'Outfit' },
                        callback(value) {
                            const sign = value < 0 ? '-' : '';
                            return `${sign}£${Math.abs(value).toLocaleString(undefined, {
                                maximumFractionDigits: 0
                            })}`;
                        }
                    },
                    grid: { color: 'rgba(255,255,255,0.05)' },
                },
                y: {
                    ticks: {
                        color: '#94a3b8',
                        font: { size: 11, family: 'Outfit' }
                    },
                    grid: { display: false }
                }
            }
        }
    });

    if (typeof registerChart === 'function') {
        registerChart(
            'regionalSavingsChart',
            window.regionalSavingsChart,
            'Regional Savings Variance Overview'
        );
    }
}

function openLiveModelModal() {
    if (state.selectedSite === 'all') {
        alert("Please select a specific site first to run tariff scenario model.");
        const toggle = document.getElementById('liveModelToggle');
        if (toggle) toggle.checked = false;
        return;
    }
    const site = state.data.find(s => s.name === state.selectedSite);
    if (!site) return;
    
    const siteNameEl = document.getElementById('liveModelSiteName');
    if (siteNameEl) siteNameEl.textContent = site.name;
    
    // Pre-populate prices
    const defaultGas = site.metrics ? (site.metrics.actualPriceGas * 100).toFixed(2) : "4.0";
    const defaultElec = site.metrics ? (site.metrics.actualPriceElec * 100).toFixed(2) : "18.0";
    const defaultExport = "5.00";
    
    const gasInput = document.getElementById('liveModelGasPrice');
    const elecInput = document.getElementById('liveModelElecPrice');
    const exportInput = document.getElementById('liveModelExportPrice');
    
    if (gasInput) gasInput.value = defaultGas;
    if (elecInput) elecInput.value = defaultElec;
    if (exportInput) exportInput.value = defaultExport;
    
    const modal = document.getElementById('liveModelModal');
    if (modal) modal.style.display = 'flex';
}

function closeLiveModelModal() {
    const modal = document.getElementById('liveModelModal');
    if (modal) modal.style.display = 'none';
    if (!state.liveModel) {
        const toggle = document.getElementById('liveModelToggle');
        if (toggle) toggle.checked = false;
    }
}

function handleLiveModelSubmit(event) {
    event.preventDefault();
    
    const elecPrice = parseFloat(document.getElementById('liveModelElecPrice').value) / 100;
    const exportPrice = parseFloat(document.getElementById('liveModelExportPrice').value) / 100;
    const gasPrice = parseFloat(document.getElementById('liveModelGasPrice').value) / 100;
    
    state.liveModel = true;
    state.actualTariffs = false;
    state.optParams = {
        type: 'live',
        gasPrice,
        elecPrice,
        exportPrice
    };
    
    closeLiveModelModal();
    updateDashboard();
    saveState();
}

function openActualTariffModal() {
    if (state.selectedSite === 'all') {
        alert("Please select a specific site first to run tariff scenario model.");
        const toggle = document.getElementById('actualTariffToggle');
        if (toggle) toggle.checked = false;
        return;
    }
    const site = state.data.find(s => s.name === state.selectedSite);
    if (!site) return;
    
    const siteNameEl = document.getElementById('actualTariffSiteName');
    if (siteNameEl) siteNameEl.textContent = site.name;
    
    // Pre-populate prices
    const defaultGas = site.metrics ? (site.metrics.actualPriceGas * 100).toFixed(2) : "4.0";
    const defaultElecDay = site.metrics ? (site.metrics.actualPriceElec * 100).toFixed(2) : "18.0";
    const defaultElecNight = site.metrics ? (site.metrics.actualPriceElec * 100 * CONSTANTS.NIGHT_TARIFF_FACTOR).toFixed(2) : "12.0";
    const defaultExportDay = "6.00";
    const defaultExportNight = "4.00";
    
    const gasInput = document.getElementById('actualGasPrice');
    const elecDayInput = document.getElementById('actualElecPriceDay');
    const elecNightInput = document.getElementById('actualElecPriceNight');
    const exportDayInput = document.getElementById('actualExportPriceDay');
    const exportNightInput = document.getElementById('actualExportPriceNight');
    const dayStartInput = document.getElementById('actualDayStart');
    const dayEndInput = document.getElementById('actualDayEnd');
    
    if (gasInput) gasInput.value = defaultGas;
    if (elecDayInput) elecDayInput.value = defaultElecDay;
    if (elecNightInput) elecNightInput.value = defaultElecNight;
    if (exportDayInput) exportDayInput.value = defaultExportDay;
    if (exportNightInput) exportNightInput.value = defaultExportNight;
    if (dayStartInput) dayStartInput.value = "07:00";
    if (dayEndInput) dayEndInput.value = "23:00";
    
    const modal = document.getElementById('actualTariffModal');
    if (modal) modal.style.display = 'flex';
}

function closeActualTariffModal() {
    const modal = document.getElementById('actualTariffModal');
    if (modal) modal.style.display = 'none';
    if (!state.actualTariffs) {
        const toggle = document.getElementById('actualTariffToggle');
        if (toggle) toggle.checked = false;
    }
}

function handleActualTariffSubmit(event) {
    event.preventDefault();
    
    const gasPrice = parseFloat(document.getElementById('actualGasPrice').value) / 100;
    const elecPriceDay = parseFloat(document.getElementById('actualElecPriceDay').value) / 100;
    const elecPriceNight = parseFloat(document.getElementById('actualElecPriceNight').value) / 100;
    const exportPriceDay = parseFloat(document.getElementById('actualExportPriceDay').value) / 100;
    const exportPriceNight = parseFloat(document.getElementById('actualExportPriceNight').value) / 100;
    const dayStart = document.getElementById('actualDayStart').value;
    const dayEnd = document.getElementById('actualDayEnd').value;
    
    state.liveModel = false;
    state.actualTariffs = true;
    state.optParams = {
        type: 'actual',
        gasPrice,
        elecPriceDay,
        elecPriceNight,
        exportPriceDay,
        exportPriceNight,
        dayStart,
        dayEnd
    };
    
    closeActualTariffModal();
    updateDashboard();
    saveState();
}

function getSiteEfficiencies(site) {
    let eff_elec = 0.36;
    let eff_thermal = 0.38;
    let eff_boiler = 0.78;
    if (site.dashboardData) {
        if (site.dashboardData.chpElecEff) eff_elec = site.dashboardData.chpElecEff;
        else if (site.dashboardData.chpElecEffPct) eff_elec = site.dashboardData.chpElecEffPct / 100;
        
        if (site.dashboardData.chpThermalEff) eff_thermal = site.dashboardData.chpThermalEff;
        else if (site.dashboardData.chpThermalEffPct) eff_thermal = site.dashboardData.chpThermalEffPct / 100;
        
        if (site.dashboardData.boilerEff) eff_boiler = site.dashboardData.boilerEff;
        else if (site.dashboardData.boilerEffPct) eff_boiler = site.dashboardData.boilerEffPct / 100;
    } else if (site.financialMetrics) {
        if (site.financialMetrics.chpElecEff) eff_elec = site.financialMetrics.chpElecEff;
        if (site.financialMetrics.chpThermalEff) eff_thermal = site.financialMetrics.chpThermalEff;
        if (site.financialMetrics.boilerEff) eff_boiler = site.financialMetrics.boilerEff;
    }
    return { eff_elec, eff_thermal, eff_boiler };
}

function checkIsDayTime(timeStr, dayStart, dayEnd) {
    if (!timeStr) return true;
    
    const cleanTime = timeStr.trim();
    const parts = cleanTime.split(':');
    if (parts.length < 2) return true;
    
    const h = parseInt(parts[0], 10);
    const m = parseInt(parts[1], 10);
    if (isNaN(h) || isNaN(m)) return true;
    const t = h * 60 + m;
    
    const startParts = dayStart.split(':');
    const endParts = dayEnd.split(':');
    if (startParts.length < 2 || endParts.length < 2) return true;
    
    const start = parseInt(startParts[0], 10) * 60 + parseInt(startParts[1], 10);
    const end = parseInt(endParts[0], 10) * 60 + parseInt(endParts[1], 10);
    
    if (start <= end) {
        return t >= start && t < end;
    } else {
        return t >= start || t < end;
    }
}

function runSiteOptimization(site, params) {
    if (!site.hourly || site.hourly.length === 0) {
        return { totalSavings: 0, totalActualCost: 0, totalOptimizedCost: 0, dailyDetails: {} };
    }

    const { eff_elec, eff_thermal, eff_boiler } = getSiteEfficiencies(site);
    const periodRows = getFilteredRows(site.hourly);

    let totalSavings = 0;
    let totalActualCost = 0;
    let totalOptimizedCost = 0;
    const dailyDetails = {};

    // Determine max capacity per half hour from all available data (physical capacity constraint)
    let maxGenHalfHour = 0;
    site.hourly.forEach(h => {
        const gen = h.operationalMetrics ? h.operationalMetrics.generationKWh : (h.actualElec * 1000 * 0.8);
        if (gen > maxGenHalfHour) {
            maxGenHalfHour = gen;
        }
    });
    // Fallback if maxGenHalfHour is 0
    if (maxGenHalfHour === 0) {
        maxGenHalfHour = 468; // 936 kW / 2
    }

    const cclElecRate = CONSTANTS.CCL_ELEC;
    const cclGasRate = CONSTANTS.CCL_GAS;

    periodRows.forEach(h => {
        // 1. Determine baseline tariffs for this half hour
        let p_gas = params.gasPrice;
        let p_elec_import = 0;
        let p_elec_export = 0;

        if (params.type === 'live') {
            p_elec_import = params.elecPrice;
            p_elec_export = params.exportPrice;
        } else {
            // actual tariffs (time-of-use)
            const isDay = checkIsDayTime(h.time, params.dayStart, params.dayEnd);
            p_elec_import = isDay ? params.elecPriceDay : params.elecPriceNight;
            p_elec_export = isDay ? params.exportPriceDay : params.exportPriceNight;
        }

        // Add CCL to import tariffs and gas
        const p_elec_import_ccl = p_elec_import + cclElecRate;
        const p_gas_ccl = p_gas + cclGasRate;

        // 2. Fetch actual operations
        const actual_gen = h.operationalMetrics ? h.operationalMetrics.generationKWh : (h.actualElec * 1000 * 0.8);
        const actual_import = h.operationalMetrics ? h.operationalMetrics.importKWh : (h.actualElec * 1000 * 0.2);
        const actual_export = h.operationalMetrics ? h.operationalMetrics.exportKWh : 0;
        
        const actual_gas_chp =
    (
        h.rawData &&
        h.rawData['CGH.GCHPa.(m3)']
    )
        ? (
            h.rawData['CGH.GCHPa.(m3)'] *
            (
                CONSTANTS.GAS_CV_DEFAULT /
                CONSTANTS.MJ_PER_KWH
            )
        )
        : (
            actual_gen /
            eff_elec
        );
        const total_actual_gas = h.actualGas * 1000;
        const actual_gas_boiler = Math.max(0, total_actual_gas - actual_gas_chp);

        // Site demands
        const elec_demand = actual_gen + actual_import - actual_export;
        
        // Heat generated by CHP in this interval
        const actual_heat_chp_gen = actual_gen * (eff_thermal / eff_elec);
        const actual_heat_chp_util = h.operationalMetrics 
            ? (h.operationalMetrics.chpLthwUtilised + h.operationalMetrics.chpSteamKWh)
            : actual_heat_chp_gen;
        const actual_heat_boiler = actual_gas_boiler * eff_boiler;
        const total_heat_demand = actual_heat_chp_util + actual_heat_boiler;

        // Baseline cost with target tariffs
        const actual_cost = (actual_import * p_elec_import_ccl) 
            - (actual_export * p_elec_export) 
            + (total_actual_gas * p_gas_ccl);

        // 3. Optimise CHP generation level
        const candidateGens = [
            0,
            elec_demand,
            maxGenHalfHour,
            actual_gen
        ];

        let minCost = actual_cost;
        let bestGas = total_actual_gas;
        let bestElecOut = actual_gen;

        candidateGens.forEach(gen => {
            const gen_clamped = Math.max(0, Math.min(maxGenHalfHour, gen));
            
            // Electricity imports / exports
            const imp = Math.max(0, elec_demand - gen_clamped);
            const exp = Math.max(0, gen_clamped - elec_demand);

            // Gas consumed by CHP
            const gas_chp = gen_clamped / eff_elec;

            // Heat generated by CHP
            const heat_chp_gen = gen_clamped * (eff_thermal / eff_elec);
            const heat_chp_util = Math.min(total_heat_demand, heat_chp_gen);

            // Remaining heat demand met by boilers
            const heat_boiler = Math.max(0, total_heat_demand - heat_chp_util);
            const gas_boiler = heat_boiler / eff_boiler;

            const total_gas = gas_chp + gas_boiler;

            // Cost for this candidate
            const cost = (imp * p_elec_import_ccl) - (exp * p_elec_export) + (total_gas * p_gas_ccl);

            if (cost < minCost) {
                minCost = cost;
                bestGas = total_gas;
                bestElecOut = gen_clamped;
            }
        });

        const savings = Math.max(0, actual_cost - minCost);

        totalSavings += savings;
        totalActualCost += actual_cost;
        totalOptimizedCost += minCost;

        // Store daily totals
        const dateKey = h.date;
        if (!dailyDetails[dateKey]) {
            dailyDetails[dateKey] = {
                date: dateKey,
                actualGas: 0,
                actualElec: 0,
                optGas: 0,
                optElec: 0,
                actualCost: 0,
                optCost: 0,
                savings: 0
            };
        }
        dailyDetails[dateKey].actualGas += total_actual_gas / 1000;
        dailyDetails[dateKey].actualElec += (actual_import - actual_export) / 1000;
        dailyDetails[dateKey].optGas += bestGas / 1000;
        dailyDetails[dateKey].optElec += (Math.max(0, elec_demand - bestElecOut) - Math.max(0, bestElecOut - elec_demand)) / 1000;
        dailyDetails[dateKey].actualCost += actual_cost;
        dailyDetails[dateKey].optCost += minCost;
        dailyDetails[dateKey].savings += savings;
    });

    return {
        totalSavings,
        totalActualCost,
        totalOptimizedCost,
        dailyDetails
    };
}

function resetOptimization() {
    state.liveModel = false;
    state.actualTariffs = false;
    state.optParams = null;
    
    const liveToggle = document.getElementById('liveModelToggle');
    const actualToggle = document.getElementById('actualTariffToggle');
    if (liveToggle) liveToggle.checked = false;
    if (actualToggle) actualToggle.checked = false;
    
    const optSec = document.getElementById('optimizationResultsSection');
    if (optSec) optSec.style.display = 'none';
    
    if (state.charts && state.charts.optimization) {
        state.charts.optimization.destroy();
        state.charts.optimization = null;
    }
}

function renderOptimizationResults() {
    const optSec = document.getElementById('optimizationResultsSection');
    if (!optSec) return;

    const isAll = state.selectedSite === 'all';
    const hasOpt = !isAll && (state.liveModel || state.actualTariffs) && state.optParams;

    if (!hasOpt) {
        optSec.style.display = 'none';
        if (state.charts && state.charts.optimization) {
            state.charts.optimization.destroy();
            state.charts.optimization = null;
        }
        return;
    }

    const site = state.data.find(s => s.name === state.selectedSite);
    if (!site || !site.hourly || site.hourly.length === 0) {
        optSec.style.display = 'none';
        return;
    }

    optSec.style.display = 'block';

    const opt = runSiteOptimization(site, state.optParams);

    const subEl = document.getElementById('optimizationResultsSubtitle');
    if (subEl) {
        const scenarioName = state.liveModel
            ? 'Fixed Rate Tariff'
            : 'Day/Night Variable Tariff';

        subEl.textContent =
            `${scenarioName} for ${site.name} · ` +
            `${RANGE_LABELS[state.timeRange] || 'Selected period'}`;
    }

    // Update KPI summary cards
    const actCostEl = document.getElementById('optActualCost');
    const optCostEl = document.getElementById('optOptimizedCost');
    const savEl = document.getElementById('optSavings');

    if (actCostEl) actCostEl.textContent = `£${opt.totalActualCost.toLocaleString(undefined, {minimumFractionDigits: 2, maximumFractionDigits: 2})}`;
    if (optCostEl) optCostEl.textContent = `£${opt.totalOptimizedCost.toLocaleString(undefined, {minimumFractionDigits: 2, maximumFractionDigits: 2})}`;
    if (savEl) savEl.textContent = `£${opt.totalSavings.toLocaleString(undefined, {minimumFractionDigits: 2, maximumFractionDigits: 2})}`;

    // Update Table
    const tbody = document.getElementById('optimizationTableBody');
    if (tbody) {
        tbody.innerHTML = '';
        const sortedDates = Object.keys(opt.dailyDetails).sort();
        
        if (sortedDates.length === 0) {
            const emptyTemplate = document.getElementById(
                  'optimizationEmptyRowTemplate'
              );
              if (!emptyTemplate) {
                  console.error('Missing optimizationEmptyRowTemplate');
                  return;
              }
              tbody.replaceChildren(emptyTemplate.content.cloneNode(true));
        } else {
            sortedDates.forEach(date => {
                const day = opt.dailyDetails[date];
                const tr = document.createElement('tr');
                tr.style.borderBottom = '1px solid rgba(255, 255, 255, 0.05)';
                
                // Format date nicely
                let displayDate = date;
                const p = date.split('-');
                if (p.length === 3) {
                    const months = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
                    displayDate = `${parseInt(p[2])} ${months[parseInt(p[1]) - 1]} ${p[0]}`;
                }

                tr.innerHTML = `
                    <td style="padding: 0.75rem; color: var(--text-muted);">${displayDate}</td>
                    <td style="padding: 0.75rem; text-align: right; color: white;">${day.actualGas.toFixed(2)}</td>
                    <td style="padding: 0.75rem; text-align: right; color: white;">${day.actualElec.toFixed(2)}</td>
                    <td style="padding: 0.75rem; text-align: right; color: #34d399;">${day.optGas.toFixed(2)}</td>
                    <td style="padding: 0.75rem; text-align: right; color: #34d399;">${day.optElec.toFixed(2)}</td>
                    <td style="padding: 0.75rem; text-align: right; color: white;">£${day.actualCost.toLocaleString(undefined, {minimumFractionDigits: 2, maximumFractionDigits: 2})}</td>
                    <td style="padding: 0.75rem; text-align: right; color: #34d399;">£${day.optCost.toLocaleString(undefined, {minimumFractionDigits: 2, maximumFractionDigits: 2})}</td>
                    <td style="padding: 0.75rem; text-align: right; color: #fbbf24; font-weight: 600;">£${day.savings.toLocaleString(undefined, {minimumFractionDigits: 2, maximumFractionDigits: 2})}</td>
                `;
                tbody.appendChild(tr);
            });
        }
    }

    // Render Chart
    if (state.charts && state.charts.optimization) {
        state.charts.optimization.destroy();
        state.charts.optimization = null;
    }

    const canvas = document.getElementById('optimizationChart');
    if (canvas) {
        const ctx = canvas.getContext('2d');
        const sortedDates = Object.keys(opt.dailyDetails).sort();
        
        const dailySavings = sortedDates.map(d => opt.dailyDetails[d].savings);
        const cumulativeSavings = [];
        let sum = 0;
        sortedDates.forEach(d => {
            sum += opt.dailyDetails[d].savings;
            cumulativeSavings.push(sum);
        });

        if (!state.charts) state.charts = {};

        state.charts.optimization = new Chart(ctx, {
            type: 'bar',
            data: {
                labels: sortedDates.map(d => {
                    const p = d.split('-');
                    if (p.length === 3) {
                        const months = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
                        return `${parseInt(p[2])} ${months[parseInt(p[1]) - 1]}`;
                    }
                    return d;
                }),
                datasets: [
                    {
                        label: 'Daily Savings (£)',
                        data: dailySavings,
                        backgroundColor: 'rgba(251, 191, 36, 0.5)',
                        borderColor: '#fbbf24',
                        borderWidth: 1,
                        yAxisID: 'y',
                        order: 2
                    },
                    {
                        label: 'Cumulative Savings (£)',
                        data: cumulativeSavings,
                        type: 'line',
                        borderColor: '#f59e0b',
                        borderWidth: 3,
                        backgroundColor: 'rgba(245, 158, 11, 0.1)',
                        fill: true,
                        tension: 0.3,
                        yAxisID: 'yCumulative',
                        order: 1
                    }
                ]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                scales: {
                    y: {
                        type: 'linear',
                        display: true,
                        position: 'left',
                        grid: {
                            color: 'rgba(255, 255, 255, 0.05)'
                        },
                        ticks: {
                            color: '#94a3b8',
                            callback: function(value) {
                                return '£' + value.toFixed(0);
                            }
                        },
                        title: {
                            display: true,
                            text: 'Daily Savings',
                            color: '#94a3b8'
                        }
                    },
                    yCumulative: {
                        type: 'linear',
                        display: true,
                        position: 'right',
                        grid: {
                            drawOnChartArea: false
                        },
                        ticks: {
                            color: '#f59e0b',
                            callback: function(value) {
                                return '£' + value.toFixed(0);
                            }
                        },
                        title: {
                            display: true,
                            text: 'Cumulative Savings',
                            color: '#f59e0b'
                        }
                    },
                    x: {
                        grid: {
                            display: false
                        },
                        ticks: {
                            color: '#94a3b8'
                        },
                        title: {
                            display: true,
                            text: getTimeAxisTitle(),
                            color: '#64748b'
                        }
                    }
                },
        
                plugins: {
                    legend: {
                        labels: {
                            color: '#f8fafc',
                            usePointStyle: true,
                            generateLabels: getLegendLabelsWithDatasetStyles
                        }
                    },
                    tooltip: {
                        callbacks: {
                            label: function(context) {
                                let label = context.dataset.label || '';
                                if (label) {
                                    label += ': ';
                                }
                                if (context.parsed.y !== null) {
                                    label += '£' + context.parsed.y.toFixed(2);
                                }
                                return label;
                            }
                        }
                    }
                }
            }
        });
    }
}

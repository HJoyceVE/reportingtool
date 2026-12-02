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
    PERIODS_PER_DAY: 48,            // Half-hourly settlement periods
    HOURS_PER_PERIOD: 0.5,
    MONTHS_IN_YEAR: 12,
    /*
    * Source CSVs appear to be normalised upstream to 48 half-hour
    * periods on UK daylight-saving transition dates.
    *
    * Do not apply an additional BST/GMT adjustment until IT confirms
    * whether repeated/missing periods are combined, removed, shifted
    * or otherwise transformed during upstream processing.
    */

    MOCK_DAYS: 120,                 // Days of synthetic telemetry to generate - remove later temporary
    MOCK_CARBON_GAS: 0.18362,       // 0.18362 christie, 0.18404 cheltenham
    MOCK_CARBON_ELEC: 0.30482,      // 0.30482 christie, 0.48357 cheltenham  
    MOCK_PRICE_GAS: 0.3,            
    MOCK_PRICE_ELEC: 10,

    DEFAULT_GAS_CV: 40,           // DEFAULT calorific value - Christie currently 40, cheltenham 38.91
    FY_START_MONTH: 7,              // July, Vital Energi's financial year start
    MJ_PER_KWH: 3.6,                // exact conversion
    KJ_PER_KWH: 3600,
    POWER_EFFICIENCY_MULTIPLIER: 195
};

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
        supportingData: {
            dataFromModelFile: null,
            forecastTariffFile: null,
            indexation: 0,
            excusingCauseModel: {
                dayValuePoundsPerHour: null,
                nightValuePoundsPerHour: null
            },
            capabilities: {
                chp: true,
                steam: true,
                lthw: true,
                heatPump: false,
                solar: false,
                bess: false
            },
            contractualTariffs: {
                importElectricityDayPencePerKWh: 10.26,
                importElectricityNightPencePerKWh: 7.86,
                electricityCclPencePerKWh: 0.860,
                gasPencePerKWh: 4.17,
                gasCclPencePerKWh: 0.299,
                carbonSavingsBaseValuePerTonne: 16, // not sure what this is
                includeExportInDisplacedElectricity: false,
                duosRedBasePencePerKWh: 7.285,
                duosAmberBasePencePerKWh: 0.427,
                duosGreenBasePencePerKWh: 0.01970,
            },
            financialReporting: {
                contractualCarbonLayout: 'components',
                deemedSavingsBasis: 'fixed',
                actualChpDuosMode: 'calculated',
                actualSolarDuos: false,
                actualEcmsDuos: false,
                savingsLabel: 'Demand-Side',
                actualGuaranteedSavings: false
            },
            actualTariffs: {
                importElectricityDayPencePerKWh: 10.0084,
                importElectricityNightPencePerKWh: 8.783,
                electricityCclPencePerKWh: 0.775,
                gasPencePerKWh: 1.850,
                gasCclPencePerKWh: 0.182,
                carbonFactorGas: 0.18404,
                carbonFactorElec: 0.48357,
                carbonValuePoundsPerTonne: 16,
                actualTariffBoilerEfficiency: 0.81, // taken from the workbook, cannot find any references to it
                duosRedBasePencePerKWh: 2.544,
                duosAmberBasePencePerKWh: 1.295,
                duosGreenBasePencePerKWh: 1.09700
            },
            actualSavingsMethods: {
                displacedElectricity: 'aggregate',
                displacedElectricityExportDayMetric: 'exportElectricityDayKWh',
                displacedElectricityExportNightMetric: 'exportElectricityNightKWh',
                lthw: 'utilised'
            },
            demandSideSavings: {
                lightingUpgradeActualAnnualBaseValuePounds: 16157,
                lightingUpgradeForecastAnnualBaseValuePounds: 17067,
                
                avoidedCostsAnnualBaseValuePounds: 127436,
            
                bmsSystemEfficiencyImprovements: {
                    actualAnnualBaseValuePounds: 47779,
                    forecastAnnualBaseValuePounds: 47779,
                    multiplier: 0.2
                },
            },
            proForma: {
                lightingSavingsDay: 169786.709763738,
                lightingSavingsNight: 69911.2902362622,
                controlsBMSDay: 284999.55,
                controlsBMSNight:112500.45,
                controlsBMSHeat: 495891,
                avoidedCosts: 127436
            },
            guaranteedAdjustments: {
            restrictedChpOutput: false,
            reducedThermalDemand: true,
            highReturnTemperature: true,
            boilerEconomiser: true
        },
        },
        source: {
            type: "csv",
            pattern: "Cheltenham_CSV_{dd}-{MM}-{yyyy}.csv",
            correctedSuffix: " corrected",
            parser: "cgh"
        },
        calculationFactors: {
            // specific enthalpy of steam (contractual) assuming
            // feedwater at 80 degrees (specific enthalpy of liquid water ~300)
            netSteamEnthalpyKJPerKg: 2424.7, 
            gasCvOverrideMJPerM3: null,
            heatEfficiencyMultiplier: 115,
            referenceBoilerEfficiency: 0.77,
            reducedDemandMaxChpGenerationKWhPerPeriod: 641,

        },
        metrics: {
            expectedGas: 1826, expectedElec: 673,
            carbonFactorGas: 0.18404, carbonFactorElec: 0.48357,
            contractualPriceGas: 0.042, contractualPriceElec: 0.165,
            actualPriceGas: 0.041, actualPriceElec: 0.182, 
            cclElectricityFallback: 0.00775, cclGasFallback: 0.00672, 
            nightTariffFactorFallback: 0.7
        }
    },

    "The Christie": {
        region: "North West",
        displayAlias: "The Christie Y2",
        aliases: ["The Christie Y2"],
        contractJobNo: "CE20022",
        hasExpectedData: false,
        savingsReport: false, // REVIEW: no monthly savings report loaded yet - regional tables show N/A, not £0
        supportingData: {
            dataFromModelFile: null,
            forecastTariffFile: null,
            indexation: 0,
            exportCreditRevenuePounds: null,
            capabilities: {
                chp: true,
                steam: true,
                lthw: true,
                heatPump: true,
                solar: true,
                bess: true
            },
            excusingCauseModel: {
                dayValuePoundsPerHour: null,
                nightValuePoundsPerHour: null
            },
            contractualTariffs: {
                importElectricityDayPencePerKWh: (10.2*(1+0.04274))*1,
                importElectricityNightPencePerKWh: (9.01*(1+0.04274))*1,
                electricityCclPencePerKWh: (0.847*(1+0.04274))*1,
                gasPencePerKWh: (2.13*(1+0.04274))*1,
                gasCclPencePerKWh: (0.339*(1+0.04274))*1,
                carbonSavingsBaseValuePerTonne: 21, // check what this is
                includeExportInDisplacedElectricity: true,
                duosRedBasePencePerKWh: 4.425,
                duosAmberBasePencePerKWh: 1.062,
                duosGreenBasePencePerKWh: 0.659
            },
            financialReporting: {
                contractualCarbonLayout: 'combined',
                deemedSavingsBasis: 'percentage',
                actualChpDuosMode: 'fixedZero',
                actualSolarDuos: true,
                actualEcmsDuos: true,
                savingsLabel: 'Deemed',
                actualGuaranteedSavings: true
            },
            actualYTDTariffs: {
                importElectricityDayPencePerKWh: 17.50705200,
                importElectricityNightPencePerKWh: 17.50705200,
                electricityCclPencePerKWh: 0.779513640127364,
                gasPencePerKWh: 3.89454305513219,
                gasCclPencePerKWh: 0.779217977437674,
                carbonFactorGas: 0.18296,
                carbonFactorElec: 0.19553,
                carbonSavingsBaseValuePerTonne: 21, // check what this is
                duosRedBasePencePerKWh: 0,
                duosAmberBasePencePerKWh: 0,
                duosGreenBasePencePerKWh: 0
            },
            actualTariffs: {
                importElectricityDayPencePerKWh: 17.825001237493582,
                importElectricityNightPencePerKWh: 17.825001237493582,
                electricityCclPencePerKWh: 0.801,
                gasPencePerKWh: 4.1514,
                gasCclPencePerKWh: 0.801,
                carbonFactorGas: 0.18296,
                carbonFactorElec: 0.19553,
                carbonSavingsBaseValuePerTonne: 21, // check what this is
                duosRedBasePencePerKWh: 0,
                duosAmberBasePencePerKWh: 0,
                duosGreenBasePencePerKWh: 0
            },
            actualSavingsMethods: {
                displacedElectricity: 'interval',
                displacedElectricityExportDayMetric: 'export3DayKWh',
                displacedElectricityExportNightMetric: 'export3NightKWh',
                lthw: 'generatedRejectedRecovered'
            },
            demandSideSavings: {
                demandSideWorksAnnualCarbonSavingTonnes: 1346,
                ecmsAnnualDuosRedKWh: 267780.482202553,
                ecmsAnnualDuosAmberKWh: 887650.300369352,
                ecmsAnnualDuosGreenKWh: 1255526.7009266,

                deemedSavings: {
                    heatingDistribution: {
                        actualAnnualBaseValuePounds: 11101,
                        forecastAnnualBaseValuePounds: 25268
                    },
                    airHandlingUnitEcFans: {
                        actualAnnualBaseValuePounds: 23820.5152894742,
                        forecastAnnualBaseValuePounds: 34787
                    },
                    chillerUpgrades: {
                        actualAnnualBaseValuePounds: 26350,
                        forecastAnnualBaseValuePounds: 15416
                    },
                    redundantEnergyCentreFans: {
                        forecastAnnualBaseValuePounds: 5015,
                        meterReadings: null
                    },
                    lightingUpgrades: {
                        actualDayEnergySavedKWh: 794878.112708333,
                        actualNightEnergySavedKWh: 327302.752291667,
                        forecastAnnualBaseValuePounds: 111833
                    },
                    bmsSystemEfficiencyImprovements: {
                        actualAnnualBaseValuePounds: 138547,
                        forecastAnnualBaseValuePounds: 61142,
                        multiplier: 1
                    },
                    insulation: {
                        actualAnnualBaseValuePounds: 35268,
                        forecastAnnualBaseValuePounds: 33136
                    },
                    avoidedSteamLosses: {
                        actualAnnualBaseValuePounds: 0,
                        forecastAnnualBaseValuePounds: 2222.4
                    },
                    steamTrapSavings: {
                        actualAnnualBaseValuePounds: 34193.4,
                        forecastAnnualBaseValuePounds: 34193.4
                    },
                    operationalSavings: {
                        actualAnnualBaseValuePounds: 140321,
                        forecastAnnualBaseValuePounds: 140321
                    }
                }
            },
            guaranteedAdjustments: {
            restrictedChpOutput: true,
            reducedThermalDemand: false,
            highReturnTemperature: false,
            boilerEconomiser: false
        },
        },
        source: {
            type: "csv",
            pattern: "ChristieHospital_{yyyy}-{MM}-{dd}.csv",
            correctedSuffix: " corrected",
            parser: "christie"
        },
        calculationFactors: {
            gasCvOverrideMJPerM3: null,
            combiBoilerEfficiency: 0.79,
            // specific enthalpy of steam (contractual) assuming
            // feedwater at 80 degrees (specific enthalpy of liquid water ~300)
            netSteamEnthalpyKJPerKg: 2415.60,
            heatEfficiencyMultiplier: 113,
            referenceBoilerEfficiency: 0.79,
            chpRatedElectricalOutputKW: 2681
        },
        metrics: {
            expectedGas: 1900, expectedElec: 750,
            carbonFactorGas: 0.18362, carbonFactorElec: 0.30482,
            contractualPriceGas: 0.04 , contractualPriceElec: 0.15,
            actualPriceGas: 0.04, actualPriceElec: 0.15,
            cclElectricityFallback: 0.00775, cclGasFallback: 0.00672,
            nightTariffFactorFallback: 0.7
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

function getSiteGasCvMJPerM3(siteName) {
    const override =
        getSiteConfig(siteName)
            ?.calculationFactors
            ?.gasCvOverrideMJPerM3;

    return Number.isFinite(override)
        ? override
        : CONSTANTS.DEFAULT_GAS_CV;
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
        carbonFactorGas: CONSTANTS.MOCK_CARBON_GAS,
        carbonFactorElec: CONSTANTS.MOCK_CARBON_ELEC,
        contractualPriceGas: 0.035 + (priceHash % 10) * 0.001,
        contractualPriceElec: 0.13 + (priceHash % 10) * 0.005,
        actualPriceGas: 0.040 + (priceHash % 10) * 0.001,
        actualPriceElec: 0.15 + (priceHash % 10) * 0.005
    };
}

// Build the list of CSV filenames to try for a site 
// gets current range and day before range due to midnight
// data being stored on previous day csv
function buildCsvFilenamesForRange(
    siteName,
    range
) {
    const cfg = getSiteConfig(siteName);

    if (
        !cfg ||
        cfg.source.type !== 'csv' ||
        !range?.from ||
        !range?.to
    ) {
        return [];
    }

    // The preceding source file may contain the selected
    // start date's 00:00 boundary reading.
    const sourceStart =
        parseISODateLocal(range.from);

    sourceStart.setDate(
        sourceStart.getDate() - 1
    );

    const sourceEnd =
        parseISODateLocal(range.to);

    if (
        Number.isNaN(sourceStart.getTime()) ||
        Number.isNaN(sourceEnd.getTime()) ||
        sourceEnd < sourceStart
    ) {
        return [];
    }

    const files = [];
    const date = new Date(sourceStart);

    while (date <= sourceEnd) {
        const yyyy = String(
            date.getFullYear()
        );

        const MM = String(
            date.getMonth() + 1
        ).padStart(2, '0');

        const dd = String(
            date.getDate()
        ).padStart(2, '0');

        const base = cfg.source.pattern
            .replace('{dd}', dd)
            .replace('{MM}', MM)
            .replace('{yyyy}', yyyy);

        files.push(base);

        if (cfg.source.correctedSuffix) {
            files.push(
                base.replace(
                    /\.csv$/,
                    cfg.source.correctedSuffix +
                        '.csv'
                )
            );
        }

        date.setDate(
            date.getDate() + 1
        );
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

// sets Cheltenham as the default site (user can change via dropdown)
let state = {
    selectedSite: null,   // set from DEFAULT_SITE during init()
    viewMode: 'home', // 'site' | 'home' | 'compare'
    comparisonSites: [],
    timeRange: 'year',
    customDateStart: '',
    customDateEnd: '',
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
                carbonFactorGas: CONSTANTS.MOCK_CARBON_GAS,
                carbonFactorElec: CONSTANTS.MOCK_CARBON_ELEC,
                contractualPriceGas: CONSTANTS.MOCK_PRICE_GAS,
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
                carbonFactorGas: CONSTANTS.MOCK_CARBON_GAS,
                carbonFactorElec: CONSTANTS.MOCK_CARBON_ELEC,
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
// Prevents charts from previously selected site remaining registered.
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
// the zoom function uses this information to identify chart context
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
                                size: 13
                            }
                        },

                        title: {
                            ...(scale.title || {}),

                            font: {
                                ...(scale.title?.font || {}),
                                family: 'Outfit',
                                size: 16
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

window.changeCefMonth = function(month) {
    state.selectedCefMonth = month;
    renderCefTracker();
};

async function init() {
    loadState();

    const dateStart =
        document.getElementById('dateStart');

    const dateEnd =
        document.getElementById('dateEnd');

    if (dateStart) {
        dateStart.value =
            state.customDateStart || '';
    }

    if (dateEnd) {
        dateEnd.value =
            state.customDateEnd || '';
    }

    if (dateStart) {
        dateStart.addEventListener(
            'change',
            async () => {
                state.customDateStart =
                    dateStart.value;

                saveState();

                const selectedSite =
                    state.selectedSite;

                if (
                    selectedSite &&
                    selectedSite !== 'all' &&
                    isRealDataSite(
                        selectedSite
                    )
                ) {
                    await loadSiteCSV(
                        selectedSite,
                        {
                            exposeRawData: true
                        }
                    );
                }

                if (
                    state.selectedSite !==
                    selectedSite
                ) {
                    return;
                }

                updateDashboard();
                saveState();
            }
        );
    }

    if (dateEnd) {
        dateEnd.addEventListener(
            'change',
            async () => {
                state.customDateEnd =
                    dateEnd.value;

                saveState();

                const selectedSite =
                    state.selectedSite;

                if (
                    selectedSite &&
                    selectedSite !== 'all' &&
                    isRealDataSite(
                        selectedSite
                    )
                ) {
                    await loadSiteCSV(
                        selectedSite,
                        {
                            exposeRawData: true
                        }
                    );
                }

                if (
                    state.selectedSite !==
                    selectedSite
                ) {
                    return;
                }

                updateDashboard();
                saveState();
            }
        );
    }

    if (!state.selectedSite) {
        state.selectedSite = 'all';
    }

    if (!state.viewMode) {
        state.viewMode = 'home';
    }

    showTestModeBanner();
    setupReportingPeriodButtons();
    setupContractYearButton();
    await loadContracts();
    await loadSteamLookupTable();
    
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
            console.error(
                'Failed to fetch cef_summary_data.json:',
                cefRes.statusText
            );

            state.cefData = null;
            state.selectedCefMonth = null;
        }
    } catch (error) {
        console.error(
            'Error loading cef_summary_data.json:',
            error
        );

        state.cefData = null;
        state.selectedCefMonth = null;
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
        Object.values(
            chartInstances
        ).forEach(chart => {
            chart?.destroy();
        });

        chartInstances = {};

        state.explorerConfigs = [];

        initExplorerState();
        resetOptimization();
        saveState();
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

    await loadAllRealSiteCSVs();
        state.telemetryLoading = false;

        // Restore the page the user was viewing.
        showDashboardPage(state.viewMode);

        if (state.viewMode === 'compare') {
            renderCompareSitesPage();
        } else {
            updateDashboard();
        }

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

function parseDataFromModelFile(fileContent) {
    /*
     * TODO: Parse the approved Data from Model file.
     *
     * Expected output:
     *
     * {
     *     reducedDemandLookup: [
     *         {
     *             generationKWh: number,
     *             utilisedLthwKWh: number,
     *             chpSteamKWh: number
     *         }
     *     ]
     * }
     *
     * These values reproduce the workbook's approximate
     * VLOOKUP against the Data from Model generation,
     * LTHW and steam table.
     *
     * Return null until the final server file format
     * and loading route are confirmed.
     */

    return null;
}

function parseChristieCSVRow(cols) {
    // Christie-specific column mapping
    const christieConfig = getSiteConfig("The Christie");

    const combiBoilerEfficiency =
        christieConfig
            .calculationFactors
            .combiBoilerEfficiency;

    const steamEnthalpyKWhPerKg =
        christieConfig
            .calculationFactors
            .netSteamEnthalpyKJPerKg /
        CONSTANTS.KJ_PER_KWH;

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
        gasReadings.some(
            Number.isFinite
        );

    const gasM3 =
        hasGasReading
            ? gasReadings.reduce(
                (total, value) =>
                    total + (value ?? 0),
                0
            )
            : null;

    const gasCvMJPerM3 =
        getSiteGasCvMJPerM3(
            'The Christie'
        );

    const calculateGasEnergyKWh =
        gasVolumeM3 => {
            if (
                !Number.isFinite(
                    gasVolumeM3
                ) ||
                !Number.isFinite(
                    gasCvMJPerM3
                )
            ) {
                return null;
            }

            return (
                gasVolumeM3 *
                gasCvMJPerM3 /
                CONSTANTS.MJ_PER_KWH
            );
        };

    const chpGasEnergyKWh =
        calculateGasEnergyKWh(
            chpGasM3
        );

    const boiler1GasEnergyKWh =
        calculateGasEnergyKWh(
            boiler1GasM3
        );

    const boiler2GasEnergyKWh =
        calculateGasEnergyKWh(
            boiler2GasM3
        );

    const boiler3GasEnergyKWh =
        calculateGasEnergyKWh(
            boiler3GasM3
        );

    const combiGasEnergyKWh =
        calculateGasEnergyKWh(
            combiGasM3
        );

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

    const importDayReadingsKWh = [
        parseOptionalNumber(cols[39]), // AN
        parseOptionalNumber(cols[43]), // AR
        parseOptionalNumber(cols[47]), // AV
        parseOptionalNumber(cols[51]), // AZ
        parseOptionalNumber(cols[55]), // BD
        parseOptionalNumber(cols[59])  // BH
    ];

    const importNightReadingsKWh = [
        parseOptionalNumber(cols[40]), // AO
        parseOptionalNumber(cols[44]), // AS
        parseOptionalNumber(cols[48]), // AW
        parseOptionalNumber(cols[52]), // BA
        parseOptionalNumber(cols[56]), // BE
        parseOptionalNumber(cols[60])  // BI
    ];

    const sumAvailableValues = values => {
        const validValues =
            values.filter(Number.isFinite);

        return validValues.length > 0
            ? validValues.reduce(
                (total, value) =>
                    total + value,
                0
            )
            : null;
    };

    const importDayKWh =
        sumAvailableValues(
            importDayReadingsKWh
        );

    const importNightKWh =
        sumAvailableValues(
            importNightReadingsKWh
        );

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

    // Keep export as a positive magnitude.
    // The graph will decide whether to display it below zero.
    const exportDayReadingsKWh = [
        parseOptionalNumber(cols[41]), // AP
        parseOptionalNumber(cols[45]), // AT
        parseOptionalNumber(cols[49]), // AX
        parseOptionalNumber(cols[53]), // BB
        parseOptionalNumber(cols[57]), // BF
        parseOptionalNumber(cols[61])  // BJ
    ];

    const exportNightReadingsKWh = [
        parseOptionalNumber(cols[42]), // AQ
        parseOptionalNumber(cols[46]), // AU
        parseOptionalNumber(cols[50]), // AY
        parseOptionalNumber(cols[54]), // BC
        parseOptionalNumber(cols[58]), // BG
        parseOptionalNumber(cols[62])  // BK
    ];

    // Christie Actual Savings uses Export 3 only,
    // rather than total exported electricity.
    const export3DayKWh =
        parseOptionalNumber(cols[49]); // AX: Export 3 Day

    const export3NightKWh =
        parseOptionalNumber(cols[50]); // AY: Export 3 Night

    const exportDayValues =
        exportDayReadingsKWh.filter(
            Number.isFinite
        );

    const exportNightValues =
        exportNightReadingsKWh.filter(
            Number.isFinite
        );

    const exportDayKWh =
        exportDayValues.length > 0
            ? exportDayValues.reduce(
                (total, value) =>
                    total + value,
                0
            )
            : null;

    const exportNightKWh =
        exportNightValues.length > 0
            ? exportNightValues.reduce(
                (total, value) =>
                    total + value,
                0
            )
            : null;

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

    const chpParasiticDayKWh = parseOptionalNumber(cols[16]);
    const chpParasiticNightKWh = parseOptionalNumber(cols[17]);


    // Boiler steam columns I, J and K are steam mass in kg.
    // Multiply by 2 to convert half-hour kWh to average kW.
    const boiler1SteamKg =
        parseOptionalNumber(cols[8]); // I: Boiler 1 Steam Mass (kg)

    const boiler2SteamKg =
        parseOptionalNumber(cols[9]); // J: Boiler 2 Steam Mass (kg)

    const boiler3SteamKg =
        parseOptionalNumber(cols[10]); // K: Boiler 3 Steam Mass (kg)

    const combiSteamKg = parseOptionalNumber(cols[11]); // L: Combi Steam Mass (kg)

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

    const combiSteamKWh =
        combiSteamKg === null
            ? null
            : combiSteamKg *
                steamEnthalpyKWhPerKg;

    // Excel FG:
    // CHP steam output selected from the approved
    // steam lookup using half-hour CHP generation.
    const expectedChpSteamKWh =
        lookupChpSteamKWh(
            elecTotal
        );

    // Excel DG:
    // Useful fired-side steam at the agreed
    // combi-boiler efficiency.
    const firedSideSteamAtEfficiencyKWh =
        Number.isFinite(
            combiGasEnergyKWh
        ) &&
        Number.isFinite(
            combiBoilerEfficiency
        )
            ? combiGasEnergyKWh *
                combiBoilerEfficiency
            : null;

    // Excel DH / DD:
    // Final CHP Steam kWh.
    let chpSteamKWh = null;

    if (
        Number.isFinite(combiGasEnergyKWh) &&
        Number.isFinite(combiSteamKWh)
    ) {
        if (combiGasEnergyKWh === 0) {
            chpSteamKWh =
                combiSteamKWh;
        } else if (
            Number.isFinite(expectedChpSteamKWh) &&
            Number.isFinite(
                firedSideSteamAtEfficiencyKWh
            )
        ) {
            chpSteamKWh =
                expectedChpSteamKWh >
                    combiSteamKWh
                    ? combiSteamKWh -
                        firedSideSteamAtEfficiencyKWh
                    : expectedChpSteamKWh;
        }
    }

    // Final fired-side Boiler Steam kWh.
    let fsCombiSteamKWh = null;

    if (
        Number.isFinite(combiGasEnergyKWh) &&
        Number.isFinite(combiSteamKWh) &&
        Number.isFinite(elecTotal)
    ) {
        if (combiGasEnergyKWh === 0) {
            fsCombiSteamKWh = 0;
        } else if (elecTotal === 0) {
            fsCombiSteamKWh =
                combiSteamKWh;
        } else if (
            Number.isFinite(chpSteamKWh)
        ) {
            fsCombiSteamKWh =
                combiSteamKWh -
                chpSteamKWh;
        }
    }

    const chpSteamKW =
        Number.isFinite(
            chpSteamKWh
        )
            ? chpSteamKWh * 2
            : null;

    const fsCombiSteamKW =
        Number.isFinite(
            fsCombiSteamKWh
        )
            ? fsCombiSteamKWh * 2
            : null;

    const fsCombiSteamKg =
        Number.isFinite(
            fsCombiSteamKWh
        ) &&
        Number.isFinite(
            steamEnthalpyKWhPerKg
        ) &&
        steamEnthalpyKWhPerKg > 0
            ? fsCombiSteamKWh /
                steamEnthalpyKWhPerKg
            : null;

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

    const boilerSteamMassValues = [
        boiler1SteamKg,
        boiler2SteamKg,
        boiler3SteamKg,
        fsCombiSteamKg
    ];

    const boilerSteamKg =
        boilerSteamMassValues.every(
            Number.isFinite
        )
            ? boilerSteamMassValues.reduce(
                (total, value) =>
                    total + value,
                0
            )
            : null;

    const boilerSteamEnergyValues = [
        boiler1SteamKWh,
        boiler2SteamKWh,
        boiler3SteamKWh,
        fsCombiSteamKWh
    ];

    const boilerSteamKWh =
        boilerSteamEnergyValues.every(
            Number.isFinite
        )
            ? boilerSteamEnergyValues.reduce(
                (total, value) =>
                    total + value,
                0
            )
            : null;

    const boilerSteamKW =
        Number.isFinite(
            boilerSteamKWh
        )
            ? boilerSteamKWh * 2
            : null;

    const boilerGasEnergyValues = [
        boiler1GasEnergyKWh,
        boiler2GasEnergyKWh,
        boiler3GasEnergyKWh,
        combiGasEnergyKWh
    ];

    const boilerGasEnergyKWh =
        boilerGasEnergyValues.every(
            Number.isFinite
        )
            ? boilerGasEnergyValues.reduce(
                (total, value) =>
                    total + value,
                0
            )
            : null;

    // CHP LTHW columns BW and BX contain half-hour energy.
    const chpLthwGeneratedKWh =
        parseOptionalNumber(cols[74]); // BW

    const chpLthwGeneratedKW =
        chpLthwGeneratedKWh === null
            ? null
            : chpLthwGeneratedKWh * 2;

    const chpLthwRejectedKWh =
        parseOptionalNumber(cols[75]); // BX

    const chpLthwUtilisedKWh =
        chpLthwGeneratedKWh === null ||
        chpLthwRejectedKWh === null
            ? null
            : chpLthwGeneratedKWh -
                chpLthwRejectedKWh;

    const chpLthwUtilisedKW =
        chpLthwUtilisedKWh === null
            ? null
            : chpLthwUtilisedKWh * 2;

    const chpLthwToDACKW =
        chpLthwRejectedKWh === null
            ? null
            : -2 * chpLthwRejectedKWh;

    // CHP exhaust recovered LTHW, half-hour energy in kWh.
    const chpExhaustRecoveredLthwKWh =
        parseOptionalNumber(cols[73]); // BV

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
    const wshpHeatKWh = parseOptionalNumber(cols[71]); // BT

    const wshpElecDayKWh = parseOptionalNumber(cols[69]); // BR

    const wshpElecNightKWh = parseOptionalNumber(cols[70]); // BS

    const wshpHeatKW =
        wshpHeatKWh === null
            ? null
            : wshpHeatKWh * 2;

    const heatPumpGeneratedHeatValues = [
        ashp1HeatKWh,
        ashp2HeatKWh,
        wshpHeatKWh
    ];

    const heatPumpGeneratedHeatKWh =
        heatPumpGeneratedHeatValues.every(Number.isFinite)
            ? heatPumpGeneratedHeatValues.reduce(
                (total, value) => total + value,
                0
            )
            : null;

    const heatPumpElectricityDayValues = [
        ashp1ElecDayKWh,
        ashp2ElecDayKWh,
        wshpElecDayKWh
    ];

    const heatPumpElectricityDayKWh =
        heatPumpElectricityDayValues.every(
            Number.isFinite
        )
            ? heatPumpElectricityDayValues.reduce(
                (total, value) => total + value,
                0
            )
            : null;

    const heatPumpElectricityNightValues = [
        ashp1ElecNightKWh,
        ashp2ElecNightKWh,
        wshpElecNightKWh
    ];

    const heatPumpElectricityNightKWh =
        heatPumpElectricityNightValues.every(
            Number.isFinite
        )
            ? heatPumpElectricityNightValues.reduce(
                (total, value) => total + value,
                0
            )
            : null;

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

    const solarGenerationDayValues = [
        solar1DayKWh,
        solar2DayKWh,
        solar3DayKWh,
        solar4DayKWh
    ];

    const solarGenerationNightValues = [
        solar1NightKWh,
        solar2NightKWh,
        solar3NightKWh,
        solar4NightKWh
    ];

    const solarGenerationDayKWh =
        solarGenerationDayValues.every(
            Number.isFinite
        )
            ? solarGenerationDayValues.reduce(
                (total, value) =>
                    total + value,
                0
            )
            : null;

    const solarGenerationNightKWh =
        solarGenerationNightValues.every(
            Number.isFinite
        )
            ? solarGenerationNightValues.reduce(
                (total, value) =>
                    total + value,
                0
            )
            : null;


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
        // Gas volumes
        gasVolumeM3: gasM3,
        chpGasVolumeM3: chpGasM3,
        boiler1GasVolumeM3: boiler1GasM3,
        boiler2GasVolumeM3: boiler2GasM3,
        boiler3GasVolumeM3: boiler3GasM3,
        combiGasVolumeM3: combiGasM3,
        // Gas energy
        chpGasEnergyKWh: chpGasEnergyKWh,
        boiler1GasEnergyKWh: boiler1GasEnergyKWh,
        boiler2GasEnergyKWh: boiler2GasEnergyKWh,
        boiler3GasEnergyKWh: boiler3GasEnergyKWh,
        combiGasEnergyKWh: combiGasEnergyKWh,
        // Future forecast
        forecastChpGasEnergyKWh: null,

        // Actual CHP electricity
        chpGenerationDayKWh: elecGenDay,
        chpGenerationNightKWh: elecGenNight,

        // Combined export used by existing calculations.
        exportElectricityDayKWh: exportDayKWh,
        exportElectricityNightKWh: exportNightKWh,

        // Export 3 retained separately for the Christie Actual Savings workbook logic.
        export3DayKWh: export3DayKWh,
        export3NightKWh: export3NightKWh,

        chpParasiticDayKWh: chpParasiticDayKWh,
        chpParasiticNightKWh: chpParasiticNightKWh,

        // Future forecast data
        forecastChpGenerationDayKWh: null,
        forecastChpGenerationNightKWh: null,
        forecastImportElectricityDayKWh: null,
        forecastImportElectricityNightKWh: null,
        forecastExportElectricityDayKWh: null,
        forecastExportElectricityNightKWh: null,
        forecastChpParasiticDayKWh: null,
        forecastChpParasiticNightKWh: null,
        forecastChpLthwGenerated: null,
        forecastBoilerSteamKWh: null,
        forecastGasBoilerSteamMassKg: null,
        forecastBoilerGasEnergyKWh: null,
        forecastHeatPumpGeneratedHeatKWh: null,

        generationKWh: elecTotal,
        generationKW: generationKW,
        importKW: importKW,
        exportKW: exportKW,
        importKWh: importKWh,
        exportKWh: exportKWh,
        importElectricityDayKWh: importDayKWh,
        importElectricityNightKWh: importNightKWh,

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

        // Actual combined solar generation
        solarGenerationDayKWh: solarGenerationDayKWh,
        solarGenerationNightKWh: solarGenerationNightKWh,
        // Future forecast values
        forecastSolarGenerationDayKWh: null,
        forecastSolarGenerationNightKWh: null,

        steamProfile: [
        {
            key: 'chpSteam',
            label: 'CHP Steam',
            valueKW: chpSteamKW
        },
        {
            key: 'combiSteam',
            label: 'Combi Fired-Side Steam',
            valueKW: fsCombiSteamKW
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
        heatPumpGeneratedHeatKWh,
        heatPumpElectricityDayKWh,
        forecastHeatPumpElectricityDayKWh: null,
        heatPumpElectricityNightKWh,
        forecastHeatPumpElectricityNightKWh: null,

        // Half-hour thermal energy in kWh.
        // Used for totals, optimisation and energy calculations.
        chpSteamKWh: chpSteamKWh,
        forecastChpSteamKWh: null,
        combiSteamKWh: combiSteamKWh,

        chpLthwGenerated: chpLthwGeneratedKWh,
        chpLthwUtilised: chpLthwUtilisedKWh,
        forecastChpLthwUtilised: null,
        chpLthwRejected: chpLthwRejectedKWh,
        chpRunHours,
        forecastChpRunHours: null,
        potentialChpRunHours: 0.5, // 30 minutes per half hour
        chpExhaustRecoveredLthwKWh,

        boiler1SteamKWh,
        boiler2SteamKWh,
        boiler3SteamKWh,
        boilerSteamKWh,
        gasBoilerSteamMassKg: boilerSteamKg,
        boilerGasEnergyKWh,

        // Standard thermal-profile values in kW.
        chpSteamKW: chpSteamKW,

        boilerSteamKW,
        combiSteamKW: fsCombiSteamKW,
        boiler1SteamKW,
        boiler2SteamKW,
        boiler3SteamKW,
        fsCombiSteamKWh,
        fsCombiSteamKW,

        chpLthwGeneratedKW,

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
            .netSteamEnthalpyKJPerKg /
        CONSTANTS.KJ_PER_KWH;

    const gasM3 =
        parseOptionalNumber(cols[3]); // D: main gas metre

    const elecGenDay =
        parseOptionalNumber(cols[4]); // E

    const elecGenNight =
        parseOptionalNumber(cols[5]); // F

    const elecTotal =
        elecGenDay === null &&
        elecGenNight === null
            ? null
            : (elecGenDay ?? 0) +
            (elecGenNight ?? 0);

    const heatKWh = parseFloat(cols[28]);

    const chpGasVolumeM3 = parseOptionalNumber(cols[10]); // K: CHP Gas Volume (m3)

    const boilerGasVolumeM3 = parseOptionalNumber(cols[11]); // L: Boiler Gas Volume (m3)

    const gasCvMJPerM3 =
        getSiteGasCvMJPerM3(
            'Cheltenham General Hospital'
        );

    const boilerGasEnergyKWh =
        Number.isFinite(
            boilerGasVolumeM3
        ) &&
        Number.isFinite(
            gasCvMJPerM3
        )
            ? boilerGasVolumeM3 *
                gasCvMJPerM3 /
                CONSTANTS.MJ_PER_KWH
            : null;

    const chpGasEnergyKWh =
        Number.isFinite(chpGasVolumeM3) &&
        Number.isFinite(gasCvMJPerM3)
            ? chpGasVolumeM3 *
                gasCvMJPerM3 /
                CONSTANTS.MJ_PER_KWH
            : null;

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

    // CHP parasitic electricity:
    // cols[15] → P: PECHPda, Day
    // cols[16] → Q: PECHPna, Night
    const chpParasiticDayKWh =
        parseOptionalNumber(cols[15]);

    const chpParasiticNightKWh =
        parseOptionalNumber(cols[16]);

    const chpSteamKg =
        parseOptionalNumber(cols[13]); // N: CHP WHB Steam Mass Flow Total (kg)

    const firedBoilerSteamKg =
        parseOptionalNumber(cols[17]); // R: Steam from fired boilers (kg)

    const totalSteamToHospitalKg =
        parseOptionalNumber(cols[12]); // M: Total Steam to Hospital (kg)

    // workbook uses M - N rather than R
    // although M - N should be R?
    const boilerSteamKg =
        Number.isFinite(totalSteamToHospitalKg) &&
        Number.isFinite(chpSteamKg)
            ? totalSteamToHospitalKg - chpSteamKg
            : null;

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

    const chpSteamKWh =
        chpSteamKg === null
            ? null
            : chpSteamKg *
                steamEnthalpyKWhPerKg;

    const boilerSteamKWh =
        boilerSteamKg === null
            ? null
            : boilerSteamKg *
                steamEnthalpyKWhPerKg;

    const chpSteamKW =
        chpSteamKWh === null
            ? null
            : chpSteamKWh * 2;

    const boilerSteamKW =
        boilerSteamKWh === null
            ? null
            : boilerSteamKWh * 2;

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
        // Gas
        gasVolumeM3: gasM3,

        // Actual CHP electricity
        chpGenerationDayKWh: elecGenDay,
        chpGenerationNightKWh: elecGenNight,

        // Actual import electricity
        importElectricityDayKWh: importDayKWh,
        importElectricityNightKWh: importNightKWh,

        // Actual export electricity
        exportElectricityDayKWh: exportDayKWh,
        exportElectricityNightKWh: exportNightKWh,

        // Actual CHP parasitic electricity
        chpParasiticDayKWh: chpParasiticDayKWh,
        chpParasiticNightKWh: chpParasiticNightKWh,

        // Future forecast data
        forecastChpGenerationDayKWh: null,
        forecastChpGenerationNightKWh: null,
        forecastImportElectricityDayKWh: null,
        forecastImportElectricityNightKWh: null,
        forecastExportElectricityDayKWh: null,
        forecastExportElectricityNightKWh: null,
        forecastChpParasiticDayKWh: null,
        forecastChpParasiticNightKWh: null,
        forecastChpLthwGenerated: null, 
        forecastBoilerSteamKWh: null,
        forecastGasBoilerSteamMassKg: null,
        forecastBoilerGasEnergyKWh: null,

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

        // CHP gas
        chpGasVolumeM3: chpGasVolumeM3,
        chpGasEnergyKWh: chpGasEnergyKWh,
        forecastChpGasEnergyKWh: null,

        // Thermal half-hour energy in kWh
        chpSteamKWh: chpSteamKWh,
        forecastChpSteamKWh: null,
        chpSteamKg: chpSteamKg,
        forecastChpSteamKg: null,
        boilerSteamKWh: boilerSteamKWh,

        chpLthwGenerated: chpLthwGeneratedKWh,
        chpLthwUtilised: chpLthwUtilisedKWh,
        chpLthwRejected: chpLthwRejectedKWh,
        chpRunHours,
        forecastChpRunHours: null,
        potentialChpRunHours: 0.5, // 30 minutes per half hour

        // Thermal profile power in kW
        chpSteamKW: chpSteamKW,
        boilerSteamKW: boilerSteamKW,
        gasBoilerSteamMassKg: boilerSteamKg,
        boilerGasVolumeM3,
        boilerGasEnergyKWh,

        chpLthwGeneratedKW: chpLthwGeneratedKW,
        chpLthwUtilisedKW: chpLthwUtilisedKW,
        forecastChpLthwUtilised: null,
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

        targetSite.hourly =
            targetSite.hourly.filter(
                h => !importedDates.has(h.date)
            );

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

            const gasCvMJPerM3 =
                getSiteGasCvMJPerM3(siteName);

            const gasKWh =
                gasM3 === null ||
                gasCvMJPerM3 === null
                    ? null
                    : gasM3 *
                        (
                            gasCvMJPerM3 /
                            CONSTANTS.MJ_PER_KWH
                        );

            const totalElecKWh =
                elecGenDay === null &&
                elecGenNight === null
                    ? null
                    : (elecGenDay ?? 0) +
                        (elecGenNight ?? 0);

            const rawData = {};

            for (let i = 0; i < cols.length; i++) {
                if (headers[i]) {
                    const rawValue =
                        String(
                            cols[i] ?? ''
                        ).trim();

                    if (rawValue === '') {
                        rawData[headers[i]] =
                            null;
                    } else {
                        const numericValue =
                            Number(rawValue);

                        rawData[headers[i]] =
                            Number.isFinite(
                                numericValue
                            )
                                ? numericValue
                                : rawValue;
                    }
                }
            }

            targetSite.hourly.push({
                date: isoDate,
                time: parsedTimestamp.time,
                actualGas:
                    gasKWh === null
                        ? null
                        : gasKWh / 1000,
                actualElec:
                    totalElecKWh === null
                        ? null
                        : totalElecKWh / 1000,
                forecastElec: null,
                forecastGas: null,
                expectedGas: null,
                expectedElec: null,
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
    'lastmonth': 'Last Calendar Month',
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
        const value = new URLSearchParams(
            window.location.search
        ).get('asof');

        return (
            value &&
            /^\d{4}-\d{2}-\d{2}$/.test(value)
        )
            ? value
            : null;
    } catch (error) {
        return null;
    }
}

// establishes what dashboard considers 'today'
// if test mode use test mode day or otherwise use today
function getAnchorDate() {
    const asOf = getTestModeDate();
    return asOf ? parseISODateLocal(asOf) : new Date();
}

function getLastCompletedDate() {
    const date = getAnchorDate();

    date.setHours(0, 0, 0, 0);
    date.setDate(date.getDate() - 1);

    return date;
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
        case 'lastmonth': {
            const today = getAnchorDate();

            fromDate = new Date(
                today.getFullYear(),
                today.getMonth() - 1,
                1
            );

            anchor = new Date(
                today.getFullYear(),
                today.getMonth(),
                0
            );

            break;
        }
        case 'contract': {
        // Contract YTD ends on the latest completed calendar day.
        anchor = getLastCompletedDate();

        // Falls back to the financial year if the site has no contract data.
        const cy = getSelectedContractYear();

        fromDate = cy
            ? new Date(cy.start)
            : getFinancialYearStart(anchor);

        break;
    }

    case 'calyear':
        // Calendar YTD ends on the latest completed calendar day.
        anchor = getLastCompletedDate();

        fromDate = new Date(
            anchor.getFullYear(),
            0,
            1
        );

        break;

    case 'year':
    default:
        // Financial YTD ends on the latest completed calendar day.
        anchor = getLastCompletedDate();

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
    const r =
        getActiveDateRange();

    if (shouldShowIntervalPoints()) {
        // Yesterday keeps its dedicated,
        // data-aligned 24-hour axis.
        if (!r.custom) {
            return Array.from(
                new Set(
                    fallbackKeys || []
                )
            ).sort();
        }

        // Short custom ranges need a complete
        // half-hour axis so missing telemetry
        // remains visible as gaps.
        const out = [];

        const start =
            parseISODateLocal(
                r.from
            );

        const end =
            parseISODateLocal(
                r.to
            );

        const date =
            new Date(start);

        while (date <= end) {
            const dateKey =
                toISODateLocal(
                    date
                );

            for (
                let period = 0;
                period < CONSTANTS.PERIODS_PER_DAY;
                period++
            ) {
                const minutes =
                    period * 30;

                const hour =
                    Math.floor(
                        minutes / 60
                    );

                const minute =
                    minutes % 60;

                const time =
                    `${String(hour).padStart(2, '0')}:` +
                    `${String(minute).padStart(2, '0')}`;

                out.push(
                    `${dateKey} ${time}`
                );
            }

            date.setDate(
                date.getDate() + 1
            );
        }

        return out;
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

        Object.entries(rowsByDate).forEach(
            ([date, rows]) => {
                if (rows.length > 0) {
                    datesInRange.add(date);
                }
            }
        );
    });

    // Calculate the number of calendar days, including both the start and end dates.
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

    const periodsInRange = new Set();

    filteredData.forEach(site => {
        getFilteredRows(
            site.hourly || []
        ).forEach(row => {
            periodsInRange.add(
                `${row.date} ${row.time || '00:00'}`
            );
        });
    });

    const expectedPeriods =
        totalDays *
        CONSTANTS.PERIODS_PER_DAY;

    if (periodsInRange.size === 0) {
        el.textContent =
            `${period} · No Data In This Period` +
            (
                latest
                    ? ` (latest reading ${fmt(latest)})`
                    : ''
            );

        return;
    }

    const sorted =
        [...datesInRange].sort();

    el.textContent =
        `${period} · ` +
        `Data on ${sorted.length} of ${totalDays} days · ` +
        `${periodsInRange.size.toLocaleString('en-GB')} ` +
        `of ${expectedPeriods.toLocaleString('en-GB')} ` +
        `Expected Half-Hour Periods`;
}

// adds financial year and calender year button, uses year button
function setupReportingPeriodButtons() {
    const fyBtn =
        document.getElementById(
            'timeBtn-year'
        );

    if (!fyBtn) {
        return;
    }

    const fyMonth =
        new Date(
            2000,
            CONSTANTS.FY_START_MONTH - 1,
            1
        ).toLocaleString(
            'en-GB',
            {
                month: 'long'
            }
        );

    fyBtn.title =
        `Financial year to date ` +
        `(starts 1 ${fyMonth})`;

    /*
     * Add Last Calendar Month after
     * the existing Last 30 Days button.
     */
    if (
        !document.getElementById(
            'timeBtn-lastmonth'
        )
    ) {
        const monthBtn =
            document.getElementById(
                'timeBtn-month'
            );

        if (monthBtn) {
            const lastMonthBtn =
                monthBtn.cloneNode(true);

            lastMonthBtn.id =
                'timeBtn-lastmonth';

            lastMonthBtn.textContent =
                'Last Calendar Month';

            lastMonthBtn.title =
                'Previous complete calendar month';

            lastMonthBtn.removeAttribute(
                'onclick'
            );

            lastMonthBtn.classList.remove(
                'active'
            );

            lastMonthBtn.addEventListener(
                'click',
                () =>
                    setTimeRange(
                        'lastmonth'
                    )
            );

            monthBtn.insertAdjacentElement(
                'afterend',
                lastMonthBtn
            );
        }
    }

    /*
     * Add Calendar Year after the
     * Financial Year button.
     */
    if (
        !document.getElementById(
            'timeBtn-calyear'
        )
    ) {
        const calBtn =
            fyBtn.cloneNode(true);

        calBtn.id =
            'timeBtn-calyear';

        calBtn.textContent =
            'Current Calendar Year';

        calBtn.title =
            'Calendar year to date ' +
            '(starts 1 January)';

        calBtn.removeAttribute(
            'onclick'
        );

        calBtn.classList.remove(
            'active'
        );

        calBtn.addEventListener(
            'click',
            () =>
                setTimeRange(
                    'calyear'
                )
        );

        fyBtn.insertAdjacentElement(
            'afterend',
            calBtn
        );
    }
}

// =====================================================================
// Per-site contract years, read from contract_year_info.xlsx 
// Sites link to contracts by Solutions Job No (due to name mismatches)
// =====================================================================
const CONTRACTS_FILE = 'contract_year_info.xlsx';

const STEAM_LOOKUP_FILE = 'steam_lookup_table.xlsx';
let steamLookupTable;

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

function lookupChpSteamKWh(
    generationKWh
) {
    if (
        !Number.isFinite(
            generationKWh
        ) ||
        !Array.isArray(
            steamLookupTable
        ) ||
        steamLookupTable.length === 0
    ) {
        return null;
    }

    let matchedSteamKWh = null;

    for (
        const lookupRow of
        steamLookupTable
    ) {
        if (
            generationKWh <
            lookupRow.generationKWh
        ) {
            break;
        }

        matchedSteamKWh =
            lookupRow.steamKWh;
    }

    return matchedSteamKWh;
}

async function loadSteamLookupTable() {
    if (typeof XLSX === 'undefined') {
        throw new Error(
            'Steam lookup unavailable: ' +
            'the XLSX library is not loaded.'
        );
    }

    const response =
        await fetch(STEAM_LOOKUP_FILE);

    if (!response.ok) {
        throw new Error(
            `Could not load ${STEAM_LOOKUP_FILE} ` +
            `(${response.status}).`
        );
    }

    const steamLookupFile =
        XLSX.read(
            new Uint8Array(
                await response.arrayBuffer()
            ),
            {
                type: 'array'
            }
        );

    const sheetName =
        steamLookupFile.SheetNames[0];

    const sheet =
        steamLookupFile.Sheets[sheetName];

    const sheetRows =
        XLSX.utils.sheet_to_json(
            sheet,
            {
                header: 1,
                raw: true
            }
        );

    steamLookupTable = sheetRows
        .slice(12, 76)
        .map(row => ({
            generationKWh:
                parseOptionalNumber(row[8]),

            steamKWh:
                parseOptionalNumber(row[9])
        }))
        .filter(row =>
            Number.isFinite(
                row.generationKWh
            ) &&
            Number.isFinite(
                row.steamKWh
            )
        );

    if (steamLookupTable.length === 0) {
        throw new Error(
            'Steam lookup table contains no valid ' +
            'values in I13:J76.'
        );
    }

    console.log(
        `Loaded ${steamLookupTable.length} steam lookup rows ` +
        `from ${STEAM_LOOKUP_FILE}.`
    );
}

async function loadSiteDataFromModel(site) {
    const file =
        getSiteConfig(site.name)
            ?.supportingData
            ?.dataFromModelFile;

    if (!file) {
        return null;
    }

    /*
     * TODO: Retrieve the server file content here once
     * the route and final file format are confirmed.
     */
    const fileContent = null;

    if (fileContent === null) {
        return null;
    }

    return parseDataFromModelFile(
        fileContent
    );
}

function lookupReducedDemandModel(
    modelData,
    expectedChpGenerationKWh
) {
    const lookupRows =
        modelData?.reducedDemandLookup;

    if (
        !Array.isArray(lookupRows) ||
        !Number.isFinite(
            expectedChpGenerationKWh
        )
    ) {
        return null;
    }

    /*
     * Matches Excel approximate VLOOKUP:
     * select the row with the largest generation
     * value that does not exceed the lookup value.
     */
    let matchingRow = null;

    for (const row of lookupRows) {
        if (
            !Number.isFinite(row?.generationKWh) ||
            row.generationKWh >
                expectedChpGenerationKWh
        ) {
            continue;
        }

        if (
            matchingRow === null ||
            row.generationKWh >
                matchingRow.generationKWh
        ) {
            matchingRow = row;
        }
    }

    return matchingRow;
}

async function loadSiteForecastAndTariffs(
    siteName
) {
    const siteConfig =
        getSiteConfig(siteName);

    const fileName =
        siteConfig
            ?.supportingData
            ?.forecastTariffFile;

    if (!fileName) {
        return null;
    }

    // Workbook parsing will go here once
    // the supplied workbook structure is known.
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

function getContractYearForDate(
    site,
    dateValue
) {
    const siteName =
        typeof site === 'string'
            ? site
            : site?.name;

    if (!siteName) {
        return null;
    }

    const siteConfig =
        getSiteConfig(siteName);

    const contract =
        siteConfig?.contractJobNo
            ? contractsByJobNo[
                siteConfig.contractJobNo
            ]
            : null;

    const date =
        typeof dateValue === 'string'
            ? parseISODateLocal(dateValue)
            : new Date(dateValue);

    if (
        !contract?.start ||
        !Number.isFinite(date?.getTime()) ||
        date < contract.start
    ) {
        return null;
    }

    const start = new Date(
        date.getFullYear(),
        contract.start.getMonth(),
        contract.start.getDate()
    );

    if (start > date) {
        start.setFullYear(
            start.getFullYear() - 1
        );
    }

    const end = new Date(
        start.getFullYear() + 1,
        start.getMonth(),
        start.getDate() - 1
    );

    return {
        contract,
        start,
        end,
        number:
            start.getFullYear() -
            contract.start.getFullYear() +
            1
    };
}

function getContractualTariffForDate(
    site,
    dateValue
) {
    const siteName =
        typeof site === 'string'
            ? site
            : site?.name;

    if (!siteName) {
        return null;
    }

    const contractYear =
        getContractYearForDate(
            site,
            dateValue
        );

    if (!contractYear) {
        return null;
    }

    const siteConfig =
        getSiteConfig(siteName);

    const siteData =
        typeof site === 'string'
            ? state.data.find(
                item =>
                    item.name === siteName
            )
            : site;

    /*
     * PRIMARY SOURCE - future contractual data.
     *
     * The exact loaded structure will be decided
     * when the contractual source file is available.
     *
     * It needs to provide:
     * - fixed contractual base tariffs
     * - indexation by contract year
     */

    const loadedBaseTariffs =
        siteData
            ?.contractualData
            ?.baseTariffs;

    const loadedIndexation =
        siteData
            ?.contractualData
            ?.indexationByContractYear
            ?.[contractYear.number];

    /*
     * TEMPORARY FALLBACK FOR TESTING ONLY.
     *
     * Remove these fallbacks once the external
     * contractual data source is connected.
     */

    const fallbackBaseTariffs =
        siteConfig
            ?.supportingData
            ?.contractualTariffs;

    const fallbackIndexation =
        siteConfig
            ?.supportingData
            ?.indexation;

    const baseTariffs =
        loadedBaseTariffs ??
        fallbackBaseTariffs;

    const indexation =
        Number.isFinite(loadedIndexation)
            ? loadedIndexation
            : fallbackIndexation;

    if (
        !baseTariffs ||
        !Number.isFinite(indexation)
    ) {
        return null;
    }

    return {
        contractYear:
            contractYear.number,

        baseTariffs,

        indexation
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
function get30DayEndDate() {
    return getLastCompletedDate();
}

function getTariffPeriodKey(dateValue) {
    const date =
        typeof dateValue === 'string'
            ? parseISODateLocal(dateValue)
            : new Date(dateValue);

    if (
        !(date instanceof Date) ||
        Number.isNaN(date.getTime())
    ) {
        return null;
    }

    return [
        date.getFullYear(),
        String(date.getMonth() + 1).padStart(2, '0')
    ].join('-');
}

function getActualSavingsMetricName(
    site,
    methodName,
    fallbackMetricName
) {
    return (
        getSiteConfig(site.name)
            ?.supportingData
            ?.actualSavingsMethods
            ?.[methodName] ??
        fallbackMetricName
    );
}

function getActualYtdTariffs(site) {
    return getSiteConfig(site.name)
        ?.supportingData
        ?.actualYTDTariffs ?? null;
}

function getActualTariffForDate(site, dateValue) {
    const periodKey =
        getTariffPeriodKey(dateValue);

    if (!periodKey) {
        return null;
    }

    /*
    * Temporary tariff configuration currently represents
    * April 2026 only.
    *
    * Future tariff history will replace this check with
    * a site + periodKey lookup.
    * 
    * Look into an SQL interface??
    */
    if (periodKey !== '2026-04') {
        return null;
    }

    return getSiteConfig(site.name)
        ?.supportingData
        ?.actualTariffs ?? null;
}

function getActualTariffRows(site) {
    return getFilteredRows(
        site.hourly || []
    ).filter(row =>
        Boolean(
            getActualTariffForDate(
                site,
                row.date
            )
        )
    );
}

function getActualTariffPeriodStatus(site) {
    const range =
        getActiveDateRange();

    let startDate;
    let endDate;

    if (
        state.timeRange === '24h' &&
        !range.custom
    ) {
        const axis =
            get24HourAxis();

        if (axis.length === 0) {
            return {
                availablePeriods: [],
                missingPeriods: []
            };
        }

        const firstKey =
            axis[0].key;

        const lastKey =
            axis[axis.length - 1].key;

        startDate =
            parseISODateLocal(
                firstKey.split(' ')[0]
            );

        endDate =
            parseISODateLocal(
                lastKey.split(' ')[0]
            );
    } else {
        startDate =
            parseISODateLocal(
                range.from
            );

        endDate =
            parseISODateLocal(
                range.to
            );
    }

    if (
        !startDate ||
        !endDate ||
        Number.isNaN(startDate.getTime()) ||
        Number.isNaN(endDate.getTime())
    ) {
        return {
            availablePeriods: [],
            missingPeriods: []
        };
    }

    const currentMonth = new Date(
        startDate.getFullYear(),
        startDate.getMonth(),
        1
    );

    const finalMonth = new Date(
        endDate.getFullYear(),
        endDate.getMonth(),
        1
    );

    const availablePeriods = [];
    const missingPeriods = [];

    while (currentMonth <= finalMonth) {
        const representativeDate =
            toISODateLocal(currentMonth);

        const periodKey =
            getTariffPeriodKey(
                representativeDate
            );

        const tariff =
            getActualTariffForDate(
                site,
                representativeDate
            );

        if (tariff) {
            availablePeriods.push(
                periodKey
            );
        } else {
            missingPeriods.push(
                periodKey
            );
        }

        currentMonth.setMonth(
            currentMonth.getMonth() + 1
        );
    }

    return {
        availablePeriods,
        missingPeriods
    };
}

function formatTariffPeriodKey(periodKey) {
    const [year, month] =
        String(periodKey)
            .split('-')
            .map(Number);

    if (
        !Number.isInteger(year) ||
        !Number.isInteger(month) ||
        month < 1 ||
        month > 12
    ) {
        return periodKey;
    }

    return new Date(
        year,
        month - 1,
        1
    ).toLocaleDateString(
        'en-GB',
        {
            month: 'long',
            year: 'numeric'
        }
    );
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
function get24HourEndTime() {
    const anchor = getAnchorDate();

    // "Yesterday" is always the previous completed calendar day.
    //
    // Example:
    // Viewing on 12 Nov:
    //   Yesterday = 11 Nov
    //   Include 11 Nov 00:30 -> 11 Nov 23:30
    //   Do NOT include 12 Nov 00:00
    //
    // Viewing on 13 Nov:
    //   Yesterday = 12 Nov
    //   Include 12 Nov 00:00 as part of 12 Nov.
    const endTime = new Date(anchor);

    endTime.setHours(0, 0, 0, 0);

    return endTime;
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

                return rowTime >= startTime && rowTime < endTime;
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

// =====================================================================
// ACTUAL / FORECAST CALCULATION HELPERS
// =====================================================================

// Sums valid finite values for one field across the selected-period rows.
// Returns null when the field has no valid values.
function sumOperationalMetric(
    rows,
    fieldName
) {
    const values = rows
        .map(row =>
            row.operationalMetrics?.[fieldName]
        )
        .filter(value =>
            Number.isFinite(value)
        );

    if (values.length === 0) {
        return null;
    }

    return values.reduce(
        (total, value) =>
            total + value,
        0
    );
}

// These functions return actual, forecast and workbook-style variance.
// Missing forecast data remains null rather than being treated as zero.
function calculateActualForecastVariance(
    actual,
    forecast,
    note = null
) {
    return {
        actual,
        forecast,

        variance:
            Number.isFinite(actual) &&
            Number.isFinite(forecast)
                ? actual - forecast
                : null,
        note
    };
}

function calculateContractPeriodHours(site) {
    const siteConfig =
        getSiteConfig(site.name);

    const contract =
        siteConfig?.contractJobNo
            ? contractsByJobNo[
                siteConfig.contractJobNo
            ]
            : null;

    if (!contract?.start) {
        return null;
    }

    const anchor = getAnchorDate();

    if (anchor < contract.start) {
        return null;
    }

    const contractPeriodStart =
        new Date(
            anchor.getFullYear(),
            contract.start.getMonth(),
            contract.start.getDate()
        );

    if (contractPeriodStart > anchor) {
        contractPeriodStart.setFullYear(
            contractPeriodStart.getFullYear() - 1
        );
    }

    const contractPeriodEnd =
        new Date(
            contractPeriodStart.getFullYear() + 1,
            contractPeriodStart.getMonth(),
            contractPeriodStart.getDate()
        );

    if (
        !Number.isFinite(
            contractPeriodStart.getTime()
        ) ||
        !Number.isFinite(
            contractPeriodEnd.getTime()
        ) ||
        contractPeriodEnd <= contractPeriodStart
    ) {
        return null;
    }

    const startUtc =
        Date.UTC(
            contractPeriodStart.getFullYear(),
            contractPeriodStart.getMonth(),
            contractPeriodStart.getDate()
        );

    const endUtc =
        Date.UTC(
            contractPeriodEnd.getFullYear(),
            contractPeriodEnd.getMonth(),
            contractPeriodEnd.getDate()
        );

    const contractPeriodHours =
        (
            endUtc -
            startUtc
        ) / (1000 * 60 * 60);

    return (
        Number.isFinite(contractPeriodHours) &&
        contractPeriodHours > 0
    )
        ? contractPeriodHours
        : null;
}

function calculateSelectedPeriodFraction(site) {
    const contractPeriodHours =
        calculateContractPeriodHours(site);

    if (
        !Number.isFinite(contractPeriodHours) ||
        contractPeriodHours <= 0
    ) {
        return null;
    }

    const range = getActiveDateRange();

    if (state.timeRange === '24h' && !range.custom) {
        return 24 / contractPeriodHours;
    }

    const startDate = parseISODateLocal(range.from);
    const endDate = parseISODateLocal(range.to);

    if (
        !Number.isFinite(startDate?.getTime()) ||
        !Number.isFinite(endDate?.getTime()) ||
        endDate < startDate
    ) {
        return null;
    }

    const startUtc = Date.UTC(
        startDate.getFullYear(),
        startDate.getMonth(),
        startDate.getDate()
    );

    const endUtc = Date.UTC(
        endDate.getFullYear(),
        endDate.getMonth(),
        endDate.getDate()
    );

    const selectedDays =
        Math.round((endUtc - startUtc) / (1000 * 60 * 60 * 24)) + 1;

    const selectedHours = selectedDays * 24;

    return selectedHours / contractPeriodHours;
}

function calculateActualTariffPeriodFraction(site) {
    const contractPeriodHours =
        calculateContractPeriodHours(site);

    if (
        !Number.isFinite(contractPeriodHours) ||
        contractPeriodHours <= 0
    ) {
        return null;
    }

    const range =
        getActiveDateRange();

    const startDate =
        parseISODateLocal(range.from);

    const endDate =
        parseISODateLocal(range.to);

    if (
        !Number.isFinite(startDate?.getTime()) ||
        !Number.isFinite(endDate?.getTime()) ||
        endDate < startDate
    ) {
        return null;
    }

    let coveredDays = 0;

    const currentDate =
        new Date(startDate);

    while (currentDate <= endDate) {
        const dateValue =
            toISODateLocal(currentDate);

        if (
            getActualTariffForDate(
                site,
                dateValue
            )
        ) {
            coveredDays += 1;
        }

        currentDate.setDate(
            currentDate.getDate() + 1
        );
    }

    const coveredHours =
        coveredDays * 24;

    return (
        coveredHours /
        contractPeriodHours
    );
}

// Table Section 1: CHP Data
function calculateChpGenerationDay(site) {
    const rows = getFilteredRows(
        site.hourly || []
    );

    const actual = sumOperationalMetric(
        rows,
        'chpGenerationDayKWh'
    );

    const forecast = sumOperationalMetric(
        rows,
        'forecastChpGenerationDayKWh'
    );

    return calculateActualForecastVariance(
        actual,
        forecast
    );
}

function calculateChpGenerationNight(site) {
    const rows = getFilteredRows(
        site.hourly || []
    );

    const actual = sumOperationalMetric(
        rows,
        'chpGenerationNightKWh'
    );

    const forecast = sumOperationalMetric(
        rows,
        'forecastChpGenerationNightKWh'
    );

    return calculateActualForecastVariance(
        actual,
        forecast
    );
}

function calculateImportElectricityDay(site) {
    const rows =
        getFilteredRows(
            site.hourly || []
        );

    const actual =
        sumOperationalMetric(
            rows,
            'importElectricityDayKWh'
        );

    const forecast =
        sumOperationalMetric(
            rows,
            'forecastImportElectricityDayKWh'
        );

    return calculateActualForecastVariance(
        actual,
        forecast
    );
}

function calculateImportElectricityNight(site) {
    const rows =
        getFilteredRows(
            site.hourly || []
        );

    const actual =
        sumOperationalMetric(
            rows,
            'importElectricityNightKWh'
        );

    const forecast =
        sumOperationalMetric(
            rows,
            'forecastImportElectricityNightKWh'
        );

    return calculateActualForecastVariance(
        actual,
        forecast
    );
}

function calculateExportElectricityDay(site) {
    const rows = getFilteredRows(
        site.hourly || []
    );

    const actual = sumOperationalMetric(
        rows,
        'exportElectricityDayKWh'
    );

    const forecast = 0

    return calculateActualForecastVariance(
        actual,
        forecast
    );
}

function calculateExportElectricityNight(site) {
    const rows = getFilteredRows(
        site.hourly || []
    );

    const actual = sumOperationalMetric(
        rows,
        'exportElectricityNightKWh'
    );

    const forecast = 0

    return calculateActualForecastVariance(
        actual,
        forecast
    );
}

function calculateChpParasiticDay(site) {
    const rows = getFilteredRows(
        site.hourly || []
    );

    const actual = sumOperationalMetric(
        rows,
        'chpParasiticDayKWh'
    );

    const forecast = sumOperationalMetric(
        rows,
        'forecastChpParasiticDayKWh'
    );

    return calculateActualForecastVariance(
        actual,
        forecast
    );
}

function calculateChpParasiticNight(site) {
    const rows = getFilteredRows(
        site.hourly || []
    );

    const actual = sumOperationalMetric(
        rows,
        'chpParasiticNightKWh'
    );

    const forecast = sumOperationalMetric(
        rows,
        'forecastChpParasiticNightKWh'
    );

    return calculateActualForecastVariance(
        actual,
        forecast
    );
}

function calculateAverageHourlyGeneration(site) {
    const generationDay =
        calculateChpGenerationDay(site);

    const generationNight =
        calculateChpGenerationNight(site);

    const runHours =
        calculateChpRunHours(site);

    const calculateAverage = (
        day,
        night,
        hours
    ) => {
        if (
            !Number.isFinite(day) ||
            !Number.isFinite(night) ||
            !Number.isFinite(hours) ||
            hours <= 0
        ) {
            return null;
        }

        return (
            day +
            night
        ) / hours;
    };

    const actual =
        calculateAverage(
            generationDay.actual,
            generationNight.actual,
            runHours.actual
        );

    const forecast =
        calculateAverage(
            generationDay.forecast,
            generationNight.forecast,
            runHours.forecast
        );

    return calculateActualForecastVariance(
        actual,
        forecast
    );
}

function calculateChpSteam(site) {
    const rows = getFilteredRows(
        site.hourly || []
    );

    const actual = sumOperationalMetric(
        rows,
        'chpSteamKWh'
    );

    const forecast = sumOperationalMetric(
        rows,
        'forecastChpSteamKWh'
    );

    return calculateActualForecastVariance(
        actual,
        forecast
    );
}

function calculateChpSteamMass(site) {
    const rows = getFilteredRows(
        site.hourly || []
    );

    const actual = sumOperationalMetric(
        rows,
        'chpSteamKg'
    );

    const forecast = sumOperationalMetric(
        rows,
        'forecastChpSteamKg'
    );

    return calculateActualForecastVariance(
        actual,
        forecast
    );
}

function calculateChpLthwUtilised(site) {
    const rows = getFilteredRows(
        site.hourly || []
    );

    const chpLthwUtilised = sumOperationalMetric(
        rows,
        'chpLthwUtilised'
    );

    const exhaustRecoveredLthw = sumOperationalMetric(
        rows,
        'chpExhaustRecoveredLthwKWh'
    );

    const actual = Number.isFinite(chpLthwUtilised)
        ? chpLthwUtilised + (exhaustRecoveredLthw ?? 0)
        : null;

    const forecast = sumOperationalMetric(
        rows,
        'forecastChpLthwUtilised'
    );

    return calculateActualForecastVariance(
        actual,
        forecast
    );
}

function calculateChpGasInput(site) {
    const rows = getFilteredRows(
        site.hourly || []
    );

    const actual =
        sumOperationalMetric(
            rows,
            'chpGasEnergyKWh'
        );

    const forecast =
        sumOperationalMetric(
            rows,
            'forecastChpGasEnergyKWh'
        );

    return calculateActualForecastVariance(
        actual,
        forecast
    );
}

function calculateChpGasAtForecastElectricalEfficiency(site) {
    const generationDay =
        calculateChpGenerationDay(site);

    const generationNight =
        calculateChpGenerationNight(site);

    const electricalEfficiency =
        calculateChpElectricalEfficiency(site);

    const values = [
        generationDay.actual,
        generationNight.actual,
        electricalEfficiency.forecast
    ];

    if (
        !values.every(Number.isFinite) ||
        electricalEfficiency.forecast <= 0
    ) {
        return null;
    }

    return (
        generationDay.actual +
        generationNight.actual
    ) /
    (
        electricalEfficiency.forecast /
        100
    );
}

function calculateChpOutputPercentage(site) {
    const ratedOutputKW =
        getSiteConfig(site.name)
            ?.calculationFactors
            ?.chpRatedElectricalOutputKW;

    if (
        !Number.isFinite(ratedOutputKW) ||
        ratedOutputKW <= 0
    ) {
        return null;
    }

    const generationDay =
        calculateChpGenerationDay(site);

    const generationNight =
        calculateChpGenerationNight(site);

    const runHours =
        calculateChpRunHours(site);

    const actualGeneration =
        Number.isFinite(generationDay?.actual) &&
        Number.isFinite(generationNight?.actual)
            ? generationDay.actual +
                generationNight.actual
            : null;

    const forecastGeneration =
        Number.isFinite(generationDay?.forecast) &&
        Number.isFinite(generationNight?.forecast)
            ? generationDay.forecast +
                generationNight.forecast
            : null;

    const actual =
        Number.isFinite(actualGeneration) &&
        Number.isFinite(runHours?.actual) &&
        runHours.actual > 0
            ? (
                actualGeneration /
                runHours.actual /
                ratedOutputKW
            ) * 100
            : null;

    const forecast =
        Number.isFinite(forecastGeneration) &&
        Number.isFinite(runHours?.forecast) &&
        runHours.forecast > 0
            ? (
                forecastGeneration /
                runHours.forecast /
                ratedOutputKW
            ) * 100
            : null;

    return calculateActualForecastVariance(
        actual,
        forecast
    );
}

function calculateChpElectricalEfficiency(
    site
) {
    const rows =
        getFilteredRows(
            site.hourly || []
        );

    const actualGenerationDay =
        sumOperationalMetric(
            rows,
            'chpGenerationDayKWh'
        );

    const actualGenerationNight =
        sumOperationalMetric(
            rows,
            'chpGenerationNightKWh'
        );

    const actualGasEnergy =
        sumOperationalMetric(
            rows,
            'chpGasEnergyKWh'
        );

    const forecastGenerationDay =
        sumOperationalMetric(
            rows,
            'forecastChpGenerationDayKWh'
        );

    const forecastGenerationNight =
        sumOperationalMetric(
            rows,
            'forecastChpGenerationNightKWh'
        );

    const forecastGasEnergy =
        sumOperationalMetric(
            rows,
            'forecastChpGasEnergyKWh'
        );

    const actualGeneration =
        actualGenerationDay === null &&
        actualGenerationNight === null
            ? null
            : (
                actualGenerationDay ?? 0
            ) +
            (
                actualGenerationNight ?? 0
            );

    const forecastGeneration =
        forecastGenerationDay === null &&
        forecastGenerationNight === null
            ? null
            : (
                forecastGenerationDay ?? 0
            ) +
            (
                forecastGenerationNight ?? 0
            );

    const actual =
        Number.isFinite(
            actualGeneration
        ) &&
        Number.isFinite(
            actualGasEnergy
        ) &&
        actualGasEnergy > 0
            ? (
                actualGeneration /
                actualGasEnergy
            ) * 100
            : null;

    const forecast =
        Number.isFinite(
            forecastGeneration
        ) &&
        Number.isFinite(
            forecastGasEnergy
        ) &&
        forecastGasEnergy > 0
            ? (
                forecastGeneration /
                forecastGasEnergy
            ) * 100
            : null;

    return calculateActualForecastVariance(
        actual,
        forecast
    );
}

function calculateContractYtdChpElectricalEfficiency(
    site,
    reportingPeriodEnd
) {
    const siteConfig =
        getSiteConfig(site.name);

    const contractJobNo =
        siteConfig?.contractJobNo;

    const contract =
        contractJobNo
            ? contractsByJobNo[contractJobNo]
            : null;

    if (
        !contract?.start ||
        !reportingPeriodEnd
    ) {
        return null;
    }

    const endDate =
        reportingPeriodEnd instanceof Date
            ? reportingPeriodEnd
            : parseISODateLocal(
                reportingPeriodEnd
            );

    if (
        !Number.isFinite(endDate?.getTime()) ||
        endDate < contract.start
    ) {
        return null;
    }

    const contractYearStart =
        new Date(
            endDate.getFullYear(),
            contract.start.getMonth(),
            contract.start.getDate()
        );

    if (contractYearStart > endDate) {
        contractYearStart.setFullYear(
            contractYearStart.getFullYear() - 1
        );
    }

    const startKey =
        toISODateLocal(contractYearStart);

    const endKey =
        toISODateLocal(endDate);

    const ytdRows =
        (site.hourly || []).filter(row =>
            row.date >= startKey &&
            row.date <= endKey
        );

    const generationDayKWh =
        sumOperationalMetric(
            ytdRows,
            'chpGenerationDayKWh'
        );

    const generationNightKWh =
        sumOperationalMetric(
            ytdRows,
            'chpGenerationNightKWh'
        );

    const chpGasKWh =
        sumOperationalMetric(
            ytdRows,
            'chpGasEnergyKWh'
        );

    if (
        !Number.isFinite(generationDayKWh) ||
        !Number.isFinite(generationNightKWh) ||
        !Number.isFinite(chpGasKWh) ||
        chpGasKWh <= 0
    ) {
        return null;
    }

    return (
        generationDayKWh +
        generationNightKWh
    ) / chpGasKWh;
}

function calculateContractYtdBoilerEfficiency(
    site,
    reportingPeriodEnd
) {
    const siteConfig =
        getSiteConfig(site.name);

    const contractJobNo =
        siteConfig?.contractJobNo;

    const contract =
        contractJobNo
            ? contractsByJobNo[contractJobNo]
            : null;

    if (
        !contract?.start ||
        !reportingPeriodEnd
    ) {
        return null;
    }

    const endDate =
        reportingPeriodEnd instanceof Date
            ? reportingPeriodEnd
            : parseISODateLocal(
                reportingPeriodEnd
            );

    if (
        !Number.isFinite(endDate?.getTime()) ||
        endDate < contract.start
    ) {
        return null;
    }

    const contractYearStart =
        new Date(
            endDate.getFullYear(),
            contract.start.getMonth(),
            contract.start.getDate()
        );

    if (contractYearStart > endDate) {
        contractYearStart.setFullYear(
            contractYearStart.getFullYear() - 1
        );
    }

    const startKey =
        toISODateLocal(
            contractYearStart
        );

    const endKey =
        toISODateLocal(
            endDate
        );

    const ytdRows =
        (site.hourly || []).filter(row =>
            row.date >= startKey &&
            row.date <= endKey
        );

    const boilerHeatKWh =
        sumOperationalMetric(
            ytdRows,
            'boilerSteamKWh'
        );

    const boilerGasKWh =
        sumOperationalMetric(
            ytdRows,
            'boilerGasEnergyKWh'
        );

    if (
        !Number.isFinite(boilerHeatKWh) ||
        !Number.isFinite(boilerGasKWh) ||
        boilerGasKWh <= 0
    ) {
        return null;
    }

    /*
     * Workbook H78:
     * contract-YTD heat from steam boilers
     * divided by contract-YTD gas to steam boilers.
     *
     * Returns a decimal, for example 0.77.
     */
    return (
        boilerHeatKWh /
        boilerGasKWh
    );
}

function calculateChpHeatEfficiency(site) {
    const rows = getFilteredRows(
        site.hourly || []
    );

    const actualSteamGenerated =
        sumOperationalMetric(
            rows,
            'chpSteamKWh'
        );

    const forecastSteamGenerated =
        sumOperationalMetric(
            rows,
            'forecastChpSteamKWh'
        );

    const chpLthwUtilised =
        calculateChpLthwUtilised(site);

    const actualGasConsumed =
        sumOperationalMetric(
            rows,
            'chpGasEnergyKWh'
        );

    const forecastGasConsumed =
        sumOperationalMetric(
            rows,
            'forecastChpGasEnergyKWh'
        );

    const actual =
        Number.isFinite(actualSteamGenerated) &&
        Number.isFinite(chpLthwUtilised.actual) &&
        Number.isFinite(actualGasConsumed) &&
        actualGasConsumed > 0
            ? (
                (
                    actualSteamGenerated +
                    chpLthwUtilised.actual
                ) /
                actualGasConsumed
            ) * 100
            : null;

    const forecast =
        Number.isFinite(forecastSteamGenerated) &&
        Number.isFinite(chpLthwUtilised.forecast) &&
        Number.isFinite(forecastGasConsumed) &&
        forecastGasConsumed > 0
            ? (
                (
                    forecastSteamGenerated +
                    chpLthwUtilised.forecast
                ) /
                forecastGasConsumed
            ) * 100
            : null;

    return calculateActualForecastVariance(
        actual,
        forecast
    );
}

function calculateChpLthwUtilisationPercentage(
    site
) {
    const rows =
        getFilteredRows(
            site.hourly || []
        );

    const actualGenerated =
        sumOperationalMetric(
            rows,
            'chpLthwGenerated'
        );

    const chpLthwUtilised =
        calculateChpLthwUtilised(site);

    const forecastGenerated =
        sumOperationalMetric(
            rows,
            'forecastChpLthwGenerated'
        );

    const actual =
        Number.isFinite(actualGenerated) &&
        Number.isFinite(chpLthwUtilised.actual) &&
        actualGenerated > 0
            ? (
                chpLthwUtilised.actual /
                actualGenerated
            ) * 100
            : null;

    const forecast =
        Number.isFinite(forecastGenerated) &&
        Number.isFinite(chpLthwUtilised.forecast) &&
        forecastGenerated > 0
            ? (
                chpLthwUtilised.forecast /
                forecastGenerated
            ) * 100
            : null;

    return calculateActualForecastVariance(
        actual,
        forecast
    );
}

function calculateChpAvailability(site) {
    const runHours =
        calculateChpRunHours(site);

    const potentialRunHours =
        calculatePotentialChpRunHours(
            site
        );

    const calculateAvailability = (
        hours
    ) => {
        if (
            !Number.isFinite(hours) ||
            !Number.isFinite(
                potentialRunHours
            ) ||
            potentialRunHours <= 0
        ) {
            return null;
        }

        return (
            hours /
            potentialRunHours
        ) * 100;
    };

    const actual =
        calculateAvailability(
            runHours.actual
        );

    const forecast =
        calculateAvailability(
            runHours.forecast
        );

    return calculateActualForecastVariance(
        actual,
        forecast
    );
}

function calculateChpRunHours(site) {
    const rows =
        getFilteredRows(
            site.hourly || []
        );

    const actual =
        sumOperationalMetric(
            rows,
            'chpRunHours'
        );

    const forecast =
        sumOperationalMetric(
            rows,
            'forecastChpRunHours'
        );

    return calculateActualForecastVariance(
        actual,
        forecast
    );
}

function calculatePotentialChpRunHours(
    site
) {
    const rows =
        getFilteredRows(
            site.hourly || []
        );

    return sumOperationalMetric(
        rows,
        'potentialChpRunHours'
    );
}

function getActualPlannedDowntimeHours(
    site
) {
    /*
     * Actual VE planned downtime is manually
     * entered in the legacy workbook.
     *
     * A dated reporting or contractual source
     * is required before this can be calculated
     * for the selected dashboard period.
     */
    return null;
}

function calculatePlannedDowntime(
    site
) {
    const potentialRunHours =
        calculatePotentialChpRunHours(
            site
        );

    const forecastRunHours =
        calculateChpRunHours(
            site
        ).forecast;

    /*
     * Actual VE planned downtime is manually
     * entered in the legacy workbook.
     *
     * A replacement reporting or contractual
     * data source is still required.
     */
    const actual =
        getActualPlannedDowntimeHours(
            site
        );

    const forecast =
        Number.isFinite(
            potentialRunHours
        ) &&
        Number.isFinite(
            forecastRunHours
        )
            ? Math.max(
                0,
                potentialRunHours -
                    forecastRunHours
            )
            : null;

    return calculateActualForecastVariance(
        actual,
        forecast
    );
}

function getActualExcusingCauseDayHours(
    site
) {
    /*
     * Manually entered in the legacy workbook.
     * A dated reporting source is required.
     */
    return null;
}

function getActualExcusingCauseNightHours(
    site
) {
    /*
     * Manually entered in the legacy workbook.
     * A dated reporting source is required.
     */
    return null;
}

// How many qualifying CHP downtime hours occurred during day and night periods?
function calculateExcusingCauseDay(
    site
) {
    const actual =
        getActualExcusingCauseDayHours(
            site
        );

    const forecast = 0;

    return calculateActualForecastVariance(
        actual,
        forecast
    );
}

function calculateExcusingCauseNight(
    site
) {
    const actual =
        getActualExcusingCauseNightHours(
            site
        );

    const forecast = 0;

    return calculateActualForecastVariance(
        actual,
        forecast
    );
}

function calculateUnplannedDowntime(
    site
) {
    const runHours =
        calculateChpRunHours(
            site
        );

    const plannedDowntime =
        calculatePlannedDowntime(
            site
        );

    const excusingCauseDay =
        calculateExcusingCauseDay(
            site
        );

    const excusingCauseNight =
        calculateExcusingCauseNight(
            site
        );

    const componentVariances = [
        runHours.variance,
        plannedDowntime.variance,
        excusingCauseDay.variance,
        excusingCauseNight.variance
    ];

    const hasAllVariances =
        componentVariances.every(
            Number.isFinite
        );

    const actual =
        hasAllVariances
            ? Math.max(
                0,
                -componentVariances.reduce(
                    (total, variance) =>
                        total + variance,
                    0
                )
            )
            : null;

    // workbook forecast is fixed at zero.
    const forecast = 0;

    return calculateActualForecastVariance(
        actual,
        forecast
    );
}

// Table Section 1b: Solar Data
function calculateSolarGenerationDay(site) {
    const rows = getFilteredRows(
        site.hourly || []
    );

    const actual = sumOperationalMetric(
        rows,
        'solarGenerationDayKWh'
    );

    const forecast = sumOperationalMetric(
        rows,
        'forecastSolarGenerationDayKWh'
    );

    return calculateActualForecastVariance(
        actual,
        forecast
    );
}

function calculateSolarGenerationNight(site) {
    const rows = getFilteredRows(
        site.hourly || []
    );

    const actual = sumOperationalMetric(
        rows,
        'solarGenerationNightKWh'
    );

    const forecast = sumOperationalMetric(
        rows,
        'forecastSolarGenerationNightKWh'
    );

    return calculateActualForecastVariance(
        actual,
        forecast
    );
}

// Table Section 1c: Heat Pump Data
function calculateHeatPumpGeneratedHeat(
    site,
    rowsOverride = null
) {
    const rows =
        rowsOverride ??
        getFilteredRows(
            site.hourly || []
        );


    const actual = sumOperationalMetric(
        rows,
        'heatPumpGeneratedHeatKWh'
    );

    const forecast = sumOperationalMetric(
        rows,
        'forecastHeatPumpGeneratedHeatKWh'
    );

    return calculateActualForecastVariance(
        actual,
        forecast
    );
}

function calculateHeatPumpElectricityDay(
    site,
    rowsOverride = null
) {
    const rows =
        rowsOverride ??
        getFilteredRows(
            site.hourly || []
        );

    const actual = sumOperationalMetric(
        rows,
        'heatPumpElectricityDayKWh'
    );

    const forecast = sumOperationalMetric(
        rows,
        'forecastHeatPumpElectricityDayKWh'
    );

    return calculateActualForecastVariance(
        actual,
        forecast
    );
}

function calculateHeatPumpElectricityNight(
    site,
    rowsOverride = null
) {
    const rows =
        rowsOverride ??
        getFilteredRows(
            site.hourly || []
        );

    const actual = sumOperationalMetric(
        rows,
        'heatPumpElectricityNightKWh'
    );

    const forecast = sumOperationalMetric(
        rows,
        'forecastHeatPumpElectricityNightKWh'
    );

    return calculateActualForecastVariance(
        actual,
        forecast
    );
}

// Table Section 2: Gas Boiler Data
function calculateGasBoilerSteamMass(
    site
) {
    const rows =
        getFilteredRows(
            site.hourly || []
        );

    const actual =
        sumOperationalMetric(
            rows,
            'gasBoilerSteamKg'
        );

    const forecast =
        sumOperationalMetric(
            rows,
            'forecastGasBoilerSteamMassKg'
        );

    return calculateActualForecastVariance(
        actual,
        forecast
    );
}

function calculateGasBoilerHeat(
    site
) {
    const rows =
        getFilteredRows(
            site.hourly || []
        );

    const actual =
        sumOperationalMetric(
            rows,
            'boilerSteamKWh'
        );

    const forecast =
        sumOperationalMetric(
            rows,
            'forecastBoilerSteamKWh'
        );

    return calculateActualForecastVariance(
        actual,
        forecast
    );
}

function calculateGasBoilerEnergy(
    site
) {
    const rows =
        getFilteredRows(
            site.hourly || []
        );

    const actual =
        sumOperationalMetric(
            rows,
            'boilerGasEnergyKWh'
        );

    const forecast =
        sumOperationalMetric(
            rows,
            'forecastBoilerGasEnergyKWh'
        );

    return calculateActualForecastVariance(
        actual,
        forecast
    );
}

function calculateGasBoilerEfficiency(
    site
) {
    const rows =
        getFilteredRows(
            site.hourly || []
        );

    const actualHeat =
        sumOperationalMetric(
            rows,
            'boilerSteamKWh'
        );

    const actualGasEnergy =
        sumOperationalMetric(
            rows,
            'boilerGasEnergyKWh'
        );

    const forecastHeat =
        sumOperationalMetric(
            rows,
            'forecastBoilerSteamKWh'
        );

    const forecastGasEnergy =
        sumOperationalMetric(
            rows,
            'forecastBoilerGasEnergyKWh'
        );

    const actual =
        Number.isFinite(actualHeat) &&
        Number.isFinite(actualGasEnergy) &&
        actualGasEnergy > 0
            ? (
                actualHeat /
                actualGasEnergy
            ) * 100
            : null;

    const forecast =
        Number.isFinite(forecastHeat) &&
        Number.isFinite(forecastGasEnergy) &&
        forecastGasEnergy > 0
            ? (
                forecastHeat /
                forecastGasEnergy
            ) * 100
            : null;

    return calculateActualForecastVariance(
        actual,
        forecast
    );
}

function calculateIndividualBoilerEfficiency(
    site,
    heatMetric,
    gasMetric
) {
    const rows =
        getFilteredRows(
            site.hourly || []
        );

    const heat =
        sumOperationalMetric(
            rows,
            heatMetric
        );

    const gas =
        sumOperationalMetric(
            rows,
            gasMetric
        );

    const actual =
        Number.isFinite(heat) &&
        Number.isFinite(gas) &&
        gas > 0
            ? (heat / gas) * 100
            : null;

    return calculateActualForecastVariance(
        actual,
        null
    );
}

function calculateQIFromEnergy(
    electricalOutputKWh,
    thermalOutputKWh,
    gasInputKWh,
    heatEfficiencyMultiplier
) {
    if (
        !Number.isFinite(electricalOutputKWh) ||
        !Number.isFinite(thermalOutputKWh) ||
        !Number.isFinite(gasInputKWh) ||
        gasInputKWh <= 0 ||
        !Number.isFinite(heatEfficiencyMultiplier)
    ) {
        return null;
    }

    const electricalEfficiency =
        electricalOutputKWh /
        gasInputKWh;

    const heatEfficiency =
        thermalOutputKWh /
        gasInputKWh;

    return (
        electricalEfficiency *
            CONSTANTS.POWER_EFFICIENCY_MULTIPLIER +
        heatEfficiency *
            heatEfficiencyMultiplier
    );
}

function calculateChpOnlyQI(site) {
    const rows = getFilteredRows(
        site.hourly || []
    );

    const chpLthwUtilised = calculateChpLthwUtilised(site);

    const heatEfficiencyMultiplier =
        getSiteConfig(site.name)
            ?.calculationFactors
            ?.heatEfficiencyMultiplier;

    const calculateQI = (
        generationDay,
        generationNight,
        chpSteam,
        chpLthwUtilised,
        chpGas
    ) => {
        const values = [
            generationDay,
            generationNight,
            chpSteam,
            chpLthwUtilised,
            chpGas,
            heatEfficiencyMultiplier
        ];

        if (!values.every(Number.isFinite)) {
            return null;
        }

        return calculateQIFromEnergy(
            generationDay + generationNight,
            chpSteam + chpLthwUtilised,
            chpGas,
            heatEfficiencyMultiplier
        );
    };

    const actual = calculateQI(
        sumOperationalMetric(
            rows,
            'chpGenerationDayKWh'
        ),
        sumOperationalMetric(
            rows,
            'chpGenerationNightKWh'
        ),
        sumOperationalMetric(
            rows,
            'chpSteamKWh'
        ),
        chpLthwUtilised.actual,
        sumOperationalMetric(
            rows,
            'chpGasEnergyKWh'
        )
    );

    const forecast = calculateQI(
        sumOperationalMetric(
            rows,
            'forecastChpGenerationDayKWh'
        ),
        sumOperationalMetric(
            rows,
            'forecastChpGenerationNightKWh'
        ),
        sumOperationalMetric(
            rows,
            'forecastChpSteamKWh'
        ),
        chpLthwUtilised.forecast,
        sumOperationalMetric(
            rows,
            'forecastChpGasEnergyKWh'
        )
    );

    return calculateActualForecastVariance(
        actual,
        forecast
    );
}

function calculateQIIncludingBoilers(site) {
    const rows = getFilteredRows(
        site.hourly || []
    );

    const chpLthwUtilised = calculateChpLthwUtilised(site);

    const heatEfficiencyMultiplier =
        getSiteConfig(site.name)
            ?.calculationFactors
            ?.heatEfficiencyMultiplier;

    const calculateQI = (
        generationDay,
        generationNight,
        chpSteam,
        chpLthwUtilised,
        boilerSteam,
        chpGas,
        boilerGas
    ) => {
        const values = [
            generationDay,
            generationNight,
            chpSteam,
            chpLthwUtilised,
            boilerSteam,
            chpGas,
            boilerGas,
            heatEfficiencyMultiplier
        ];

        if (!values.every(Number.isFinite)) {
            return null;
        }

        return calculateQIFromEnergy(
            generationDay + generationNight,
            chpSteam +
                chpLthwUtilised +
                boilerSteam,
            chpGas + boilerGas,
            heatEfficiencyMultiplier
        );
    };

    const actual = calculateQI(
        sumOperationalMetric(
            rows,
            'chpGenerationDayKWh'
        ),
        sumOperationalMetric(
            rows,
            'chpGenerationNightKWh'
        ),
        sumOperationalMetric(
            rows,
            'chpSteamKWh'
        ),
        chpLthwUtilised.actual,
        sumOperationalMetric(
            rows,
            'boilerSteamKWh'
        ),
        sumOperationalMetric(
            rows,
            'chpGasEnergyKWh'
        ),
        sumOperationalMetric(
            rows,
            'boilerGasEnergyKWh'
        )
    );

    const forecast = calculateQI(
        sumOperationalMetric(
            rows,
            'forecastChpGenerationDayKWh'
        ),
        sumOperationalMetric(
            rows,
            'forecastChpGenerationNightKWh'
        ),
        sumOperationalMetric(
            rows,
            'forecastChpSteamKWh'
        ),
        chpLthwUtilised.forecast,
        sumOperationalMetric(
            rows,
            'forecastBoilerSteamKWh'
        ),
        sumOperationalMetric(
            rows,
            'forecastChpGasEnergyKWh'
        ),
        sumOperationalMetric(
            rows,
            'forecastBoilerGasEnergyKWh'
        )
    );

    return calculateActualForecastVariance(
        actual,
        forecast
    );
}

function calculateElectricalDemand(site) {
    const generationDay =
        calculateChpGenerationDay(site);

    const generationNight =
        calculateChpGenerationNight(site);

    const exportDay =
        calculateExportElectricityDay(site);

    const exportNight =
        calculateExportElectricityNight(site);

    const solarDay =
        calculateSolarGenerationDay(site);

    const solarNight =
        calculateSolarGenerationNight(site);

    const importDay =
        calculateImportElectricityDay(site);

    const importNight =
        calculateImportElectricityNight(site);

    const calculateDemand = (
        generationDayValue,
        generationNightValue,
        exportDayValue,
        exportNightValue,
        solarDayValue,
        solarNightValue,
        importDayValue,
        importNightValue
    ) => {
        const solarDayValueSafe =
            Number.isFinite(solarDayValue) ? solarDayValue : 0;

        const solarNightValueSafe =
            Number.isFinite(solarNightValue) ? solarNightValue : 0;

        const values = [
            generationDayValue,
            generationNightValue,
            exportDayValue,
            exportNightValue,
            importDayValue,
            importNightValue
        ];

        if (!values.every(Number.isFinite)) {
            return null;
        }

        return (
            generationDayValue +
            generationNightValue -
            exportDayValue -
            exportNightValue +
            solarDayValueSafe +
            solarNightValueSafe +
            importDayValue +
            importNightValue
        );
    };

    const actual = calculateDemand(
        generationDay.actual,
        generationNight.actual,
        exportDay.actual,
        exportNight.actual,
        solarDay.actual,
        solarNight.actual,
        importDay.actual,
        importNight.actual
    );

    const forecast = calculateDemand(
        generationDay.forecast,
        generationNight.forecast,
        exportDay.forecast,
        exportNight.forecast,
        solarDay.forecast,
        solarNight.forecast,
        importDay.forecast,
        importNight.forecast
    );

    return calculateActualForecastVariance(
        actual,
        forecast
    );
}

function calculateThermalDemand(site) {
    const rows = getFilteredRows(
        site.hourly || []
    );

    const chpSteamActual =
        sumOperationalMetric(
            rows,
            'chpSteamKWh'
        );

    const boilerSteamActual =
        sumOperationalMetric(
            rows,
            'boilerSteamKWh'
        );

    const heatPumpActual =
        sumOperationalMetric(
            rows,
            'heatPumpGeneratedHeatKWh'
        );

    const heatPumpForecast =
        sumOperationalMetric(
            rows,
            'forecastHeatPumpGeneratedHeatKWh'
        );

    const chpLthwUtilised = calculateChpLthwUtilised(site);

    const chpSteamForecast =
        sumOperationalMetric(
            rows,
            'forecastChpSteamKWh'
        );

    const boilerSteamForecast =
        sumOperationalMetric(
            rows,
            'forecastBoilerSteamKWh'
        );

    const calculateDemand = (
        chpSteam,
        chpLthw,
        boilerSteam,
        heatPumpHeat
    ) => {
        const values = [
            chpSteam,
            chpLthw,
            boilerSteam,
            heatPumpHeat
        ];

        if (!values.every(Number.isFinite)) {
            return null;
        }

        return (
            chpSteam +
            chpLthw +
            boilerSteam +
            heatPumpHeat
        );
    };

    const actual = calculateDemand(
        chpSteamActual,
        chpLthwUtilised.actual,
        boilerSteamActual,
        heatPumpActual ?? 0
    );

    const forecast = calculateDemand(
        chpSteamForecast,
        chpLthwUtilised.forecast,
        boilerSteamForecast,
        heatPumpForecast ?? 0
    );

    return calculateActualForecastVariance(
        actual,
        forecast
    );
}

// Table Section 3: Carbon Savings
function calculateChpElectricalOutputCarbonSaving(site) {
    const rows = getFilteredRows(site.hourly || []);

    const electricityCarbonFactor =
        site.metrics?.carbonFactorElec ?? null;

    const includeExport =
        getSiteConfig(site.name)
        ?.supportingData
        ?.contractualTariffs
        ?.includeExportInDisplacedElectricity;

    const calculateSaving = (
        generationDay,
        generationNight,
        exportDay,
        exportNight,
        parasiticDay,
        parasiticNight
    ) => {
        const values = [
            generationDay,
            generationNight,
            exportDay,
            exportNight,
            parasiticDay,
            parasiticNight,
            electricityCarbonFactor
        ];

        if (!values.every(Number.isFinite)) {
            return null;
        }

        const netChpElectricalOutputKWh =
            generationDay +
            generationNight -
            (includeExport ? exportDay : 0) -
            (includeExport ? exportNight: 0) -
            parasiticDay -
            parasiticNight;

        return (
            netChpElectricalOutputKWh *
            electricityCarbonFactor /
            1000
        );
    };

    const actual = calculateSaving(
        sumOperationalMetric(rows, 'chpGenerationDayKWh'),
        sumOperationalMetric(rows, 'chpGenerationNightKWh'),
        sumOperationalMetric(rows, 'exportElectricityDayKWh'),
        sumOperationalMetric(rows, 'exportElectricityNightKWh'),
        sumOperationalMetric(rows, 'chpParasiticDayKWh'),
        sumOperationalMetric(rows, 'chpParasiticNightKWh')
    );

    const forecast = calculateSaving(
        sumOperationalMetric(rows, 'forecastChpGenerationDayKWh'),
        sumOperationalMetric(rows, 'forecastChpGenerationNightKWh'),
        sumOperationalMetric(rows, 'forecastExportElectricityDayKWh'),
        sumOperationalMetric(rows, 'forecastExportElectricityNightKWh'),
        sumOperationalMetric(rows, 'forecastChpParasiticDayKWh'),
        sumOperationalMetric(rows, 'forecastChpParasiticNightKWh')
    );

    return calculateActualForecastVariance(
        actual,
        forecast
    );
}

function calculateChpThermalOutputCarbonSaving(site) {
    const rows = getFilteredRows(site.hourly || []);

    const chpLthwUtilised = calculateChpLthwUtilised(site);

    const referenceBoilerEfficiency =
        getSiteConfig(site.name)
            ?.calculationFactors
            ?.referenceBoilerEfficiency;

    const gasCarbonFactor =
        site.metrics?.carbonFactorGas ?? null;

    const calculateSaving = (
        chpSteam,
        chpLthwUtilised
    ) => {
        if (
            !Number.isFinite(chpSteam) ||
            !Number.isFinite(chpLthwUtilised) ||
            !Number.isFinite(referenceBoilerEfficiency) ||
            referenceBoilerEfficiency <= 0 ||
            !Number.isFinite(gasCarbonFactor)
        ) {
            return null;
        }

        return (
            (chpSteam + chpLthwUtilised) /
            referenceBoilerEfficiency *
            gasCarbonFactor /
            1000
        );
    };

    const actual = calculateSaving(
        sumOperationalMetric(
            rows,
            'chpSteamKWh'
        ),
        chpLthwUtilised.actual
    );

    const forecast = calculateSaving(
        sumOperationalMetric(
            rows,
            'forecastChpSteamKWh'
        ),
        chpLthwUtilised.forecast
    );

    return calculateActualForecastVariance(
        actual,
        forecast
    );
}

function calculateChpGasConsumptionCarbon(site) {
    const rows = getFilteredRows(site.hourly || []);

    const gasCarbonFactor =
        site.metrics?.carbonFactorGas ?? null;

    const calculateConsumptionCarbon = (
        chpGas
    ) => {
        if (
            !Number.isFinite(chpGas) ||
            !Number.isFinite(gasCarbonFactor)
        ) {
            return null;
        }

        return -(
            chpGas *
            gasCarbonFactor /
            1000
        );
    };

    const actual = calculateConsumptionCarbon(
        sumOperationalMetric(
            rows,
            'chpGasEnergyKWh'
        )
    );

    const forecast = calculateConsumptionCarbon(
        sumOperationalMetric(
            rows,
            'forecastChpGasEnergyKWh'
        )
    );

    return calculateActualForecastVariance(
        actual,
        forecast
    );
}

// if chp carbon is combined
function calculateChpCarbonSaving(site) {
    const electrical =
        calculateChpElectricalOutputCarbonSaving(site);

    const thermal =
        calculateChpThermalOutputCarbonSaving(site);

    const gasInput =
        calculateChpGasConsumptionCarbon(site);

    const calculateTotal = (
        electricalValue,
        thermalValue,
        gasInputValue
    ) => {
        const values = [
            electricalValue,
            thermalValue,
            gasInputValue
        ];

        if (!values.every(Number.isFinite)) {
            return null;
        }

        /*
         * gasInputValue is already negative, matching the
         * workbook's subtraction of CHP gas carbon.
         */
        return (
            electricalValue +
            thermalValue +
            gasInputValue
        );
    };

    const actual = calculateTotal(
        electrical.actual,
        thermal.actual,
        gasInput.actual
    );

    const forecast = calculateTotal(
        electrical.forecast,
        thermal.forecast,
        gasInput.forecast
    );

    return calculateActualForecastVariance(
        actual,
        forecast
    );
}

function calculateBoilerEfficiencyCarbonSaving(site) {
    const rows = getFilteredRows(site.hourly || []);

    const referenceBoilerEfficiency =
        getSiteConfig(site.name)
            ?.calculationFactors
            ?.referenceBoilerEfficiency;

    const gasCarbonFactor =
        site.metrics?.carbonFactorGas ?? null;

    const calculateSaving = (
        boilerHeatKWh,
        boilerGasKWh
    ) => {
        if (
            !Number.isFinite(boilerHeatKWh) ||
            !Number.isFinite(boilerGasKWh) ||
            !Number.isFinite(referenceBoilerEfficiency) ||
            referenceBoilerEfficiency <= 0 ||
            !Number.isFinite(gasCarbonFactor)
        ) {
            return null;
        }

        const gasAtReferenceEfficiency =
            boilerHeatKWh /
            referenceBoilerEfficiency;

        return (
            (
                gasAtReferenceEfficiency -
                boilerGasKWh
            ) *
            gasCarbonFactor /
            1000
        );
    };

    console.log('BOILER CARBON INPUT CHECK', {
    boilerHeatKWh: sumOperationalMetric(
        rows,
        'boilerSteamKWh'
    ),
    boilerGasKWh: sumOperationalMetric(
        rows,
        'boilerGasEnergyKWh'
    )
});

    const actual = calculateSaving(
        sumOperationalMetric(
            rows,
            'boilerSteamKWh'
        ),
        sumOperationalMetric(
            rows,
            'boilerGasEnergyKWh'
        )
    );

    const forecast = calculateSaving(
        sumOperationalMetric(
            rows,
            'forecastBoilerSteamKWh'
        ),
        sumOperationalMetric(
            rows,
            'forecastBoilerGasEnergyKWh'
        )
    );

    return calculateActualForecastVariance(
        actual,
        forecast
    );
}

// Only if site has a heat pump
function calculateHeatPumpCarbonSaving(site) {
    const rows = getFilteredRows(
        site.hourly || []
    );

    const siteConfig =
        getSiteConfig(site.name);

    const referenceBoilerEfficiency =
        siteConfig
            ?.calculationFactors
            ?.referenceBoilerEfficiency;

    const gasCarbonFactor =
        site.metrics?.carbonFactorGas ?? null;

    const electricityCarbonFactor =
        site.metrics?.carbonFactorElec ?? null;

    const calculateSaving = (
        generatedHeatKWh,
        electricityDayKWh,
        electricityNightKWh
    ) => {
        const values = [
            generatedHeatKWh,
            electricityDayKWh,
            electricityNightKWh,
            referenceBoilerEfficiency,
            gasCarbonFactor,
            electricityCarbonFactor
        ];

        if (
            !values.every(Number.isFinite) ||
            referenceBoilerEfficiency <= 0
        ) {
            return null;
        }

        const avoidedBoilerCarbonTonnes =
            generatedHeatKWh /
            referenceBoilerEfficiency *
            gasCarbonFactor /
            1000;

        const heatPumpElectricityCarbonTonnes =
            (
                electricityDayKWh +
                electricityNightKWh
            ) *
            electricityCarbonFactor /
            1000;

        return (
            avoidedBoilerCarbonTonnes -
            heatPumpElectricityCarbonTonnes
        );
    };

    const actual = calculateSaving(
        sumOperationalMetric(
            rows,
            'heatPumpGeneratedHeatKWh'
        ),
        sumOperationalMetric(
            rows,
            'heatPumpElectricityDayKWh'
        ),
        sumOperationalMetric(
            rows,
            'heatPumpElectricityNightKWh'
        )
    );

    const forecast = calculateSaving(
        sumOperationalMetric(
            rows,
            'forecastHeatPumpGeneratedHeatKWh'
        ),
        sumOperationalMetric(
            rows,
            'forecastHeatPumpElectricityDayKWh'
        ),
        sumOperationalMetric(
            rows,
            'forecastHeatPumpElectricityNightKWh'
        )
    );

    return calculateActualForecastVariance(
        actual,
        forecast
    );
}

function calculateSolarCarbonSaving(site) {
    const solarDay =
        calculateSolarGenerationDay(site);

    const solarNight =
        calculateSolarGenerationNight(site);

    const electricityCarbonFactor =
        site.metrics?.carbonFactorElec ?? null;

    const calculateSaving = (
        solarDayKWh,
        solarNightKWh
    ) => {
        if (
            !Number.isFinite(solarDayKWh) ||
            !Number.isFinite(solarNightKWh) ||
            !Number.isFinite(electricityCarbonFactor)
        ) {
            return null;
        }

        return (
            (solarDayKWh + solarNightKWh) *
            electricityCarbonFactor /
            1000
        );
    };

    const actual = calculateSaving(
        solarDay.actual,
        solarNight.actual
    );

    const forecast = calculateSaving(
        solarDay.forecast,
        solarNight.forecast
    );

    return calculateActualForecastVariance(
        actual,
        forecast
    );
}

function calculateDemandSideWorksCarbonSaving(site) {
    const runHours =
        calculateChpRunHours(site);

    const plannedDowntime =
        calculatePlannedDowntime(site);

    const annualCarbonSavingTonnes =
        getSiteConfig(site.name)
            ?.supportingData
            ?.demandSideSavings
            ?.demandSideWorksAnnualCarbonSavingTonnes;

    const contractPeriodHours =
        calculateContractPeriodHours(site);

    const forecastRunHours =
        runHours.forecast;

    const forecastPlannedDowntimeHours =
        plannedDowntime.forecast;

    const values = [
        forecastRunHours,
        forecastPlannedDowntimeHours,
        annualCarbonSavingTonnes,
        contractPeriodHours
    ];

    if (
        !values.every(Number.isFinite) ||
        contractPeriodHours <= 0
    ) {
        return calculateActualForecastVariance(
            null,
            null
        );
    }

    const eligibleHours =
        forecastRunHours +
        forecastPlannedDowntimeHours;

    const saving =
        annualCarbonSavingTonnes *
        (
            eligibleHours /
            contractPeriodHours
        );

    return calculateActualForecastVariance(
        saving,
        saving
    );
}

function calculateNetCarbonSaving(site) {
    const rows =
        getFilteredRows(
            site.hourly || []
        );

    const supportsMetric = fieldName =>
        rows.some(row =>
            Number.isFinite(
                row.operationalMetrics?.[fieldName]
            )
        );

    const actualComponents = [];
    const forecastComponents = [];

    /*
     * Core CHP carbon.
     * Include it only where the site supplies the required
     * CHP electrical, thermal and gas measurements.
     */
    const supportsChpCarbon =
        supportsMetric(
            'chpGenerationDayKWh'
        ) &&
        supportsMetric(
            'chpGenerationNightKWh'
        ) &&
        supportsMetric(
            'chpSteamKWh'
        ) &&
        supportsMetric(
            'chpLthwUtilised'
        ) &&
        supportsMetric(
            'chpGasEnergyKWh'
        );

    if (supportsChpCarbon) {
        const chp =
            calculateChpCarbonSaving(site);

        actualComponents.push(
            chp.actual
        );

        forecastComponents.push(
            chp.forecast
        );
    }

    /*
     * Boiler-efficiency carbon.
     */
    const supportsBoilerEfficiencyCarbon =
        supportsMetric(
            'boilerSteamKWh'
        ) &&
        supportsMetric(
            'boilerGasEnergyKWh'
        );

    if (supportsBoilerEfficiencyCarbon) {
        const boilerEfficiency =
            calculateBoilerEfficiencyCarbonSaving(
                site
            );

        actualComponents.push(
            boilerEfficiency.actual
        );

        forecastComponents.push(
            boilerEfficiency.forecast
        );
    }

    /*
     * Heat-pump carbon.
     */
    const supportsHeatPumpCarbon =
        supportsMetric(
            'heatPumpGeneratedHeatKWh'
        ) &&
        supportsMetric(
            'heatPumpElectricityDayKWh'
        ) &&
        supportsMetric(
            'heatPumpElectricityNightKWh'
        );

    if (supportsHeatPumpCarbon) {
        const heatPump =
            calculateHeatPumpCarbonSaving(site);

        actualComponents.push(
            heatPump.actual
        );

        forecastComponents.push(
            heatPump.forecast
        );
    }

    /*
     * Solar carbon.
     */
    const supportsSolarCarbon =
        supportsMetric(
            'solarGenerationDayKWh'
        ) &&
        supportsMetric(
            'solarGenerationNightKWh'
        );

    if (supportsSolarCarbon) {
        const solar =
            calculateSolarCarbonSaving(site);

        actualComponents.push(
            solar.actual
        );

        forecastComponents.push(
            solar.forecast
        );
    }

    /*
     * Demand-side works carbon is a single reported value.
     * It is included in the actual total only when the site
     * has the supporting annual carbon input.
     */
    const demandSideWorks =
        calculateDemandSideWorksCarbonSaving(
            site
        );

    const supportsDemandSideWorks =
        Number.isFinite(
            getSiteConfig(site.name)
                ?.supportingData
                ?.demandSideSavings
                ?.demandSideWorksAnnualCarbonSavingTonnes
        );

    if (supportsDemandSideWorks) {
        actualComponents.push(
            demandSideWorks.actual
        );

        forecastComponents.push(
            demandSideWorks.forecast
        );
    }

    const sumAvailableComponents =
        components => {
            const availableValues =
                components.filter(
                    Number.isFinite
                );

            if (availableValues.length === 0) {
                return null;
            }

            return availableValues.reduce(
                (total, value) =>
                    total + value,
                0
            );
        };

    const actual =
        sumAvailableComponents(
            actualComponents
        );

    const forecast =
        sumAvailableComponents(
            forecastComponents
        );

    return calculateActualForecastVariance(
        actual,
        forecast
    );
}

// Table Section 4: DUoS Savings
function getDuosBand(row, site) {
    /*
     * Workbook mappings:
     *
     * AI = red DUoS flag
     * AJ = amber DUoS flag
     * AK = green DUoS flag
     *
     * These classifications must eventually be loaded from the
     * applicable site-specific DUoS schedule.
     *
     * Do not infer or hardcode the weekday time bands here.
     */
    if (
        !row?.date ||
        !row?.time ||
        !site
    ) {
        return null;
    }

    const duosSchedule =
        getSiteConfig(site.name)
            ?.supportingData
            ?.duosSchedule;

    if (!duosSchedule) {
        return null;
    }

    /*
     * TODO:
     * Match row.date and row.time against the loaded schedule
     * and return 'red', 'amber' or 'green'.
     */

    return null;
}

function isDuosWeekend(row) {
    if (!row?.date) {
        return null;
    }

    const date = parseISODateLocal(
        row.date
    );

    if (
        !date ||
        !Number.isFinite(
            date.getTime()
        )
    ) {
        return null;
    }

    const dayOfWeek = date.getDay();

    return (
        dayOfWeek === 0 ||
        dayOfWeek === 6
    );
}

// Calculate actual and forecast kWh for an individual
// DUoS band. Requires the external site-specific
// DUoS schedule to be loaded by getDuosBand().
function calculateDuosKWh(site, band) {
    const rows = getFilteredRows(site.hourly || []);

    let actual = 0;
    let forecast = 0;
    let hasActual = false;
    let hasForecast = false;

    rows.forEach(row => {
        const duosBand = getDuosBand(
            row,
            site
        );

        if (duosBand !== band) {
            return;
        }

        const actualValues = [
            row.operationalMetrics?.chpGenerationDayKWh,
            row.operationalMetrics?.chpGenerationNightKWh,
            row.operationalMetrics?.exportElectricityDayKWh,
            row.operationalMetrics?.exportElectricityNightKWh,
            row.operationalMetrics?.chpParasiticDayKWh,
            row.operationalMetrics?.chpParasiticNightKWh
        ];

        if (actualValues.every(Number.isFinite)) {
            actual +=
                actualValues[0] +
                actualValues[1] -
                actualValues[2] -
                actualValues[3] -
                actualValues[4] -
                actualValues[5];

            hasActual = true;
        }

        const forecastValues = [
            row.operationalMetrics?.forecastChpGenerationDayKWh,
            row.operationalMetrics?.forecastChpGenerationNightKWh,
            row.operationalMetrics?.forecastExportElectricityDayKWh,
            row.operationalMetrics?.forecastExportElectricityNightKWh,
            row.operationalMetrics?.forecastChpParasiticDayKWh,
            row.operationalMetrics?.forecastChpParasiticNightKWh
        ];

        if (forecastValues.every(Number.isFinite)) {
            forecast +=
                forecastValues[0] +
                forecastValues[1] -
                forecastValues[2] -
                forecastValues[3] -
                forecastValues[4] -
                forecastValues[5];

            hasForecast = true;
        }
    });

    return calculateActualForecastVariance(
        hasActual ? actual : null,
        hasForecast ? forecast : null
    );
}

// if site has solar...
function calculateSolarDuosKWh(site, band) {
    const rows = getFilteredRows(
        site.hourly || []
    );

    let actual = 0;
    let forecast = 0;
    let hasActual = false;
    let hasForecast = false;

    rows.forEach(row => {
        const duosBand = getDuosBand(
            row,
            site
        );

        if (duosBand !== band) {
            return;
        }

        const metrics =
            row.operationalMetrics;

        const actualDay =
            metrics?.solarGenerationDayKWh;

        const actualNight =
            metrics?.solarGenerationNightKWh;

        if (
            Number.isFinite(actualDay) &&
            Number.isFinite(actualNight)
        ) {
            actual +=
                actualDay +
                actualNight;

            hasActual = true;
        }

        const forecastDay =
            metrics?.forecastSolarGenerationDayKWh;

        const forecastNight =
            metrics?.forecastSolarGenerationNightKWh;

        if (
            Number.isFinite(forecastDay) &&
            Number.isFinite(forecastNight)
        ) {
            forecast +=
                forecastDay +
                forecastNight;

            hasForecast = true;
        }
    });

    return calculateActualForecastVariance(
        hasActual ? actual : null,
        hasForecast ? forecast : null
    );
}

// Table Section 5: Guaranteed Savings - Contractual
function calculateDisplacedElectricityDaySaving(site) {
    const rows = getFilteredRows(
        site.hourly || []
    );

    const includeExportInDisplacedElectricity =
        getSiteConfig(site.name)
            ?.supportingData
            ?.contractualTariffs
            ?.includeExportInDisplacedElectricity === true;

    const calculateSaving = (
        generationDayKWh,
        parasiticDayKWh,
        exportDayKWh,
        contractualData
    ) => {
        const baseTariffs =
            contractualData
                ?.baseTariffs;

        const indexation =
            contractualData
                ?.indexation;

        const dayTariffPencePerKWh =
            baseTariffs
                ?.importElectricityDayPencePerKWh;

        const electricityCclPencePerKWh =
            baseTariffs
                ?.electricityCclPencePerKWh;

        const values = [
            generationDayKWh,
            parasiticDayKWh,
            exportDayKWh,
            dayTariffPencePerKWh,
            electricityCclPencePerKWh,
            indexation
        ];

        if (!values.every(Number.isFinite)) {
            return null;
        }

        const displacedElectricityDayKWh =
            generationDayKWh -
            parasiticDayKWh -
            (
                includeExportInDisplacedElectricity
                    ? exportDayKWh
                    : 0
            );

        // Workbook tariff cells are:
        // base contractual value × (1 + contract-year indexation).
        const indexedDayTariffPencePerKWh =
            dayTariffPencePerKWh *
            (1 + indexation);

        const indexedElectricityCclPencePerKWh =
            electricityCclPencePerKWh *
            (1 + indexation);

        const contractualRatePencePerKWh =
            indexedDayTariffPencePerKWh +
            indexedElectricityCclPencePerKWh;

        return (
            displacedElectricityDayKWh *
            contractualRatePencePerKWh /
            100
        );
    };

    const actualSavings = rows
        .map(row => {
            const contractualData =
                getContractualTariffForDate(
                    site,
                    row.date
                );

            return calculateSaving(
                row.operationalMetrics
                    ?.chpGenerationDayKWh,
                row.operationalMetrics
                    ?.chpParasiticDayKWh,
                includeExportInDisplacedElectricity
                    ? row.operationalMetrics
                        ?.export3DayKWh
                    : 0,
                contractualData
            );
        })
        .filter(Number.isFinite);

    const forecastSavings = rows
        .map(row => {
            const contractualData =
                getContractualTariffForDate(
                    site,
                    row.date
                );

            return calculateSaving(
                row.operationalMetrics
                    ?.forecastChpGenerationDayKWh,
                row.operationalMetrics
                    ?.forecastChpParasiticDayKWh,
                0,
                contractualData
            );
        })
        .filter(Number.isFinite);

    const actual =
        actualSavings.length > 0
            ? actualSavings.reduce(
                (total, saving) =>
                    total + saving,
                0
            )
            : null;

    const forecast =
        forecastSavings.length > 0
            ? forecastSavings.reduce(
                (total, saving) =>
                    total + saving,
                0
            )
            : null;

    return calculateActualForecastVariance(
        actual,
        forecast
    );
}

function calculateDisplacedElectricityNightSaving(site) {
    const rows = getFilteredRows(
        site.hourly || []
    );

    const includeExportInDisplacedElectricity =
        getSiteConfig(site.name)
            ?.supportingData
            ?.contractualTariffs
            ?.includeExportInDisplacedElectricity === true;

    const calculateSaving = (
        generationNightKWh,
        parasiticNightKWh,
        exportNightKWh,
        contractualData
    ) => {
        const baseTariffs =
            contractualData
                ?.baseTariffs;

        const indexation =
            contractualData
                ?.indexation;

        const nightTariffPencePerKWh =
            baseTariffs
                ?.importElectricityNightPencePerKWh;

        const electricityCclPencePerKWh =
            baseTariffs
                ?.electricityCclPencePerKWh;

        const values = [
            generationNightKWh,
            parasiticNightKWh,
            exportNightKWh,
            nightTariffPencePerKWh,
            electricityCclPencePerKWh,
            indexation
        ];

        if (!values.every(Number.isFinite)) {
            return null;
        }

        const displacedElectricityNightKWh =
            generationNightKWh -
            parasiticNightKWh -
            (
                includeExportInDisplacedElectricity
                    ? exportNightKWh
                    : 0
            );

        const indexedNightTariffPencePerKWh =
            nightTariffPencePerKWh *
            (1 + indexation);

        const indexedElectricityCclPencePerKWh =
            electricityCclPencePerKWh *
            (1 + indexation);

        const contractualRatePencePerKWh =
            indexedNightTariffPencePerKWh +
            indexedElectricityCclPencePerKWh;

        return (
            displacedElectricityNightKWh *
            contractualRatePencePerKWh /
            100
        );
    };

    const actualSavings = rows
        .map(row => {
            const contractualData =
                getContractualTariffForDate(
                    site,
                    row.date
                );

            return calculateSaving(
                row.operationalMetrics
                    ?.chpGenerationNightKWh,
                row.operationalMetrics
                    ?.chpParasiticNightKWh,
                includeExportInDisplacedElectricity
                    ? row.operationalMetrics
                        ?.export3NightKWh
                    : 0,
                contractualData
            );
        })
        .filter(Number.isFinite);

    const forecastSavings = rows
        .map(row => {
            const contractualData =
                getContractualTariffForDate(
                    site,
                    row.date
                );

            return calculateSaving(
                row.operationalMetrics
                    ?.forecastChpGenerationNightKWh,
                row.operationalMetrics
                    ?.forecastChpParasiticNightKWh,
                0,
                contractualData
            );
        })
        .filter(Number.isFinite);

    const actual =
        actualSavings.length > 0
            ? actualSavings.reduce(
                (total, saving) =>
                    total + saving,
                0
            )
            : null;

    const forecast =
        forecastSavings.length > 0
            ? forecastSavings.reduce(
                (total, saving) =>
                    total + saving,
                0
            )
            : null;

    return calculateActualForecastVariance(
        actual,
        forecast
    );
}

function calculateChpSteamGuaranteedSaving(site) {
    const rows = getFilteredRows(
        site.hourly || []
    );

    const referenceBoilerEfficiency =
        getSiteConfig(site.name)
            ?.calculationFactors
            ?.referenceBoilerEfficiency;

    const calculateSaving = (
        chpSteamKWh,
        contractualData
    ) => {
        const baseTariffs =
            contractualData
                ?.baseTariffs;

        const indexation =
            contractualData
                ?.indexation;

        const gasTariffPencePerKWh =
            baseTariffs
                ?.gasPencePerKWh;

        const gasCclPencePerKWh =
            baseTariffs
                ?.gasCclPencePerKWh;

        const values = [
            chpSteamKWh,
            gasTariffPencePerKWh,
            gasCclPencePerKWh,
            indexation,
            referenceBoilerEfficiency
        ];

        if (
            !values.every(Number.isFinite) ||
            referenceBoilerEfficiency <= 0
        ) {
            return null;
        }

        const equivalentReferenceBoilerGasKWh =
            chpSteamKWh /
            referenceBoilerEfficiency;

        const indexedGasTariffPencePerKWh =
            gasTariffPencePerKWh *
            (1 + indexation);

        const indexedGasCclPencePerKWh =
            gasCclPencePerKWh *
            (1 + indexation);

        const contractualGasRatePencePerKWh =
            indexedGasTariffPencePerKWh +
            indexedGasCclPencePerKWh;

        return (
            equivalentReferenceBoilerGasKWh *
            contractualGasRatePencePerKWh /
            100
        );
    };

    const actualSavings = rows
        .map(row => {
            const contractualData =
                getContractualTariffForDate(
                    site,
                    row.date
                );

            return calculateSaving(
                row.operationalMetrics
                    ?.chpSteamKWh,
                contractualData
            );
        })
        .filter(Number.isFinite);

    const forecastSavings = rows
        .map(row => {
            const contractualData =
                getContractualTariffForDate(
                    site,
                    row.date
                );

            return calculateSaving(
                row.operationalMetrics
                    ?.forecastChpSteamKWh,
                contractualData
            );
        })
        .filter(Number.isFinite);

    const actual =
        actualSavings.length > 0
            ? actualSavings.reduce(
                (total, saving) =>
                    total + saving,
                0
            )
            : null;

    const forecast =
        forecastSavings.length > 0
            ? forecastSavings.reduce(
                (total, saving) =>
                    total + saving,
                0
            )
            : null;

    return calculateActualForecastVariance(
        actual,
        forecast
    );
}

function calculateChpLthwGuaranteedSaving(site) {
    const rows = getFilteredRows(
        site.hourly || []
    );

    const referenceBoilerEfficiency =
        getSiteConfig(site.name)
            ?.calculationFactors
            ?.referenceBoilerEfficiency;

    const calculateSaving = (
        chpLthwUtilisedKWh,
        contractualData
    ) => {
        const baseTariffs =
            contractualData
                ?.baseTariffs;

        const indexation =
            contractualData
                ?.indexation;

        const gasTariffPencePerKWh =
            baseTariffs
                ?.gasPencePerKWh;

        const gasCclPencePerKWh =
            baseTariffs
                ?.gasCclPencePerKWh;

        const values = [
            chpLthwUtilisedKWh,
            gasTariffPencePerKWh,
            gasCclPencePerKWh,
            indexation,
            referenceBoilerEfficiency
        ];

        if (
            !values.every(Number.isFinite) ||
            referenceBoilerEfficiency <= 0
        ) {
            return null;
        }

        const equivalentReferenceBoilerGasKWh =
            chpLthwUtilisedKWh /
            referenceBoilerEfficiency;

        const indexedGasTariffPencePerKWh =
            gasTariffPencePerKWh *
            (1 + indexation);

        const indexedGasCclPencePerKWh =
            gasCclPencePerKWh *
            (1 + indexation);

        const contractualGasRatePencePerKWh =
            indexedGasTariffPencePerKWh +
            indexedGasCclPencePerKWh;

        return (
            equivalentReferenceBoilerGasKWh *
            contractualGasRatePencePerKWh /
            100
        );
    };

    const actualSavings = rows
        .map(row => {
            const contractualData =
                getContractualTariffForDate(
                    site,
                    row.date
                );

            const chpLthwUtilisedKWh =
                row.operationalMetrics
                    ?.chpLthwUtilised;

            const exhaustRecoveredLthwKWh =
                row.operationalMetrics
                    ?.chpExhaustRecoveredLthwKWh;

            const actualLthwKWh =
                Number.isFinite(
                    chpLthwUtilisedKWh
                )
                    ? (
                        chpLthwUtilisedKWh +
                        (
                            Number.isFinite(
                                exhaustRecoveredLthwKWh
                            )
                                ? exhaustRecoveredLthwKWh
                                : 0
                        )
                    )
                    : null;

            return calculateSaving(
                actualLthwKWh,
                contractualData
            );
        })
        .filter(Number.isFinite);

    const forecastSavings = rows
        .map(row => {
            const contractualData =
                getContractualTariffForDate(
                    site,
                    row.date
                );

            return calculateSaving(
                row.operationalMetrics
                    ?.forecastChpLthwUtilised,
                contractualData
            );
        })
        .filter(Number.isFinite);

    const actual =
        actualSavings.length > 0
            ? actualSavings.reduce(
                (total, saving) =>
                    total + saving,
                0
            )
            : null;

    const forecast =
        forecastSavings.length > 0
            ? forecastSavings.reduce(
                (total, saving) =>
                    total + saving,
                0
            )
            : null;

    return calculateActualForecastVariance(
        actual,
        forecast
    );
}

function calculateChpGasInputCost(site) {
    const rows = getFilteredRows(
        site.hourly || []
    );

    const calculateCost = (
        chpGasKWh,
        contractualData
    ) => {
        const baseTariffs =
            contractualData
                ?.baseTariffs;

        const indexation =
            contractualData
                ?.indexation;

        const gasTariffPencePerKWh =
            baseTariffs
                ?.gasPencePerKWh;

        const values = [
            chpGasKWh,
            gasTariffPencePerKWh,
            indexation
        ];

        if (!values.every(Number.isFinite)) {
            return null;
        }

        const indexedGasTariffPencePerKWh =
            gasTariffPencePerKWh *
            (1 + indexation);

        return -(
            chpGasKWh *
            indexedGasTariffPencePerKWh /
            100
        );
    };

    const actualCosts = rows
        .map(row => {
            const contractualData =
                getContractualTariffForDate(
                    site,
                    row.date
                );

            return calculateCost(
                row.operationalMetrics
                    ?.chpGasEnergyKWh,
                contractualData
            );
        })
        .filter(Number.isFinite);

    const forecastCosts = rows
        .map(row => {
            const contractualData =
                getContractualTariffForDate(
                    site,
                    row.date
                );

            return calculateCost(
                row.operationalMetrics
                    ?.forecastChpGasEnergyKWh,
                contractualData
            );
        })
        .filter(Number.isFinite);

    const actual =
        actualCosts.length > 0
            ? actualCosts.reduce(
                (total, cost) =>
                    total + cost,
                0
            )
            : null;

    const forecast =
        forecastCosts.length > 0
            ? forecastCosts.reduce(
                (total, cost) =>
                    total + cost,
                0
            )
            : null;

    return calculateActualForecastVariance(
        actual,
        forecast
    );
}

// Positive contractual adjustment matching the source workbook.
// Reporting team to confirm why boiler-gas CCL is credited 
function calculateBoilerGasCclAdjustment(site) {
    const rows = getFilteredRows(
        site.hourly || []
    );

    const calculateAdjustment = (
        boilerGasKWh,
        contractualData
    ) => {
        const baseTariffs =
            contractualData
                ?.baseTariffs;

        const indexation =
            contractualData
                ?.indexation;

        const gasCclPencePerKWh =
            baseTariffs
                ?.gasCclPencePerKWh;

        const values = [
            boilerGasKWh,
            gasCclPencePerKWh,
            indexation
        ];

        if (!values.every(Number.isFinite)) {
            return null;
        }

        const indexedGasCclPencePerKWh =
            gasCclPencePerKWh *
            (1 + indexation);

        return (
            boilerGasKWh *
            indexedGasCclPencePerKWh /
            100
        );
    };

    const actualSavings = rows
        .map(row => {
            const contractualData =
                getContractualTariffForDate(
                    site,
                    row.date
                );

            return calculateAdjustment(
                row.operationalMetrics
                    ?.boilerGasEnergyKWh,
                contractualData
            );
        })
        .filter(Number.isFinite);

    const forecastSavings = rows
        .map(row => {
            const contractualData =
                getContractualTariffForDate(
                    site,
                    row.date
                );

            return calculateAdjustment(
                row.operationalMetrics
                    ?.forecastBoilerGasEnergyKWh,
                contractualData
            );
        })
        .filter(Number.isFinite);

    const actual =
        actualSavings.length > 0
            ? actualSavings.reduce(
                (total, saving) =>
                    total + saving,
                0
            )
            : null;

    const forecast =
        forecastSavings.length > 0
            ? forecastSavings.reduce(
                (total, saving) =>
                    total + saving,
                0
            )
            : null;

    return calculateActualForecastVariance(
        actual,
        forecast
    );
}

function calculateBoilerEfficiencyImprovementSaving(site) {
    const rows = getFilteredRows(
        site.hourly || []
    );

    const referenceBoilerEfficiency =
        getSiteConfig(site.name)
            ?.calculationFactors
            ?.referenceBoilerEfficiency;

    if (
        !Number.isFinite(
            referenceBoilerEfficiency
        ) ||
        referenceBoilerEfficiency <= 0
    ) {
        return calculateActualForecastVariance(
            null,
            null
        );
    }

    /*
     * Boiler Efficiency is an aggregate calculation.
     *
     * Rows are therefore grouped by contract year so:
     *
     * Contract Year 1 heat/gas
     * → Contract Year 1 efficiency
     * → Contract Year 1 tariff/indexation
     *
     * Contract Year 2 heat/gas
     * → Contract Year 2 efficiency
     * → Contract Year 2 tariff/indexation
     *
     * The resulting £ savings are then summed.
     */
    const rowsByContractYear =
        new Map();

    rows.forEach(row => {
        const contractualData =
            getContractualTariffForDate(
                site,
                row.date
            );

        if (!contractualData) {
            return;
        }

        const contractYear =
            contractualData.contractYear;

        if (
            !rowsByContractYear.has(
                contractYear
            )
        ) {
            rowsByContractYear.set(
                contractYear,
                {
                    rows: [],
                    contractualData
                }
            );
        }

        rowsByContractYear
            .get(contractYear)
            .rows
            .push(row);
    });

    const calculateSaving = (
        boilerHeatKWh,
        boilerGasKWh,
        contractualData
    ) => {
        const baseTariffs =
            contractualData
                ?.baseTariffs;

        const indexation =
            contractualData
                ?.indexation;

        const gasTariffPencePerKWh =
            baseTariffs
                ?.gasPencePerKWh;

        const gasCclPencePerKWh =
            baseTariffs
                ?.gasCclPencePerKWh;

        const values = [
            boilerHeatKWh,
            boilerGasKWh,
            gasTariffPencePerKWh,
            gasCclPencePerKWh,
            indexation
        ];

        if (
            !values.every(Number.isFinite) ||
            boilerGasKWh <= 0
        ) {
            return null;
        }

        const boilerEfficiency =
            boilerHeatKWh /
            boilerGasKWh;

        if (
            !Number.isFinite(
                boilerEfficiency
            ) ||
            boilerEfficiency <= 0
        ) {
            return null;
        }

        const indexedGasRatePencePerKWh =
            (
                gasTariffPencePerKWh +
                gasCclPencePerKWh
            ) *
            (1 + indexation);

        const gasSavingKWh =
            boilerHeatKWh *
            (
                1 /
                    referenceBoilerEfficiency -
                1 /
                    boilerEfficiency
            );

        return (
            gasSavingKWh *
            indexedGasRatePencePerKWh /
            100
        );
    };

    const actualSavings = [];
    const forecastSavings = [];

    rowsByContractYear.forEach(
        ({
            rows: contractYearRows,
            contractualData
        }) => {
            const actualSaving =
                calculateSaving(
                    sumOperationalMetric(
                        contractYearRows,
                        'boilerSteamKWh'
                    ),
                    sumOperationalMetric(
                        contractYearRows,
                        'boilerGasEnergyKWh'
                    ),
                    contractualData
                );

            if (
                Number.isFinite(
                    actualSaving
                )
            ) {
                actualSavings.push(
                    actualSaving
                );
            }

            const forecastSaving =
                calculateSaving(
                    sumOperationalMetric(
                        contractYearRows,
                        'forecastBoilerSteamKWh'
                    ),
                    sumOperationalMetric(
                        contractYearRows,
                        'forecastBoilerGasEnergyKWh'
                    ),
                    contractualData
                );

            if (
                Number.isFinite(
                    forecastSaving
                )
            ) {
                forecastSavings.push(
                    forecastSaving
                );
            }
        }
    );

    const actual =
        actualSavings.length > 0
            ? actualSavings.reduce(
                (total, saving) =>
                    total + saving,
                0
            )
            : null;

    const forecast =
        forecastSavings.length > 0
            ? forecastSavings.reduce(
                (total, saving) =>
                    total + saving,
                0
            )
            : null;

    return calculateActualForecastVariance(
        actual,
        forecast
    );
}

function calculateSolarPvSaving(site) {
    const rows = getFilteredRows(
        site.hourly || []
    );

    const calculateSaving = (
        solarDayKWh,
        solarNightKWh,
        contractualData
    ) => {
        const baseTariffs =
            contractualData
                ?.baseTariffs;

        const indexation =
            contractualData
                ?.indexation;

        const dayTariffPencePerKWh =
            baseTariffs
                ?.importElectricityDayPencePerKWh;

        const nightTariffPencePerKWh =
            baseTariffs
                ?.importElectricityNightPencePerKWh;

        const electricityCclPencePerKWh =
            baseTariffs
                ?.electricityCclPencePerKWh;

        const values = [
            solarDayKWh,
            solarNightKWh,
            dayTariffPencePerKWh,
            nightTariffPencePerKWh,
            electricityCclPencePerKWh,
            indexation
        ];

        if (!values.every(Number.isFinite)) {
            return null;
        }

        const indexedDayTariffPencePerKWh =
            dayTariffPencePerKWh *
            (1 + indexation);

        const indexedNightTariffPencePerKWh =
            nightTariffPencePerKWh *
            (1 + indexation);

        const indexedElectricityCclPencePerKWh =
            electricityCclPencePerKWh *
            (1 + indexation);

        const daySaving =
            solarDayKWh *
            (
                indexedDayTariffPencePerKWh +
                indexedElectricityCclPencePerKWh
            ) /
            100;

        const nightSaving =
            solarNightKWh *
            (
                indexedNightTariffPencePerKWh +
                indexedElectricityCclPencePerKWh
            ) /
            100;

        return (
            daySaving +
            nightSaving
        );
    };

    const actualSavings = rows
        .map(row => {
            const contractualData =
                getContractualTariffForDate(
                    site,
                    row.date
                );

            return calculateSaving(
                row.operationalMetrics
                    ?.solarGenerationDayKWh,
                row.operationalMetrics
                    ?.solarGenerationNightKWh,
                contractualData
            );
        })
        .filter(Number.isFinite);

    const forecastSavings = rows
        .map(row => {
            const contractualData =
                getContractualTariffForDate(
                    site,
                    row.date
                );

            return calculateSaving(
                row.operationalMetrics
                    ?.forecastSolarGenerationDayKWh,
                row.operationalMetrics
                    ?.forecastSolarGenerationNightKWh,
                contractualData
            );
        })
        .filter(Number.isFinite);

    const actual =
        actualSavings.length > 0
            ? actualSavings.reduce(
                (total, saving) =>
                    total + saving,
                0
            )
            : null;

    const forecast =
        forecastSavings.length > 0
            ? forecastSavings.reduce(
                (total, saving) =>
                    total + saving,
                0
            )
            : null;

    return calculateActualForecastVariance(
        actual,
        forecast
    );
}

function calculateHeatPumpGuaranteeAdjustment(site) {
    const rows = getFilteredRows(
        site.hourly || []
    );

    const referenceBoilerEfficiency =
        getSiteConfig(site.name)
            ?.calculationFactors
            ?.referenceBoilerEfficiency;

    if (
        !Number.isFinite(
            referenceBoilerEfficiency
        ) ||
        referenceBoilerEfficiency <= 0
    ) {
        return calculateActualForecastVariance(
            null,
            0
        );
    }

    /*
     * Heat Pump Maths is an aggregate calculation.
     *
     * Each contract-year portion is calculated
     * independently using that contract year's
     * tariff values and indexation.
     */
    const rowsByContractYear =
        new Map();

    rows.forEach(row => {
        const contractualData =
            getContractualTariffForDate(
                site,
                row.date
            );

        if (!contractualData) {
            return;
        }

        const contractYear =
            contractualData.contractYear;

        if (
            !rowsByContractYear.has(
                contractYear
            )
        ) {
            rowsByContractYear.set(
                contractYear,
                {
                    rows: [],
                    contractualData
                }
            );
        }

        rowsByContractYear
            .get(contractYear)
            .rows
            .push(row);
    });

    const calculateFinancialImpact = (
        contractYearRows,
        contractualData
    ) => {
        const generatedHeat =
            calculateHeatPumpGeneratedHeat(
                site,
                contractYearRows
            );

        const electricityDay =
            calculateHeatPumpElectricityDay(
                site,
                contractYearRows
            );

        const electricityNight =
            calculateHeatPumpElectricityNight(
                site,
                contractYearRows
            );

        const psdsHeatKWh =
            generatedHeat.forecast;

        const actualHeatKWh =
            generatedHeat.actual;

        const psdsElectricityDayKWh =
            electricityDay.forecast;

        const actualElectricityDayKWh =
            electricityDay.actual;

        const psdsElectricityNightKWh =
            electricityNight.forecast;

        const actualElectricityNightKWh =
            electricityNight.actual;

        const baseTariffs =
            contractualData
                ?.baseTariffs;

        const indexation =
            contractualData
                ?.indexation;

        const gasTariffPencePerKWh =
            baseTariffs
                ?.gasPencePerKWh;

        const gasCclPencePerKWh =
            baseTariffs
                ?.gasCclPencePerKWh;

        const dayTariffPencePerKWh =
            baseTariffs
                ?.importElectricityDayPencePerKWh;

        const nightTariffPencePerKWh =
            baseTariffs
                ?.importElectricityNightPencePerKWh;

        const electricityCclPencePerKWh =
            baseTariffs
                ?.electricityCclPencePerKWh;

        const values = [
            psdsHeatKWh,
            actualHeatKWh,
            psdsElectricityDayKWh,
            actualElectricityDayKWh,
            psdsElectricityNightKWh,
            actualElectricityNightKWh,
            gasTariffPencePerKWh,
            gasCclPencePerKWh,
            dayTariffPencePerKWh,
            nightTariffPencePerKWh,
            electricityCclPencePerKWh,
            indexation
        ];

        if (
            !values.every(Number.isFinite) ||
            psdsHeatKWh <= 0
        ) {
            return null;
        }

        const indexedGasTariffPencePerKWh =
            gasTariffPencePerKWh *
            (1 + indexation);

        const indexedGasCclPencePerKWh =
            gasCclPencePerKWh *
            (1 + indexation);

        const indexedDayTariffPencePerKWh =
            dayTariffPencePerKWh *
            (1 + indexation);

        const indexedNightTariffPencePerKWh =
            nightTariffPencePerKWh *
            (1 + indexation);

        const indexedElectricityCclPencePerKWh =
            electricityCclPencePerKWh *
            (1 + indexation);

        // Heat Pump Maths E6
        const rebaselinedHeatKWh =
            Math.min(
                actualHeatKWh,
                psdsHeatKWh
            );

        // Heat Pump Maths F6
        const heatVarianceKWh =
            Math.max(
                actualHeatKWh -
                    psdsHeatKWh,
                0
            );

        // Heat Pump Maths E7
        const rebaselinedElectricityDayKWh =
            rebaselinedHeatKWh *
            (
                psdsElectricityDayKWh /
                psdsHeatKWh
            );

        // Heat Pump Maths E8
        const rebaselinedElectricityNightKWh =
            rebaselinedHeatKWh *
            (
                psdsElectricityNightKWh /
                psdsHeatKWh
            );

        // Heat Pump Maths F7
        const electricityDayVarianceKWh =
            rebaselinedElectricityDayKWh -
            actualElectricityDayKWh;

        // Heat Pump Maths F8
        const electricityNightVarianceKWh =
            rebaselinedElectricityNightKWh -
            actualElectricityNightKWh;

        const heatFinancialImpact =
            (
                heatVarianceKWh /
                referenceBoilerEfficiency
            ) *
            (
                indexedGasTariffPencePerKWh +
                indexedGasCclPencePerKWh
            ) /
            100;

        const dayElectricityFinancialImpact =
            electricityDayVarianceKWh *
            (
                indexedDayTariffPencePerKWh +
                indexedElectricityCclPencePerKWh
            ) /
            100;

        const nightElectricityFinancialImpact =
            electricityNightVarianceKWh *
            (
                indexedNightTariffPencePerKWh +
                indexedElectricityCclPencePerKWh
            ) /
            100;

        return (
            heatFinancialImpact +
            dayElectricityFinancialImpact +
            nightElectricityFinancialImpact
        );
    };

    const actualSavings = [];

    rowsByContractYear.forEach(
        ({
            rows: contractYearRows,
            contractualData
        }) => {
            const saving =
                calculateFinancialImpact(
                    contractYearRows,
                    contractualData
                );

            if (Number.isFinite(saving)) {
                actualSavings.push(saving);
            }
        }
    );

    const actual =
        actualSavings.length > 0
            ? actualSavings.reduce(
                (total, saving) =>
                    total + saving,
                0
            )
            : null;

    // Workbook Forecast = £0.
    const forecast = 0;

    return calculateActualForecastVariance(
        actual,
        forecast
    );
}

// Net savings - Cheltenham uses this
function calculateNetCarbonGuaranteedSaving(site) {
    const rows = getFilteredRows(
        site.hourly || []
    );

    const rowsByContractYear =
        new Map();

    rows.forEach(row => {
        const contractualData =
            getContractualTariffForDate(
                site,
                row.date
            );

        if (!contractualData) {
            return;
        }

        const contractYear =
            contractualData.contractYear;

        if (
            !rowsByContractYear.has(
                contractYear
            )
        ) {
            rowsByContractYear.set(
                contractYear,
                {
                    rows: [],
                    contractualData
                }
            );
        }

        rowsByContractYear
            .get(contractYear)
            .rows
            .push(row);
    });

    const calculateValue = (
        carbonSavingTonnes,
        contractualData
    ) => {
        const baseValuePerTonne =
            contractualData
                ?.baseTariffs
                ?.carbonSavingsBaseValuePerTonne;

        const indexation =
            contractualData
                ?.indexation;

        const values = [
            carbonSavingTonnes,
            baseValuePerTonne,
            indexation
        ];

        if (!values.every(Number.isFinite)) {
            return null;
        }

        const indexedValuePerTonne =
            baseValuePerTonne *
            (1 + indexation);

        return (
            carbonSavingTonnes *
            indexedValuePerTonne
        );
    };

    const actualSavings = [];
    const forecastSavings = [];

    rowsByContractYear.forEach(
        ({
            rows: contractYearRows,
            contractualData
        }) => {
            /*
             * Re-use the existing Net Carbon calculation,
             * but give it only this contract year's rows.
             */
            const contractYearSite = {
                ...site,
                hourly: contractYearRows
            };

            const netCarbonSaving =
                calculateNetCarbonSaving(
                    contractYearSite
                );

            const actualSaving =
                calculateValue(
                    netCarbonSaving.actual,
                    contractualData
                );

            if (
                Number.isFinite(
                    actualSaving
                )
            ) {
                actualSavings.push(
                    actualSaving
                );
            }

            const forecastSaving =
                calculateValue(
                    netCarbonSaving.forecast,
                    contractualData
                );

            if (
                Number.isFinite(
                    forecastSaving
                )
            ) {
                forecastSavings.push(
                    forecastSaving
                );
            }
        }
    );

    const actual =
        actualSavings.length > 0
            ? actualSavings.reduce(
                (total, saving) =>
                    total + saving,
                0
            )
            : null;

    const forecast =
        forecastSavings.length > 0
            ? forecastSavings.reduce(
                (total, saving) =>
                    total + saving,
                0
            )
            : null;

    return calculateActualForecastVariance(
        actual,
        forecast
    );
}

// Heat pump carbon saving - Christie and Northwick use this
function calculateHeatPumpCarbonGuaranteedSaving(site) {
    const rows = getFilteredRows(
        site.hourly || []
    );

    const siteConfig =
        getSiteConfig(site.name);

    const referenceBoilerEfficiency =
        siteConfig
            ?.calculationFactors
            ?.referenceBoilerEfficiency;

    const gasCarbonFactor =
        site.metrics
            ?.carbonFactorGas ?? null;

    const electricityCarbonFactor =
        site.metrics
            ?.carbonFactorElec ?? null;

    if (
        !Number.isFinite(
            referenceBoilerEfficiency
        ) ||
        referenceBoilerEfficiency <= 0 ||
        !Number.isFinite(
            gasCarbonFactor
        ) ||
        !Number.isFinite(
            electricityCarbonFactor
        )
    ) {
        return calculateActualForecastVariance(
            null,
            0
        );
    }

    /*
     * Heat Pump Carbon is aggregate.
     *
     * Each contract year's Heat Pump carbon is therefore
     * calculated separately and valued using that
     * contract year's indexation.
     */
    const rowsByContractYear =
        new Map();

    rows.forEach(row => {
        const contractualData =
            getContractualTariffForDate(
                site,
                row.date
            );

        if (!contractualData) {
            return;
        }

        const contractYear =
            contractualData.contractYear;

        if (
            !rowsByContractYear.has(
                contractYear
            )
        ) {
            rowsByContractYear.set(
                contractYear,
                {
                    rows: [],
                    contractualData
                }
            );
        }

        rowsByContractYear
            .get(contractYear)
            .rows
            .push(row);
    });

    const calculateValue = (
        contractYearRows,
        contractualData
    ) => {
        const actualHeatKWh =
            sumOperationalMetric(
                contractYearRows,
                'heatPumpGeneratedHeatKWh'
            );

        const forecastHeatKWh =
            sumOperationalMetric(
                contractYearRows,
                'forecastHeatPumpGeneratedHeatKWh'
            );

        const actualElectricityDayKWh =
            sumOperationalMetric(
                contractYearRows,
                'heatPumpElectricityDayKWh'
            );

        const forecastElectricityDayKWh =
            sumOperationalMetric(
                contractYearRows,
                'forecastHeatPumpElectricityDayKWh'
            );

        const actualElectricityNightKWh =
            sumOperationalMetric(
                contractYearRows,
                'heatPumpElectricityNightKWh'
            );

        const forecastElectricityNightKWh =
            sumOperationalMetric(
                contractYearRows,
                'forecastHeatPumpElectricityNightKWh'
            );

        const baseValuePerTonne =
            contractualData
                ?.baseTariffs
                ?.carbonSavingsBaseValuePerTonne;

        const indexation =
            contractualData
                ?.indexation;

        const values = [
            actualHeatKWh,
            forecastHeatKWh,
            actualElectricityDayKWh,
            forecastElectricityDayKWh,
            actualElectricityNightKWh,
            forecastElectricityNightKWh,
            baseValuePerTonne,
            indexation
        ];

        if (!values.every(Number.isFinite)) {
            return null;
        }

        const heatDifferenceKWh =
            actualHeatKWh -
            forecastHeatKWh;

        const electricityDifferenceKWh =
            (
                actualElectricityDayKWh +
                actualElectricityNightKWh
            ) -
            (
                forecastElectricityDayKWh +
                forecastElectricityNightKWh
            );

        const carbonSavingTonnes =
            (
                (
                    heatDifferenceKWh /
                    referenceBoilerEfficiency
                ) *
                gasCarbonFactor -
                (
                    electricityDifferenceKWh *
                    electricityCarbonFactor
                )
            ) /
            1000;

        const indexedValuePerTonne =
            baseValuePerTonne *
            (1 + indexation);

        return (
            carbonSavingTonnes *
            indexedValuePerTonne
        );
    };

    const actualSavings = [];

    rowsByContractYear.forEach(
        ({
            rows: contractYearRows,
            contractualData
        }) => {
            const saving =
                calculateValue(
                    contractYearRows,
                    contractualData
                );

            if (Number.isFinite(saving)) {
                actualSavings.push(
                    saving
                );
            }
        }
    );

    const actual =
        actualSavings.length > 0
            ? actualSavings.reduce(
                (total, saving) =>
                    total + saving,
                0
            )
            : null;

    // Workbook Forecast = £0.
    const forecast = 0;

    return calculateActualForecastVariance(
        actual,
        forecast
    );
}

function calculateDuosGuaranteedSaving(site) {
    const rows = getFilteredRows(
        site.hourly || []
    );

    const calculateSaving = (
        row,
        actualOrForecast
    ) => {
        const duosBand =
            getDuosBand(
                row,
                site
            );

        if (!duosBand) {
            return null;
        }

        const contractualData =
            getContractualTariffForDate(
                site,
                row.date
            );

        const baseTariffs =
            contractualData
                ?.baseTariffs;

        const indexation =
            contractualData
                ?.indexation;

        const rateByBand = {
            red:
                baseTariffs
                    ?.duosRedBasePencePerKWh,

            amber:
                baseTariffs
                    ?.duosAmberBasePencePerKWh,

            green:
                baseTariffs
                    ?.duosGreenBasePencePerKWh
        };

        const baseRatePencePerKWh =
            rateByBand[duosBand];

        if (
            !Number.isFinite(
                baseRatePencePerKWh
            ) ||
            !Number.isFinite(indexation)
        ) {
            return null;
        }

        const metrics =
            row.operationalMetrics;

        let generationDayKWh;
        let generationNightKWh;
        let exportDayKWh;
        let exportNightKWh;
        let parasiticDayKWh;
        let parasiticNightKWh;

        if (actualOrForecast === 'actual') {
            generationDayKWh =
                metrics
                    ?.chpGenerationDayKWh;

            generationNightKWh =
                metrics
                    ?.chpGenerationNightKWh;

            exportDayKWh =
                metrics
                    ?.exportElectricityDayKWh;

            exportNightKWh =
                metrics
                    ?.exportElectricityNightKWh;

            parasiticDayKWh =
                metrics
                    ?.chpParasiticDayKWh;

            parasiticNightKWh =
                metrics
                    ?.chpParasiticNightKWh;
        } else {
            generationDayKWh =
                metrics
                    ?.forecastChpGenerationDayKWh;

            generationNightKWh =
                metrics
                    ?.forecastChpGenerationNightKWh;

            exportDayKWh =
                metrics
                    ?.forecastExportElectricityDayKWh;

            exportNightKWh =
                metrics
                    ?.forecastExportElectricityNightKWh;

            parasiticDayKWh =
                metrics
                    ?.forecastChpParasiticDayKWh;

            parasiticNightKWh =
                metrics
                    ?.forecastChpParasiticNightKWh;
        }

        const values = [
            generationDayKWh,
            generationNightKWh,
            exportDayKWh,
            exportNightKWh,
            parasiticDayKWh,
            parasiticNightKWh
        ];

        if (!values.every(Number.isFinite)) {
            return null;
        }

        const duosKWh =
            generationDayKWh +
            generationNightKWh -
            exportDayKWh -
            exportNightKWh -
            parasiticDayKWh -
            parasiticNightKWh;

        const indexedRatePencePerKWh =
            baseRatePencePerKWh *
            (1 + indexation);

        return (
            duosKWh *
            indexedRatePencePerKWh /
            100
        );
    };

    const actualSavings = rows
        .map(row =>
            calculateSaving(
                row,
                'actual'
            )
        )
        .filter(Number.isFinite);

    const forecastSavings = rows
        .map(row =>
            calculateSaving(
                row,
                'forecast'
            )
        )
        .filter(Number.isFinite);

    const actual =
        actualSavings.length > 0
            ? actualSavings.reduce(
                (total, saving) =>
                    total + saving,
                0
            )
            : null;

    const forecast =
        forecastSavings.length > 0
            ? forecastSavings.reduce(
                (total, saving) =>
                    total + saving,
                0
            )
            : null;

    return calculateActualForecastVariance(
        actual,
        forecast
    );
}

// if site has solar...
function calculateSolarDuosGuaranteedSaving(site) {
    const rows = getFilteredRows(
        site.hourly || []
    );

    const calculateSaving = (
        row,
        actualOrForecast
    ) => {
        const duosBand =
            getDuosBand(
                row,
                site
            );

        if (!duosBand) {
            return null;
        }

        const contractualData =
            getContractualTariffForDate(
                site,
                row.date
            );

        const baseTariffs =
            contractualData
                ?.baseTariffs;

        const indexation =
            contractualData
                ?.indexation;

        const rateByBand = {
            red:
                baseTariffs
                    ?.duosRedBasePencePerKWh,

            amber:
                baseTariffs
                    ?.duosAmberBasePencePerKWh,

            green:
                baseTariffs
                    ?.duosGreenBasePencePerKWh
        };

        const baseRatePencePerKWh =
            rateByBand[duosBand];

        if (
            !Number.isFinite(
                baseRatePencePerKWh
            ) ||
            !Number.isFinite(indexation)
        ) {
            return null;
        }

        const metrics =
            row.operationalMetrics;

        let solarDayKWh;
        let solarNightKWh;

        if (actualOrForecast === 'actual') {
            solarDayKWh =
                metrics
                    ?.solarGenerationDayKWh;

            solarNightKWh =
                metrics
                    ?.solarGenerationNightKWh;
        } else {
            solarDayKWh =
                metrics
                    ?.forecastSolarGenerationDayKWh;

            solarNightKWh =
                metrics
                    ?.forecastSolarGenerationNightKWh;
        }

        const values = [
            solarDayKWh,
            solarNightKWh
        ];

        if (!values.every(Number.isFinite)) {
            return null;
        }

        const solarKWh =
            solarDayKWh +
            solarNightKWh;

        const indexedRatePencePerKWh =
            baseRatePencePerKWh *
            (1 + indexation);

        return (
            solarKWh *
            indexedRatePencePerKWh /
            100
        );
    };

    const actualSavings = rows
        .map(row =>
            calculateSaving(
                row,
                'actual'
            )
        )
        .filter(Number.isFinite);

    const forecastSavings = rows
        .map(row =>
            calculateSaving(
                row,
                'forecast'
            )
        )
        .filter(Number.isFinite);

    const actual =
        actualSavings.length > 0
            ? actualSavings.reduce(
                (total, saving) =>
                    total + saving,
                0
            )
            : null;

    const forecast =
        forecastSavings.length > 0
            ? forecastSavings.reduce(
                (total, saving) =>
                    total + saving,
                0
            )
            : null;

    return calculateActualForecastVariance(
        actual,
        forecast
    );
}

function calculateEcmsDuosSaving(site) {
    const rows = getFilteredRows(
        site.hourly || []
    );

    const demandSideSavings =
        getSiteConfig(site.name)
            ?.supportingData
            ?.demandSideSavings;

    const redKWh =
        demandSideSavings
            ?.ecmsAnnualDuosRedKWh;

    const amberKWh =
        demandSideSavings
            ?.ecmsAnnualDuosAmberKWh;

    const greenKWh =
        demandSideSavings
            ?.ecmsAnnualDuosGreenKWh;

    const annualValues = [
        redKWh,
        amberKWh,
        greenKWh
    ];

    if (!annualValues.every(Number.isFinite)) {
        return null;
    }

    const rowsByContractYear =
        new Map();

    rows.forEach(row => {
        const contractYear =
            getContractYearForDate(
                site,
                row.date
            );

        const contractualData =
            getContractualTariffForDate(
                site,
                row.date
            );

        if (
            !contractYear ||
            !contractualData
        ) {
            return;
        }

        if (
            !rowsByContractYear.has(
                contractYear.number
            )
        ) {
            rowsByContractYear.set(
                contractYear.number,
                {
                    rows: [],
                    contractualData,
                    contractYear
                }
            );
        }

        rowsByContractYear
            .get(contractYear.number)
            .rows
            .push(row);
    });

    const savings = [];

    rowsByContractYear.forEach(
        ({
            rows: contractYearRows,
            contractualData,
            contractYear
        }) => {
            const baseTariffs =
                contractualData
                    ?.baseTariffs;

            const indexation =
                contractualData
                    ?.indexation;

            const redRate =
                baseTariffs
                    ?.duosRedBasePencePerKWh;

            const amberRate =
                baseTariffs
                    ?.duosAmberBasePencePerKWh;

            const greenRate =
                baseTariffs
                    ?.duosGreenBasePencePerKWh;

            const values = [
                redRate,
                amberRate,
                greenRate,
                indexation
            ];

            if (!values.every(Number.isFinite)) {
                return;
            }

            const indexedRedRate =
                redRate *
                (1 + indexation);

            const indexedAmberRate =
                amberRate *
                (1 + indexation);

            const indexedGreenRate =
                greenRate *
                (1 + indexation);

            const annualEcmsDuosValue =
                redKWh *
                    indexedRedRate /
                    100 +
                amberKWh *
                    indexedAmberRate /
                    100 +
                greenKWh *
                    indexedGreenRate /
                    100;

            const forecastRunHours =
                sumOperationalMetric(
                    contractYearRows,
                    'forecastChpRunHours'
                );

            const potentialRunHours =
                sumOperationalMetric(
                    contractYearRows,
                    'potentialChpRunHours'
                );

            if (
                !Number.isFinite(
                    forecastRunHours
                ) ||
                !Number.isFinite(
                    potentialRunHours
                )
            ) {
                return;
            }

            /*
             * Workbook:
             *
             * forecast planned downtime
             * =
             * potential run hours
             * -
             * forecast run hours
             */
            const forecastPlannedDowntimeHours =
                Math.max(
                    0,
                    potentialRunHours -
                    forecastRunHours
                );

            const eligibleHours =
                forecastRunHours +
                forecastPlannedDowntimeHours;

            const startUtc =
                Date.UTC(
                    contractYear.start
                        .getFullYear(),
                    contractYear.start
                        .getMonth(),
                    contractYear.start
                        .getDate()
                );

            const endExclusive =
                new Date(
                    contractYear.end
                );

            endExclusive.setDate(
                endExclusive.getDate() + 1
            );

            const endUtc =
                Date.UTC(
                    endExclusive.getFullYear(),
                    endExclusive.getMonth(),
                    endExclusive.getDate()
                );

            const contractPeriodHours =
                (
                    endUtc -
                    startUtc
                ) /
                (1000 * 60 * 60);

            if (
                !Number.isFinite(
                    contractPeriodHours
                ) ||
                contractPeriodHours <= 0
            ) {
                return;
            }

            const saving =
                annualEcmsDuosValue *
                (
                    eligibleHours /
                    contractPeriodHours
                );

            if (Number.isFinite(saving)) {
                savings.push(saving);
            }
        }
    );

    return savings.length > 0
        ? savings.reduce(
            (total, saving) =>
                total + saving,
            0
        )
        : null;
}

// Cheltenham uses this to calculate guaranteed savings based on
// reduced thermal demand - lots of formulas used for this in workbook
function calculateExpectedChpGenerationForRow(
    site,
    {
        chpRunning,
        modelledDemandExceedsActual,
        actualChpGenerationKWh,
        modelledElectricalDemandKWh,
        chpParasiticDayKWh,
        chpParasiticNightKWh
    }
) {
    const maxGenerationKWhPerPeriod =
        getSiteConfig(site.name)
            ?.calculationFactors
            ?.reducedDemandMaxChpGenerationKWhPerPeriod;

    const values = [
        chpRunning,
        modelledDemandExceedsActual,
        actualChpGenerationKWh,
        modelledElectricalDemandKWh,
        chpParasiticDayKWh,
        chpParasiticNightKWh,
        maxGenerationKWhPerPeriod
    ];

    if (!values.every(Number.isFinite)) {
        return null;
    }

    if (chpRunning < 1) {
        return actualChpGenerationKWh;
    }

    if (modelledDemandExceedsActual > 0) {
        return Math.min(
            modelledElectricalDemandKWh -
                chpParasiticDayKWh -
                chpParasiticNightKWh,
            maxGenerationKWhPerPeriod
        );
    }

    return modelledElectricalDemandKWh;
}

function calculateDemandSavingsCostForRow(
    demandModel
) {
    if (!demandModel) {
        return null;
    }

    const {
        generatedElectricityDayValue,
        generatedElectricityNightValue,
        steamShortfall,
        lthwShortfall,
        gasSavings,
        boilerEfficiencyShortfall,
        carbonSavingsShortfall,
        duosShortfall,
        boilerCclAdjustment
    } = demandModel;

    const values = [
        generatedElectricityDayValue,
        generatedElectricityNightValue,
        steamShortfall,
        lthwShortfall,
        gasSavings,
        boilerEfficiencyShortfall,
        carbonSavingsShortfall,
        duosShortfall,
        boilerCclAdjustment
    ];

    if (!values.every(Number.isFinite)) {
        return null;
    }

    /*
     * Matches workbook column DJ:
     *
     * CJ + CK + CN + CQ
     * - CT - DB
     * + DE + DI + CY
     */
    return (
        generatedElectricityDayValue +
        generatedElectricityNightValue +
        steamShortfall +
        lthwShortfall -
        gasSavings -
        boilerEfficiencyShortfall +
        carbonSavingsShortfall +
        duosShortfall +
        boilerCclAdjustment
    );
}

function calculateDemandModelMetricsForRow(
    site,
    row,
    modelledElectricalDemandKWh,
    modelledSteamDemandKWh,
    modelData,
    ytdChpElectricalEfficiency,
    ytdBoilerEfficiency
) {
    const metrics =
        row?.operationalMetrics;

    if (!metrics) {
        return null;
    }

    const contractualData =
        getContractualTariffForDate(
            site,
            row.date
        );

    if (!contractualData) {
        return null;
    }

    const contractualTariffs =
        contractualData.baseTariffs;

    const indexation =
        contractualData.indexation;

    const indexationMultiplier =
    1 + indexation;

    const gasTariffPencePerKWh =
        Number.isFinite(
            contractualTariffs
                ?.gasPencePerKWh
        )
            ? contractualTariffs
                .gasPencePerKWh *
                indexationMultiplier
            : null;

    const gasCclPencePerKWh =
        Number.isFinite(
            contractualTariffs
                ?.gasCclPencePerKWh
        )
            ? contractualTariffs
                .gasCclPencePerKWh *
                indexationMultiplier
            : null;

    const dayElectricityTariffPencePerKWh =
        Number.isFinite(
            contractualTariffs
                ?.importElectricityDayPencePerKWh
        )
            ? contractualTariffs
                .importElectricityDayPencePerKWh *
                indexationMultiplier
            : null;

    const nightElectricityTariffPencePerKWh =
        Number.isFinite(
            contractualTariffs
                ?.importElectricityNightPencePerKWh
        )
            ? contractualTariffs
                .importElectricityNightPencePerKWh *
                indexationMultiplier
            : null;

    const electricityCclPencePerKWh =
        Number.isFinite(
            contractualTariffs
                ?.electricityCclPencePerKWh
        )
            ? contractualTariffs
                .electricityCclPencePerKWh *
                indexationMultiplier
            : null;

    const redDuosRatePencePerKWh =
        Number.isFinite(
            contractualTariffs
                ?.duosRedBasePencePerKWh
        )
            ? contractualTariffs
                .duosRedBasePencePerKWh *
                indexationMultiplier
            : null;

    const amberDuosRatePencePerKWh =
        Number.isFinite(
            contractualTariffs
                ?.duosAmberBasePencePerKWh
        )
            ? contractualTariffs
                .duosAmberBasePencePerKWh *
                indexationMultiplier
            : null;

    const greenDuosRatePencePerKWh =
        Number.isFinite(
            contractualTariffs
                ?.duosGreenBasePencePerKWh
        )
            ? contractualTariffs
                .duosGreenBasePencePerKWh *
                indexationMultiplier
            : null;

    const [hour, minute] =
        String(row.time || '')
            .split(':')
            .map(Number);

    if (
        !Number.isInteger(hour) ||
        !Number.isInteger(minute) ||
        ![0, 30].includes(minute)
    ) {
        return null;
    }

    const xAxisValue =
        hour === 0 && minute === 0
            ? 48
            : hour * 2 + minute / 30;

    const {
        chpGenerationDayKWh,
        chpGenerationNightKWh,
        importElectricityDayKWh,
        importElectricityNightKWh,
        chpParasiticDayKWh,
        chpParasiticNightKWh,
        chpGasEnergyKWh
    } = metrics;

    const actualDemandValues = [
        chpGenerationDayKWh,
        chpGenerationNightKWh,
        importElectricityDayKWh,
        importElectricityNightKWh,
        chpParasiticDayKWh,
        chpParasiticNightKWh
    ];

    if (
        !actualDemandValues.every(
            Number.isFinite
        ) ||
        !Number.isFinite(
            modelledElectricalDemandKWh
        )
    ) {
        return null;
    }

    /*
     * Workbook CD:
     * F + G + T + U - Q - R
     */
    const actualElectricalDemandKWh =
        chpGenerationDayKWh +
        chpGenerationNightKWh +
        importElectricityDayKWh +
        importElectricityNightKWh -
        chpParasiticDayKWh -
        chpParasiticNightKWh;

    /*
     * Workbook CG:
     * IF(CE > CD, 1, 0)
     */
    const modelledDemandExceedsActual =
        modelledElectricalDemandKWh >
        actualElectricalDemandKWh
            ? 1
            : 0;

    /*
     * Workbook CF:
     * IF(L > 60, 1, 0)
     */
    const chpRunning =
        Number.isFinite(chpGasEnergyKWh)
            ? (
                chpGasEnergyKWh > 60
                    ? 1
                    : 0
            )
            : null;

    const actualChpGenerationKWh =
        chpGenerationDayKWh +
        chpGenerationNightKWh;

    /*
     * Workbook CI:
     * What CHP electricity generation should have been.
     */
    const expectedChpGenerationKWh =
        calculateExpectedChpGenerationForRow(
            site,
            {
                chpRunning,
                modelledDemandExceedsActual,
                actualChpGenerationKWh,
                modelledElectricalDemandKWh,
                chpParasiticDayKWh,
                chpParasiticNightKWh
            }
        );

    if (
        !Number.isFinite(chpRunning) ||
        !Number.isFinite(
            expectedChpGenerationKWh
        )
    ) {
        return null;
    }

    const actualChpSteamKWh =
        metrics.chpSteamKWh;

    const actualUtilisedLthwKWh =
        metrics.chpLthwUtilised;

    if (
        !Number.isFinite(actualChpSteamKWh) ||
        !Number.isFinite(actualUtilisedLthwKWh)
    ) {
        return null;
    }

    /*
     * The workbook uses the Data from Model lookup only
     * when modelled electrical demand exceeds actual demand.
     */
    const modelLookup =
        modelledDemandExceedsActual > 0
            ? lookupReducedDemandModel(
                modelData,
                expectedChpGenerationKWh
            )
            : null;

    /*
     * Workbook CL:
     * Modelled CHP steam.
     */
    const modelledChpSteamKWh =
        modelledDemandExceedsActual > 0
            ? modelLookup?.chpSteamKWh
            : actualChpSteamKWh;

    /*
     * Workbook CO:
     * Modelled utilised CHP LTHW.
     */
    const modelledUtilisedLthwKWh =
        modelledDemandExceedsActual > 0
            ? modelLookup?.utilisedLthwKWh
            : actualUtilisedLthwKWh;

    if (
        !Number.isFinite(modelledChpSteamKWh) ||
        !Number.isFinite(
            modelledUtilisedLthwKWh
        )
    ) {
        return null;
    }

    /*
     * Workbook CS:
     * Actual CHP gas.
     */
    const actualChpGasKWh =
        metrics.chpGasEnergyKWh;

    if (
        !Number.isFinite(actualChpGasKWh) ||
        !Number.isFinite(
            ytdChpElectricalEfficiency
        ) ||
        ytdChpElectricalEfficiency <= 0
    ) {
        return null;
    }

    /*
     * Workbook CR:
     * Expected CHP generation divided by
     * contract-YTD CHP electrical efficiency.
     */
    const modelledChpGasKWh =
        expectedChpGenerationKWh /
        ytdChpElectricalEfficiency;

    if (!Number.isFinite(gasTariffPencePerKWh)) {
        return null;
    }

    /*
    * Workbook CT:
    *
    * = (CR - CS) * contractual gas tariff / 100
    *
    * CR = modelled CHP gas
    * CS = actual CHP gas
    */
    const gasSavings =
        (
            modelledChpGasKWh -
            actualChpGasKWh
        ) *
        gasTariffPencePerKWh /
        100;

    const siteConfig =
        getSiteConfig(site.name);

    const referenceBoilerEfficiency =
        siteConfig
            ?.calculationFactors
            ?.referenceBoilerEfficiency;

    if (
        !Number.isFinite(referenceBoilerEfficiency) ||
        referenceBoilerEfficiency <= 0 ||
        !Number.isFinite(gasCclPencePerKWh)
    ) {
        return null;
    }

    const contractualGasRatePencePerKWh =
        gasTariffPencePerKWh +
        gasCclPencePerKWh;

    const steamShortfall =
        (
            (
                modelledChpSteamKWh -
                actualChpSteamKWh
            ) /
            referenceBoilerEfficiency
        ) *
        contractualGasRatePencePerKWh /
        100;

    const lthwShortfall =
        (
            (
                modelledUtilisedLthwKWh -
                actualUtilisedLthwKWh
            ) /
            referenceBoilerEfficiency
        ) *
        contractualGasRatePencePerKWh /
        100;

    if (
        !Number.isFinite(
            dayElectricityTariffPencePerKWh
        ) ||
        !Number.isFinite(
            nightElectricityTariffPencePerKWh
        ) ||
        !Number.isFinite(
            electricityCclPencePerKWh
        )
    ) {
        return null;
    }

    const generationShortfallKWh =
        expectedChpGenerationKWh -
        actualChpGenerationKWh;

    /*
    * Workbook CJ:
    * Day value where X Axis Value > 14.
    */
    const generatedElectricityDayValue =
        xAxisValue > 14
            ? (
                generationShortfallKWh *
                (
                    dayElectricityTariffPencePerKWh +
                    electricityCclPencePerKWh
                ) /
                100
            )
            : 0;

    /*
    * Workbook CK:
    * Night value where X Axis Value < 15.
    */
    const generatedElectricityNightValue =
        xAxisValue < 15
            ? (
                generationShortfallKWh *
                (
                    nightElectricityTariffPencePerKWh +
                    electricityCclPencePerKWh
                ) /
                100
            )
        : 0;

    const actualBoilerSteamKWh =
        metrics.boilerSteamKWh;

    if (
        !Number.isFinite(actualBoilerSteamKWh) ||
        !Number.isFinite(modelledSteamDemandKWh) ||
        !Number.isFinite(ytdBoilerEfficiency) ||
        ytdBoilerEfficiency <= 0
    ) {
        return null;
    }

    /*
    * Workbook CX:
    * Actual boiler steam.
    *
    * This is already calculated by the telemetry parser.
    */
    const actualBoilerSteamForModelKWh =
        actualBoilerSteamKWh;

    /*
    * Workbook CW:
    *
    * Modelled boiler steam =
    * modelled total steam demand
    * minus actual CHP steam.
    *
    * The workbook deliberately subtracts actual CHP steam,
    * not modelled CHP steam.
    */
    const modelledBoilerSteamKWh = modelledSteamDemandKWh -
        actualChpSteamKWh;

    /*
    * Workbook CY:
    *
    * Boiler CCL adjustment based on the difference
    * between modelled and actual boiler steam.
    *
    * Convert each steam output to its equivalent
    * boiler gas using the contract-YTD boiler efficiency,
    * then apply the contractual gas CCL rate.
    */
    const boilerCclAdjustment =
        (
            (
                modelledBoilerSteamKWh /
                ytdBoilerEfficiency
            ) -
            (
                actualBoilerSteamForModelKWh /
                ytdBoilerEfficiency
            )
        ) *
        gasCclPencePerKWh /
        100;

    // Workbook CZ:
    // Boiler-efficiency shortfall calculated using modelled boiler steam.
    const modelledBoilerEfficiencyShortfall =
        (
            (
                modelledBoilerSteamKWh /
                referenceBoilerEfficiency
            ) -
            (
                modelledBoilerSteamKWh /
                ytdBoilerEfficiency
            )
        ) *
        contractualGasRatePencePerKWh /
        100;

    // Workbook DA:
    // Boiler-efficiency shortfall calculated using actual boiler steam.
    const actualBoilerEfficiencyShortfall =
        (
            (
                actualBoilerSteamForModelKWh /
                referenceBoilerEfficiency
            ) -
            (
                actualBoilerSteamForModelKWh /
                ytdBoilerEfficiency
            )
        ) *
        contractualGasRatePencePerKWh /
        100;

    // Workbook DB:
    // Difference between the actual and modelled shortfalls.
    const boilerEfficiencyShortfall =
        actualBoilerEfficiencyShortfall -
        modelledBoilerEfficiencyShortfall;

    const electricityCarbonFactor =
        site.metrics?.carbonFactorElec;

    const gasCarbonFactor =
        site.metrics?.carbonFactorGas;

    if (
        !Number.isFinite(electricityCarbonFactor) ||
        !Number.isFinite(gasCarbonFactor)
    ) {
        return null;
    }

    /*
    * Workbook DC:
    * Modelled carbon saving.
    */
    const modelledCarbonSaving =
        (
            (
                expectedChpGenerationKWh -
                chpParasiticDayKWh -
                chpParasiticNightKWh
            ) *
            electricityCarbonFactor /
            1000
        ) +
        (
            (
                modelledChpSteamKWh +
                modelledUtilisedLthwKWh
            ) /
            referenceBoilerEfficiency *
            gasCarbonFactor /
            1000
        ) -
        (
            modelledChpGasKWh *
            gasCarbonFactor /
            1000
        ) +
        (
            (
                modelledBoilerSteamKWh /
                referenceBoilerEfficiency -
                modelledBoilerSteamKWh /
                ytdBoilerEfficiency
            ) *
            gasCarbonFactor /
            1000
        );

    /*
    * Workbook DD:
    * Actual carbon saving.
    */
    const actualCarbonSaving =
        (
            (
                actualChpGenerationKWh -
                chpParasiticDayKWh -
                chpParasiticNightKWh
            ) *
            electricityCarbonFactor /
            1000
        ) +
        (
            (
                actualChpSteamKWh +
                actualUtilisedLthwKWh
            ) /
            referenceBoilerEfficiency *
            gasCarbonFactor /
            1000
        ) -
        (
            actualChpGasKWh *
            gasCarbonFactor /
            1000
        ) +
        (
            (
                actualBoilerSteamForModelKWh /
                referenceBoilerEfficiency -
                actualBoilerSteamForModelKWh /
                ytdBoilerEfficiency
            ) *
            gasCarbonFactor /
            1000
        );

    const carbonSavingsBaseValuePerTonne =
        contractualTariffs
            ?.carbonSavingsBaseValuePerTonne;

    /*
    * Workbook DE:
    * (modelled carbon saving - actual carbon saving)
    * × carbon value per tonne
    * × indexation multiplier.
    */
    const carbonSavingShortfall =
        Number.isFinite(carbonSavingsBaseValuePerTonne) &&
        Number.isFinite(indexation)
            ? (
                modelledCarbonSaving -
                actualCarbonSaving
            ) *
            carbonSavingsBaseValuePerTonne *
            (1 + indexation)
            : null;

        /*
        * Workbook AI, AJ and AK:
        * site-specific red, amber and green DUoS flags.
        *
        * Workbook AL:
        * weekend flag. Red and amber calculations are
        * suppressed at weekends.
        */
        const duosBand =
            getDuosBand(
                row,
                site
            );

        const duosWeekend =
            isDuosWeekend(
                row
            );

        let duosShortfall = null;

        if (
            duosBand !== null &&
            duosWeekend !== null &&
            Number.isFinite(indexation)
        ) {
            let applicableDuosRatePencePerKWh =
                null;

            if (
                duosBand === 'red' &&
                duosWeekend === false
            ) {
                applicableDuosRatePencePerKWh =
                    redDuosRatePencePerKWh;
            } else if (
                duosBand === 'amber' &&
                duosWeekend === false
            ) {
                applicableDuosRatePencePerKWh =
                    amberDuosRatePencePerKWh;
            } else if (
                duosBand === 'green'
            ) {
                applicableDuosRatePencePerKWh =
                    greenDuosRatePencePerKWh;
            } else if (
                duosWeekend === true &&
                (
                    duosBand === 'red' ||
                    duosBand === 'amber'
                )
            ) {
                /*
                * Workbook AL = 1:
                * red and amber DUoS quantities are zeroed.
                */
                applicableDuosRatePencePerKWh = 0;
            }

            if (
                Number.isFinite(
                    applicableDuosRatePencePerKWh
                )
            ) {
                const duosGenerationShortfallKWh =
                    expectedChpGenerationKWh -
                    actualChpGenerationKWh -
                    chpParasiticDayKWh -
                    chpParasiticNightKWh;

                duosShortfall =
                    duosGenerationShortfallKWh *
                    applicableDuosRatePencePerKWh /
                    100;
                            }
        }

    return {
        xAxisValue,

        actualElectricalDemandKWh,
        modelledElectricalDemandKWh,
        modelledDemandExceedsActual,
        chpRunning,

        actualChpGenerationKWh,
        expectedChpGenerationKWh,

        actualChpSteamKWh,
        modelledChpSteamKWh,

        actualUtilisedLthwKWh,
        modelledUtilisedLthwKWh,

        actualChpGasKWh,
        modelledChpGasKWh,

        generatedElectricityDayValue,
        generatedElectricityNightValue,

        steamShortfall,
        lthwShortfall,

        actualBoilerSteamForModelKWh,
        modelledBoilerSteamKWh,

        boilerCclAdjustment,

        modelledBoilerEfficiencyShortfall,
        actualBoilerEfficiencyShortfall,
        boilerEfficiencyShortfall,

        modelledCarbonSaving,
        actualCarbonSaving,

        carbonSavingShortfall,

        duosBand,
        duosWeekend,
        duosShortfall,
        
        gasSavings
    };
}

function calculateReducedThermalDemandGuaranteeAdjustment(
    site
) {
    const rows =
        getFilteredRows(
            site.hourly || []
        );

    let adjustment = 0;
    let hasCompleteRows = false;

    for (const row of rows) {
        const demandSavingsCost =
            calculateDemandSavingsCostForRow(
                row.demandModelMetrics
            );

        if (!Number.isFinite(demandSavingsCost)) {
            continue;
        }

        adjustment += demandSavingsCost;
        hasCompleteRows = true;
    }

    if (!hasCompleteRows) {
        return calculateActualForecastVariance(
            null,
            0
        );
    }

    /*
     * The workbook places the already-calculated
     * reduced-demand adjustment in Actual and uses
     * zero for Forecast.
     */
    return calculateActualForecastVariance(
        adjustment,
        0
    );
}

function calculateHighReturnTempLossForRow(row) {
    const metrics =
        row?.operationalMetrics;

    if (!metrics) {
        return null;
    }

    const {
        returnTemp1,
        returnTemp3,
        chpGenerationDayKWh,
        chpGenerationNightKWh
    } = metrics;

    const values = [
        returnTemp1,
        returnTemp3,
        chpGenerationDayKWh,
        chpGenerationNightKWh
    ];

    if (!values.every(Number.isFinite)) {
        return null;
    }

    /*
     * Workbook BP:
     * Only recognise the high-return-temperature loss
     * while the CHP is generating.
     *
     * =IF((F + G) > 0, BO, 0)
     */
    const chpGenerationKWh =
        chpGenerationDayKWh +
        chpGenerationNightKWh;

    if (chpGenerationKWh <= 0) {
        return 0;
    }

    /*
     * Workbook BQ and BR:
     * Cap both LTHW return temperatures at 82°C.
     */
    const cappedCollegeRoadReturnTempC =
        Math.min(returnTemp1, 82);

    const cappedDaySurgeryReturnTempC =
        Math.min(returnTemp3, 82);

    /*
     * Workbook BO:
     *
     * =IF(BQ > 77, ((BQ - 77) / 5) * 400, 0)
     *  + IF(BR > 77, ((BR - 77) / 5) * 400, 0)
     */
    const collegeRoadLossKWh =
        cappedCollegeRoadReturnTempC > 77
            ? (
                (
                    cappedCollegeRoadReturnTempC -
                    77
                ) /
                5
            ) * 400
            : 0;

    const daySurgeryLossKWh =
        cappedDaySurgeryReturnTempC > 77
            ? (
                (
                    cappedDaySurgeryReturnTempC -
                    77
                ) /
                5
            ) * 400
            : 0;

    return (
        collegeRoadLossKWh +
        daySurgeryLossKWh
    );
}

function calculateHighReturnTempExcusingCauseAdjustment(
    site
) {
    const rows =
        getFilteredRows(
            site.hourly || []
        );

    const referenceBoilerEfficiency =
        getSiteConfig(site.name)
            ?.calculationFactors
            ?.referenceBoilerEfficiency;

    if (
        !Number.isFinite(
            referenceBoilerEfficiency
        ) ||
        referenceBoilerEfficiency <= 0
    ) {
        return calculateActualForecastVariance(
            null,
            0
        );
    }

    const adjustments = [];

    for (const row of rows) {
        const rowLossKWh =
            calculateHighReturnTempLossForRow(
                row
            );

        if (!Number.isFinite(rowLossKWh)) {
            continue;
        }

        const contractualData =
            getContractualTariffForDate(
                site,
                row.date
            );

        const baseTariffs =
            contractualData
                ?.baseTariffs;

        const indexation =
            contractualData
                ?.indexation;

        const gasTariffPencePerKWh =
            baseTariffs
                ?.gasPencePerKWh;

        const gasCclPencePerKWh =
            baseTariffs
                ?.gasCclPencePerKWh;

        const values = [
            rowLossKWh,
            gasTariffPencePerKWh,
            gasCclPencePerKWh,
            indexation
        ];

        if (!values.every(Number.isFinite)) {
            continue;
        }

        const indexedGasTariffPencePerKWh =
            gasTariffPencePerKWh *
            (1 + indexation);

        const indexedGasCclPencePerKWh =
            gasCclPencePerKWh *
            (1 + indexation);

        const equivalentBoilerGasKWh =
            rowLossKWh /
            referenceBoilerEfficiency;

        const contractualGasRatePencePerKWh =
            indexedGasTariffPencePerKWh +
            indexedGasCclPencePerKWh;

        const adjustment =
            equivalentBoilerGasKWh *
            contractualGasRatePencePerKWh /
            100;

        adjustments.push(
            adjustment
        );
    }

    const actual =
        adjustments.length > 0
            ? adjustments.reduce(
                (total, adjustment) =>
                    total + adjustment,
                0
            )
            : null;

    const forecast = 0;

    return calculateActualForecastVariance(
        actual,
        forecast
    );
}

/*
 * TODO: CHP Downtime Excusing Cause is not yet fully implemented.
 *
 * Actual Day/Night excusing-cause hours are manually supplied
 * so need to find an alternative source/way to upload them.
 *
 * Once a dated reporting source is available:
 * - resolve each record's contractual data using
 *   getContractualTariffForDate(site, record.date);
 * - calculate the applicable Day/Night £ per hour using
 *   that record's contract-year tariffs and indexation;
 * - aggregate the resulting £ values across the selected period.
 *
 * This is required so a reporting range spanning multiple
 * contract years applies the correct indexation to each
 * contract-year portion.
 *
 * Until those dated inputs are available:
 * Actual = unavailable
 * Forecast = £0
 * Variance = unavailable
 */
function calculateChpDowntimeExcusingCauseSaving(
    site
) {
    const excusingCauseDay =
        calculateExcusingCauseDay(site);

    const excusingCauseNight =
        calculateExcusingCauseNight(site);

    const dayHours =
        excusingCauseDay.actual;

    const nightHours =
        excusingCauseNight.actual;

    /*
     * These inputs are not yet available as dated
     * reporting records.
     *
     * Once available, each dated excusing-cause
     * period must use:
     *
     * getContractualTariffForDate(
     *     site,
     *     record.date
     * )
     *
     * so the Day/Night £ value is calculated using
     * the contractual tariffs and indexation for
     * that record's contract year.
     */

    if (
        !Number.isFinite(dayHours) ||
        !Number.isFinite(nightHours)
    ) {
        return calculateActualForecastVariance(
            null,
            0
        );
    }

    /*
     * Cannot calculate the financial value safely
     * until the dated excusing-cause/model inputs
     * are available.
     */
    const actual = null;

    const forecast = 0;

    return calculateActualForecastVariance(
        actual,
        forecast
    );
}

/*
 * Christie workbook:
 *
 * ACTUAL =
 * -(
 *     CHP Displaced Electricity Day variance
 *     + CHP Displaced Electricity Night variance
 *     + CHP Steam variance
 *     + CHP LTHW variance
 *     + CHP Gas Input variance
 *     + Main CHP DUoS variance
 *     + Additional Savings / Export Revenue
 * )
 *
 * FORECAST = £0
 *
 * The Additional Savings / Export Revenue value comes
 * from the Export Credit invoices lookup and still needs
 * a reporting upload or other supporting-data source.
 */
function calculateRestrictedChpOutputGuaranteeAdjustment(
    site
) {
    const displacedElectricityDay =
        calculateDisplacedElectricityDaySaving(
            site
        );

    const displacedElectricityNight =
        calculateDisplacedElectricityNightSaving(
            site
        );

    const chpSteam =
        calculateChpSteamGuaranteedSaving(
            site
        );

    const chpLthw =
        calculateChpLthwGuaranteedSaving(
            site
        );

    const chpGasInput =
        calculateChpGasInputCost(
            site
        );

    const mainChpDuos =
        calculateDuosGuaranteedSaving(
            site
        );

    const exportCreditRevenuePounds =
        getSiteConfig(site.name)
            ?.supportingData
            ?.exportCreditRevenuePounds;

    const componentValues = [
        displacedElectricityDay.variance,
        displacedElectricityNight.variance,
        chpSteam.variance,
        chpLthw.variance,
        chpGasInput.variance,
        mainChpDuos.variance,
        exportCreditRevenuePounds
    ];

    /*
     * Workbook:
     *
     * =-((SUM(F70:F74,F82))-E100)
     *
     */
    const actual =
    componentValues.every(Number.isFinite)
        ? -(
            displacedElectricityDay.variance +
            displacedElectricityNight.variance +
            chpSteam.variance +
            chpLthw.variance +
            chpGasInput.variance +
            mainChpDuos.variance +
            exportCreditRevenuePounds
        )
        : null;

    const forecast = 0;

    return calculateActualForecastVariance(
        actual,
        forecast
    );
}

// this will only work monthly as requires meter readings
// from the boilers (boiler 1 and boiler 3)
function calculateBoilerEconomiserExcusingCauseAdjustment(
    site
) {
    const meterReadings =
        getSiteConfig(site.name)
            ?.supportingData
            ?.boilerEconomiserMeterReadings;

    if (!meterReadings) {
        return calculateActualForecastVariance(
            null,
            0
        );
    }

    const {
        date,
        boiler1Previous,
        boiler1Current,
        boiler3Previous,
        boiler3Current
    } = meterReadings;

    /*
     * Monthly supporting readings need a reporting date
     * so the applicable contract year's Gas tariff and
     * indexation can be resolved safely.
     */
    if (!date) {
        return calculateActualForecastVariance(
            null,
            0
        );
    }

    const contractualData =
        getContractualTariffForDate(
            site,
            date
        );

    const gasTariffPencePerKWh =
        contractualData
            ?.baseTariffs
            ?.gasPencePerKWh;

    const indexation =
        contractualData
            ?.indexation;

    const values = [
        boiler1Previous,
        boiler1Current,
        boiler3Previous,
        boiler3Current,
        gasTariffPencePerKWh,
        indexation
    ];

    if (!values.every(Number.isFinite)) {
        return calculateActualForecastVariance(
            null,
            0
        );
    }

    const indexedGasTariffPencePerKWh =
        gasTariffPencePerKWh *
        (1 + indexation);

    const boiler1Consumption =
        boiler1Current -
        boiler1Previous;

    const boiler3Consumption =
        boiler3Current -
        boiler3Previous;

    const calculateAdjustment = consumption =>
        (
            consumption -
            (
                consumption *
                0.77 /
                0.79
            )
        ) *
        indexedGasTariffPencePerKWh /
        100;

    const actual =
        calculateAdjustment(
            boiler1Consumption
        ) +
        calculateAdjustment(
            boiler3Consumption
        );

    const forecast = 0;

    return calculateActualForecastVariance(
        actual,
        forecast
    );
}

function calculateTotalEnergyGenerationSavings(site) {
    const results = [
        calculateDisplacedElectricityDaySaving(site),
        calculateDisplacedElectricityNightSaving(site),
        calculateChpSteamGuaranteedSaving(site),
        calculateChpLthwGuaranteedSaving(site),
        calculateChpGasInputCost(site),
        calculateBoilerGasCclAdjustment(site),
        calculateBoilerEfficiencyImprovementSaving(site),
        calculateSolarPvSaving(site),
        calculateHeatPumpGuaranteeAdjustment(site),
        calculateHeatPumpCarbonGuaranteedSaving(site),
        calculateDuosGuaranteedSaving(site),
        calculateSolarDuosGuaranteedSaving(site),
        calculateEcmsDuosSaving(site),
        calculateChpDowntimeExcusingCauseSaving(site),
        calculateRestrictedChpOutputGuaranteeAdjustment(site),
        calculateReducedThermalDemandGuaranteeAdjustment(site),
        calculateHighReturnTempExcusingCauseAdjustment(site),
        calculateBoilerEconomiserExcusingCauseAdjustment(site)
    ];

    const sumAvailableValues = values => {
        const availableValues =
            values.filter(Number.isFinite);

        if (availableValues.length === 0) {
            return null;
        }

        return availableValues.reduce(
            (total, value) =>
                total + value,
            0
        );
    };

    const actual = sumAvailableValues(
        results.map(result =>
            result?.actual
        )
    );

    const forecast = sumAvailableValues(
        results.map(result =>
            result?.forecast
        )
    );

    return calculateActualForecastVariance(
        actual,
        forecast
    );
}

// Table Section 6: Demand Side Savings
function calculateFixedBaseLightingUpgradeSaving(site) {
    const rows = getFilteredRows(
        site.hourly || []
    );

    const demandSideSavings =
        getSiteConfig(site.name)
            ?.supportingData
            ?.demandSideSavings;

    const actualAnnualBaseValuePounds =
        demandSideSavings
            ?.lightingUpgradeActualAnnualBaseValuePounds;

    const forecastAnnualBaseValuePounds =
        demandSideSavings
            ?.lightingUpgradeForecastAnnualBaseValuePounds;

    if (
        !Number.isFinite(
            actualAnnualBaseValuePounds
        ) ||
        !Number.isFinite(
            forecastAnnualBaseValuePounds
        )
    ) {
        return calculateActualForecastVariance(
            null,
            null
        );
    }

    const rowsByContractYear =
        new Map();

    rows.forEach(row => {
        const contractYear =
            getContractYearForDate(
                site,
                row.date
            );

        const contractualData =
            getContractualTariffForDate(
                site,
                row.date
            );

        if (
            !contractYear ||
            !contractualData
        ) {
            return;
        }

        if (
            !rowsByContractYear.has(
                contractYear.number
            )
        ) {
            rowsByContractYear.set(
                contractYear.number,
                {
                    rows: [],
                    contractYear,
                    contractualData
                }
            );
        }

        rowsByContractYear
            .get(contractYear.number)
            .rows
            .push(row);
    });

    const actualSavings = [];
    const forecastSavings = [];

    rowsByContractYear.forEach(
        ({
            rows: contractYearRows,
            contractYear,
            contractualData
        }) => {
            const indexation =
                contractualData
                    ?.indexation;

            const forecastRunHours =
                sumOperationalMetric(
                    contractYearRows,
                    'forecastChpRunHours'
                );

            const potentialRunHours =
                sumOperationalMetric(
                    contractYearRows,
                    'potentialChpRunHours'
                );

            if (
                !Number.isFinite(indexation) ||
                !Number.isFinite(
                    forecastRunHours
                ) ||
                !Number.isFinite(
                    potentialRunHours
                )
            ) {
                return;
            }

            const forecastPlannedDowntimeHours =
                Math.max(
                    0,
                    potentialRunHours -
                    forecastRunHours
                );

            const eligibleHours =
                forecastRunHours +
                forecastPlannedDowntimeHours;

            const startUtc =
                Date.UTC(
                    contractYear.start
                        .getFullYear(),
                    contractYear.start
                        .getMonth(),
                    contractYear.start
                        .getDate()
                );

            const endExclusive =
                new Date(
                    contractYear.end
                );

            endExclusive.setDate(
                endExclusive.getDate() + 1
            );

            const endUtc =
                Date.UTC(
                    endExclusive.getFullYear(),
                    endExclusive.getMonth(),
                    endExclusive.getDate()
                );

            const contractPeriodHours =
                (
                    endUtc -
                    startUtc
                ) /
                (1000 * 60 * 60);

            if (
                !Number.isFinite(
                    contractPeriodHours
                ) ||
                contractPeriodHours <= 0
            ) {
                return;
            }

            const periodFraction =
                eligibleHours /
                contractPeriodHours;

            const indexationMultiplier =
                1 + indexation;

            const actualSaving =
                actualAnnualBaseValuePounds *
                periodFraction *
                indexationMultiplier;

            const forecastSaving =
                forecastAnnualBaseValuePounds *
                periodFraction *
                indexationMultiplier;

            if (
                Number.isFinite(
                    actualSaving
                )
            ) {
                actualSavings.push(
                    actualSaving
                );
            }

            if (
                Number.isFinite(
                    forecastSaving
                )
            ) {
                forecastSavings.push(
                    forecastSaving
                );
            }
        }
    );

    const actual =
        actualSavings.length > 0
            ? actualSavings.reduce(
                (total, saving) =>
                    total + saving,
                0
            )
            : null;

    const forecast =
        forecastSavings.length > 0
            ? forecastSavings.reduce(
                (total, saving) =>
                    total + saving,
                0
            )
            : null;

    return calculateActualForecastVariance(
        actual,
        forecast
    );
}

function calculateEnergyBasedLightingUpgradeSaving(site) {
    const rows = getFilteredRows(
        site.hourly || []
    );

    const savingConfig =
        getSiteConfig(site.name)
            ?.supportingData
            ?.demandSideSavings
            ?.deemedSavings
            ?.lightingUpgrades;

    if (!savingConfig) {
        return calculateActualForecastVariance(
            null,
            null
        );
    }

    const actualDayEnergySavedKWh =
        savingConfig
            ?.actualDayEnergySavedKWh;

    const actualNightEnergySavedKWh =
        savingConfig
            ?.actualNightEnergySavedKWh;

    const forecastAnnualBaseValuePounds =
        savingConfig
            ?.forecastAnnualBaseValuePounds;

    const rowsByContractYear =
        new Map();

    rows.forEach(row => {
        const contractYear =
            getContractYearForDate(
                site,
                row.date
            );

        const contractualData =
            getContractualTariffForDate(
                site,
                row.date
            );

        if (
            !contractYear ||
            !contractualData
        ) {
            return;
        }

        if (
            !rowsByContractYear.has(
                contractYear.number
            )
        ) {
            rowsByContractYear.set(
                contractYear.number,
                {
                    rows: [],
                    contractYear,
                    contractualData
                }
            );
        }

        rowsByContractYear
            .get(contractYear.number)
            .rows
            .push(row);
    });

    const actualSavings = [];
    const forecastSavings = [];

    rowsByContractYear.forEach(
        ({
            rows: contractYearRows,
            contractYear,
            contractualData
        }) => {
            const baseTariffs =
                contractualData
                    ?.baseTariffs;

            const indexation =
                contractualData
                    ?.indexation;

            const dayTariffPencePerKWh =
                baseTariffs
                    ?.importElectricityDayPencePerKWh;

            const nightTariffPencePerKWh =
                baseTariffs
                    ?.importElectricityNightPencePerKWh;

            const electricityCclPencePerKWh =
                baseTariffs
                    ?.electricityCclPencePerKWh;

            const values = [
                actualDayEnergySavedKWh,
                actualNightEnergySavedKWh,
                forecastAnnualBaseValuePounds,
                dayTariffPencePerKWh,
                nightTariffPencePerKWh,
                electricityCclPencePerKWh,
                indexation
            ];

            if (!values.every(Number.isFinite)) {
                return;
            }

            const forecastRunHours =
                sumOperationalMetric(
                    contractYearRows,
                    'forecastChpRunHours'
                );

            const potentialRunHours =
                sumOperationalMetric(
                    contractYearRows,
                    'potentialChpRunHours'
                );

            if (
                !Number.isFinite(
                    forecastRunHours
                ) ||
                !Number.isFinite(
                    potentialRunHours
                )
            ) {
                return;
            }

            const forecastPlannedDowntimeHours =
                Math.max(
                    0,
                    potentialRunHours -
                    forecastRunHours
                );

            const eligibleHours =
                forecastRunHours +
                forecastPlannedDowntimeHours;

            const startUtc =
                Date.UTC(
                    contractYear.start
                        .getFullYear(),
                    contractYear.start
                        .getMonth(),
                    contractYear.start
                        .getDate()
                );

            const endExclusive =
                new Date(
                    contractYear.end
                );

            endExclusive.setDate(
                endExclusive.getDate() + 1
            );

            const endUtc =
                Date.UTC(
                    endExclusive.getFullYear(),
                    endExclusive.getMonth(),
                    endExclusive.getDate()
                );

            const contractPeriodHours =
                (
                    endUtc -
                    startUtc
                ) /
                (1000 * 60 * 60);

            if (
                !Number.isFinite(
                    contractPeriodHours
                ) ||
                contractPeriodHours <= 0
            ) {
                return;
            }

            const periodFraction =
                eligibleHours /
                contractPeriodHours;

            const indexationMultiplier =
                1 + indexation;

            const indexedDayTariffPencePerKWh =
                dayTariffPencePerKWh *
                indexationMultiplier;

            const indexedNightTariffPencePerKWh =
                nightTariffPencePerKWh *
                indexationMultiplier;

            const indexedElectricityCclPencePerKWh =
                electricityCclPencePerKWh *
                indexationMultiplier;

            const annualActualValue =
                actualDayEnergySavedKWh *
                (
                    indexedDayTariffPencePerKWh +
                    indexedElectricityCclPencePerKWh
                ) /
                100 +
                actualNightEnergySavedKWh *
                (
                    indexedNightTariffPencePerKWh +
                    indexedElectricityCclPencePerKWh
                ) /
                100;

            const actualSaving =
                annualActualValue *
                periodFraction;

            const forecastSaving =
                forecastAnnualBaseValuePounds *
                periodFraction *
                indexationMultiplier;

            actualSavings.push(
                actualSaving
            );

            forecastSavings.push(
                forecastSaving
            );
        }
    );

    const actual =
        actualSavings.length > 0
            ? actualSavings.reduce(
                (total, saving) =>
                    total + saving,
                0
            )
            : null;

    const forecast =
        forecastSavings.length > 0
            ? forecastSavings.reduce(
                (total, saving) =>
                    total + saving,
                0
            )
            : null;

    return calculateActualForecastVariance(
        actual,
        forecast
    );
}

function calculateControlsAndBMSSaving(site) {
    const rows = getFilteredRows(
        site.hourly || []
    );

    const demandSideSavings =
        getSiteConfig(site.name)
            ?.supportingData
            ?.demandSideSavings;

    /*
     * Cheltenham currently stores BMS directly under
     * demandSideSavings.
     *
     * Christie currently stores BMS under deemedSavings.
     */
    const savingConfig =
        demandSideSavings
            ?.bmsSystemEfficiencyImprovements ??
        demandSideSavings
            ?.deemedSavings
            ?.bmsSystemEfficiencyImprovements;

    const actualAnnualBaseValuePounds =
        savingConfig
            ?.actualAnnualBaseValuePounds;

    const forecastAnnualBaseValuePounds =
        savingConfig
            ?.forecastAnnualBaseValuePounds;

    const multiplier =
        savingConfig
            ?.multiplier;

    const configuredValues = [
        actualAnnualBaseValuePounds,
        forecastAnnualBaseValuePounds,
        multiplier
    ];

    if (
        !configuredValues.every(
            Number.isFinite
        )
    ) {
        return calculateActualForecastVariance(
            null,
            null
        );
    }

    const rowsByContractYear =
        new Map();

    rows.forEach(row => {
        const contractYear =
            getContractYearForDate(
                site,
                row.date
            );

        const contractualData =
            getContractualTariffForDate(
                site,
                row.date
            );

        if (
            !contractYear ||
            !contractualData
        ) {
            return;
        }

        if (
            !rowsByContractYear.has(
                contractYear.number
            )
        ) {
            rowsByContractYear.set(
                contractYear.number,
                {
                    rows: [],
                    contractYear,
                    contractualData
                }
            );
        }

        rowsByContractYear
            .get(contractYear.number)
            .rows
            .push(row);
    });

    const actualSavings = [];
    const forecastSavings = [];

    rowsByContractYear.forEach(
        ({
            rows: contractYearRows,
            contractYear,
            contractualData
        }) => {
            const indexation =
                contractualData
                    ?.indexation;

            const forecastRunHours =
                sumOperationalMetric(
                    contractYearRows,
                    'forecastChpRunHours'
                );

            const potentialRunHours =
                sumOperationalMetric(
                    contractYearRows,
                    'potentialChpRunHours'
                );

            const values = [
                indexation,
                forecastRunHours,
                potentialRunHours
            ];

            if (!values.every(Number.isFinite)) {
                return;
            }

            const forecastPlannedDowntimeHours =
                Math.max(
                    0,
                    potentialRunHours -
                    forecastRunHours
                );

            const eligibleHours =
                forecastRunHours +
                forecastPlannedDowntimeHours;

            const startUtc =
                Date.UTC(
                    contractYear.start
                        .getFullYear(),
                    contractYear.start
                        .getMonth(),
                    contractYear.start
                        .getDate()
                );

            const endExclusive =
                new Date(
                    contractYear.end
                );

            endExclusive.setDate(
                endExclusive.getDate() + 1
            );

            const endUtc =
                Date.UTC(
                    endExclusive.getFullYear(),
                    endExclusive.getMonth(),
                    endExclusive.getDate()
                );

            const contractPeriodHours =
                (
                    endUtc -
                    startUtc
                ) /
                (1000 * 60 * 60);

            if (
                !Number.isFinite(
                    contractPeriodHours
                ) ||
                contractPeriodHours <= 0
            ) {
                return;
            }

            const periodFraction =
                eligibleHours /
                contractPeriodHours;

            const indexationMultiplier =
                1 + indexation;

            const actualSaving =
                actualAnnualBaseValuePounds *
                periodFraction *
                indexationMultiplier *
                multiplier;

            const forecastSaving =
                forecastAnnualBaseValuePounds *
                periodFraction *
                indexationMultiplier *
                multiplier;

            if (Number.isFinite(actualSaving)) {
                actualSavings.push(
                    actualSaving
                );
            }

            if (Number.isFinite(forecastSaving)) {
                forecastSavings.push(
                    forecastSaving
                );
            }
        }
    );

    const actual =
        actualSavings.length > 0
            ? actualSavings.reduce(
                (total, saving) =>
                    total + saving,
                0
            )
            : null;

    const forecast =
        forecastSavings.length > 0
            ? forecastSavings.reduce(
                (total, saving) =>
                    total + saving,
                0
            )
            : null;

    return calculateActualForecastVariance(
        actual,
        forecast
    );
}

function calculateHeatingDistributionSaving(site) {
    const rows = getFilteredRows(
        site.hourly || []
    );

    const savingConfig =
        getSiteConfig(site.name)
            ?.supportingData
            ?.demandSideSavings
            ?.deemedSavings
            ?.heatingDistribution;

    if (!savingConfig) {
        return calculateActualForecastVariance(
            null,
            null
        );
    }

    const actualAnnualBaseValuePounds =
        savingConfig
            ?.actualAnnualBaseValuePounds;

    const forecastAnnualBaseValuePounds =
        savingConfig
            ?.forecastAnnualBaseValuePounds;

    if (
        !Number.isFinite(
            actualAnnualBaseValuePounds
        ) ||
        !Number.isFinite(
            forecastAnnualBaseValuePounds
        )
    ) {
        return calculateActualForecastVariance(
            null,
            null
        );
    }

    const rowsByContractYear =
        new Map();

    rows.forEach(row => {
        const contractYear =
            getContractYearForDate(
                site,
                row.date
            );

        const contractualData =
            getContractualTariffForDate(
                site,
                row.date
            );

        if (
            !contractYear ||
            !contractualData
        ) {
            return;
        }

        if (
            !rowsByContractYear.has(
                contractYear.number
            )
        ) {
            rowsByContractYear.set(
                contractYear.number,
                {
                    rows: [],
                    contractYear,
                    contractualData
                }
            );
        }

        rowsByContractYear
            .get(contractYear.number)
            .rows
            .push(row);
    });

    const actualSavings = [];
    const forecastSavings = [];

    rowsByContractYear.forEach(
        ({
            rows: contractYearRows,
            contractYear,
            contractualData
        }) => {
            const indexation =
                contractualData
                    ?.indexation;

            const forecastRunHours =
                sumOperationalMetric(
                    contractYearRows,
                    'forecastChpRunHours'
                );

            const potentialRunHours =
                sumOperationalMetric(
                    contractYearRows,
                    'potentialChpRunHours'
                );

            const values = [
                indexation,
                forecastRunHours,
                potentialRunHours
            ];

            if (!values.every(Number.isFinite)) {
                return;
            }

            const forecastPlannedDowntimeHours =
                Math.max(
                    0,
                    potentialRunHours -
                    forecastRunHours
                );

            const eligibleHours =
                forecastRunHours +
                forecastPlannedDowntimeHours;

            const startUtc =
                Date.UTC(
                    contractYear.start
                        .getFullYear(),
                    contractYear.start
                        .getMonth(),
                    contractYear.start
                        .getDate()
                );

            const endExclusive =
                new Date(
                    contractYear.end
                );

            endExclusive.setDate(
                endExclusive.getDate() + 1
            );

            const endUtc =
                Date.UTC(
                    endExclusive.getFullYear(),
                    endExclusive.getMonth(),
                    endExclusive.getDate()
                );

            const contractPeriodHours =
                (
                    endUtc -
                    startUtc
                ) /
                (1000 * 60 * 60);

            if (
                !Number.isFinite(
                    contractPeriodHours
                ) ||
                contractPeriodHours <= 0
            ) {
                return;
            }

            const periodFraction =
                eligibleHours /
                contractPeriodHours;

            const indexationMultiplier =
                1 + indexation;

            const actualSaving =
                actualAnnualBaseValuePounds *
                periodFraction *
                indexationMultiplier;

            const forecastSaving =
                forecastAnnualBaseValuePounds *
                periodFraction *
                indexationMultiplier;

            if (Number.isFinite(actualSaving)) {
                actualSavings.push(
                    actualSaving
                );
            }

            if (Number.isFinite(forecastSaving)) {
                forecastSavings.push(
                    forecastSaving
                );
            }
        }
    );

    const actual =
        actualSavings.length > 0
            ? actualSavings.reduce(
                (total, saving) =>
                    total + saving,
                0
            )
            : null;

    const forecast =
        forecastSavings.length > 0
            ? forecastSavings.reduce(
                (total, saving) =>
                    total + saving,
                0
            )
            : null;

    return calculateActualForecastVariance(
        actual,
        forecast
    );
}

function calculateAirHandlingUnitEcFansSaving(site) {
    const rows = getFilteredRows(
        site.hourly || []
    );

    const savingConfig =
        getSiteConfig(site.name)
            ?.supportingData
            ?.demandSideSavings
            ?.deemedSavings
            ?.airHandlingUnitEcFans;

    if (!savingConfig) {
        return calculateActualForecastVariance(
            null,
            null
        );
    }

    const actualAnnualBaseValuePounds =
        savingConfig
            ?.actualAnnualBaseValuePounds;

    const forecastAnnualBaseValuePounds =
        savingConfig
            ?.forecastAnnualBaseValuePounds;

    if (
        !Number.isFinite(
            actualAnnualBaseValuePounds
        ) ||
        !Number.isFinite(
            forecastAnnualBaseValuePounds
        )
    ) {
        return calculateActualForecastVariance(
            null,
            null
        );
    }

    const rowsByContractYear =
        new Map();

    rows.forEach(row => {
        const contractYear =
            getContractYearForDate(
                site,
                row.date
            );

        const contractualData =
            getContractualTariffForDate(
                site,
                row.date
            );

        if (
            !contractYear ||
            !contractualData
        ) {
            return;
        }

        if (
            !rowsByContractYear.has(
                contractYear.number
            )
        ) {
            rowsByContractYear.set(
                contractYear.number,
                {
                    rows: [],
                    contractYear,
                    contractualData
                }
            );
        }

        rowsByContractYear
            .get(contractYear.number)
            .rows
            .push(row);
    });

    const actualSavings = [];
    const forecastSavings = [];

    rowsByContractYear.forEach(
        ({
            rows: contractYearRows,
            contractYear,
            contractualData
        }) => {
            const indexation =
                contractualData
                    ?.indexation;

            const forecastRunHours =
                sumOperationalMetric(
                    contractYearRows,
                    'forecastChpRunHours'
                );

            const potentialRunHours =
                sumOperationalMetric(
                    contractYearRows,
                    'potentialChpRunHours'
                );

            const values = [
                indexation,
                forecastRunHours,
                potentialRunHours
            ];

            if (!values.every(Number.isFinite)) {
                return;
            }

            const forecastPlannedDowntimeHours =
                Math.max(
                    0,
                    potentialRunHours -
                    forecastRunHours
                );

            const eligibleHours =
                forecastRunHours +
                forecastPlannedDowntimeHours;

            const startUtc =
                Date.UTC(
                    contractYear.start
                        .getFullYear(),
                    contractYear.start
                        .getMonth(),
                    contractYear.start
                        .getDate()
                );

            const endExclusive =
                new Date(
                    contractYear.end
                );

            endExclusive.setDate(
                endExclusive.getDate() + 1
            );

            const endUtc =
                Date.UTC(
                    endExclusive.getFullYear(),
                    endExclusive.getMonth(),
                    endExclusive.getDate()
                );

            const contractPeriodHours =
                (
                    endUtc -
                    startUtc
                ) /
                (1000 * 60 * 60);

            if (
                !Number.isFinite(
                    contractPeriodHours
                ) ||
                contractPeriodHours <= 0
            ) {
                return;
            }

            const periodFraction =
                eligibleHours /
                contractPeriodHours;

            const indexationMultiplier =
                1 + indexation;

            const actualSaving =
                actualAnnualBaseValuePounds *
                periodFraction *
                indexationMultiplier;

            const forecastSaving =
                forecastAnnualBaseValuePounds *
                periodFraction *
                indexationMultiplier;

            if (Number.isFinite(actualSaving)) {
                actualSavings.push(
                    actualSaving
                );
            }

            if (Number.isFinite(forecastSaving)) {
                forecastSavings.push(
                    forecastSaving
                );
            }
        }
    );

    const actual =
        actualSavings.length > 0
            ? actualSavings.reduce(
                (total, saving) =>
                    total + saving,
                0
            )
            : null;

    const forecast =
        forecastSavings.length > 0
            ? forecastSavings.reduce(
                (total, saving) =>
                    total + saving,
                0
            )
            : null;

    return calculateActualForecastVariance(
        actual,
        forecast
    );
}

function calculateChillerUpgradesSaving(site) {
    const rows = getFilteredRows(
        site.hourly || []
    );

    const savingConfig =
        getSiteConfig(site.name)
            ?.supportingData
            ?.demandSideSavings
            ?.deemedSavings
            ?.chillerUpgrades;

    if (!savingConfig) {
        return calculateActualForecastVariance(
            null,
            null
        );
    }

    const actualAnnualBaseValuePounds =
        savingConfig
            ?.actualAnnualBaseValuePounds;

    const forecastAnnualBaseValuePounds =
        savingConfig
            ?.forecastAnnualBaseValuePounds;

    if (
        !Number.isFinite(
            actualAnnualBaseValuePounds
        ) ||
        !Number.isFinite(
            forecastAnnualBaseValuePounds
        )
    ) {
        return calculateActualForecastVariance(
            null,
            null
        );
    }

    const rowsByContractYear =
        new Map();

    rows.forEach(row => {
        const contractYear =
            getContractYearForDate(
                site,
                row.date
            );

        const contractualData =
            getContractualTariffForDate(
                site,
                row.date
            );

        if (
            !contractYear ||
            !contractualData
        ) {
            return;
        }

        if (
            !rowsByContractYear.has(
                contractYear.number
            )
        ) {
            rowsByContractYear.set(
                contractYear.number,
                {
                    rows: [],
                    contractYear,
                    contractualData
                }
            );
        }

        rowsByContractYear
            .get(contractYear.number)
            .rows
            .push(row);
    });

    const actualSavings = [];
    const forecastSavings = [];

    rowsByContractYear.forEach(
        ({
            rows: contractYearRows,
            contractYear,
            contractualData
        }) => {
            const indexation =
                contractualData
                    ?.indexation;

            const forecastRunHours =
                sumOperationalMetric(
                    contractYearRows,
                    'forecastChpRunHours'
                );

            const potentialRunHours =
                sumOperationalMetric(
                    contractYearRows,
                    'potentialChpRunHours'
                );

            const values = [
                indexation,
                forecastRunHours,
                potentialRunHours
            ];

            if (!values.every(Number.isFinite)) {
                return;
            }

            const forecastPlannedDowntimeHours =
                Math.max(
                    0,
                    potentialRunHours -
                    forecastRunHours
                );

            const eligibleHours =
                forecastRunHours +
                forecastPlannedDowntimeHours;

            const startUtc =
                Date.UTC(
                    contractYear.start
                        .getFullYear(),
                    contractYear.start
                        .getMonth(),
                    contractYear.start
                        .getDate()
                );

            const endExclusive =
                new Date(
                    contractYear.end
                );

            endExclusive.setDate(
                endExclusive.getDate() + 1
            );

            const endUtc =
                Date.UTC(
                    endExclusive.getFullYear(),
                    endExclusive.getMonth(),
                    endExclusive.getDate()
                );

            const contractPeriodHours =
                (
                    endUtc -
                    startUtc
                ) /
                (1000 * 60 * 60);

            if (
                !Number.isFinite(
                    contractPeriodHours
                ) ||
                contractPeriodHours <= 0
            ) {
                return;
            }

            const periodFraction =
                eligibleHours /
                contractPeriodHours;

            const indexationMultiplier =
                1 + indexation;

            const actualSaving =
                actualAnnualBaseValuePounds *
                periodFraction *
                indexationMultiplier;

            const forecastSaving =
                forecastAnnualBaseValuePounds *
                periodFraction *
                indexationMultiplier;

            if (Number.isFinite(actualSaving)) {
                actualSavings.push(actualSaving);
            }

            if (Number.isFinite(forecastSaving)) {
                forecastSavings.push(forecastSaving);
            }
        }
    );

    const actual =
        actualSavings.length > 0
            ? actualSavings.reduce(
                (total, saving) =>
                    total + saving,
                0
            )
            : null;

    const forecast =
        forecastSavings.length > 0
            ? forecastSavings.reduce(
                (total, saving) =>
                    total + saving,
                0
            )
            : null;

    return calculateActualForecastVariance(
        actual,
        forecast
    );
}

function calculateRedundantEnergyCentreFansSaving(site) {
    const rows = getFilteredRows(
        site.hourly || []
    );

    const savingConfig =
        getSiteConfig(site.name)
            ?.supportingData
            ?.demandSideSavings
            ?.deemedSavings
            ?.redundantEnergyCentreFans;

    const forecastAnnualBaseValuePounds =
        savingConfig
            ?.forecastAnnualBaseValuePounds;

    if (
        !Number.isFinite(
            forecastAnnualBaseValuePounds
        )
    ) {
        return calculateActualForecastVariance(
            null,
            null
        );
    }

    const rowsByContractYear =
        new Map();

    rows.forEach(row => {
        const contractYear =
            getContractYearForDate(
                site,
                row.date
            );

        const contractualData =
            getContractualTariffForDate(
                site,
                row.date
            );

        if (
            !contractYear ||
            !contractualData
        ) {
            return;
        }

        if (
            !rowsByContractYear.has(
                contractYear.number
            )
        ) {
            rowsByContractYear.set(
                contractYear.number,
                {
                    rows: [],
                    contractYear,
                    contractualData
                }
            );
        }

        rowsByContractYear
            .get(contractYear.number)
            .rows
            .push(row);
    });

    const forecastSavings = [];

    rowsByContractYear.forEach(
        ({
            rows: contractYearRows,
            contractYear,
            contractualData
        }) => {
            const indexation =
                contractualData
                    ?.indexation;

            const forecastRunHours =
                sumOperationalMetric(
                    contractYearRows,
                    'forecastChpRunHours'
                );

            const potentialRunHours =
                sumOperationalMetric(
                    contractYearRows,
                    'potentialChpRunHours'
                );

            const values = [
                indexation,
                forecastRunHours,
                potentialRunHours
            ];

            if (!values.every(Number.isFinite)) {
                return;
            }

            const forecastPlannedDowntimeHours =
                Math.max(
                    0,
                    potentialRunHours -
                    forecastRunHours
                );

            const eligibleHours =
                forecastRunHours +
                forecastPlannedDowntimeHours;

            const startUtc =
                Date.UTC(
                    contractYear.start.getFullYear(),
                    contractYear.start.getMonth(),
                    contractYear.start.getDate()
                );

            const endExclusive =
                new Date(contractYear.end);

            endExclusive.setDate(
                endExclusive.getDate() + 1
            );

            const endUtc =
                Date.UTC(
                    endExclusive.getFullYear(),
                    endExclusive.getMonth(),
                    endExclusive.getDate()
                );

            const contractPeriodHours =
                (
                    endUtc -
                    startUtc
                ) /
                (1000 * 60 * 60);

            if (
                !Number.isFinite(
                    contractPeriodHours
                ) ||
                contractPeriodHours <= 0
            ) {
                return;
            }

            const forecastSaving =
                forecastAnnualBaseValuePounds *
                (
                    eligibleHours /
                    contractPeriodHours
                ) *
                (1 + indexation);

            if (
                Number.isFinite(
                    forecastSaving
                )
            ) {
                forecastSavings.push(
                    forecastSaving
                );
            }
        }
    );

    const forecast =
        forecastSavings.length > 0
            ? forecastSavings.reduce(
                (total, saving) =>
                    total + saving,
                0
            )
            : null;

    /*
     * Actual comes from the workbook's separate monthly
     * redundant-fan meter calculation and requires
     * dated opening/closing meter readings.
     */
    const actual = null;

    return calculateActualForecastVariance(
        actual,
        forecast
    );
}

function calculateInsulationSaving(site) {
    const rows = getFilteredRows(
        site.hourly || []
    );

    const savingConfig =
        getSiteConfig(site.name)
            ?.supportingData
            ?.demandSideSavings
            ?.deemedSavings
            ?.insulation;

    if (!savingConfig) {
        return calculateActualForecastVariance(
            null,
            null
        );
    }

    const actualAnnualBaseValuePounds =
        savingConfig
            ?.actualAnnualBaseValuePounds;

    const forecastAnnualBaseValuePounds =
        savingConfig
            ?.forecastAnnualBaseValuePounds;

    if (
        !Number.isFinite(
            actualAnnualBaseValuePounds
        ) ||
        !Number.isFinite(
            forecastAnnualBaseValuePounds
        )
    ) {
        return calculateActualForecastVariance(
            null,
            null
        );
    }

    const rowsByContractYear =
        new Map();

    rows.forEach(row => {
        const contractYear =
            getContractYearForDate(
                site,
                row.date
            );

        const contractualData =
            getContractualTariffForDate(
                site,
                row.date
            );

        if (
            !contractYear ||
            !contractualData
        ) {
            return;
        }

        if (
            !rowsByContractYear.has(
                contractYear.number
            )
        ) {
            rowsByContractYear.set(
                contractYear.number,
                {
                    rows: [],
                    contractYear,
                    contractualData
                }
            );
        }

        rowsByContractYear
            .get(contractYear.number)
            .rows
            .push(row);
    });

    const actualSavings = [];
    const forecastSavings = [];

    rowsByContractYear.forEach(
        ({
            rows: contractYearRows,
            contractYear,
            contractualData
        }) => {
            const indexation =
                contractualData
                    ?.indexation;

            const forecastRunHours =
                sumOperationalMetric(
                    contractYearRows,
                    'forecastChpRunHours'
                );

            const potentialRunHours =
                sumOperationalMetric(
                    contractYearRows,
                    'potentialChpRunHours'
                );

            const values = [
                indexation,
                forecastRunHours,
                potentialRunHours
            ];

            if (!values.every(Number.isFinite)) {
                return;
            }

            const forecastPlannedDowntimeHours =
                Math.max(
                    0,
                    potentialRunHours -
                    forecastRunHours
                );

            const eligibleHours =
                forecastRunHours +
                forecastPlannedDowntimeHours;

            const startUtc =
                Date.UTC(
                    contractYear.start.getFullYear(),
                    contractYear.start.getMonth(),
                    contractYear.start.getDate()
                );

            const endExclusive =
                new Date(contractYear.end);

            endExclusive.setDate(
                endExclusive.getDate() + 1
            );

            const endUtc =
                Date.UTC(
                    endExclusive.getFullYear(),
                    endExclusive.getMonth(),
                    endExclusive.getDate()
                );

            const contractPeriodHours =
                (
                    endUtc -
                    startUtc
                ) /
                (1000 * 60 * 60);

            if (
                !Number.isFinite(
                    contractPeriodHours
                ) ||
                contractPeriodHours <= 0
            ) {
                return;
            }

            const periodFraction =
                eligibleHours /
                contractPeriodHours;

            const indexationMultiplier =
                1 + indexation;

            const actualSaving =
                actualAnnualBaseValuePounds *
                periodFraction *
                indexationMultiplier;

            const forecastSaving =
                forecastAnnualBaseValuePounds *
                periodFraction *
                indexationMultiplier;

            if (Number.isFinite(actualSaving)) {
                actualSavings.push(actualSaving);
            }

            if (Number.isFinite(forecastSaving)) {
                forecastSavings.push(forecastSaving);
            }
        }
    );

    const actual =
        actualSavings.length > 0
            ? actualSavings.reduce(
                (total, saving) =>
                    total + saving,
                0
            )
            : null;

    const forecast =
        forecastSavings.length > 0
            ? forecastSavings.reduce(
                (total, saving) =>
                    total + saving,
                0
            )
            : null;

    return calculateActualForecastVariance(
        actual,
        forecast
    );
}

function calculateAvoidedSteamLossesSaving(site) {
    const rows = getFilteredRows(
        site.hourly || []
    );

    const savingConfig =
        getSiteConfig(site.name)
            ?.supportingData
            ?.demandSideSavings
            ?.deemedSavings
            ?.avoidedSteamLosses;

    const actualAnnualBaseValuePounds =
        savingConfig
            ?.actualAnnualBaseValuePounds;

    const forecastAnnualBaseValuePounds =
        savingConfig
            ?.forecastAnnualBaseValuePounds;

    if (
        !Number.isFinite(
            actualAnnualBaseValuePounds
        ) ||
        !Number.isFinite(
            forecastAnnualBaseValuePounds
        )
    ) {
        return calculateActualForecastVariance(
            null,
            null
        );
    }

    const rowsByContractYear =
        new Map();

    rows.forEach(row => {
        const contractYear =
            getContractYearForDate(
                site,
                row.date
            );

        const contractualData =
            getContractualTariffForDate(
                site,
                row.date
            );

        if (
            !contractYear ||
            !contractualData
        ) {
            return;
        }

        if (
            !rowsByContractYear.has(
                contractYear.number
            )
        ) {
            rowsByContractYear.set(
                contractYear.number,
                {
                    rows: [],
                    contractYear,
                    contractualData
                }
            );
        }

        rowsByContractYear
            .get(contractYear.number)
            .rows
            .push(row);
    });

    const actualSavings = [];
    const forecastSavings = [];

    rowsByContractYear.forEach(
        ({
            rows: contractYearRows,
            contractYear,
            contractualData
        }) => {
            const indexation =
                contractualData
                    ?.indexation;

            const forecastRunHours =
                sumOperationalMetric(
                    contractYearRows,
                    'forecastChpRunHours'
                );

            const potentialRunHours =
                sumOperationalMetric(
                    contractYearRows,
                    'potentialChpRunHours'
                );

            const values = [
                indexation,
                forecastRunHours,
                potentialRunHours
            ];

            if (!values.every(Number.isFinite)) {
                return;
            }

            const forecastPlannedDowntimeHours =
                Math.max(
                    0,
                    potentialRunHours -
                    forecastRunHours
                );

            const eligibleHours =
                forecastRunHours +
                forecastPlannedDowntimeHours;

            const startUtc =
                Date.UTC(
                    contractYear.start
                        .getFullYear(),
                    contractYear.start
                        .getMonth(),
                    contractYear.start
                        .getDate()
                );

            const endExclusive =
                new Date(
                    contractYear.end
                );

            endExclusive.setDate(
                endExclusive.getDate() + 1
            );

            const endUtc =
                Date.UTC(
                    endExclusive.getFullYear(),
                    endExclusive.getMonth(),
                    endExclusive.getDate()
                );

            const contractPeriodHours =
                (
                    endUtc -
                    startUtc
                ) /
                (1000 * 60 * 60);

            if (
                !Number.isFinite(
                    contractPeriodHours
                ) ||
                contractPeriodHours <= 0
            ) {
                return;
            }

            const periodFraction =
                eligibleHours /
                contractPeriodHours;

            const forecastSaving =
                forecastAnnualBaseValuePounds *
                periodFraction *
                (1 + indexation);

            /*
             * Workbook Actual:
             *
             * (
             *     annual Actual component
             *     × period proportion
             *     × (1 + indexation)
             *     × 0
             * )
             * +
             * (
             *     Forecast
             *     × 0
             * )
             */
            const calculatedActualComponent =
                actualAnnualBaseValuePounds *
                periodFraction *
                (1 + indexation) *
                0;

            const actualSaving =
                calculatedActualComponent +
                forecastSaving * 0;

            actualSavings.push(
                actualSaving
            );

            forecastSavings.push(
                forecastSaving
            );
        }
    );

    const actual =
        actualSavings.length > 0
            ? actualSavings.reduce(
                (total, saving) =>
                    total + saving,
                0
            )
            : null;

    const forecast =
        forecastSavings.length > 0
            ? forecastSavings.reduce(
                (total, saving) =>
                    total + saving,
                0
            )
            : null;

    return calculateActualForecastVariance(
        actual,
        forecast
    );
}

function calculateSteamTrapSaving(site) {
    const rows = getFilteredRows(
        site.hourly || []
    );

    const savingConfig =
        getSiteConfig(site.name)
            ?.supportingData
            ?.demandSideSavings
            ?.deemedSavings
            ?.steamTrapSavings;

    const actualAnnualBaseValuePounds =
        savingConfig
            ?.actualAnnualBaseValuePounds;

    const forecastAnnualBaseValuePounds =
        savingConfig
            ?.forecastAnnualBaseValuePounds;

    if (
        !Number.isFinite(
            actualAnnualBaseValuePounds
        ) ||
        !Number.isFinite(
            forecastAnnualBaseValuePounds
        )
    ) {
        return calculateActualForecastVariance(
            null,
            null
        );
    }

    const rowsByContractYear =
        new Map();

    rows.forEach(row => {
        const contractYear =
            getContractYearForDate(
                site,
                row.date
            );

        const contractualData =
            getContractualTariffForDate(
                site,
                row.date
            );

        if (
            !contractYear ||
            !contractualData
        ) {
            return;
        }

        if (
            !rowsByContractYear.has(
                contractYear.number
            )
        ) {
            rowsByContractYear.set(
                contractYear.number,
                {
                    rows: [],
                    contractYear,
                    contractualData
                }
            );
        }

        rowsByContractYear
            .get(contractYear.number)
            .rows
            .push(row);
    });

    const actualSavings = [];
    const forecastSavings = [];

    rowsByContractYear.forEach(
        ({
            rows: contractYearRows,
            contractYear,
            contractualData
        }) => {
            const indexation =
                contractualData
                    ?.indexation;

            const forecastRunHours =
                sumOperationalMetric(
                    contractYearRows,
                    'forecastChpRunHours'
                );

            const potentialRunHours =
                sumOperationalMetric(
                    contractYearRows,
                    'potentialChpRunHours'
                );

            const values = [
                indexation,
                forecastRunHours,
                potentialRunHours
            ];

            if (!values.every(Number.isFinite)) {
                return;
            }

            const forecastPlannedDowntimeHours =
                Math.max(
                    0,
                    potentialRunHours -
                    forecastRunHours
                );

            const eligibleHours =
                forecastRunHours +
                forecastPlannedDowntimeHours;

            const startUtc =
                Date.UTC(
                    contractYear.start.getFullYear(),
                    contractYear.start.getMonth(),
                    contractYear.start.getDate()
                );

            const endExclusive =
                new Date(contractYear.end);

            endExclusive.setDate(
                endExclusive.getDate() + 1
            );

            const endUtc =
                Date.UTC(
                    endExclusive.getFullYear(),
                    endExclusive.getMonth(),
                    endExclusive.getDate()
                );

            const contractPeriodHours =
                (
                    endUtc -
                    startUtc
                ) /
                (1000 * 60 * 60);

            if (
                !Number.isFinite(
                    contractPeriodHours
                ) ||
                contractPeriodHours <= 0
            ) {
                return;
            }

            const periodFraction =
                eligibleHours /
                contractPeriodHours;

            const forecastSaving =
                forecastAnnualBaseValuePounds *
                periodFraction *
                (1 + indexation);

            /*
             * Workbook Actual:
             *
             * (
             *     calculated Actual component
             *     × 0
             * )
             * +
             * Forecast
             */
            const calculatedActualComponent =
                actualAnnualBaseValuePounds *
                periodFraction *
                (1 + indexation) *
                0;

            const actualSaving =
                calculatedActualComponent +
                forecastSaving;

            actualSavings.push(
                actualSaving
            );

            forecastSavings.push(
                forecastSaving
            );
        }
    );

    const actual =
        actualSavings.length > 0
            ? actualSavings.reduce(
                (total, saving) =>
                    total + saving,
                0
            )
            : null;

    const forecast =
        forecastSavings.length > 0
            ? forecastSavings.reduce(
                (total, saving) =>
                    total + saving,
                0
            )
            : null;

    return calculateActualForecastVariance(
        actual,
        forecast
    );
}

function calculateOperationalSaving(site) {
    const rows = getFilteredRows(
        site.hourly || []
    );

    const savingConfig =
        getSiteConfig(site.name)
            ?.supportingData
            ?.demandSideSavings
            ?.deemedSavings
            ?.operationalSavings;

    if (!savingConfig) {
        return calculateActualForecastVariance(
            null,
            null
        );
    }

    const actualAnnualBaseValuePounds =
        savingConfig
            ?.actualAnnualBaseValuePounds;

    const forecastAnnualBaseValuePounds =
        savingConfig
            ?.forecastAnnualBaseValuePounds;

    if (
        !Number.isFinite(
            actualAnnualBaseValuePounds
        ) ||
        !Number.isFinite(
            forecastAnnualBaseValuePounds
        )
    ) {
        return calculateActualForecastVariance(
            null,
            null
        );
    }

    const rowsByContractYear =
        new Map();

    rows.forEach(row => {
        const contractYear =
            getContractYearForDate(
                site,
                row.date
            );

        const contractualData =
            getContractualTariffForDate(
                site,
                row.date
            );

        if (
            !contractYear ||
            !contractualData
        ) {
            return;
        }

        if (
            !rowsByContractYear.has(
                contractYear.number
            )
        ) {
            rowsByContractYear.set(
                contractYear.number,
                {
                    rows: [],
                    contractYear,
                    contractualData
                }
            );
        }

        rowsByContractYear
            .get(contractYear.number)
            .rows
            .push(row);
    });

    const actualSavings = [];
    const forecastSavings = [];

    rowsByContractYear.forEach(
        ({
            rows: contractYearRows,
            contractYear,
            contractualData
        }) => {
            const indexation =
                contractualData
                    ?.indexation;

            const forecastRunHours =
                sumOperationalMetric(
                    contractYearRows,
                    'forecastChpRunHours'
                );

            const potentialRunHours =
                sumOperationalMetric(
                    contractYearRows,
                    'potentialChpRunHours'
                );

            const values = [
                indexation,
                forecastRunHours,
                potentialRunHours
            ];

            if (!values.every(Number.isFinite)) {
                return;
            }

            const forecastPlannedDowntimeHours =
                Math.max(
                    0,
                    potentialRunHours -
                    forecastRunHours
                );

            const eligibleHours =
                forecastRunHours +
                forecastPlannedDowntimeHours;

            const startUtc =
                Date.UTC(
                    contractYear.start
                        .getFullYear(),
                    contractYear.start
                        .getMonth(),
                    contractYear.start
                        .getDate()
                );

            const endExclusive =
                new Date(
                    contractYear.end
                );

            endExclusive.setDate(
                endExclusive.getDate() + 1
            );

            const endUtc =
                Date.UTC(
                    endExclusive.getFullYear(),
                    endExclusive.getMonth(),
                    endExclusive.getDate()
                );

            const contractPeriodHours =
                (
                    endUtc -
                    startUtc
                ) /
                (1000 * 60 * 60);

            if (
                !Number.isFinite(
                    contractPeriodHours
                ) ||
                contractPeriodHours <= 0
            ) {
                return;
            }

            const periodFraction =
                eligibleHours /
                contractPeriodHours;

            /*
             * Workbook D98:
             *
             * Forecast =
             * £140,321
             * × eligible-hours proportion
             * × (1 + indexation)
             */
            const forecastSaving =
                forecastAnnualBaseValuePounds *
                periodFraction *
                (1 + indexation);

            /*
             * Workbook Actual:
             *
             * (
             *   £140,321
             *   × eligible-hours proportion
             *   × (1 + indexation)
             *   × 0
             * )
             * + D98
             */
            const calculatedActualComponent =
                actualAnnualBaseValuePounds *
                periodFraction *
                (1 + indexation) *
                0;

            const actualSaving =
                calculatedActualComponent +
                forecastSaving;

            actualSavings.push(
                actualSaving
            );

            forecastSavings.push(
                forecastSaving
            );
        }
    );

    const actual =
        actualSavings.length > 0
            ? actualSavings.reduce(
                (total, saving) =>
                    total + saving,
                0
            )
            : null;

    const forecast =
        forecastSavings.length > 0
            ? forecastSavings.reduce(
                (total, saving) =>
                    total + saving,
                0
            )
            : null;

    return calculateActualForecastVariance(
        actual,
        forecast
    );
}

function calculateAvoidedCostsSaving(site) {
    const rows = getFilteredRows(
        site.hourly || []
    );

    const annualBaseValuePounds =
        getSiteConfig(site.name)
            ?.supportingData
            ?.demandSideSavings
            ?.avoidedCostsAnnualBaseValuePounds;

    if (!Number.isFinite(annualBaseValuePounds)) {
        return calculateActualForecastVariance(
            null,
            null
        );
    }

    const rowsByContractYear =
        new Map();

    rows.forEach(row => {
        const contractYear =
            getContractYearForDate(
                site,
                row.date
            );

        const contractualData =
            getContractualTariffForDate(
                site,
                row.date
            );

        if (
            !contractYear ||
            !contractualData
        ) {
            return;
        }

        if (
            !rowsByContractYear.has(
                contractYear.number
            )
        ) {
            rowsByContractYear.set(
                contractYear.number,
                {
                    rows: [],
                    contractYear,
                    contractualData
                }
            );
        }

        rowsByContractYear
            .get(contractYear.number)
            .rows
            .push(row);
    });

    const actualSavings = [];
    const forecastSavings = [];

    rowsByContractYear.forEach(
        ({
            rows: contractYearRows,
            contractYear,
            contractualData
        }) => {
            const indexation =
                contractualData
                    ?.indexation;

            const forecastRunHours =
                sumOperationalMetric(
                    contractYearRows,
                    'forecastChpRunHours'
                );

            const potentialRunHours =
                sumOperationalMetric(
                    contractYearRows,
                    'potentialChpRunHours'
                );

            if (
                ![
                    indexation,
                    forecastRunHours,
                    potentialRunHours
                ].every(Number.isFinite)
            ) {
                return;
            }

            const forecastPlannedDowntimeHours =
                Math.max(
                    0,
                    potentialRunHours -
                    forecastRunHours
                );

            const eligibleHours =
                forecastRunHours +
                forecastPlannedDowntimeHours;

            const startUtc =
                Date.UTC(
                    contractYear.start.getFullYear(),
                    contractYear.start.getMonth(),
                    contractYear.start.getDate()
                );

            const endExclusive =
                new Date(contractYear.end);

            endExclusive.setDate(
                endExclusive.getDate() + 1
            );

            const endUtc =
                Date.UTC(
                    endExclusive.getFullYear(),
                    endExclusive.getMonth(),
                    endExclusive.getDate()
                );

            const contractPeriodHours =
                (
                    endUtc -
                    startUtc
                ) /
                (1000 * 60 * 60);

            if (
                !Number.isFinite(contractPeriodHours) ||
                contractPeriodHours <= 0
            ) {
                return;
            }

            const saving =
                annualBaseValuePounds *
                (
                    eligibleHours /
                    contractPeriodHours
                ) *
                (1 + indexation);

            if (Number.isFinite(saving)) {
                actualSavings.push(saving);
                forecastSavings.push(saving);
            }
        }
    );

    const actual =
        actualSavings.length > 0
            ? actualSavings.reduce(
                (total, saving) =>
                    total + saving,
                0
            )
            : null;

    const forecast =
        forecastSavings.length > 0
            ? forecastSavings.reduce(
                (total, saving) =>
                    total + saving,
                0
            )
            : null;

    return calculateActualForecastVariance(
        actual,
        forecast
    );
}

function calculateTotalDemandSideSavings(site) {
    const siteConfig =
        getSiteConfig(site.name);

    const supportingData =
        siteConfig?.supportingData;

    const demandSideSavings =
        supportingData?.demandSideSavings;

    if (!demandSideSavings) {
        return calculateActualForecastVariance(
            null,
            null
        );
    }

    const deemedSavings =
        demandSideSavings
            ?.deemedSavings;

    const deemedSavingsBasis =
        supportingData
            ?.financialReporting
            ?.deemedSavingsBasis ??
        'fixed';

    const results = [];

    /*
     * Lighting differs between the two sites.
     */
    if (deemedSavingsBasis === 'fixed') {
        if (
            Number.isFinite(
                demandSideSavings
                    ?.lightingUpgradeActualAnnualBaseValuePounds
            ) ||
            Number.isFinite(
                demandSideSavings
                    ?.lightingUpgradeForecastAnnualBaseValuePounds
            )
        ) {
            results.push(
                calculateFixedBaseLightingUpgradeSaving(
                    site
                )
            );
        }
    } else {
        if (
            deemedSavings
                ?.lightingUpgrades
        ) {
            results.push(
                calculateEnergyBasedLightingUpgradeSaving(
                    site
                )
            );
        }
    }

    /*
     * Controls & BMS now uses one shared calculation.
     * Site-specific base values and multiplier come
     * from configuration.
     */
    if (
        demandSideSavings
            ?.bmsSystemEfficiencyImprovements ||
        deemedSavings
            ?.bmsSystemEfficiencyImprovements
    ) {
        results.push(
            calculateControlsAndBMSSaving(
                site
            )
        );
    }

    if (
        deemedSavings
            ?.heatingDistribution
    ) {
        results.push(
            calculateHeatingDistributionSaving(
                site
            )
        );
    }

    if (
        deemedSavings
            ?.airHandlingUnitEcFans
    ) {
        results.push(
            calculateAirHandlingUnitEcFansSaving(
                site
            )
        );
    }

    if (
        deemedSavings
            ?.chillerUpgrades
    ) {
        results.push(
            calculateChillerUpgradesSaving(
                site
            )
        );
    }

    if (
        deemedSavings
            ?.redundantEnergyCentreFans
    ) {
        results.push(
            calculateRedundantEnergyCentreFansSaving(
                site
            )
        );
    }

    if (
        deemedSavings
            ?.insulation
    ) {
        results.push(
            calculateInsulationSaving(
                site
            )
        );
    }

    if (
        deemedSavings
            ?.avoidedSteamLosses
    ) {
        results.push(
            calculateAvoidedSteamLossesSaving(
                site
            )
        );
    }

    if (
        deemedSavings
            ?.steamTrapSavings
    ) {
        results.push(
            calculateSteamTrapSaving(
                site
            )
        );
    }

    if (
        deemedSavings
            ?.operationalSavings
    ) {
        results.push(
            calculateOperationalSaving(
                site
            )
        );
    }

    /*
     * Cheltenham Avoided Costs already returns its
     * complete Actual / Forecast / Variance result.
     */
    if (
        Number.isFinite(
            demandSideSavings
                ?.avoidedCostsAnnualBaseValuePounds
        )
    ) {
        results.push(
            calculateAvoidedCostsSaving(
                site
            )
        );
    }

    if (results.length === 0) {
        return calculateActualForecastVariance(
            null,
            null
        );
    }

    const actualValues =
        results.map(result =>
            result?.actual
        );

    const forecastValues =
        results.map(result =>
            result?.forecast
        );

    /*
     * If a configured contractual component is
     * unavailable, don't show an apparently complete
     * Demand-Side / Deemed Savings total.
     */
    const actual =
        actualValues.every(Number.isFinite)
            ? actualValues.reduce(
                (total, value) =>
                    total + value,
                0
            )
            : null;

    const forecast =
        forecastValues.every(Number.isFinite)
            ? forecastValues.reduce(
                (total, value) =>
                    total + value,
                0
            )
            : null;

    return calculateActualForecastVariance(
        actual,
        forecast
    );
}

// SECTION - ACTUAL TARIFF CALCULATIONS
/*
 * Site Performance quantities are shared between
 * contractual and actual-tariff reporting.
 *
 * The Cheltenham workbooks produced different values
 * only because their source reporting timestamps were
 * inconsistent. When the date/time boundaries were
 * aligned, the operational quantities matched.
 *
 * Separate Actual functions are therefore required only
 * where the workbook calculation, tariff, carbon factor,
 * or underlying quantity genuinely differs.
 */

// Section Table 1: CHP data
function calculateActualExportElectricityDayKWh(
    site
) {
    const rows = getFilteredRows(
        site.hourly || []
    );

    return sumOperationalMetric(
        rows,
        'exportElectricityDayKWh'
    );
}

function calculateActualExportElectricityNightKWh(
    site
) {
    const rows = getFilteredRows(
        site.hourly || []
    );

    return sumOperationalMetric(
        rows,
        'exportElectricityNightKWh'
    );
}

// Section Table 2: Actual Carbon
function calculateActualChpElectricalOutputCarbonSaving(
    site
) {
    const rows =
        getActualTariffRows(site);

    const generationDay =
        calculateActualForecastVariance(
            sumOperationalMetric(
                rows,
                'chpGenerationDayKWh'
            ),
            sumOperationalMetric(
                rows,
                'forecastChpGenerationDayKWh'
            )
        );

    const generationNight =
        calculateActualForecastVariance(
            sumOperationalMetric(
                rows,
                'chpGenerationNightKWh'
            ),
            sumOperationalMetric(
                rows,
                'forecastChpGenerationNightKWh'
            )
        );

    const exportDay =
        calculateActualForecastVariance(
            sumOperationalMetric(
                rows,
                'exportElectricityDayKWh'
            ),
            0
        );

    const exportNight =
        calculateActualForecastVariance(
            sumOperationalMetric(
                rows,
                'exportElectricityNightKWh'
            ),
            0
        );

    const parasiticDay =
        calculateActualForecastVariance(
            sumOperationalMetric(
                rows,
                'chpParasiticDayKWh'
            ),
            sumOperationalMetric(
                rows,
                'forecastChpParasiticDayKWh'
            )
        );

    const parasiticNight =
        calculateActualForecastVariance(
            sumOperationalMetric(
                rows,
                'chpParasiticNightKWh'
            ),
            sumOperationalMetric(
                rows,
                'forecastChpParasiticNightKWh'
            )
        );

    const tariffRows = rows
        .map(row =>
            getActualTariffForDate(
                site,
                row.date
            )
        )
        .filter(tariff =>
            Number.isFinite(
                tariff?.carbonFactorElec
            )
        );

    if (tariffRows.length === 0) {
        return calculateActualForecastVariance(
            null,
            null
        );
    }

    const electricityCarbonFactor =
        tariffRows.reduce(
            (total, tariff) =>
                total + tariff.carbonFactorElec,
            0
        ) /
        tariffRows.length;

    const calculateSaving = (
        generationDayKWh,
        generationNightKWh,
        exportDayKWh,
        exportNightKWh,
        parasiticDayKWh,
        parasiticNightKWh
    ) => {
        const values = [
            generationDayKWh,
            generationNightKWh,
            exportDayKWh,
            exportNightKWh,
            parasiticDayKWh,
            parasiticNightKWh,
            electricityCarbonFactor
        ];

        if (!values.every(Number.isFinite)) {
            return null;
        }

        const netOutputKWh =
            generationDayKWh +
            generationNightKWh -
            exportDayKWh -
            exportNightKWh -
            parasiticDayKWh -
            parasiticNightKWh;

        return (
            netOutputKWh *
            electricityCarbonFactor /
            1000
        );
    };

    const actual = calculateSaving(
        generationDay.actual,
        generationNight.actual,
        exportDay.actual,
        exportNight.actual,
        parasiticDay.actual,
        parasiticNight.actual
    );

    const forecast = calculateSaving(
        generationDay.forecast,
        generationNight.forecast,
        exportDay.forecast,
        exportNight.forecast,
        parasiticDay.forecast,
        parasiticNight.forecast
    );

    return calculateActualForecastVariance(
        actual,
        forecast
    );
}

function calculateActualChpThermalOutputCarbonSaving(
    site
) {
    const rows =
        getActualTariffRows(site);

    const referenceBoilerEfficiency =
        getSiteConfig(site.name)
            ?.calculationFactors
            ?.referenceBoilerEfficiency;

    const tariffRows = rows
        .map(row =>
            getActualTariffForDate(
                site,
                row.date
            )
        )
        .filter(tariff =>
            Number.isFinite(
                tariff?.carbonFactorGas
            )
        );

    if (tariffRows.length === 0) {
        return calculateActualForecastVariance(
            null,
            null
        );
    }

    const actualGasFactor =
        tariffRows.reduce(
            (total, tariff) =>
                total + tariff.carbonFactorGas,
            0
        ) /
        tariffRows.length;

    const calculateSaving = (
        chpSteamKWh,
        chpLthwUtilisedKWh
    ) => {
        const values = [
            chpSteamKWh,
            chpLthwUtilisedKWh,
            referenceBoilerEfficiency,
            actualGasFactor
        ];

        if (
            !values.every(Number.isFinite) ||
            referenceBoilerEfficiency <= 0
        ) {
            return null;
        }

        return (
            (
                chpSteamKWh +
                chpLthwUtilisedKWh
            ) /
            referenceBoilerEfficiency *
            actualGasFactor /
            1000
        );
    };

    const actualLthwUtilised =
        sumOperationalMetric(
            rows,
            'chpLthwUtilised'
        );

    const exhaustRecoveredLthw =
        sumOperationalMetric(
            rows,
            'chpExhaustRecoveredLthwKWh'
        );

    const actualLthwKWh =
        Number.isFinite(actualLthwUtilised)
            ? actualLthwUtilised +
                (exhaustRecoveredLthw ?? 0)
            : null;

    const forecastLthwKWh =
        sumOperationalMetric(
            rows,
            'forecastChpLthwUtilised'
        );

    const actual = calculateSaving(
        sumOperationalMetric(
            rows,
            'chpSteamKWh'
        ),
        actualLthwKWh
    );

    const forecast = calculateSaving(
        sumOperationalMetric(
            rows,
            'forecastChpSteamKWh'
        ),
        forecastLthwKWh
    );

    return calculateActualForecastVariance(
        actual,
        forecast
    );
}

function calculateActualChpGasConsumptionCarbon(
    site
) {
    const rows =
        getActualTariffRows(site);

    const tariffRows = rows
        .map(row =>
            getActualTariffForDate(
                site,
                row.date
            )
        )
        .filter(tariff =>
            Number.isFinite(
                tariff?.carbonFactorGas
            )
        );

    if (tariffRows.length === 0) {
        return calculateActualForecastVariance(
            null,
            null
        );
    }

    const actualGasFactor =
        tariffRows.reduce(
            (total, tariff) =>
                total + tariff.carbonFactorGas,
            0
        ) /
        tariffRows.length;

    const calculateConsumptionCarbon = (
        chpGasKWh
    ) => {
        if (
            !Number.isFinite(chpGasKWh) ||
            !Number.isFinite(actualGasFactor)
        ) {
            return null;
        }

        return -(
            chpGasKWh *
            actualGasFactor /
            1000
        );
    };

    const actual =
        calculateConsumptionCarbon(
            sumOperationalMetric(
                rows,
                'chpGasEnergyKWh'
            )
        );

    const forecast =
        calculateConsumptionCarbon(
            sumOperationalMetric(
                rows,
                'forecastChpGasEnergyKWh'
            )
        );

    return calculateActualForecastVariance(
        actual,
        forecast
    );
}

function calculateActualChpCarbonSaving(site) {
    const electrical =
        calculateActualChpElectricalOutputCarbonSaving(
            site
        );

    const thermal =
        calculateActualChpThermalOutputCarbonSaving(
            site
        );

    const gasInput =
        calculateActualChpGasConsumptionCarbon(
            site
        );

        console.log('CHP ACTUAL CARBON CHECK', {
    electrical: electrical.actual,
    thermal: thermal.actual,
    gasInput: gasInput.actual,
    total:
        electrical.actual +
        thermal.actual +
        gasInput.actual
});

    const calculateTotal = (
        electricalValue,
        thermalValue,
        gasInputValue
    ) => {
        const values = [
            electricalValue,
            thermalValue,
            gasInputValue
        ];

        if (!values.every(Number.isFinite)) {
            return null;
        }

        // gasInputValue is already negative.
        return (
            electricalValue +
            thermalValue +
            gasInputValue
        );
    };

    const actual = calculateTotal(
        electrical.actual,
        thermal.actual,
        gasInput.actual
    );

    const forecast = calculateTotal(
        electrical.forecast,
        thermal.forecast,
        gasInput.forecast
    );

    return calculateActualForecastVariance(
        actual,
        forecast
    );
}

function calculateActualBoilerEfficiencyCarbonSaving(
    site
) {
    const rows =
        getActualTariffRows(site);

    const referenceBoilerEfficiency =
        getSiteConfig(site.name)
            ?.calculationFactors
            ?.referenceBoilerEfficiency;

    const tariffRows = rows
        .map(row =>
            getActualTariffForDate(
                site,
                row.date
            )
        )
        .filter(tariff =>
            Number.isFinite(
                tariff?.carbonFactorGas
            )
        );

    if (tariffRows.length === 0) {
        return calculateActualForecastVariance(
            null,
            null
        );
    }

    const actualGasFactor =
        tariffRows.reduce(
            (total, tariff) =>
                total + tariff.carbonFactorGas,
            0
        ) /
        tariffRows.length;

    const calculateSaving = (
        boilerHeatKWh,
        boilerGasKWh
    ) => {
        const values = [
            boilerHeatKWh,
            boilerGasKWh,
            referenceBoilerEfficiency,
            actualGasFactor
        ];

        if (
            !values.every(Number.isFinite) ||
            referenceBoilerEfficiency <= 0
        ) {
            return null;
        }

        const gasAtReferenceEfficiency =
            boilerHeatKWh /
            referenceBoilerEfficiency;

        return (
            (
                gasAtReferenceEfficiency -
                boilerGasKWh
            ) *
            actualGasFactor /
            1000
        );
    };

    const actual = calculateSaving(
        sumOperationalMetric(
            rows,
            'boilerSteamKWh'
        ),
        sumOperationalMetric(
            rows,
            'boilerGasEnergyKWh'
        )
    );

    const forecast = calculateSaving(
        sumOperationalMetric(
            rows,
            'forecastBoilerSteamKWh'
        ),
        sumOperationalMetric(
            rows,
            'forecastBoilerGasEnergyKWh'
        )
    );

    return calculateActualForecastVariance(
        actual,
        forecast
    );
}

function calculateActualHeatPumpCarbonTonnesSaving(
    site
) {
    const rows =
        getActualTariffRows(site);

    const referenceBoilerEfficiency =
        getSiteConfig(site.name)
            ?.calculationFactors
            ?.referenceBoilerEfficiency;

    const tariffRows = rows
        .map(row =>
            getActualTariffForDate(
                site,
                row.date
            )
        )
        .filter(tariff =>
            Number.isFinite(
                tariff?.carbonFactorGas
            ) &&
            Number.isFinite(
                tariff?.carbonFactorElec
            )
        );

    if (tariffRows.length === 0) {
        return calculateActualForecastVariance(
            null,
            null
        );
    }

    const actualGasFactor =
        tariffRows.reduce(
            (total, tariff) =>
                total + tariff.carbonFactorGas,
            0
        ) /
        tariffRows.length;

    const actualElecFactor =
        tariffRows.reduce(
            (total, tariff) =>
                total + tariff.carbonFactorElec,
            0
        ) /
        tariffRows.length;

    const calculateSaving = (
        generatedHeatKWh,
        electricityDayKWh,
        electricityNightKWh
    ) => {
        const values = [
            generatedHeatKWh,
            electricityDayKWh,
            electricityNightKWh,
            referenceBoilerEfficiency,
            actualGasFactor,
            actualElecFactor
        ];

        if (
            !values.every(Number.isFinite) ||
            referenceBoilerEfficiency <= 0
        ) {
            return null;
        }

        const avoidedBoilerTonnes =
            generatedHeatKWh /
            referenceBoilerEfficiency *
            actualGasFactor /
            1000;

        const heatPumpElectricityTonnes =
            (
                electricityDayKWh +
                electricityNightKWh
            ) *
            actualElecFactor /
            1000;

        return (
            avoidedBoilerTonnes -
            heatPumpElectricityTonnes
        );
    };

    const actual = calculateSaving(
        sumOperationalMetric(
            rows,
            'heatPumpGeneratedHeatKWh'
        ),
        sumOperationalMetric(
            rows,
            'heatPumpElectricityDayKWh'
        ),
        sumOperationalMetric(
            rows,
            'heatPumpElectricityNightKWh'
        )
    );

    const forecast = calculateSaving(
        sumOperationalMetric(
            rows,
            'forecastHeatPumpGeneratedHeatKWh'
        ),
        sumOperationalMetric(
            rows,
            'forecastHeatPumpElectricityDayKWh'
        ),
        sumOperationalMetric(
            rows,
            'forecastHeatPumpElectricityNightKWh'
        )
    );

    return calculateActualForecastVariance(
        actual,
        forecast
    );
}

function calculateActualSolarCarbonSaving(
    site
) {
    const rows =
        getActualTariffRows(site);

    const solarDay =
        calculateActualForecastVariance(
            sumOperationalMetric(
                rows,
                'solarGenerationDayKWh'
            ),
            sumOperationalMetric(
                rows,
                'forecastSolarGenerationDayKWh'
            )
        );

    const solarNight =
        calculateActualForecastVariance(
            sumOperationalMetric(
                rows,
                'solarGenerationNightKWh'
            ),
            sumOperationalMetric(
                rows,
                'forecastSolarGenerationNightKWh'
            )
        );

    const tariffRows = rows
        .map(row =>
            getActualTariffForDate(
                site,
                row.date
            )
        )
        .filter(tariff =>
            Number.isFinite(
                tariff?.carbonFactorElec
            )
        );

    if (tariffRows.length === 0) {
        return calculateActualForecastVariance(
            null,
            null
        );
    }

    const actualElectricityCarbonFactor =
        tariffRows.reduce(
            (total, tariff) =>
                total + tariff.carbonFactorElec,
            0
        ) /
        tariffRows.length;

    const calculateSaving = (
        solarDayKWh,
        solarNightKWh
    ) => {
        const values = [
            solarDayKWh,
            solarNightKWh,
            actualElectricityCarbonFactor
        ];

        if (!values.every(Number.isFinite)) {
            return null;
        }

        return (
            (
                solarDayKWh +
                solarNightKWh
            ) *
            actualElectricityCarbonFactor /
            1000
        );
    };

    const actual = calculateSaving(
        solarDay.actual,
        solarNight.actual
    );

    const forecast = calculateSaving(
        solarDay.forecast,
        solarNight.forecast
    );

    return calculateActualForecastVariance(
        actual,
        forecast
    );
}

function calculateActualNetCarbonSaving(site) {
    const results = [
        calculateActualChpElectricalOutputCarbonSaving(
            site
        ),
        calculateActualChpThermalOutputCarbonSaving(
            site
        ),
        calculateActualChpGasConsumptionCarbon(
            site
        ),
        calculateActualBoilerEfficiencyCarbonSaving(
            site
        ),
        calculateActualHeatPumpCarbonTonnesSaving(
            site
        ),
        calculateActualSolarCarbonSaving(
            site
        )
    ];

    const supportsDemandSideWorks =
        Number.isFinite(
            getSiteConfig(site.name)
                ?.supportingData
                ?.demandSideSavings
                ?.demandSideWorksAnnualCarbonSavingTonnes
        );

    if (supportsDemandSideWorks) {
        results.push(
            calculateDemandSideWorksCarbonSaving(
                site
            )
        );
    }

    const sumAvailableValues = values => {
        const availableValues =
            values.filter(Number.isFinite);

        if (availableValues.length === 0) {
            return null;
        }

        return availableValues.reduce(
            (total, value) =>
                total + value,
            0
        );
    };

    const actual =
        sumAvailableValues(
            results.map(result =>
                result?.actual
            )
        );

    const forecast =
        sumAvailableValues(
            results.map(result =>
                result?.forecast
            )
        );

    return calculateActualForecastVariance(
        actual,
        forecast
    );
}

// Section Table 3: Actual Tariff Money Values
function calculateActualGuaranteedDisplacedElectricityDaySaving(
    site,
    tariffGetter = getActualTariffForDate
) {
    const rows = getFilteredRows(
        site.hourly || []
    );

    const calculateSaving = (
        generationDayKWh,
        parasiticDayKWh,
        exportDayKWh,
        actualRatePencePerKWh
    ) => {
        const values = [
            generationDayKWh,
            parasiticDayKWh,
            exportDayKWh,
            actualRatePencePerKWh
        ];

        if (!values.every(Number.isFinite)) {
            return null;
        }

        const displacedElectricityDayKWh =
            generationDayKWh -
            parasiticDayKWh -
            exportDayKWh;

        return (
            displacedElectricityDayKWh *
            actualRatePencePerKWh /
            100
        );
    };

    const actualSavings = [];
    const forecastSavings = [];

    const exportMetric =
        getActualSavingsMetricName(
            site,
            'displacedElectricityExportDayMetric',
            'exportElectricityDayKWh'
        );

    rows.forEach(row => {
        const metrics =
            row.operationalMetrics;

        const tariff =
            tariffGetter(
                site,
                row.date
            );

        if (!tariff) {
            return;
        }

        const actualRatePencePerKWh =
            tariff.importElectricityDayPencePerKWh +
            tariff.electricityCclPencePerKWh;

        const actualSaving =
            calculateSaving(
                metrics?.chpGenerationDayKWh,
                metrics?.chpParasiticDayKWh,
                metrics?.[exportMetric],
                actualRatePencePerKWh
            );

        if (Number.isFinite(actualSaving)) {
            actualSavings.push(actualSaving);
        }

        const forecastSaving =
            calculateSaving(
                metrics?.forecastChpGenerationDayKWh,
                metrics?.forecastChpParasiticDayKWh,
                0,
                actualRatePencePerKWh
            );

        if (Number.isFinite(forecastSaving)) {
            forecastSavings.push(forecastSaving);
        }
    });

        const actual =
            actualSavings.length > 0
                ? actualSavings.reduce(
                    (total, saving) =>
                        total + saving,
                    0
                )
                : null;

        const forecast =
            forecastSavings.length > 0
                ? forecastSavings.reduce(
                    (total, saving) =>
                        total + saving,
                    0
                )
                : null;

        return calculateActualForecastVariance(
            actual,
            forecast
        );
}

function calculateActualGuaranteedDisplacedElectricityNightSaving(site,
    tariffGetter = getActualTariffForDate) {
    const rows = getFilteredRows(
        site.hourly || []
    );

    const calculateSaving = (
        generationNightKWh,
        parasiticNightKWh,
        exportNightKWh,
        actualRatePencePerKWh
    ) => {
        const values = [
            generationNightKWh,
            parasiticNightKWh,
            exportNightKWh,
            actualRatePencePerKWh
        ];

        if (!values.every(Number.isFinite)) {
            return null;
        }

        const displacedElectricityNightKWh =
            generationNightKWh -
            parasiticNightKWh -
            exportNightKWh;

        return (
            displacedElectricityNightKWh *
            actualRatePencePerKWh /
            100
        );
    };

    const actualSavings = [];
    const forecastSavings = [];

    const exportMetric =
        getActualSavingsMetricName(
            site,
            'displacedElectricityExportNightMetric',
            'exportElectricityNightKWh'
        );

    rows.forEach(row => {
        const metrics =
            row.operationalMetrics;

        const tariff =
            tariffGetter(
                site,
                row.date
            );

        if (!tariff) {
            return;
        }

        const actualRatePencePerKWh =
            tariff.importElectricityNightPencePerKWh +
            tariff.electricityCclPencePerKWh;

        const actualSaving =
            calculateSaving(
                metrics?.chpGenerationNightKWh,
                metrics?.chpParasiticNightKWh,
                metrics?.[exportMetric],
                actualRatePencePerKWh
            );

        if (Number.isFinite(actualSaving)) {
            actualSavings.push(actualSaving);
        }

        const forecastSaving =
            calculateSaving(
                metrics?.forecastChpGenerationNightKWh,
                metrics?.forecastChpParasiticNightKWh,
                0,
                actualRatePencePerKWh
            );

        if (Number.isFinite(forecastSaving)) {
            forecastSavings.push(forecastSaving);
        }
    });

        const actual =
            actualSavings.length > 0
                ? actualSavings.reduce(
                    (total, saving) =>
                        total + saving,
                    0
                )
                : null;

        const forecast =
            forecastSavings.length > 0
                ? forecastSavings.reduce(
                    (total, saving) =>
                        total + saving,
                    0
                )
                : null;

        return calculateActualForecastVariance(
            actual,
            forecast
        );
}

function calculateActualGuaranteedChpSteamSaving(site,
    tariffGetter = getActualTariffForDate) {
    const rows = getFilteredRows(
        site.hourly || []
    );

    const siteConfig =
        getSiteConfig(site.name);

    const referenceBoilerEfficiency =
        siteConfig
            ?.calculationFactors
            ?.referenceBoilerEfficiency;

    const calculateSaving = (
        steamKWh,
        actualGasRatePencePerKWh
    ) => {
        const values = [
            steamKWh,
            actualGasRatePencePerKWh,
            referenceBoilerEfficiency
        ];

        if (
            !values.every(Number.isFinite) ||
            referenceBoilerEfficiency <= 0
        ) {
            return null;
        }

        return (
            steamKWh /
            referenceBoilerEfficiency *
            actualGasRatePencePerKWh /
            100
        );
    };

    const actualSavings = [];
    const forecastSavings = [];

    rows.forEach(row => {
        const metrics =
            row.operationalMetrics;

        const tariff =
            tariffGetter(
                site,
                row.date
            );

        if (!tariff) {
            return;
        }

        const actualGasRatePencePerKWh =
            tariff.gasPencePerKWh +
            tariff.gasCclPencePerKWh;

        const actualSaving =
            calculateSaving(
                metrics?.chpSteamKWh,
                actualGasRatePencePerKWh
            );

        if (Number.isFinite(actualSaving)) {
            actualSavings.push(actualSaving);
        }

        const forecastSaving =
            calculateSaving(
                metrics?.forecastChpSteamKWh,
                actualGasRatePencePerKWh
            );

        if (Number.isFinite(forecastSaving)) {
            forecastSavings.push(forecastSaving);
        }
    });

    const actual =
        actualSavings.length > 0
            ? actualSavings.reduce(
                (total, saving) =>
                    total + saving,
                0
            )
            : null;

    const forecast =
        forecastSavings.length > 0
            ? forecastSavings.reduce(
                (total, saving) =>
                    total + saving,
                0
            )
            : null;

    return calculateActualForecastVariance(
        actual,
        forecast
    );
}

function calculateActualGuaranteedChpLthwSaving(site,
    tariffGetter = getActualTariffForDate) {
    const rows = getFilteredRows(
        site.hourly || []
    );

    const siteConfig =
        getSiteConfig(site.name);

    const referenceBoilerEfficiency =
        siteConfig
            ?.calculationFactors
            ?.referenceBoilerEfficiency;

    const calculateSaving = (
        chpLthwKWh,
        actualGasRatePencePerKWh
    ) => {
        const values = [
            chpLthwKWh,
            actualGasRatePencePerKWh,
            referenceBoilerEfficiency
        ];

        if (
            !values.every(Number.isFinite) ||
            referenceBoilerEfficiency <= 0
        ) {
            return null;
        }

        return (
            chpLthwKWh /
            referenceBoilerEfficiency *
            actualGasRatePencePerKWh /
            100
        );
    };

    const actualSavings = [];
    const forecastSavings = [];

    rows.forEach(row => {
        const metrics =
            row.operationalMetrics;

        const tariff =
            tariffGetter(
                site,
                row.date
            );

        if (!tariff) {
            return;
        }

        const actualGasRatePencePerKWh =
            tariff.gasPencePerKWh +
            tariff.gasCclPencePerKWh;

        const lthwMethod =
            siteConfig
                ?.supportingData
                ?.actualSavingsMethods
                ?.lthw ??
            'utilised';

        let actualLthwKWh = null;

        if (lthwMethod === 'utilised') {
            actualLthwKWh =
                metrics?.chpLthwUtilised;
        }

        if (
            lthwMethod ===
            'generatedRejectedRecovered'
        ) {
            const generatedKWh =
                metrics?.chpLthwGenerated;

            const rejectedKWh =
                metrics?.chpLthwRejected;

            const recoveredKWh =
                metrics?.chpExhaustRecoveredLthwKWh;

            if (
                Number.isFinite(generatedKWh) &&
                Number.isFinite(rejectedKWh) &&
                Number.isFinite(recoveredKWh)
            ) {
                actualLthwKWh =
                    generatedKWh -
                    rejectedKWh +
                    recoveredKWh;
            }
        }

        const actualSaving =
            calculateSaving(
                actualLthwKWh,
                actualGasRatePencePerKWh
            );

        if (Number.isFinite(actualSaving)) {
            actualSavings.push(actualSaving);
        }

        const forecastSaving =
            calculateSaving(
                metrics?.forecastChpLthwUtilised,
                actualGasRatePencePerKWh
            );

        if (Number.isFinite(forecastSaving)) {
            forecastSavings.push(forecastSaving);
        }
    });

    const actual =
        actualSavings.length > 0
            ? actualSavings.reduce(
                (total, saving) =>
                    total + saving,
                0
            )
            : null;

    const forecast =
        forecastSavings.length > 0
            ? forecastSavings.reduce(
                (total, saving) =>
                    total + saving,
                0
            )
            : null;

    return calculateActualForecastVariance(
        actual,
        forecast
    );
}

function calculateActualGuaranteedChpGasInputSaving(site,
    tariffGetter = getActualTariffForDate) {
    const rows = getFilteredRows(
        site.hourly || []
    );

    const calculateSaving = (
        chpGasKWh,
        gasPencePerKWh
    ) => {
        const values = [
            chpGasKWh,
            gasPencePerKWh
        ];

        if (!values.every(Number.isFinite)) {
            return null;
        }

        return (
            -chpGasKWh *
            gasPencePerKWh /
            100
        );
    };

    const actualSavings = [];
    const forecastSavings = [];

    rows.forEach(row => {
        const metrics =
            row.operationalMetrics;

        const tariff =
            tariffGetter(
                site,
                row.date
            );

        if (!tariff) {
            return;
        }

        const actualSaving =
            calculateSaving(
                metrics?.chpGasEnergyKWh,
                tariff.gasPencePerKWh
            );

        if (Number.isFinite(actualSaving)) {
            actualSavings.push(actualSaving);
        }

        const forecastSaving =
            calculateSaving(
                metrics?.forecastChpGasEnergyKWh,
                tariff.gasPencePerKWh
            );

        if (Number.isFinite(forecastSaving)) {
            forecastSavings.push(forecastSaving);
        }
    });

    const actual =
        actualSavings.length > 0
            ? actualSavings.reduce(
                (total, saving) =>
                    total + saving,
                0
            )
            : null;

    const forecast =
        forecastSavings.length > 0
            ? forecastSavings.reduce(
                (total, saving) =>
                    total + saving,
                0
            )
            : null;

    return calculateActualForecastVariance(
        actual,
        forecast
    );
}

function calculateActualGuaranteedCclSaving(site,
    tariffGetter = getActualTariffForDate) {
    const rows = getFilteredRows(
        site.hourly || []
    );

    const calculateSaving = (
        boilerGasKWh,
        gasCclPencePerKWh
    ) => {
        const values = [
            boilerGasKWh,
            gasCclPencePerKWh
        ];

        if (!values.every(Number.isFinite)) {
            return null;
        }

        return (
            boilerGasKWh *
            gasCclPencePerKWh /
            100
        );
    };

    const actualSavings = [];
    const forecastSavings = [];

    rows.forEach(row => {
        const metrics =
            row.operationalMetrics;

        const tariff =
            tariffGetter(
                site,
                row.date
            );

        if (!tariff) {
            return;
        }

        const actualSaving =
            calculateSaving(
                metrics?.boilerGasEnergyKWh,
                tariff.gasCclPencePerKWh
            );

        if (Number.isFinite(actualSaving)) {
            actualSavings.push(actualSaving);
        }

        const forecastSaving =
            calculateSaving(
                metrics?.forecastBoilerGasEnergyKWh,
                tariff.gasCclPencePerKWh
            );

        if (Number.isFinite(forecastSaving)) {
            forecastSavings.push(forecastSaving);
        }
    });

    const actual =
        actualSavings.length > 0
            ? actualSavings.reduce(
                (total, saving) =>
                    total + saving,
                0
            )
            : null;

    const forecast =
        forecastSavings.length > 0
            ? forecastSavings.reduce(
                (total, saving) =>
                    total + saving,
                0
            )
            : null;

    return calculateActualForecastVariance(
        actual,
        forecast
    );
}

function calculateActualGuaranteedBoilerEfficiencySaving(site,
    tariffGetter = getActualTariffForDate) {
    const rows =
        getActualTariffRows(site);

    const siteConfig =
        getSiteConfig(site.name);

    const boilerEfficiencyOverride =
        siteConfig
            ?.supportingData
            ?.actualTariffs
            ?.actualTariffBoilerEfficiency;

    const referenceBoilerEfficiency =
        siteConfig
            ?.calculationFactors
            ?.referenceBoilerEfficiency;

    const tariffRows = rows
        .map(row =>
            tariffGetter(
                site,
                row.date
            )
        )
        .filter(tariff =>
            Number.isFinite(
                tariff?.gasPencePerKWh
            ) &&
            Number.isFinite(
                tariff?.gasCclPencePerKWh
            )
        );

    if (tariffRows.length === 0) {
        return calculateActualForecastVariance(
            null,
            null
        );
    }

    const gasPencePerKWh =
        tariffRows.reduce(
            (total, tariff) =>
                total +
                tariff.gasPencePerKWh,
            0
        ) /
        tariffRows.length;

    const gasCclPencePerKWh =
        tariffRows.reduce(
            (total, tariff) =>
                total +
                tariff.gasCclPencePerKWh,
            0
        ) /
        tariffRows.length;

    const calculateSaving = (
        boilerHeatKWh,
        boilerGasKWh
    ) => {
        const boilerEfficiency =
            Number.isFinite(
                boilerEfficiencyOverride
            )
                ? boilerEfficiencyOverride
                : (
                    Number.isFinite(boilerHeatKWh) &&
                    Number.isFinite(boilerGasKWh) &&
                    boilerGasKWh > 0
                        ? boilerHeatKWh /
                            boilerGasKWh
                        : null
                );

        const values = [
            boilerHeatKWh,
            boilerEfficiency,
            referenceBoilerEfficiency,
            gasPencePerKWh,
            gasCclPencePerKWh
        ];

        if (
            !values.every(Number.isFinite) ||
            boilerEfficiency <= 0 ||
            referenceBoilerEfficiency <= 0
        ) {
            return null;
        }

        const gasSavingKWh =
            boilerHeatKWh *
            (
                1 /
                    referenceBoilerEfficiency -
                1 /
                    boilerEfficiency
            );

        const actualGasRatePencePerKWh =
            gasPencePerKWh +
            gasCclPencePerKWh;

        return (
            gasSavingKWh *
            actualGasRatePencePerKWh /
            100
        );
    };

    const actual = calculateSaving(
        sumOperationalMetric(
            rows,
            'boilerSteamKWh'
        ),
        sumOperationalMetric(
            rows,
            'boilerGasEnergyKWh'
        )
    );

    const forecast = calculateSaving(
        sumOperationalMetric(
            rows,
            'forecastBoilerSteamKWh'
        ),
        sumOperationalMetric(
            rows,
            'forecastBoilerGasEnergyKWh'
        )
    );

    return calculateActualForecastVariance(
        actual,
        forecast
    );
}

function calculateActualGuaranteedChpDuosSaving(site,
    tariffGetter = getActualTariffForDate) {
    const rows = getFilteredRows(
        site.hourly || []
    );

    const actualSavings = [];
    const forecastSavings = [];

    rows.forEach(row => {
        const duosBand =
            getDuosBand(
                row,
                site
            );

        if (!duosBand) {
            return;
        }

        const tariff =
            tariffGetter(
                site,
                row.date
            );

        if (!tariff) {
            return;
        }

        const rateByBand = {
            red:
                tariff.duosRedPencePerKWh,
            amber:
                tariff.duosAmberPencePerKWh,
            green:
                tariff.duosGreenPencePerKWh
        };

        const duosRatePencePerKWh =
            rateByBand[duosBand];

        if (
            !Number.isFinite(
                duosRatePencePerKWh
            )
        ) {
            return;
        }

        const metrics =
            row.operationalMetrics;

        const actualValues = [
            metrics?.chpGenerationDayKWh,
            metrics?.chpGenerationNightKWh,
            metrics?.exportElectricityDayKWh,
            metrics?.exportElectricityNightKWh,
            metrics?.chpParasiticDayKWh,
            metrics?.chpParasiticNightKWh
        ];

        if (
            actualValues.every(
                Number.isFinite
            )
        ) {
            const actualDuosKWh =
                actualValues[0] +
                actualValues[1] -
                actualValues[2] -
                actualValues[3] -
                actualValues[4] -
                actualValues[5];

            actualSavings.push(
                actualDuosKWh *
                duosRatePencePerKWh /
                100
            );
        }

        const forecastValues = [
            metrics?.forecastChpGenerationDayKWh,
            metrics?.forecastChpGenerationNightKWh,
            metrics?.forecastChpParasiticDayKWh,
            metrics?.forecastChpParasiticNightKWh
        ];

        if (
            forecastValues.every(
                Number.isFinite
            )
        ) {
            // Forecast Export Electricity Day/Night
            // are contractually fixed at zero.
            const forecastDuosKWh =
                forecastValues[0] +
                forecastValues[1] -
                forecastValues[2] -
                forecastValues[3];

            forecastSavings.push(
                forecastDuosKWh *
                duosRatePencePerKWh /
                100
            );
        }
    });

    const actual =
        actualSavings.length > 0
            ? actualSavings.reduce(
                (total, saving) =>
                    total + saving,
                0
            )
            : null;

    const forecast =
        forecastSavings.length > 0
            ? forecastSavings.reduce(
                (total, saving) =>
                    total + saving,
                0
            )
            : null;

    return calculateActualForecastVariance(
        actual,
        forecast
    );
}

function calculateActualGuaranteedSolarDuosSaving(site,
    tariffGetter = getActualTariffForDate) {
    const rows = getFilteredRows(
        site.hourly || []
    );

    const actualSavings = [];
    const forecastSavings = [];

    rows.forEach(row => {
        const duosBand =
            getDuosBand(
                row,
                site
            );

        if (!duosBand) {
            return;
        }

        const tariff =
            tariffGetter(
                site,
                row.date
            );

        if (!tariff) {
            return;
        }

        const rateByBand = {
            red:
                tariff.duosRedPencePerKWh,
            amber:
                tariff.duosAmberPencePerKWh,
            green:
                tariff.duosGreenPencePerKWh
        };

        const duosRatePencePerKWh =
            rateByBand[duosBand];

        if (
            !Number.isFinite(
                duosRatePencePerKWh
            )
        ) {
            return;
        }

        const metrics =
            row.operationalMetrics;

        const actualDayKWh =
            metrics?.solarGenerationDayKWh;

        const actualNightKWh =
            metrics?.solarGenerationNightKWh;

        if (
            Number.isFinite(actualDayKWh) &&
            Number.isFinite(actualNightKWh)
        ) {
            const actualSolarKWh =
                actualDayKWh +
                actualNightKWh;

            actualSavings.push(
                actualSolarKWh *
                duosRatePencePerKWh /
                100
            );
        }

        const forecastDayKWh =
            metrics?.forecastSolarGenerationDayKWh;

        const forecastNightKWh =
            metrics?.forecastSolarGenerationNightKWh;

        if (
            Number.isFinite(forecastDayKWh) &&
            Number.isFinite(forecastNightKWh)
        ) {
            const forecastSolarKWh =
                forecastDayKWh +
                forecastNightKWh;

            forecastSavings.push(
                forecastSolarKWh *
                duosRatePencePerKWh /
                100
            );
        }
    });

    const actual =
        actualSavings.length > 0
            ? actualSavings.reduce(
                (total, saving) =>
                    total + saving,
                0
            )
            : null;

    const forecast =
        forecastSavings.length > 0
            ? forecastSavings.reduce(
                (total, saving) =>
                    total + saving,
                0
            )
            : null;

    return calculateActualForecastVariance(
        actual,
        forecast
    );
}

function calculateActualGuaranteedEcmsDuosSaving(site,
    tariffGetter = getActualTariffForDate) {
    const rows = getFilteredRows(
        site.hourly || []
    );

    const contractualEcmsDuos =
        calculateEcmsDuosSaving(site);

    const runHours =
        calculateChpRunHours(site);

    const plannedDowntime =
        calculatePlannedDowntime(site);

    const siteConfig =
        getSiteConfig(site.name);

    const supportingData =
        siteConfig?.supportingData;

    const demandSideSavings =
        supportingData?.demandSideSavings;

    const actualTariffs =
        supportingData?.actualTariffs;

    const indexation =
        supportingData?.indexation;

    const redKWh =
        demandSideSavings
            ?.ecmsAnnualDuosRedKWh;

    const amberKWh =
        demandSideSavings
            ?.ecmsAnnualDuosAmberKWh;

    const greenKWh =
        demandSideSavings
            ?.ecmsAnnualDuosGreenKWh;

    const tariffRows = rows
        .map(row =>
            tariffGetter(
                site,
                row.date
            )
        )
        .filter(tariff =>
            Number.isFinite(
                tariff?.duosRedPencePerKWh
            ) &&
            Number.isFinite(
                tariff?.duosAmberPencePerKWh
            ) &&
            Number.isFinite(
                tariff?.duosGreenPencePerKWh
            )
        );

    const averageTariff = field =>
        tariffRows.length > 0
            ? tariffRows.reduce(
                (total, tariff) =>
                    total + tariff[field],
                0
            ) /
            tariffRows.length
            : null;

    const redRate =
        averageTariff(
            'duosRedPencePerKWh'
        );

    const amberRate =
        averageTariff(
            'duosAmberPencePerKWh'
        );

    const greenRate =
        averageTariff(
            'duosGreenPencePerKWh'
        );

    const contractPeriodHours =
        calculateContractPeriodHours(site);

    const forecastRunHours =
        runHours.forecast;

    const forecastPlannedDowntimeHours =
        plannedDowntime.forecast;

    const commonValues = [
        forecastRunHours,
        forecastPlannedDowntimeHours,
        contractPeriodHours
    ];

    if (
        !commonValues.every(Number.isFinite) ||
        contractPeriodHours <= 0
    ) {
        return calculateActualForecastVariance(
            null,
            null
        );
    }

    const eligibleHours =
        forecastRunHours +
        forecastPlannedDowntimeHours;

    const eligibleHoursProportion =
        eligibleHours /
        contractPeriodHours;

    /*
     * Workbook Forecast:
     *
     * contractual ECMs DUoS saving
     * × indexation multiplier.
     *
     * calculateEcmsDuosSaving() already includes
     * the eligible-hours proportion.
     */
    const forecast =
        Number.isFinite(contractualEcmsDuos) &&
        Number.isFinite(indexation)
            ? contractualEcmsDuos *
                (1 + indexation)
            : null;

    /*
     * Workbook Actual:
     *
     * configured annual ECMs DUoS kWh
     * × actual DUoS rates
     * × eligible-hours proportion.
     */
    const actualValues = [
        redKWh,
        amberKWh,
        greenKWh,
        redRate,
        amberRate,
        greenRate
    ];

    const actual =
        actualValues.every(Number.isFinite)
            ? (
                redKWh * redRate / 100 +
                amberKWh * amberRate / 100 +
                greenKWh * greenRate / 100
            ) * eligibleHoursProportion
            : null;

    return calculateActualForecastVariance(
        actual,
        forecast
    );
}

function calculateActualGuaranteedSolarPvSaving(site,
    tariffGetter = getActualTariffForDate) {
    const rows = getFilteredRows(
        site.hourly || []
    );

    const calculateRowSaving = (
        row,
        solarDayField,
        solarNightField
    ) => {
        const solarDayKWh =
            row.operationalMetrics?.[solarDayField];

        const solarNightKWh =
            row.operationalMetrics?.[solarNightField];

        if (
            !Number.isFinite(solarDayKWh) &&
            !Number.isFinite(solarNightKWh)
        ) {
            return null;
        }

        const tariff =
            tariffGetter(
                site,
                row.date
            );

        if (!tariff) {
            return null;
        }

        const totalSolarKWh =
            (solarDayKWh ?? 0) +
            (solarNightKWh ?? 0);

        const [hour, minute] =
            row.time
                .split(':')
                .map(Number);

        const settlementPeriod =
            hour * 2 +
            (minute >= 30 ? 1 : 0) +
            1;

        const tariffPencePerKWh =
            settlementPeriod < 15
                ? (
                    tariff.importElectricityNightPencePerKWh +
                    tariff.electricityCclPencePerKWh
                )
                : (
                    tariff.importElectricityDayPencePerKWh +
                    tariff.electricityCclPencePerKWh
                );

        return (
            totalSolarKWh *
            tariffPencePerKWh /
            100
        );
    };

    const actualValues =
        rows.map(row =>
            calculateRowSaving(
                row,
                'solarGenerationDayKWh',
                'solarGenerationNightKWh'
            )
        );

    const forecastValues =
        rows.map(row =>
            calculateRowSaving(
                row,
                'forecastSolarGenerationDayKWh',
                'forecastSolarGenerationNightKWh'
            )
        );

    const sumValues = values => {
        const validValues =
            values.filter(Number.isFinite);

        return validValues.length > 0
            ? validValues.reduce(
                (total, value) =>
                    total + value,
                0
            )
            : null;
    };

    return calculateActualForecastVariance(
        sumValues(actualValues),
        sumValues(forecastValues)
    );
}

function calculateActualGuaranteedHeatPumpSaving(site,
    tariffGetter = getActualTariffForDate) {
    const rows =
    getActualTariffRows(site);

    const generatedHeat =
        calculateHeatPumpGeneratedHeat(
            site,
            rows
        );

    const electricityDay =
        calculateHeatPumpElectricityDay(
            site,
            rows
        );

    const electricityNight =
        calculateHeatPumpElectricityNight(
            site,
            rows
        );

    const siteConfig =
        getSiteConfig(site.name);

    const referenceBoilerEfficiency =
        siteConfig
            ?.calculationFactors
            ?.referenceBoilerEfficiency;

    const tariffRows = rows
        .map(row =>
            tariffGetter(
                site,
                row.date
            )
        )
        .filter(tariff =>
            Number.isFinite(
                tariff?.gasPencePerKWh
            ) &&
            Number.isFinite(
                tariff?.gasCclPencePerKWh
            ) &&
            Number.isFinite(
                tariff?.importElectricityDayPencePerKWh
            ) &&
            Number.isFinite(
                tariff?.importElectricityNightPencePerKWh
            ) &&
            Number.isFinite(
                tariff?.electricityCclPencePerKWh
            )
        );

    if (tariffRows.length === 0) {
        return calculateActualForecastVariance(
            null,
            0
        );
    }

    const averageTariff = field =>
        tariffRows.reduce(
            (total, tariff) =>
                total + tariff[field],
            0
        ) /
        tariffRows.length;

    const gasTariffPencePerKWh =
        averageTariff(
            'gasPencePerKWh'
        );

    const gasCclPencePerKWh =
        averageTariff(
            'gasCclPencePerKWh'
        );

    const dayTariffPencePerKWh =
        averageTariff(
            'importElectricityDayPencePerKWh'
        );

    const nightTariffPencePerKWh =
        averageTariff(
            'importElectricityNightPencePerKWh'
        );

    const electricityCclPencePerKWh =
        averageTariff(
            'electricityCclPencePerKWh'
        );

    const psdsHeatKWh =
        generatedHeat.forecast;

    const actualHeatKWh =
        generatedHeat.actual;

    const psdsElectricityDayKWh =
        electricityDay.forecast;

    const actualElectricityDayKWh =
        electricityDay.actual;

    const psdsElectricityNightKWh =
        electricityNight.forecast;

    const actualElectricityNightKWh =
        electricityNight.actual;

    const values = [
        psdsHeatKWh,
        actualHeatKWh,
        psdsElectricityDayKWh,
        actualElectricityDayKWh,
        psdsElectricityNightKWh,
        actualElectricityNightKWh,
        referenceBoilerEfficiency,
        gasTariffPencePerKWh,
        gasCclPencePerKWh,
        dayTariffPencePerKWh,
        nightTariffPencePerKWh,
        electricityCclPencePerKWh
    ];

    if (
        !values.every(Number.isFinite) ||
        psdsHeatKWh <= 0 ||
        referenceBoilerEfficiency <= 0
    ) {
        return calculateActualForecastVariance(
            null,
            0
        );
    }

    // Heat Pump Maths E6
    const rebaselinedHeatKWh =
        Math.min(
            actualHeatKWh,
            psdsHeatKWh
        );

    // Heat Pump Maths F6
    const heatVarianceKWh =
        Math.max(
            actualHeatKWh -
                psdsHeatKWh,
            0
        );

    // Heat Pump Maths E7
    const rebaselinedElectricityDayKWh =
        rebaselinedHeatKWh *
        (
            psdsElectricityDayKWh /
            psdsHeatKWh
        );

    // Heat Pump Maths E8
    const rebaselinedElectricityNightKWh =
        rebaselinedHeatKWh *
        (
            psdsElectricityNightKWh /
            psdsHeatKWh
        );

    // Heat Pump Maths F7
    const electricityDayVarianceKWh =
        rebaselinedElectricityDayKWh -
        actualElectricityDayKWh;

    // Heat Pump Maths F8
    const electricityNightVarianceKWh =
        rebaselinedElectricityNightKWh -
        actualElectricityNightKWh;

    const heatFinancialImpact =
        (
            heatVarianceKWh /
            referenceBoilerEfficiency
        ) *
        (
            gasTariffPencePerKWh +
            gasCclPencePerKWh
        ) /
        100;

    const dayElectricityFinancialImpact =
        electricityDayVarianceKWh *
        (
            dayTariffPencePerKWh +
            electricityCclPencePerKWh
        ) /
        100;

    const nightElectricityFinancialImpact =
        electricityNightVarianceKWh *
        (
            nightTariffPencePerKWh +
            electricityCclPencePerKWh
        ) /
        100;

    const financialImpact =
        heatFinancialImpact +
        dayElectricityFinancialImpact +
        nightElectricityFinancialImpact;

    return calculateActualForecastVariance(
        financialImpact,
        0
    );
}

function calculateActualGuaranteedHeatPumpCarbonSaving(site,
    tariffGetter = getActualTariffForDate) {
    const rows =
        getActualTariffRows(site);
    
    const siteConfig =
        getSiteConfig(site.name);

    const referenceBoilerEfficiency =
        siteConfig
            ?.calculationFactors
            ?.referenceBoilerEfficiency;

    const tariffRows = rows
        .map(row =>
            tariffGetter(
                site,
                row.date
            )
        )
        .filter(tariff =>
            Number.isFinite(
                tariff?.carbonFactorGas
            ) &&
            Number.isFinite(
                tariff?.carbonFactorElec
            )
        );

    if (tariffRows.length === 0) {
        return calculateActualForecastVariance(
            null,
            0
        );
    }

    const gasCarbonFactor =
        tariffRows.reduce(
            (total, tariff) =>
                total + tariff.carbonFactorGas,
            0
        ) /
        tariffRows.length;

    const electricityCarbonFactor =
        tariffRows.reduce(
            (total, tariff) =>
                total + tariff.carbonFactorElec,
            0
        ) /
        tariffRows.length;

    const carbonValuePoundsPerTonne =
    getSiteConfig(site.name)
        ?.supportingData
        ?.actualTariffs
        ?.carbonValuePoundsPerTonne;

    const indexation =
        siteConfig
            ?.supportingData
            ?.indexation;

    /*
     * Christie Actual Performance Report:
     *
     * EF = Heat from Heat Pump from Data from Model
     * EG = Model heat-pump electricity assigned to day
     * EH = Model heat-pump electricity assigned to night
     *
     * Data from Model is not yet loaded into the app.
     */
    const modelHeatKWh = null;
    const modelElectricityDayKWh = null;
    const modelElectricityNightKWh = null;

    const values = [
        referenceBoilerEfficiency,
        gasCarbonFactor,
        electricityCarbonFactor,
        carbonValuePoundsPerTonne,
        indexation,
        modelHeatKWh,
        modelElectricityDayKWh,
        modelElectricityNightKWh
    ];

    const forecast = 0;

    if (
        !values.every(Number.isFinite) ||
        referenceBoilerEfficiency <= 0
    ) {
        return calculateActualForecastVariance(
            null,
            forecast
        );
    }

    // Remaining GA calculation goes here once
    // Data from Model is available.
}

function calculateOverallEnergySavingsOnActualTariffs(site) {
    const results = [
        calculateActualGuaranteedDisplacedElectricityDaySaving(site)?.actual,
        calculateActualGuaranteedDisplacedElectricityNightSaving(site)?.actual,
        calculateActualGuaranteedChpSteamSaving(site)?.actual,
        calculateActualGuaranteedChpLthwSaving(site)?.actual,
        calculateActualGuaranteedChpGasInputSaving(site)?.actual,
        calculateActualGuaranteedCclSaving(site)?.actual,
        calculateActualGuaranteedBoilerEfficiencySaving(site)?.actual,
        calculateActualGuaranteedChpDuosSaving(site)?.actual,
        calculateActualGuaranteedSolarDuosSaving(site)?.actual,
        calculateActualGuaranteedEcmsDuosSaving(site)?.actual,
        calculateActualGuaranteedSolarPvSaving(site)?.actual,
        calculateActualGuaranteedHeatPumpSaving(site)?.actual,
        calculateActualGuaranteedHeatPumpCarbonSaving(site)?.actual,

        // Export Electricity Day / Night are genuine £0 rows.
        0,
        0
    ];

    const availableValues =
        results.filter(Number.isFinite);

    if (availableValues.length === 0) {
        return null;
    }

    return availableValues.reduce(
        (total, value) =>
            total + value,
        0
    );
}

// Section Table: CHELTENHAM pro forma section...
function calculateProFormaLightingUpgradeSavingsDay(
    site,
    periodFractionOverride = null
) {

    const supportingData =
        getSiteConfig(site.name)
            ?.supportingData;

    const proForma =
        supportingData
            ?.proForma;

    const lightProFormaSavingsDay =
        proForma
            ?.lightingSavingsDay

    const periodFraction =
        periodFractionOverride ??
        calculateSelectedPeriodFraction(site);

    if (
        !Number.isFinite(lightProFormaSavingsDay) ||
        !Number.isFinite(periodFraction)
    ) {
        return null;
    }

    return lightProFormaSavingsDay * periodFraction;
}

function calculateProFormaLightingUpgradeSavingsNight(
    site,
    periodFractionOverride = null
) {
    
    const supportingData =
        getSiteConfig(site.name)
            ?.supportingData;

    const proForma =
        supportingData
            ?.proForma;

    const lightProFormaSavingsNight =
        proForma
            ?.lightingSavingsNight

    const periodFraction =
        periodFractionOverride ??
        calculateSelectedPeriodFraction(site);

    if (
        !Number.isFinite(lightProFormaSavingsNight) ||
        !Number.isFinite(periodFraction)
    ) {
        return null;
    }

    return lightProFormaSavingsNight * periodFraction;
}

function calculateProFormaBMSDay(
    site,
    periodFractionOverride = null
) {
    
    const supportingData =
        getSiteConfig(site.name)
            ?.supportingData;

    const proForma =
        supportingData
            ?.proForma;

    const bmsElecDay =
        proForma
            ?.controlsBMSDay

    const periodFraction =
        calculateSelectedPeriodFraction(site);

    if (
        !Number.isFinite(bmsElecDay) ||
        !Number.isFinite(periodFraction)
    ) {
        return null;
    }

    return bmsElecDay * periodFraction;
}

function calculateProFormaBMSNight(
    site,
    periodFractionOverride = null
) {
    
    const supportingData =
        getSiteConfig(site.name)
            ?.supportingData;

    const proForma =
        supportingData
            ?.proForma;

    const bmsElecNight =
        proForma
            ?.controlsBMSNight

    const periodFraction =
        periodFractionOverride ??
        calculateSelectedPeriodFraction(site);

    if (
        !Number.isFinite(bmsElecNight) ||
        !Number.isFinite(periodFraction)
    ) {
        return null;
    }

    return bmsElecNight * periodFraction;
}

function calculateProFormaBMSHeat(
    site,
    periodFractionOverride = null
) {
    const supportingData =
        getSiteConfig(site.name)
            ?.supportingData;

    const proForma =
        supportingData
            ?.proForma;

    const bmsHeat =
        proForma
            ?.controlsBMSHeat

    const periodFraction =
        periodFractionOverride ??
        calculateSelectedPeriodFraction(site);

    if (
        !Number.isFinite(bmsHeat) ||
        !Number.isFinite(periodFraction)
    ) {
        return null;
    }

    return bmsHeat * periodFraction;
}

// Section Table: CHELTENDHAM DEEMED SAVINGS ACTUAL
function calculateActualLightingSavings(site) {
    const rows = getActualTariffRows(site);

    const actualTariffPeriodFraction =
        calculateActualTariffPeriodFraction(
            site
        );

    const lightingDayKWh =
        calculateProFormaLightingUpgradeSavingsDay(
            site,
            actualTariffPeriodFraction
        );

    const lightingNightKWh =
        calculateProFormaLightingUpgradeSavingsNight(
            site,
            actualTariffPeriodFraction
        );

    const carbonValuePoundsPerTonne = 
        getSiteConfig(site.name)
            ?.supportingData
            ?.actualTariffs
            ?.carbonValuePoundsPerTonne;

    const tariffRows = rows
        .map(row =>
            getActualTariffForDate(
                site,
                row.date
            )
        )
        .filter(tariff =>
            Number.isFinite(
                tariff?.importElectricityDayPencePerKWh
            ) &&
            Number.isFinite(
                tariff?.importElectricityNightPencePerKWh
            ) &&
            Number.isFinite(
                tariff?.electricityCclPencePerKWh
            ) &&
            Number.isFinite(
                tariff?.carbonFactorElec
            )
        );

    if (tariffRows.length === 0) {
        return null;
    }

    const averageTariff = field =>
        tariffRows.reduce(
            (total, tariff) =>
                total + tariff[field],
            0
        ) /
        tariffRows.length;

    const dayTariffPencePerKWh =
        averageTariff(
            'importElectricityDayPencePerKWh'
        );

    const nightTariffPencePerKWh =
        averageTariff(
            'importElectricityNightPencePerKWh'
        );

    const electricityCclPencePerKWh =
        averageTariff(
            'electricityCclPencePerKWh'
        );

    const electricityCarbonFactor =
        averageTariff(
            'carbonFactorElec'
        );

    const values = [
        lightingDayKWh,
        lightingNightKWh,
        dayTariffPencePerKWh,
        nightTariffPencePerKWh,
        electricityCclPencePerKWh,
        electricityCarbonFactor,
        carbonValuePoundsPerTonne
    ];

    if (!values.every(Number.isFinite)) {
        return null;
    }

    const dayTariffInclCcl =
        dayTariffPencePerKWh + electricityCclPencePerKWh;

    const nightTariffInclCcl =
        nightTariffPencePerKWh + electricityCclPencePerKWh;

    const dayElectricitySaving =
        lightingDayKWh * dayTariffInclCcl / 100;

    const nightElectricitySaving =
        lightingNightKWh * nightTariffInclCcl / 100;

    const carbonSaving =
        ((lightingDayKWh + lightingNightKWh) *
            electricityCarbonFactor /
            1000) *
        carbonValuePoundsPerTonne;

    return (
        dayElectricitySaving +
        nightElectricitySaving +
        carbonSaving
    );
}

function calculateActualControlsBMSSavings(site) {
    const rows = getActualTariffRows(site);

    const actualTariffPeriodFraction =
        calculateActualTariffPeriodFraction(
            site
        );

    const bmsDayKWh =
        calculateProFormaBMSDay(
            site,
            actualTariffPeriodFraction
        );

    const bmsNightKWh =
        calculateProFormaBMSNight(
            site,
            actualTariffPeriodFraction
        );

    const bmsHeatKWh =
        calculateProFormaBMSHeat(
            site,
            actualTariffPeriodFraction
        );

    const boilerEfficiency =
        getSiteConfig(site.name)
        ?.supportingData
        ?.actualTariffs
        ?.actualTariffBoilerEfficiency;

    const carbonValuePoundsPerTonne =
        getSiteConfig(site.name)
        ?.supportingData
        ?.actualTariffs?.carbonValuePoundsPerTonne;

    const tariffRows = rows
        .map(row =>
            getActualTariffForDate(
                site,
                row.date
            )
        )
        .filter(tariff =>
            Number.isFinite(
                tariff?.importElectricityDayPencePerKWh
            ) &&
            Number.isFinite(
                tariff?.importElectricityNightPencePerKWh
            ) &&
            Number.isFinite(
                tariff?.electricityCclPencePerKWh
            ) &&
            Number.isFinite(
                tariff?.gasPencePerKWh
            ) &&
            Number.isFinite(
                tariff?.gasCclPencePerKWh
            ) &&
            Number.isFinite(
                tariff?.carbonFactorElec
            ) &&
            Number.isFinite(
                tariff?.carbonFactorGas
            )
        );

    if (tariffRows.length === 0) {
        return null;
    }

    const averageTariff = field =>
        tariffRows.reduce(
            (total, tariff) =>
                total + tariff[field],
            0
        ) /
        tariffRows.length;

    const dayTariffPencePerKWh =
        averageTariff(
            'importElectricityDayPencePerKWh'
        );

    const nightTariffPencePerKWh =
        averageTariff(
            'importElectricityNightPencePerKWh'
        );

    const electricityCclPencePerKWh =
        averageTariff(
            'electricityCclPencePerKWh'
        );

    const gasTariffPencePerKWh =
        averageTariff(
            'gasPencePerKWh'
        );

    const gasCclPencePerKWh =
        averageTariff(
            'gasCclPencePerKWh'
        );

    const electricityCarbonFactor =
        averageTariff(
            'carbonFactorElec'
        );

    const gasCarbonFactor =
        averageTariff(
            'carbonFactorGas'
        );

    const values = [
        bmsDayKWh,
        bmsNightKWh,
        bmsHeatKWh,
        dayTariffPencePerKWh,
        nightTariffPencePerKWh,
        electricityCclPencePerKWh,
        gasTariffPencePerKWh,
        gasCclPencePerKWh,
        boilerEfficiency,
        electricityCarbonFactor,
        gasCarbonFactor,
        carbonValuePoundsPerTonne
    ];

    if (
        !values.every(Number.isFinite) ||
        boilerEfficiency <= 0
    ) {
        return null;
    }

    const dayTariffInclCcl =
        dayTariffPencePerKWh + electricityCclPencePerKWh;

    const nightTariffInclCcl =
        nightTariffPencePerKWh + electricityCclPencePerKWh;

    const gasTariffInclCcl =
        gasTariffPencePerKWh + gasCclPencePerKWh;

    const equivalentBoilerGasKWh =
        bmsHeatKWh / boilerEfficiency;

    const dayElectricitySaving =
        bmsDayKWh * dayTariffInclCcl / 100;

    const nightElectricitySaving =
        bmsNightKWh * nightTariffInclCcl / 100;

    const heatGasSaving =
        equivalentBoilerGasKWh * gasTariffInclCcl / 100;

    const electricityCarbonSaving =
        ((bmsDayKWh + bmsNightKWh) *
            electricityCarbonFactor /
            1000) *
        carbonValuePoundsPerTonne;

    const gasCarbonSaving =
        (equivalentBoilerGasKWh *
            gasCarbonFactor /
            1000) *
        carbonValuePoundsPerTonne;

    return (
        dayElectricitySaving +
        nightElectricitySaving +
        heatGasSaving +
        electricityCarbonSaving +
        gasCarbonSaving
    );
}

function calculateActualAvoidedCosts(site) {
    
    const supportingData =
        getSiteConfig(site.name)
            ?.supportingData;

    const proForma =
        supportingData
            ?.proForma;

    const baseAvoidedCosts =
        proForma
            ?.avoidedCosts

    const indexationValue = 
        supportingData
            ?.indexation

    const periodFraction =
        calculateSelectedPeriodFraction(site);

    if (
        !Number.isFinite(baseAvoidedCosts) ||
        !Number.isFinite(periodFraction) ||
        !Number.isFinite(indexationValue)
    ) {
        return null;
    }
    return (baseAvoidedCosts * periodFraction) * (1+indexationValue);
}

function calculateTotalActualDemandSideSavings(site) {
    const components = [
        calculateActualLightingSavings(site),
        calculateActualControlsBMSSavings(site),
        calculateActualAvoidedCosts(site)
    ];

    const validComponents = components.filter(Number.isFinite);

    if (validComponents.length === 0) {
        return null;
    }

    return validComponents.reduce(
        (total, value) => total + value,
        0
    );
}

// Section Table: Christie 'Actual Savings'
function calculateActualSavingDisplacedElectricityDay(site) {
    const rows = getFilteredRows(
        site.hourly || []
    );

    /* const actualTariffs =
        getSiteConfig(site.name)
            ?.supportingData
            ?.actualTariffs;

    const dayTariffPencePerKWh =
        actualTariffs
            ?.importElectricityDayPencePerKWh;

    const electricityCclPencePerKWh =
        actualTariffs
            ?.electricityCclPencePerKWh;

    const actualRatePencePerKWh =
        dayTariffPencePerKWh +
        electricityCclPencePerKWh; */

    const calculateSaving = (
        generationDayKWh,
        export3DayKWh,
        parasiticDayKWh,
        tariffPencePerKWh
    ) => {
        const values = [
            generationDayKWh,
            export3DayKWh,
            parasiticDayKWh,
            tariffPencePerKWh
        ];

        if (!values.every(Number.isFinite)) {
            return null;
        }

        // Christie workbook FI:
        // (CHP generation day - Export 3 day) × actual day tariff
        const displacedElectricitySaving =
            (
                generationDayKWh -
                export3DayKWh
            ) *
            tariffPencePerKWh /
            100;

        // Christie workbook FK:
        // negative CHP parasitic day × actual day tariff
        const parasiticElectricitySaving =
            (
                -parasiticDayKWh
            ) *
            tariffPencePerKWh /
            100;

        // Christie workbook FO = FI + FK in value terms.
        return (
            displacedElectricitySaving -
            parasiticElectricitySaving
        );
    };

    const savings = rows
        .map(row => {
            const metrics =
                row.operationalMetrics;

            const tariff =
                getActualTariffForDate(
                    site,
                    row.date
                );

            if (!tariff) {
                return null;
            }

        const actualRatePencePerKWh =
            tariff.importElectricityDayPencePerKWh +
            tariff.electricityCclPencePerKWh;

            return calculateSaving(
                metrics?.chpGenerationDayKWh,
                metrics?.export3DayKWh,
                metrics?.chpParasiticDayKWh,
                actualRatePencePerKWh
            );
        })
        .filter(Number.isFinite);

    if (savings.length === 0) {
        return null;
    }

    return savings.reduce(
        (total, saving) =>
            total + saving,
        0
    );
}

function calculateActualSavingDisplacedElectricityNight(site) {
    const rows = getFilteredRows(
        site.hourly || []
    );

    const calculateSaving = (
        generationNightKWh,
        export3NightKWh,
        parasiticNightKWh,
        tariffPencePerKWh
    ) => {
        const values = [
            generationNightKWh,
            export3NightKWh,
            parasiticNightKWh,
            tariffPencePerKWh
        ];

        if (!values.every(Number.isFinite)) {
            return null;
        }

        const displacedElectricitySaving =
            (
                generationNightKWh -
                export3NightKWh
            ) *
            tariffPencePerKWh /
            100;

        const parasiticElectricitySaving =
            (
                -parasiticNightKWh
            ) *
            tariffPencePerKWh /
            100;

        return (
            displacedElectricitySaving -
            parasiticElectricitySaving
        );
    };

    const savings = rows
        .map(row => {
            const metrics =
                row.operationalMetrics;

            const tariff =
                getActualTariffForDate(
                    site,
                    row.date
                );

            if (!tariff) {
                return null;
            }

            const actualRatePencePerKWh =
                tariff.importElectricityNightPencePerKWh +
                tariff.electricityCclPencePerKWh;   

            return calculateSaving(
                metrics?.chpGenerationNightKWh,
                metrics?.export3NightKWh,
                metrics?.chpParasiticNightKWh,
                actualRatePencePerKWh
            );
        })
        .filter(Number.isFinite);

    if (savings.length === 0) {
        return null;
    }

    return savings.reduce(
        (total, saving) =>
            total + saving,
        0
    );
}

function calculateActualSavingChpSteam(site) {
    const rows = getFilteredRows(
        site.hourly || []
    );

    const siteConfig =
        getSiteConfig(site.name);

    const referenceBoilerEfficiency =
        siteConfig
            ?.calculationFactors
            ?.referenceBoilerEfficiency;

    const calculateSaving = (
        steamKWh,
        gasTariffPencePerKWh,
        gasCclTariffPencePerKWh
    ) => {
        const values = [
            steamKWh,
            gasTariffPencePerKWh,
            gasCclTariffPencePerKWh,
            referenceBoilerEfficiency
        ];

        if (
            !values.every(Number.isFinite) ||
            referenceBoilerEfficiency <= 0
        ) {
            return null;
        }

        // Christie workbook FS:
        // (DD / 0.79) × (FQ + FR)
        return (
            steamKWh /
            referenceBoilerEfficiency *
            (
                gasTariffPencePerKWh +
                gasCclTariffPencePerKWh
            ) /
            100
        );
    };

    const savings = rows
        .map(row => {
            const tariff =
                getActualTariffForDate(
                    site,
                    row.date
                );

            if (!tariff) {
                return null;
            }

            return calculateSaving(
                row.operationalMetrics
                    ?.chpSteamKWh,
                tariff.gasPencePerKWh,
                tariff.gasCclPencePerKWh
            );
        })
        .filter(Number.isFinite);

    if (savings.length === 0) {
        return null;
    }

    return savings.reduce(
        (total, saving) =>
            total + saving,
        0
    );
}

function calculateActualSavingChpLthw(site) {
    const rows = getFilteredRows(
        site.hourly || []
    );

    const siteConfig =
        getSiteConfig(site.name);

    const referenceBoilerEfficiency =
        siteConfig
            ?.calculationFactors
            ?.referenceBoilerEfficiency;

    const savings = rows
        .map(row => {
            const metrics =
                row.operationalMetrics;

            const generatedKWh =
                metrics?.chpLthwGenerated;

            const rejectedKWh =
                metrics?.chpLthwRejected;

            const recoveredKWh =
                metrics?.chpExhaustRecoveredLthwKWh;

            const tariff =
                getActualTariffForDate(
                    site,
                    row.date
                );

            const values = [
                generatedKWh,
                rejectedKWh,
                recoveredKWh,
                referenceBoilerEfficiency,
                tariff?.gasPencePerKWh,
                tariff?.gasCclPencePerKWh
            ];

            if (
                !values.every(Number.isFinite) ||
                referenceBoilerEfficiency <= 0
            ) {
                return null;
            }

            const usefulLthwKWh =
                generatedKWh -
                rejectedKWh +
                recoveredKWh;

            return (
                usefulLthwKWh /
                referenceBoilerEfficiency *
                (
                    tariff.gasPencePerKWh +
                    tariff.gasCclPencePerKWh
                ) /
                100
            );
        })
        .filter(Number.isFinite);

    if (savings.length === 0) {
        return null;
    }

    return savings.reduce(
        (total, saving) =>
            total + saving,
        0
    );
}

function calculateActualSavingChpGasInput(site) {
    const rows = getFilteredRows(
        site.hourly || []
    );

    const calculateSaving = (
        chpGasEnergyKWh,
        gasTariffPencePerKWh
    ) => {
        const values = [
            chpGasEnergyKWh,
            gasTariffPencePerKWh
        ];

        if (!values.every(Number.isFinite)) {
            return null;
        }

        // Christie workbook FU:
        // -CX × FQ
        return (
            -chpGasEnergyKWh *
            gasTariffPencePerKWh /
            100
        );
    };

    const savings = rows
        .map(row => {
            const tariff =
                getActualTariffForDate(
                    site,
                    row.date
                );

            if (!tariff) {
                return null;
            }

            return calculateSaving(
                row.operationalMetrics
                    ?.chpGasEnergyKWh,
                tariff.gasPencePerKWh
            );
        })
        .filter(Number.isFinite);

    if (savings.length === 0) {
        return null;
    }

    return savings.reduce(
        (total, saving) =>
            total + saving,
        0
    );
}

function calculateActualSavingCcl(site) {
    const rows = getFilteredRows(
        site.hourly || []
    );

    const calculateSaving = (
        boilerGasKWh,
        cclPencePerKWh
    ) => {
        const values = [
            boilerGasKWh,
            cclPencePerKWh
        ];

        if (!values.every(Number.isFinite)) {
            return null;
        }

        // Christie workbook FV:
        // DK × FR
        return (
            boilerGasKWh *
            cclPencePerKWh /
            100
        );
    };

    const savings = rows
        .map(row => {
            const tariff =
                getActualTariffForDate(
                    site,
                    row.date
                );

            if (!tariff) {
                return null;
            }

            return calculateSaving(
                row.operationalMetrics
                    ?.boilerGasEnergyKWh,
                tariff.gasCclPencePerKWh
            );
        })
        .filter(Number.isFinite);

    if (savings.length === 0) {
        return null;
    }

    return savings.reduce(
        (total, saving) =>
            total + saving,
        0
    );
}

function calculateActualSavingBoilerEfficiency(site) {
    const rows =
        getActualTariffRows(site);

    const siteConfig =
        getSiteConfig(site.name);

    const referenceBoilerEfficiency =
        siteConfig
            ?.calculationFactors
            ?.referenceBoilerEfficiency;

    const tariffRows = rows
        .map(row =>
            getActualTariffForDate(
                site,
                row.date
            )
        )
        .filter(Boolean);

    if (tariffRows.length === 0) {
        return null;
    }

    const gasPencePerKWh =
        tariffRows.reduce(
            (total, tariff) =>
                total + tariff.gasPencePerKWh,
            0
        ) /
        tariffRows.length;

    const gasCclPencePerKWh =
        tariffRows.reduce(
            (total, tariff) =>
                total + tariff.gasCclPencePerKWh,
            0
        ) /
        tariffRows.length;

    // Workbook C32:
    // total steam/heat from boilers, including the fired-side
    // portion of the Christie combi boiler.
    const boilerHeatKWh =
        sumOperationalMetric(
            rows,
            'boilerSteamKWh'
        );

    // Workbook C33 / DK:
    // total gas to boilers 1–3 plus gas to the combi boiler.
    const boilerGasKWh =
        sumOperationalMetric(
            rows,
            'boilerGasEnergyKWh'
        );

    const values = [
        boilerHeatKWh,
        boilerGasKWh,
        referenceBoilerEfficiency,
        gasPencePerKWh,
        gasCclPencePerKWh
    ];

    if (
        !values.every(Number.isFinite) ||
        referenceBoilerEfficiency <= 0 ||
        boilerGasKWh <= 0
    ) {
        return null;
    }

    // Workbook C34:
    // actual boiler efficiency for the selected period.
    const actualBoilerEfficiency =
        boilerHeatKWh /
        boilerGasKWh;

    console.log('CHRISTIE ACTUAL BOILER CHECK', {
        boilerHeatKWh,
        boilerGasKWh,
        actualBoilerEfficiency:
            boilerHeatKWh / boilerGasKWh,
        referenceBoilerEfficiency,
        gasPencePerKWh,
        gasCclPencePerKWh
    });

    if (
        !Number.isFinite(actualBoilerEfficiency) ||
        actualBoilerEfficiency <= 0
    ) {
        return null;
    }

    // Workbook:
    // C32 × (1 / 79% - 1 / C34) × (FQ + FR)
    return (
        boilerHeatKWh *
        (
            1 / referenceBoilerEfficiency -
            1 / actualBoilerEfficiency
        ) *
        (
            gasPencePerKWh +
            gasCclPencePerKWh
        ) /
        100
    );
}

function calculateActualSavingSolarPv(site) {
    const rows = getFilteredRows(
        site.hourly || []
    );

    const calculateSaving = (
        solarDayKWh,
        solarNightKWh,
        dayTariff,
        nightTariff
    ) => {
        const values = [
            solarDayKWh,
            solarNightKWh,
            dayTariff,
            nightTariff
        ];

        if (!values.every(Number.isFinite)) {
            return null;
        }

        // Christie workbook FY:
        // day solar generation × applicable day tariff
        const daySaving =
            solarDayKWh *
            dayTariff /
            100;

        // Christie workbook FZ:
        // night solar generation × applicable night tariff
        const nightSaving =
            solarNightKWh *
            nightTariff /
            100;

        return daySaving + nightSaving;
    };

    const savings = rows
        .map(row => {
            const metrics =
                row.operationalMetrics;

            const tariff =
                getActualTariffForDate(
                    site,
                    row.date
                );

            if (!tariff) {
                return null;
            }

            const dayRatePencePerKWh =
                tariff.importElectricityDayPencePerKWh +
                tariff.electricityCclPencePerKWh;

            const nightRatePencePerKWh =
                tariff.importElectricityNightPencePerKWh +
                tariff.electricityCclPencePerKWh;

            return calculateSaving(
                metrics?.solarGenerationDayKWh,
                metrics?.solarGenerationNightKWh,
                dayRatePencePerKWh,
                nightRatePencePerKWh
            );
        })
        .filter(Number.isFinite);

    if (savings.length === 0) {
        return null;
    }

    return savings.reduce(
        (total, saving) =>
            total + saving,
        0
    );
}

function calculateOverallActualSavings(site) {
    const results = [
        calculateActualSavingDisplacedElectricityDay(site),
        calculateActualSavingDisplacedElectricityNight(site),
        calculateActualSavingChpSteam(site),
        calculateActualSavingChpLthw(site),
        calculateActualSavingChpGasInput(site),
        calculateActualSavingCcl(site),
        calculateActualSavingBoilerEfficiency(site),

        calculateActualSavingSolarPv(site),

        calculateActualGuaranteedHeatPumpSaving(site)?.actual,
        calculateActualGuaranteedHeatPumpCarbonSaving(site)?.actual,

        // Actual Savings workbook has these as genuine £0 values.
        0, // 2.7 MWe Main CHP DUoS
        0, // Solar DUoS
        0  // ECMs DUoS
    ];

    const availableValues =
        results.filter(Number.isFinite);

    if (availableValues.length === 0) {
        return null;
    }

    return availableValues.reduce(
        (total, value) =>
            total + value,
        0
    );
}

// --- END OF MATHS ----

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

    const metricGrid = document.querySelector('#standardDashboardPage .card-grid');
    if (metricGrid) {
        metricGrid.style.display = isAll ? 'none' : '';
    }

    if (!isAll) {
        renderMetrics(filteredData);
    }

    renderTable();

    // Populate or hide the Dynamic Data Explorer depending on view
    if (!isAll) {
        populateDataExplorer();
    } else {
        const explorerSection = document.getElementById('explorerSection');
        if (explorerSection) explorerSection.style.display = 'none';
    }

    // Show Excel Dashboard section for any site with imported dashboard data, or comparison
    if (isAll) {
        const financialSection =
            document.getElementById(
                'financialPerformanceSection'
            );

        if (financialSection) {
            financialSection.innerHTML = '';
            financialSection.style.display = 'none';
        }

        renderDashboardComparisonSection();

    } else if (
        filteredData.length === 1 &&
        isRealDataSite(
            filteredData[0].name
        )
    ) {
        renderPerformanceReportTables(
            filteredData[0]
        );

        renderFinancialPerformanceTables(
            filteredData[0]
        );

    } else {
        destroyDashboardCharts();
        const dbSection = document.getElementById('excelDashboardSection');
        if (dbSection) {
            dbSection.innerHTML = '';
            dbSection.style.display = 'none';
        }
        const financialSection =
            document.getElementById(
                'financialPerformanceSection'
            );

        if (financialSection) {
            financialSection.innerHTML = '';
            financialSection.style.display = 'none';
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
        const template = document.getElementById('cefUnavailableStateTemplate');
        if (!template) {
            console.error('Missing cefUnavailableStateTemplate');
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

        const portfolioTpl = document.getElementById('cefPortfolioTemplate');
        const fragment = portfolioTpl.content.cloneNode(true);
        fragment.querySelector('#cefMonthSelect').innerHTML = monthOptionsHtml;
        fragment.querySelector('.cef-portfolio-tbody').innerHTML = rowsHtml;
        container.replaceChildren(fragment);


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
                                font: { family: 'Outfit', size: 12 }
                            },
                            grid: { color: 'rgba(255,255,255,0.03)' }
                        },
                        y: {
                            ticks: {
                                color: '#94a3b8',
                                callback: function(value) { return value + '%'; },
                                font: { family: 'Outfit', size: 12 }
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
            const emptyTpl = document.getElementById('cefSingleSiteEmptyTemplate');
            const fragment = emptyTpl.content.cloneNode(true);
            fragment.querySelector('#cefMonthSelect').innerHTML = monthOptionsHtml;
            fragment.querySelector('.cef-empty-message').textContent =
                `No contract guarantee data available for this facility in the CEF monthly summary workbook for ${formatMonthKey(state.selectedCefMonth)}.`;
            container.replaceChildren(fragment);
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

                const singleTpl = document.getElementById('cefSingleSiteTemplate');
        const fragment = singleTpl.content.cloneNode(true);

        const badge = fragment.querySelector('.cef-status-badge');
        badge.classList.add(statusBadgeClass);
        badge.textContent = statusText;

        fragment.querySelector('.cef-start-date').textContent = s.startDate || 'N/A';
        fragment.querySelector('.cef-end-date').textContent = s.endDate || 'N/A';
        fragment.querySelector('.cef-last-report-date').textContent = s.lastReportDate || 'N/A';
        fragment.querySelector('#cefMonthSelect').innerHTML = monthOptionsHtml;
        fragment.querySelector('.cef-solutions-job').textContent = s.solutionsJobNo || 'N/A';
        fragment.querySelector('.cef-veuls-job').textContent = s.veulsJobNo || 'N/A';

        const elapsedLabel = fragment.querySelector('.cef-elapsed-label');
        elapsedLabel.textContent = `${timeElapsedPct.toFixed(1)}%`;
        elapsedLabel.setAttribute(
            'data-tooltip',
            `Day ${s.elapsedDays} of ${s.fullYearDays} days elapsed in the guarantee year`
        );
        fragment.querySelector('.cef-bar-elapsed').style.width = `${timeElapsedPct}%`;

        const accentColor = isNotLive ? '#94a3b8' : (isAhead ? '#43e97b' : '#f43f5e');
        fragment.querySelector('.cef-savings-dot').style.background = accentColor;

        const savingsLabel = fragment.querySelector('.cef-savings-label');
        savingsLabel.style.color = accentColor;
        savingsLabel.textContent = isNotLive ? 'N/A' : `${adjustedSavingsPct.toFixed(1)}%`;
        savingsLabel.setAttribute(
            'data-tooltip',
            isNotLive
                ? 'Agreement not live'
                : `${formatCurrency(s.adjustedYtdSavings)} achieved of ${formatCurrency(s.annualTarget)} contracted annual target`
        );

        const savingsBar = fragment.querySelector('.cef-savings-bar');
        savingsBar.classList.add(
            isNotLive ? 'cef-bar-neutral' : (isAhead ? 'cef-bar-adjusted' : 'cef-bar-actual')
        );
        savingsBar.style.width = `${isNotLive ? 0 : adjustedSavingsPct}%`;

        fragment.querySelector('.cef-expected-hours').textContent = `${formatNumber(s.expectedRunHoursYtd)} hrs`;
        fragment.querySelector('.cef-actual-hours').textContent = `${formatNumber(s.ytdRunHours)} hrs`;
        fragment.querySelector('.cef-deficit-hours').textContent = `${formatNumber(s.outageHoursYtd)} hrs`;
        fragment.querySelector('.cef-outage-cost').textContent = formatCurrency(s.outageCostYtd);
        fragment.querySelector('.cef-availability-cell').innerHTML =
            `${availActualHtml} / ${availTargetHtml} ${availStatusHtml}`;
        fragment.querySelector('.cef-notes-list').innerHTML = notesHtml;

        container.replaceChildren(fragment);
    }
    if (window.lucide) lucide.createIcons();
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

    const capabilities =
        getSiteConfig(site.name)
            ?.supportingData
            ?.capabilities || {};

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
        capabilities.chp ||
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
        capabilities.chp ||
        hasNumericMetric([
            'generationKW'
        ])
    ) {
        chartCards.push({
            id: 'dbChpGenerationChart',
            title: 'CHP Generated Electricity'
        });
    }

    if (
        capabilities.chp ||
        hasChpRunHours
    ) {
        chartCards.push({
            id: 'dbChpRunTimeChart',
            title: 'CHP Run Time'
        });
    }

    if (
        capabilities.solar ||
        hasSolarProfile
    ) {
        chartCards.push({
            id: 'dbSolarProfileChart',
            title: 'Solar Profile'
        });
    }

    if (
        capabilities.bess ||
        hasBatteryProfile
    ) {
        chartCards.push({
            id: 'dbBatteryChart',
            title: 'BESS Profile'
        });
    }

    if (
        capabilities.chp ||
        capabilities.steam ||
        capabilities.lthw ||
        capabilities.heatPump ||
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

    if (
        capabilities.heatPump ||
        hasHeatPumpMetrics
    ) {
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

    if (
        capabilities.steam ||
        hasSteamProfile
    ) {
        chartCards.push({
            id: 'dbSteamChart',
            title: 'Detailed Steam Output'
        });
    }

   if (
        capabilities.lthw ||
        hasNumericMetric([
            'chpLthwUtilisedKW'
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
    if (
        capabilities.lthw ||
        hasLthwSplitData
    ) {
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

function buildPerformanceTableCard(
    title,
    rows
) {
    const formatValue = (
        value,
        unit
    ) => {
        if (!Number.isFinite(value)) {
            return '—';
        }

        if (unit === '%') {
            return `${value.toFixed(2)}%`;
        }

        return value.toLocaleString(
            'en-GB',
            {
                maximumFractionDigits: 1
            }
        );
    };

        const hasData = rows.some(row => {
            if (row.section) {
                return false;
            }

            return (
                Number.isFinite(row.result?.forecast) ||
                Number.isFinite(row.result?.actual) ||
                Number.isFinite(row.result?.variance)
            );
        });

        if (!hasData) {
            return '';
        }
    const bodyRows = rows
        .map(row => {
            if (row.section) {
                return `
                    <tr>
                        <td
                            colspan="5"
                            style="
                                padding: 0.85rem 0.5rem 0.45rem;
                                color: #a5b4fc;
                                font-size: 0.72rem;
                                font-weight: 700;
                                text-transform: uppercase;
                                letter-spacing: 0.06em;
                                border-bottom:
                                    1px solid rgba(
                                        129,
                                        140,
                                        248,
                                        0.2
                                    );
                            "
                        >
                            ${row.section}
                        </td>
                    </tr>
                `;
            }

            const result = row.result;

            const hasValue =
                Number.isFinite(result?.forecast) ||
                Number.isFinite(result?.actual) ||
                Number.isFinite(result?.variance);

            if (!hasValue) {
                return '';
            }

            const rowStyle = row.highlight
    ? `
        font-weight: 800;
        background:
            rgba(245, 158, 11, 0.10);
    `
    : '';

const cellStyle = row.highlight
    ? `
        color: #fbbf24;
        font-weight: 800;
        border-top:
            2px solid
            rgba(245, 158, 11, 0.65);
        border-bottom:
            2px solid
            rgba(245, 158, 11, 0.65);
    `
    : '';

        return `
            <tr style="${rowStyle}">
                <td style="${cellStyle}">
                    ${row.label}
                </td>

                <td style="${cellStyle}">
                    ${row.unit}
                </td>

                <td style="${cellStyle}">
                    ${formatValue(
                        result?.forecast,
                        row.unit
                    )}
                </td>

                <td style="${cellStyle}">
                    ${formatValue(
                        result?.actual,
                        row.unit
                    )}
                </td>

                <td style="${cellStyle}">
                    ${formatValue(
                        result?.variance,
                        row.unit
                    )}
                </td>
            </tr>
        `;
        })
        .join('');

    const template = document.getElementById('performanceTableCardTemplate');
    const fragment = template.content.cloneNode(true);
    fragment.querySelector('.perf-table-title').textContent = title;
    fragment.querySelector('.perf-table-body').innerHTML = bodyRows;

    const wrapper = document.createElement('div');
    wrapper.appendChild(fragment);
    return wrapper.innerHTML;

}

function buildActualTableCard(
    title,
    rows
) {
    const getRowValue = (row) =>
        typeof row.result === 'number'
            ? row.result
            : row.result?.actual;

    const formatValue = (
        value,
        unit
    ) => {
        if (!Number.isFinite(value)) {
            return '—';
        }

        if (unit === '%') {
            return `${value.toFixed(2)}%`;
        }

        if (unit === '£') {
            return value.toLocaleString(
                'en-GB',
                {
                    maximumFractionDigits: 0
                }
            );
        }

        return value.toLocaleString(
            'en-GB',
            {
                maximumFractionDigits: 2
            }
        );
    };

    const visibleRows = rows.filter(row =>
        Number.isFinite(
            getRowValue(row)
        )
    );

    if (visibleRows.length === 0) {
        return '';
    }

    const bodyRows = visibleRows
        .map(row => {
            const cellStyle = row.highlight
                ? `
                    color: #fbbf24;
                    font-weight: 800;
                    border-top:
                        2px solid
                        rgba(245, 158, 11, 0.65);
                    border-bottom:
                        2px solid
                        rgba(245, 158, 11, 0.65);
                `
                : '';

            const rowStyle = row.highlight
                ? `
                    background:
                        rgba(245, 158, 11, 0.10);
                `
                : '';

            return `
                <tr style="${rowStyle}">
                    <td style="${cellStyle}">
                        ${row.label}
                    </td>

                    <td style="${cellStyle}">
                        ${row.unit}
                    </td>

                    <td style="${cellStyle}">
                        ${formatValue(
                            getRowValue(row),
                            row.unit
                        )}
                    </td>
                </tr>
            `;
        })
        .join('');

    const template = document.getElementById('actualTableCardTemplate');
    const fragment = template.content.cloneNode(true);
    fragment.querySelector('.actual-table-title').textContent = title;
    fragment.querySelector('.actual-table-body').innerHTML = bodyRows;

    const wrapper = document.createElement('div');
    wrapper.appendChild(fragment);
    return wrapper.innerHTML;

}

function buildTwoColumnMasonryLayout(cardsHtml, containerId = '') {
    const validCards = cardsHtml.filter(Boolean);

    if (validCards.length === 0) {
        return '';
    }

    const leftColumn = [];
    const rightColumn = [];
    let leftWeight = 0;
    let rightWeight = 0;

    validCards.forEach(cardHtml => {
        const rowCount = (cardHtml.match(/<tr\b/gi) || []).length;
        const cardWeight = rowCount + 3;

        if (leftWeight <= rightWeight) {
            leftColumn.push(cardHtml);
            leftWeight += cardWeight;
        } else {
            rightColumn.push(cardHtml);
            rightWeight += cardWeight;
        }
    });

    return `
        <div
            ${containerId ? `id="${containerId}"` : ''}
            style="
                display: grid;
                grid-template-columns: repeat(2, minmax(0, 1fr));
                gap: 1.5rem;
                align-items: start;
                margin-bottom: 2rem;
            "
        >
            <div style="display: flex; flex-direction: column; gap: 1.5rem; min-width: 0;">
                ${leftColumn.join('')}
            </div>

            <div style="display: flex; flex-direction: column; gap: 1.5rem; min-width: 0;">
                ${rightColumn.join('')}
            </div>
        </div>
    `;
}

function renderPerformanceReportTables(site) {
    const container =
        document.getElementById(
            'excelDashboardSection'
        );

    if (!container) {
        return;
    }

    const periodRows =
        getFilteredRows(
            site.hourly || []
        );

    if (periodRows.length === 0) {
        container.innerHTML = `
            <h2
                class="section-title"
                style="margin-bottom: 1rem;"
            >
                Site Performance Report
            </h2>

            <div
                class="no-data-state"
                style="
                    min-height: 80px;
                    height: auto;
                "
            >
                ${getNoTelemetryMessage(site)}
            </div>
        `;

        container.style.background = 'transparent';
        container.style.border = 'none';
        container.style.padding = '0';
        container.style.display = 'block';

        return;
    }

    const chpEnergyRows = [
        {
            label: 'Generated Electricity Day',
            unit: 'kWh',
            result: calculateChpGenerationDay(site)
        },
        {
            label: 'Generated Electricity Night',
            unit: 'kWh',
            result: calculateChpGenerationNight(site)
        },
        {
            label: 'Export Electricity Day',
            unit: 'kWh',
            result: calculateExportElectricityDay(site)
        },
        {
            label: 'Export Electricity Night',
            unit: 'kWh',
            result: calculateExportElectricityNight(site)
        },
        {
            label: 'Parasitic Electricity Day',
            unit: 'kWh',
            result: calculateChpParasiticDay(site)
        },
        {
            label: 'Parasitic Electricity Night',
            unit: 'kWh',
            result: calculateChpParasiticNight(site)
        },
        {
        label: 'Steam Generated by CHP',
            unit: 'kg',
            result: calculateChpSteamMass(site)
        },
        {
            label: 'Steam Generated by CHP',
            unit: 'kWh',
            result: calculateChpSteam(site)
        },
        {
            label: 'LTHW Utilised by CHP',
            unit: 'kWh',
            result: calculateChpLthwUtilised(site)
        },
        {
            label: 'Gas to CHP',
            unit: 'kWh',
            result: calculateChpGasInput(site)
        },
        {
            label:
                'Additional Gas Associated With Engine Being Restricted',
            unit: 'kWh',
            result: {
                forecast: null,
                actual:
                    calculateChpGasAtForecastElectricalEfficiency(
                        site
                    ),
                variance: null
            }
        }
    ];

    const chpPerformanceRows = [
        {
            label: 'Electrical Efficiency',
            unit: '%',
            result:
                calculateChpElectricalEfficiency(site)
        },
        {
            label: 'Average Hourly Generation',
            unit: 'kW',
            result:
                calculateAverageHourlyGeneration(site)
        },
        ...(Number.isFinite(
                getSiteConfig(site.name)
                    ?.calculationFactors
                    ?.chpRatedElectricalOutputKW
            )
                ? [
                    {
                        label: 'CHP Output',
                        unit: '%',
                        result:
                            calculateChpOutputPercentage(site)
                    }
                ]
                : []),
        {
            label: 'Heat Efficiency',
            unit: '%',
            result:
                calculateChpHeatEfficiency(site)
        },
        {
            label: 'Percentage LTHW Utilisation',
            unit: '%',
            result:
                calculateChpLthwUtilisationPercentage(site)
        },
        {
            label: 'QI of CHPQA',
            unit: 'N°',
            result:
                calculateChpOnlyQI(site)
        }
    ];

    const operationRows = [
        {
            label: 'Availability',
            unit: '%',
            result: calculateChpAvailability(site)
        },
        {
            label: 'Run Hours',
            unit: 'hours',
            result: calculateChpRunHours(site)
        },
        {
            label: 'VE Planned Downtime',
            unit: 'hours',
            result: calculatePlannedDowntime(site)
        },
        {
            label: 'Excusing Cause Downtime (Day)',
            unit: 'hours',
            result: calculateExcusingCauseDay(site)
        },
        {
            label: 'Excusing Cause Downtime (Night)',
            unit: 'hours',
            result: calculateExcusingCauseNight(site)
        },
        {
            label: 'Unplanned Downtime',
            unit: 'hours',
            result: calculateUnplannedDowntime(site)
        }
    ];

    const boilerRows = [
        {
            label: 'Total Heat from Boilers',
            unit: 'kg',
            result: calculateGasBoilerSteamMass(site)
        },
        {
            label: 'Total Heat from Boilers',
            unit: 'kWh',
            result: calculateGasBoilerHeat(site)
        },
        {
            label: 'Total Gas to Boilers',
            unit: 'kWh',
            result: calculateGasBoilerEnergy(site)
        },
        {
            label: 'Total Gas Boiler Efficiency',
            unit: '%',
            result: calculateGasBoilerEfficiency(site)
        },
        {
            label: 'Combi Boiler Efficiency',
            unit: '%',
            result:
                calculateIndividualBoilerEfficiency(
                    site,
                    'fsCombiSteamKWh',
                    'combiGasEnergyKWh'
                )
        },
        {
            label: 'Boiler 1 Efficiency',
            unit: '%',
            result:
                calculateIndividualBoilerEfficiency(
                    site,
                    'boiler1SteamKWh',
                    'boiler1GasEnergyKWh'
                )
        },
        {
            label: 'Boiler 2 Efficiency',
            unit: '%',
            result:
                calculateIndividualBoilerEfficiency(
                    site,
                    'boiler2SteamKWh',
                    'boiler2GasEnergyKWh'
                )
        },
        {
            label: 'Boiler 3 Efficiency',
            unit: '%',
            result:
                calculateIndividualBoilerEfficiency(
                    site,
                    'boiler3SteamKWh',
                    'boiler3GasEnergyKWh'
                )
        },
        {
            label: 'QI including Boilers',
            unit: 'N°',
            result: calculateQIIncludingBoilers(site)
        }
    ];

    const solarRows = [
        {
            label: 'Generated Electricity Day',
            unit: 'kWh',
            result: calculateSolarGenerationDay(site)
        },
        {
            label: 'Generated Electricity Night',
            unit: 'kWh',
            result: calculateSolarGenerationNight(site)
        }
    ];

    const heatPumpRows = [
        {
            label: 'Heat Pump Generated Heat',
            unit: 'kWh',
            result: calculateHeatPumpGeneratedHeat(site)
        },
        {
            label: 'Heat Pump Electicity Consumption Day',
            unit: 'kWh',
            result: calculateHeatPumpElectricityDay(site)
        },
        {
            label: 'Heat Pump Electricity Consumption Night',
            unit: 'kWh',
            result: calculateHeatPumpElectricityNight(site)
        }
    ];

    const siteEnergyRows = [
        {
            label: 'Import Electricity Day',
            unit: 'kWh',
            result: calculateImportElectricityDay(site)
        },
        {
            label: 'Import Electricity Night',
            unit: 'kWh',
            result: calculateImportElectricityNight(site)
        },
        {
            label: 'Electrical Demand',
            unit: 'kWh',
            result: calculateElectricalDemand(site)
        },
        {
            label: 'Thermal Demand',
            unit: 'kWh',
            result: calculateThermalDemand(site)
        }
    ];

        const performanceCards = [
        buildPerformanceTableCard('CHP Energy', chpEnergyRows),
        buildPerformanceTableCard('CHP Performance', chpPerformanceRows),
        buildPerformanceTableCard('CHP Operation', operationRows),
        buildPerformanceTableCard('Gas Boiler Data', boilerRows),
        buildPerformanceTableCard('Solar Data', solarRows),
        buildPerformanceTableCard('Heat Pump Data', heatPumpRows),
        buildPerformanceTableCard('Site Energy Demand', siteEnergyRows)
    ];

    container.innerHTML = `
        <h2
            class="section-title"
            style="margin-bottom: 1.5rem;"
        >
            Site Performance Report
        </h2>

        ${buildTwoColumnMasonryLayout(performanceCards)}
    `;

    container.style.background = 'transparent';
    container.style.border = 'none';
    container.style.padding = '0';
    container.style.display = 'block';
}

let financialSavingsMode = 'contractual';

function setFinancialSavingsMode(mode) {
    if (
        mode !== 'contractual' &&
        mode !== 'actual'
    ) {
        return;
    }

    financialSavingsMode = mode;

    const site = state.data.find(
        item =>
            item.name === state.selectedSite
    );

    if (site) {
        renderFinancialPerformanceTables(site);
    }
}

function renderFinancialPerformanceTables(site) {
    const siteConfig =
        getSiteConfig(site.name);

    const supportsHeatPump =
        siteConfig
            ?.supportingData
            ?.capabilities
            ?.heatPump === true;

    const guaranteedAdjustments =
        siteConfig
            ?.supportingData
            ?.guaranteedAdjustments ?? {};

    const savingsLabel =
        siteConfig
            ?.supportingData
            ?.financialReporting
            ?.savingsLabel ??
        'Demand-Side';

    const supportsActualGuaranteedSavings =
        siteConfig
            ?.supportingData
            ?.financialReporting
            ?.actualGuaranteedSavings === true;

    const supportsSolar =
        siteConfig
            ?.supportingData
            ?.capabilities
            ?.solar === true;

    const supportsActualEcmsDuos =
        siteConfig
            ?.supportingData
            ?.financialReporting
            ?.actualEcmsDuos === true;

    const supportsActualSavings =
        getSiteConfig(site.name)
            ?.supportingData
            ?.actualSavingsMethods
            ?.displacedElectricity === 'interval';
            
    const container =
        document.getElementById(
            'financialPerformanceSection'
        );
    
    if (!container || !site) {
        return;
    }

    const periodRows =
        getFilteredRows(
            site.hourly || []
        );

    const noTelemetry =
        periodRows.length === 0;

    if (periodRows.length === 0) {
        const sectionTpl =
            document.getElementById(
                'financialPerformanceSectionTemplate'
            );

        const fragment =
            sectionTpl.content.cloneNode(true);

        fragment.querySelector(
            '.financial-mode-buttons'
        ).innerHTML = `
            ${buildFinancialModeButton(
                'contractual',
                'Contractual Savings'
            )}
            ${buildFinancialModeButton(
                'actual',
                'Actual-Tariff Savings'
            )}
        `;

        fragment.querySelector(
            '.financial-tables-slot'
        ).innerHTML = `
           <div
                class="no-data-state"
                style="
                    min-height: 80px;
                    height: auto;
                "
            >
                ${getNoTelemetryMessage(site)}
            </div>
        `;

        container.replaceChildren(
            fragment
        );

        container.style.display = 'block';

        return;
    }


    const carbonLayout =
        getSiteConfig(site.name)
            ?.supportingData
            ?.financialReporting
            ?.contractualCarbonLayout ??
        'combined';

    const contractualCarbonRows = [
        ...(carbonLayout === 'components'
            ? [
                {
                    label: 'CHP Electrical Output',
                    unit: 'tonnes',
                    result:
                        calculateChpElectricalOutputCarbonSaving(
                            site
                        )
                },
                {
                    label: 'CHP Thermal Output',
                    unit: 'tonnes',
                    result:
                        calculateChpThermalOutputCarbonSaving(
                            site
                        )
                },
                {
                    label: 'CHP Gas Consumption',
                    unit: 'tonnes',
                    result:
                        calculateChpGasConsumptionCarbon(
                            site
                        )
                }
            ]
            : [
                {
                    label: 'CHP Carbon Saving',
                    unit: 'tonnes',
                    result:
                        calculateChpCarbonSaving(site)
                }
            ]),
        {
            label: 'Boiler Efficiency Carbon Saving',
            unit: 'tonnes',
            result:
                calculateBoilerEfficiencyCarbonSaving(
                    site
                )
        },
        {
            label: 'Heat Pump Carbon Saving',
            unit: 'tonnes',
            result:
                calculateHeatPumpCarbonSaving(site)
        },
        {
            label: 'Solar Carbon Saving',
            unit: 'tonnes',
            result:
                calculateSolarCarbonSaving(site)
        },
        {
            label: 'Demand-Side Works Carbon Saving',
            unit: 'tonnes',
            result:
                calculateDemandSideWorksCarbonSaving(
                    site
                )
        },
        {
            label: 'Net Carbon Saving',
            unit: 'tonnes',
            result: calculateNetCarbonSaving(site),
            highlight: true
        }
    ];

    const contractualDUoSRows = [
        {
            label: 'CHP DUoS Red Period',
            unit: 'kWh',
            result: calculateDuosKWh(
                site,
                'red'
            )
        },
        {
            label: 'CHP DUoS Amber Period',
            unit: 'kWh',
            result: calculateDuosKWh(
                site,
                'amber'
            )
        },
        {
            label: 'CHP DUoS Green Period',
            unit: 'kWh',
            result: calculateDuosKWh(
                site,
                'green'
            )
        },
        {
            label: 'Solar DUoS Red Period',
            unit: 'kWh',
            result: calculateSolarDuosKWh(
                site,
                'red'
            )
        },
        {
            label: 'Solar DUoS Amber Period',
            unit: 'kWh',
            result: calculateSolarDuosKWh(
                site,
                'amber'
            )
        },
        {
            label: 'Solar DUoS Green Period',
            unit: 'kWh',
            result: calculateSolarDuosKWh(
                site,
                'green'
            )
        }
    
    ];

    const contractualGuaranteedRows = [
        {
            label: 'CHP Displaced Electricity Day',
            unit: '£',
            result: calculateDisplacedElectricityDaySaving(site)
        },
        {
            label: 'CHP Displaced Electricity Night',
            unit: '£',
            result: calculateDisplacedElectricityNightSaving(site)
        },
        {
            label: 'Export Electricity Day',
            unit: '£',
            result: {
                forecast: 0,
                actual: 0,
                variance: 0
            }
        },
        {
            label: 'Export Electricity Night',
            unit: '£',
            result: {
                forecast: 0,
                actual: 0,
                variance: 0
            }
        },
        {
            label: 'CHP Steam',
            unit: '£',
            result: calculateChpSteamGuaranteedSaving(site)
        },
        {
            label: 'CHP LTHW',
            unit: '£',
            result: calculateChpLthwGuaranteedSaving(site)
        },
        {
            label: 'CHP Gas Input',
            unit: '£',
            result: calculateChpGasInputCost(site)
        },
        {
            label: 'CCL Savings',
            unit: '£',
            result: calculateBoilerGasCclAdjustment(site)
        },
        {
            label: 'Boiler Efficiency Savings',
            unit: '£',
            result: calculateBoilerEfficiencyImprovementSaving(site)
        },
        {
            label: 'Solar PV',
            unit: '£',
            result: calculateSolarPvSaving(site)
        },
        ...(supportsHeatPump
            ? [
                {
                    label: 'Heat Pump Savings',
                    unit: '£',
                    result:
                        calculateHeatPumpGuaranteeAdjustment(
                            site
                        )
                },
                {
                    label: 'Heat Pump Carbon Savings',
                    unit: '£',
                    result:
                        calculateHeatPumpCarbonGuaranteedSaving(
                            site
                        )
                }
            ]
            : []),
        {
            label: '2.7MWe Main DUoS Saving',
            unit: '£',
            result: calculateDuosGuaranteedSaving(site)
        },
        {
            label: 'Solar DUoS Savings',
            unit: '£',
            result: calculateSolarDuosGuaranteedSaving(site)
        },
        {
            label: 'ECMs DUoS Savings',
            unit: '£',
            result: calculateEcmsDuosSaving(site)
        },
        {
            label: 'CHP Downtime Excusing Causes',
            unit: '£',
            result: calculateChpDowntimeExcusingCauseSaving(site)
        },
        ...(guaranteedAdjustments.restrictedChpOutput
            ? [
                {
                    label: 'Restricted CHP Output Excusing Cause',
                    unit: '£',
                    result:
                        calculateRestrictedChpOutputGuaranteeAdjustment(
                            site
                        )
                }
            ]
            : []),

        ...(guaranteedAdjustments.reducedThermalDemand
            ? [
                {
                    label: 'Reduced Thermal Demand Excusing Cause',
                    unit: '£',
                    result:
                        calculateReducedThermalDemandGuaranteeAdjustment(
                            site
                        )
                }
            ]
            : []),

        ...(guaranteedAdjustments.highReturnTemperature
            ? [
                {
                    label: 'High Return Temperature Excusing Cause',
                    unit: '£',
                    result:
                        calculateHighReturnTempExcusingCauseAdjustment(
                            site
                        )
                }
            ]
            : []),

        ...(guaranteedAdjustments.boilerEconomiser
            ? [
                {
                    label:
                        'Boiler 1 and 3 Economiser Excusing Cause',
                    unit: '£',
                    result:
                        calculateBoilerEconomiserExcusingCauseAdjustment(
                            site
                        )
                }
            ]
            : []),
        {
            label: 'Total Energy Generation Savings',
            unit: '£',
            result: calculateTotalEnergyGenerationSavings(site),
            highlight: true
        },
    ];

    const deemedSavingsBasis =
        getSiteConfig(site.name)
            ?.supportingData
            ?.financialReporting
            ?.deemedSavingsBasis ??
        'fixed';
        
    const contractualDeemedRows = [
        ...(deemedSavingsBasis === 'fixed'
            ? [
                {
                    label: 'Lighting Upgrade Savings',
                    unit: '£',
                    result:
                        calculateFixedBaseLightingUpgradeSaving(
                            site
                        )
                },
                {
                    label: 'Controls and BMS Savings',
                    unit: '£',
                    result:
                        calculateControlsAndBMSSaving(
                            site
                        )
                }
            ]
            : [
                {
                    label: 'Lighting Upgrade Savings',
                    unit: '£',
                    result:
                        calculateEnergyBasedLightingUpgradeSaving(
                            site
                        )
                },
                {
                    label: 'Controls and BMS Savings',
                    unit: '£',
                    result:
                        calculateControlsAndBMSSaving(
                            site
                        )
                }
            ]),
        {
            label: 'Heating Distribution Improvements',
            unit: '£',
            result: calculateHeatingDistributionSaving(site)
        },
        {
            label: 'Air Handling Unit EC Fans',
            unit: '£',
            result: calculateAirHandlingUnitEcFansSaving(site)
        },
        {
            label: 'Chiller Upgrades',
            unit: '£',
            result:
                calculateChillerUpgradesSaving(site)
        },
        {
            label: 'Redundant Energy Centre Fans',
            unit: '£',
            result: calculateRedundantEnergyCentreFansSaving(site)
        },
        {
            label: 'Insulation',
            unit: '£',
            result: calculateInsulationSaving(site)
        },
        {
            label: 'Avoided Steam Losses',
            unit: '£',
            result: calculateAvoidedSteamLossesSaving(site)
        },
        {
            label: 'Steam Trap Savings',
            unit: '£',
            result: calculateSteamTrapSaving(site)
        },
        {
            label: 'Operational Savings',
            unit: '£',
            result: calculateOperationalSaving(site)
        },
        {
            label: 'Avoided Costs',
            unit: '£',
            result: calculateAvoidedCostsSaving(site)
        },
        {
            label: `Total ${savingsLabel} Savings`,
            unit: '£',
            result: calculateTotalDemandSideSavings(site),
            highlight: true
        },
    ];

    const actualGuaranteedRows = [
        {
            label: 'CHP Displaced Electricity Day',
            unit: '£',
            result:
                calculateActualGuaranteedDisplacedElectricityDaySaving(site,getActualYtdTariffs)
        },
        {
            label: 'CHP Displaced Electricity Night',
            unit: '£',
            result:
                calculateActualGuaranteedDisplacedElectricityNightSaving(site,getActualYtdTariffs)
        },
        {
            label: 'Export Electricity Day',
            unit: '£',
            result: {
                forecast: 0,
                actual: 0,
                variance: 0
            }
        },
        {
            label: 'Export Electricity Night',
            unit: '£',
            result: {
                forecast: 0,
                actual: 0,
                variance: 0
            }
        },
        {
            label: 'CHP Steam',
            unit: '£',
            result:
                calculateActualGuaranteedChpSteamSaving(site,getActualYtdTariffs)
        },
        {
            label: 'CHP LTHW',
            unit: '£',
            result:
                calculateActualGuaranteedChpLthwSaving(site,getActualYtdTariffs)
        },
        {
            label: 'CHP Gas Input',
            unit: '£',
            result:
                calculateActualGuaranteedChpGasInputSaving(site,getActualYtdTariffs)
        },
        {
            label: 'CCL Savings',
            unit: '£',
            result:
                calculateActualGuaranteedCclSaving(site,getActualYtdTariffs)
        },
        {
            label: 'Boiler Efficiency Savings',
            unit: '£',
            result: calculateActualGuaranteedBoilerEfficiencySaving(site,getActualYtdTariffs)
        },
        {
            label: 'Solar PV',
            unit: '£',
            result: calculateActualGuaranteedSolarPvSaving(site,getActualYtdTariffs)
        },
        {
            label: 'Heat Pump Savings',
            unit: '£',
            result: calculateActualGuaranteedHeatPumpSaving(site,getActualYtdTariffs)
        },
        {
            label: 'Heat Pump Carbon Savings',
            unit: '£',
            result: calculateActualGuaranteedHeatPumpCarbonSaving(site,getActualYtdTariffs)
        },
        {
            label: 'CHP DUoS Savings',
            unit: '£',
            result:
                calculateActualGuaranteedChpDuosSaving(site,getActualYtdTariffs)
        },

        ...(supportsSolar // need to update, move these to the red block
            ? [
                {
                    label: 'Solar DUoS Savings',
                    unit: '£',
                    result:
                        calculateActualGuaranteedSolarDuosSaving(site,getActualYtdTariffs)
                }
            ]
            : []),

        ...(supportsActualEcmsDuos
            ? [
                {
                    label: 'ECMs DUoS Savings',
                    unit: '£',
                    result:
                        calculateActualGuaranteedEcmsDuosSaving(site,getActualYtdTariffs)
                }
            ]
            : []),
        {
            label: 'CHP Downtime Excusing Causes',
            unit: '£',
            result:
                calculateChpDowntimeExcusingCauseSaving(site,getActualYtdTariffs)
        },
        {
            label: 'Restricted CHP Output Excusing Cause',
            unit: '£',
            result:
                calculateRestrictedChpOutputGuaranteeAdjustment(site,getActualYtdTariffs)
        },
        {
            label: 'Total Energy Generation Savings',
            unit: '£',
            result: calculateOverallActualGuaranteedSavings(site,getActualYtdTariffs),
            highlight: true
        }
    ];

    const actualSavingsRows =
        supportsActualSavings
            ? [
                {
                    label: 'CHP Displaced Electricity Day',
                    unit: '£',
                    result:
                        calculateActualSavingDisplacedElectricityDay(
                            site
                        )
                },
                {
                    label: 'CHP Displaced Electricity Night',
                    unit: '£',
                    result:
                        calculateActualSavingDisplacedElectricityNight(
                            site
                        )
                },
                {
                    label: 'Export Electricity Day',
                    unit: '£',
                    result: 0
                },
                {
                    label: 'Export Electricity Night',
                    unit: '£',
                    result: 0
                },
                {
                    label: 'CHP Steam',
                    unit: '£',
                    result:
                        calculateActualSavingChpSteam(site)
                },
                {
                    label: 'CHP LTHW',
                    unit: '£',
                    result:
                        calculateActualSavingChpLthw(site)
                },
                {
                    label: 'CHP Gas Input',
                    unit: '£',
                    result:
                        calculateActualSavingChpGasInput(site)
                },
                {
                    label: 'CCL Savings',
                    unit: '£',
                    result:
                        calculateActualSavingCcl(site)
                },
                {
                    label: 'Boiler Efficiency Savings',
                    unit: '£',
                    result:
                        calculateActualSavingBoilerEfficiency(site)
                },
                ...(supportsSolar
                    ? [
                        {
                            label: 'Solar PV',
                            unit: '£',
                            result:
                                calculateActualSavingSolarPv(site)
                        }
                    ]
                    : []),

                ...(supportsHeatPump
                    ? [
                        {
                            label: 'Heat Pumps',
                            unit: '£',
                            result:
                                calculateActualGuaranteedHeatPumpSaving(
                                    site
                                )?.actual
                        },
                        {
                            label: 'Heat Pump Carbon',
                            unit: '£',
                            result:
                                calculateActualGuaranteedHeatPumpCarbonSaving(
                                    site
                                )?.actual
                        }
                    ]
                    : []),
                {
                    label: '2.7 MWe Main CHP DUoS Savings',
                    unit: '£',
                    result: 0
                },
                ...(supportsSolar
                    ? [
                        {
                            label: 'Solar DUoS Savings',
                            unit: '£',
                            result: 0
                        }
                    ]
                    : []),

                ...(supportsActualEcmsDuos
                    ? [
                        {
                            label: 'ECMs DUoS Savings',
                            unit: '£',
                            result: 0
                        }
                    ]
                    : []),
                {
                    label: 'Total Savings',
                    unit: '£',
                    result: calculateOverallActualSavings(site),
                    highlight: true
                }
            ]
            : [];

    const proFormaRows = [
        {
            label: 'Lighting Upgrade Savings Day',
            unit: 'kWh',
            result: calculateProFormaLightingUpgradeSavingsDay(site)
        },
        {
            label: 'Lighting Upgrade Savings Night',
            unit: 'kWh',
            result: calculateProFormaLightingUpgradeSavingsNight(site)
        },
        {
            label: 'Controls and BMS Electricity Savings Day',
            unit: 'kWh',
            result: calculateProFormaBMSDay(site)
        },
        {
            label: 'Controls and BMS Electricity Savings Night',
            unit: 'kWh',
            result: calculateProFormaBMSNight(site)
        },
        {
            label: 'Controls and BMS Heat Savings',
            unit: 'kWh',
            result: calculateProFormaBMSHeat(site)
        }
    ];

    const energySavingsOnActualTariffsRows =
        supportsActualGuaranteedSavings
            ? []
            : [
                {
                    label: 'CHP Displaced Electricity Day',
                    unit: '£',
                    result: {
                        actual:
                            calculateActualGuaranteedDisplacedElectricityDaySaving(
                                site
                            )?.actual
                    }
                },
                {
                    label: 'CHP Displaced Electricity Night',
                    unit: '£',
                    result: {
                        actual:
                            calculateActualGuaranteedDisplacedElectricityNightSaving(
                                site
                            )?.actual
                    }
                },
                {
                    label: 'Export Electricity Day',
                    unit: '£',
                    result: {
                        actual: 0
                    }
                },
                {
                    label: 'Export Electricity Night',
                    unit: '£',
                    result: {
                        actual: 0
                    }
                },
                {
                    label: 'CHP Steam',
                    unit: '£',
                    result: {
                        actual:
                            calculateActualGuaranteedChpSteamSaving(
                                site
                            )?.actual
                    }
                },
                {
                    label: 'CHP LTHW',
                    unit: '£',
                    result: {
                        actual:
                            calculateActualGuaranteedChpLthwSaving(
                                site
                            )?.actual
                    }
                },
                {
                    label: 'CHP Gas Input',
                    unit: '£',
                    result: {
                        actual:
                            calculateActualGuaranteedChpGasInputSaving(
                                site
                            )?.actual
                    }
                },
                {
                    label: 'CCL Savings',
                    unit: '£',
                    result: {
                        actual:
                            calculateActualGuaranteedCclSaving(
                                site
                            )?.actual
                    }
                },
                {
                    label: 'Boiler Efficiency Savings',
                    unit: '£',
                    result: {
                        actual:
                            calculateActualGuaranteedBoilerEfficiencySaving(
                                site
                            )?.actual
                    }
                },
                {
                    label: 'CHP DUoS Savings',
                    unit: '£',
                    result: {
                        actual:
                            calculateActualGuaranteedChpDuosSaving(
                                site
                            )?.actual
                    }
                },
                {
                    label: 'Total Savings',
                    unit: '£',
                    result: {
                        actual:
                            calculateOverallEnergySavingsOnActualTariffs(
                                site
                            )
                    },
                    highlight: true
                }
            ];

    const actualDeemedRows =
        deemedSavingsBasis === 'percentage'
            ? [
                {
                    label: 'Lighting Upgrade Savings',
                    unit: '£',
                    result:
                        calculateEnergyBasedLightingUpgradeSaving(site)?.actual
                },
                {
                    label: 'Controls and BMS Savings',
                    unit: '£',
                    result:
                        calculateControlsAndBMSSaving(site)?.actual
                },
                {
                    label: 'Heating Distribution Improvements',
                    unit: '£',
                    result:
                        calculateHeatingDistributionSaving(site)?.actual
                },
                {
                    label: 'Air Handling Unit EC Fans',
                    unit: '£',
                    result:
                        calculateAirHandlingUnitEcFansSaving(site)?.actual
                },
                {
                    label: 'Chiller Upgrades',
                    unit: '£',
                    result:
                        calculateChillerUpgradesSaving(site)?.actual
                },
                {
                    label: 'Redundant Energy Centre Fans',
                    unit: '£',
                    result:
                        calculateRedundantEnergyCentreFansSaving(site)?.actual
                },
                {
                    label: 'Insulation',
                    unit: '£',
                    result:
                        calculateInsulationSaving(site)?.actual
                },
                {
                    label: 'Avoided Steam Losses',
                    unit: '£',
                    result:
                        calculateAvoidedSteamLossesSaving(site)?.actual
                },
                {
                    label: 'Steam Trap Savings',
                    unit: '£',
                    result:
                        calculateSteamTrapSaving(site)?.actual
                },
                {
                    label: 'Operational Savings',
                    unit: '£',
                    result:
                        calculateOperationalSaving(site)?.actual
                },
                {
                    label: `Total ${savingsLabel} Savings`,
                    unit: '£',
                    result:
                        calculateTotalDemandSideSavings(site)?.actual,
                    highlight: true
                }
            ]
            : [
                {
                    label: 'Lighting Upgrade Savings',
                    unit: '£',
                    result: calculateActualLightingSavings(site)
                },
                {
                    label: 'Controls and BMS Savings',
                    unit: '£',
                    result: calculateActualControlsBMSSavings(site)
                },
                {
                    label: 'Avoided Costs',
                    unit: '£',
                    result: calculateActualAvoidedCosts(site)
                },
                {
                    label: `Total ${savingsLabel} Savings`,
                    unit: '£',
                    result: calculateTotalActualDemandSideSavings(site),
                    highlight: true
                }
            ];

    const energySavingsOnActualTariffsHtml =
        buildActualTableCard(
            'Energy Savings on Actual Tariffs',
            energySavingsOnActualTariffsRows
        );

    const actualGuaranteedHtml =
        supportsActualGuaranteedSavings
            ? buildPerformanceTableCard(
                'Guaranteed Savings on Actual Tariffs',
                actualGuaranteedRows
            )
            : '';

    const actualSavingsHtml =
        supportsActualSavings
            ? buildActualTableCard(
                'Actual Savings',
                actualSavingsRows
            )
            : '';

    const proFormaHtml = 
        buildActualTableCard(
            'Demand-Side Savings from Pro Forma',
            proFormaRows
        );

    const actualDemandSideSavingsHtml =   
        buildActualTableCard(
            `Actual-Tariff ${savingsLabel} Savings`,
            actualDeemedRows
        );

    const actualCarbonRows = [
    ...(carbonLayout === 'components'
        ? [
            {
                label: 'CHP Electrical Output',
                unit: 'tonnes',
                result: calculateActualChpElectricalOutputCarbonSaving(site)
            },
            {
                label: 'CHP Thermal Output',
                unit: 'tonnes',
                result: calculateActualChpThermalOutputCarbonSaving(site)
            },
            {
                label: 'CHP Gas Consumption',
                unit: 'tonnes',
                result: calculateActualChpGasConsumptionCarbon(site)
            }
        ]
        : [
            {
                label: 'CHP Carbon Saving',
                unit: 'tonnes',
                result: calculateActualChpCarbonSaving(site)
            }
        ]),
        {
            label: 'Boiler Efficiency Carbon Saving',
            unit: 'tonnes',
            result: calculateActualBoilerEfficiencyCarbonSaving(site)
        },
        {
            label: 'Heat Pump Carbon Saving',
            unit: 'tonnes',
            result: calculateActualHeatPumpCarbonTonnesSaving(site)
        },
        {
            label: 'Solar Carbon Saving',
            unit: 'tonnes',
            result: calculateActualSolarCarbonSaving(site)
        },
        {
            label: 'Demand-Side Works Carbon Saving',
            unit: 'tonnes',
            result: Number.isFinite(
                getSiteConfig(site.name)
                    ?.supportingData
                    ?.actualTariffs
                    ?.carbonFactorElec
            )
                ? calculateDemandSideWorksCarbonSaving(site)?.actual
                : null
        },
        {
            label: 'Net Carbon Saving',
            unit: 'tonnes',
            result: calculateActualNetCarbonSaving(site),
            highlight: true
        }
    ];

    const actualCarbonHtml =
        buildPerformanceTableCard(
            'Carbon Savings on Actual Tariffs',
            actualCarbonRows
        );


    const emptyActualTpl = document.getElementById('actualTariffEmptyTemplate');
    const emptyActualWrapper = document.createElement('div');
    if (emptyActualTpl) {
        emptyActualWrapper.appendChild(emptyActualTpl.content.cloneNode(true));
    }

    const tariffPeriodStatus =
        getActualTariffPeriodStatus(site);

    const missingTariffPeriods =
        tariffPeriodStatus.missingPeriods;

    const availableTariffPeriods =
        tariffPeriodStatus.availablePeriods;

    const actualTariffWarningHtml =
        missingTariffPeriods.length > 0
            ? `
                <div style="
                    margin-bottom: 16px;
                    padding: 12px 14px;
                    border: 1px solid rgba(245, 158, 11, 0.55);
                    border-radius: 10px;
                    background: rgba(245, 158, 11, 0.10);
                    color: #fbbf24;
                    font-size: 0.9rem;
                    line-height: 1.5;
                ">
                    <strong>
                        Actual tariff data is unavailable ${
                            availableTariffPeriods.length > 0
                                ? 'for part of'
                                : 'for'
                        } the selected time range:
                    </strong>
                    ${missingTariffPeriods
                        .map(formatTariffPeriodKey)
                        .join(', ')}.
                    ${
                        availableTariffPeriods.length > 0
                            ? `
                                Only displaying actual tariff savings for
                                ${availableTariffPeriods
                                    .map(formatTariffPeriodKey)
                                    .join(', ')}.
                            `
                            : ''
                    }
                </div>
            `
            : '';
    
    const actualTablesHtml =
        tariffPeriodStatus.availablePeriods.length === 0
            ? actualTariffWarningHtml
            : (
                actualTariffWarningHtml +
                (
                    buildTwoColumnMasonryLayout(
                        [
                            actualCarbonHtml,
                            actualGuaranteedHtml,
                            actualSavingsHtml,
                            energySavingsOnActualTariffsHtml,
                            proFormaHtml,
                            actualDemandSideSavingsHtml
                        ],
                        'financialPerformanceTables'
                    ) ||
                    emptyActualWrapper.innerHTML
                )
            );

    const sectionTpl = document.getElementById('financialPerformanceSectionTemplate');
    const fragment = sectionTpl.content.cloneNode(true);

    fragment.querySelector('.financial-mode-buttons').innerHTML = `
        ${buildFinancialModeButton('contractual', 'Contractual Savings')}
        ${buildFinancialModeButton('actual', 'Actual-Tariff Savings')}
    `;

    fragment.querySelector('.financial-tables-slot').innerHTML =
        financialSavingsMode === 'actual'
            ? actualTablesHtml
            : buildTwoColumnMasonryLayout(
                [
                    buildPerformanceTableCard('Contractual Carbon Savings', contractualCarbonRows),
                    buildPerformanceTableCard('Contractual DUoS Savings', contractualDUoSRows),
                    buildPerformanceTableCard('Contractual Guaranteed Savings', contractualGuaranteedRows),
                    buildPerformanceTableCard(`${savingsLabel} Savings`, contractualDeemedRows)
                ],
                'financialPerformanceTables'
            );

    container.replaceChildren(fragment);
    container.style.display = 'block';

}

function buildFinancialModeButton(
    mode,
    label
) {
    const isActive =
        financialSavingsMode === mode;

    return `
        <button
            type="button"
            onclick="
                setFinancialSavingsMode(
                    '${mode}'
                )
            "
            style="
                padding: 0.55rem 0.9rem;
                border: 0;
                border-radius: 0.45rem;
                background:
                    ${
                        isActive
                            ? 'rgba(245, 158, 11, 0.22)'
                            : 'transparent'
                    };
                color:
                    ${
                        isActive
                            ? '#fbbf24'
                            : 'var(--text-muted)'
                    };
                font-family: inherit;
                font-size: 0.78rem;
                font-weight: 600;
                cursor: pointer;
            "
        >
            ${label}
        </button>
    `;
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

function getNoTelemetryMessage(site) {
    const range =
        getActiveDateRange();

    const label =
        range?.custom
            ? 'this custom range'
            : (
                RANGE_LABELS[
                    state.timeRange
                ] ||
                'Selected Period'
            );

    let latest = null;

    (site?.hourly || []).forEach(row => {
        if (
            !latest ||
            row.date > latest
        ) {
            latest = row.date;
        }
    });

    const formatDate = iso => {
        if (!iso) {
            return '';
        }

        return parseISODateLocal(
            iso
        ).toLocaleDateString(
            'en-GB',
            {
                day: '2-digit',
                month: 'short',
                year: 'numeric'
            }
        );
    };

    if (state.telemetryLoading) {
        return 'Loading telemetry...';
    }

    let message =
        `No data for ${label}`;

    if (
        state.timeRange === '24h' &&
        !range.custom
    ) {
        const axis =
            get24HourAxis();

        if (axis.length > 0) {
            const formatKey = key => {
                const [date, time] =
                    key.split(' ');

                return (
                    `${formatDate(date)} ` +
                    `${time}`
                );
            };

            message +=
                ` (` +
                `${formatKey(axis[0].key)} - ` +
                `${formatKey(
                    axis[axis.length - 1].key
                )}` +
                `)`;
        }
    } else {
        message +=
            ` (` +
            `${formatDate(range.from)} - ` +
            `${formatDate(range.to)}` +
            `)`;
    }

    message += latest
        ? `. Latest reading: ${formatDate(latest)}.`
        : '. No readings loaded for this site.';

    return message;
}
// When the selected period has no telemetry, show an explicit message in
// place of each chart. Previously these charts silently fell back to the
// static 24h snapshot from the financial report, which looked like real
// data for the selected period.
function renderNoDataCharts(
    canvasIds,
    site
) {
    const msg =
        getNoTelemetryMessage(site);

    canvasIds.forEach(id => {
        const canvas =
            document.getElementById(id);

        if (
            !canvas ||
            !canvas.parentElement
        ) {
            return;
        }

        const isDetailedDoughnut =
            id === 'dbChpRunTimeChart' ||
            id === 'dbLthwSplitChart';

        const canvasContainer =
            canvas.parentElement;

        const chartContainer =
            isDetailedDoughnut
                ? canvasContainer.parentElement
                : canvasContainer;

        /*
         * Remove any previous no-data state
         * before creating the current one.
         */
        chartContainer
            .querySelectorAll(
                ':scope > .no-data-state'
            )
            .forEach(element =>
                element.remove()
            );

        canvas.style.cursor =
            'default';

        chartContainer.style.cursor =
            'default';

        if (isDetailedDoughnut) {
            /*
             * Preserve the normal two-column doughnut
             * structure underneath, but hide its contents.
             */
            canvasContainer.style.visibility =
                'hidden';

            const detailsId =
                id === 'dbChpRunTimeChart'
                    ? 'dbChpRunTimeDetails'
                    : 'dbLthwSplitDetails';

            const detailsContainer =
                document.getElementById(
                    detailsId
                );

            if (detailsContainer) {
                detailsContainer.style.visibility =
                    'hidden';
            }

            /*
             * Overlay the empty state across the
             * entire two-column chart area.
             */
            chartContainer.style.position =
                'relative';

            const noData =
                document.createElement(
                    'div'
                );

            noData.className =
                'no-data-state';

            noData.textContent =
                msg;

            noData.style.cssText = `
                position: absolute;
                inset: 0;
                display: flex;
                align-items: center;
                justify-content: center;
                width: 100%;
                height: 100%;
                box-sizing: border-box;
                text-align: center;
            `;

            chartContainer.appendChild(
                noData
            );

            return;
        }

        /*
         * Normal rectangular charts already have
         * a single full-width chart container.
         */
        canvas.style.display =
            'none';

        const noData =
            document.createElement(
                'div'
            );

        noData.className =
            'no-data-state';

        noData.textContent =
            msg;

        noData.style.display =
            'flex';

        noData.style.width =
            '100%';

        noData.style.height =
            '100%';

        chartContainer.appendChild(
            noData
        );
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

    const isDetailedDoughnut =
        canvasId === 'dbChpRunTimeChart' ||
        canvasId === 'dbLthwSplitChart';

    const chartContainer =
        isDetailedDoughnut
            ? canvas.parentElement.parentElement
            : canvas.parentElement;

    if (isDetailedDoughnut) {
        canvas.parentElement.style.display =
            'block';
        canvas.parentElement.style.visibility =
            'visible';
        chartContainer.style.display =
            'grid';

        chartContainer.style.alignItems =
            'center';

        chartContainer.style.justifyContent =
            '';

        const detailsId =
            canvasId === 'dbChpRunTimeChart'
                ? 'dbChpRunTimeDetails'
                : 'dbLthwSplitDetails';

        const detailsElement =
            document.getElementById(
                detailsId
            );

        if (detailsElement) {
            detailsElement.style.display =
                'flex';
            detailsElement.style.visibility =
                'visible';
        }
    }

    const emptyState =
        chartContainer.querySelector(
            '.no-data-state'
        );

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

function shouldShowTimeAxisTick(
    key
) {
    if (
        !shouldShowIntervalPoints() ||
        !key ||
        !key.includes(' ')
    ) {
        return true;
    }

    const range =
        getActiveDateRange();

    const start =
        parseISODateLocal(
            range.from
        );

    const end =
        parseISODateLocal(
            range.to
        );

    const days =
        Math.floor(
            (
                end -
                start
            ) /
            (
                1000 *
                60 *
                60 *
                24
            )
        ) + 1;

    let hoursBetweenTicks;

    if (days <= 1) {
        hoursBetweenTicks = 2;
    } else if (days <= 2) {
        hoursBetweenTicks = 4;
    } else if (days <= 3) {
        hoursBetweenTicks = 6;
    } else if (days <= 5) {
        hoursBetweenTicks = 8;
    } else {
        hoursBetweenTicks = 12;
    }

    const [, time] =
        key.split(' ');

    const [hour, minute] =
        time
            .split(':')
            .map(Number);

    return (
        minute === 0 &&
        hour % hoursBetweenTicks === 0
    );
}

const chartAxisTitleStyle = {
    color: '#94a3b8',

    font: {
        family: 'Outfit',
        size: 12,
        weight: '550'
    },

    padding: 8
};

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
                        size: 12
                    }
                },

                grid: {
                    display: false
                },
                title: {
                    display: true,
                    text: getTimeAxisTitle(),
                    color: '#94a3b8',

                    font: {
                        family: 'Outfit',
                        size: 12,
                        weight: '600'
                    },

                    padding: {
                        top: 8
                    }
                }
            },

            y: {
                ticks: {
                    color: '#94a3b8',

                    font: {
                        size: 12
                    }
                },

                grid: {
                    color: 'rgba(255,255,255,0.05)'
                },

                title: {
                    ...chartAxisTitleStyle,
                    display: false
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
    // Show an explicit no-data state when the selected period contains no telemetry.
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
    
    let cd = null;
    let labels = [];
    let axisKeys = [];

    // Build all performance-profile chart data from the selected site's telemetry.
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

            axisKeys =
                getDateAxis(
                    Object.keys(dailyData)
                );

            labels =
                [...axisKeys];
            // Display any genuine telemetry available for the period.
            // Missing readings remain visible through gaps and coverage reporting.
            const hasEnoughData = key => {
                return (
                    dailyData[key] &&
                    dailyData[key].count > 0
                );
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
                const HOURS_PER_PERIOD = CONSTANTS.HOURS_PER_PERIOD;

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
                profileValue(
                    key,
                    'fsCombiSteamKW'
                )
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

    if (shouldShowIntervalPoints()) {
        chartDefaults.scales.x.ticks = {
            ...chartDefaults.scales.x.ticks,

            autoSkip: false,

            callback: function(
                value,
                index
            ) {
                const key =
                    axisKeys[index];

                if (!key) {
                    return '';
                }

                return shouldShowTimeAxisTick(
                    key
                )
                    ? formatBucketLabel(
                        key
                    )
                    : '';
            },

            maxTicksLimit:
                undefined,

            maxRotation: 45,
            minRotation: 45,

            font: {
                size: 12
            }
        };
    }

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
                            ...chartAxisTitleStyle,
                            display: true,
                            text:
                                `Electrical ${profileValueType} (${profileUnit})`,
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
                                        ...chartAxisTitleStyle,
                                        display: true,

                                        text:
                                            `CHP Generated Electricity ` +
                                            `${profileValueType} ` +
                                            `(${profileUnit})`,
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

    // Only use rows that contain a genuine CHP run-hours value.
    // Partial historical days remain included.
    // Missing intervals are handled by the dashboard coverage warnings.
    const runHourValues =
        periodRows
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

        // Covered time is based only on telemetry readings
        // that actually contain a CHP run-hours value.
        const coveredHours =
            runHourValues.length *
            CONSTANTS.HOURS_PER_PERIOD;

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
                ? (
                    runningHours /
                    totalHours
                ) * 100
                : 0;

        const notRunningPercentage =
            totalHours > 0
                ? (
                    notRunningHours /
                    totalHours
                ) * 100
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
                            12px 1fr auto;
                        gap: 0.65rem;
                        align-items: center;
                    ">
                        <span style="
                            width: 12px;
                            height: 12px;
                            border-radius: 3px;
                            background:
                                ${runTimeColours.running};
                        "></span>

                        <span style="
                            color: #cbd5e1;
                        ">
                            Running
                        </span>

                        <strong style="
                            color: #f8fafc;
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
                            12px 1fr auto;
                        gap: 0.65rem;
                        align-items: center;
                    ">
                        <span style="
                            width: 12px;
                            height: 12px;
                            border-radius: 3px;
                            background:
                                ${runTimeColours.notRunning};
                        "></span>

                        <span style="
                            color: #cbd5e1;
                        ">
                            Not Running
                        </span>

                        <strong style="
                            color: #f8fafc;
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
                        ">
                            Covered Period
                        </span>

                        <strong style="
                            color: #f8fafc;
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
                                    ...chartAxisTitleStyle,
                                    display: true,
                                    text:
                                        `Solar ${profileValueType} (${profileUnit})`,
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
                                    ...chartAxisTitleStyle,
                                    display: true,
                                    text:
                                        `BESS ${profileValueType} (${profileUnit})`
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
                                    ...chartAxisTitleStyle,
                                    display: true,
                                    text:
                                        'State of Charge (%)',
                                    color: '#b7a96b'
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
                            ...chartAxisTitleStyle,
                            display: true,
                            text: `Thermal ${profileValueType} (${profileUnit})`,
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
                                    color: '#b1cc94bd'
                                },
                                title: {
                                    ...chartAxisTitleStyle,
                                    display: true,
                                    text: 'Outside Air Temperature (°C)',
                                    color: '#c8e6a9bd'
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
                            ...chartAxisTitleStyle,
                            display: true,
                            text:`Steam ${profileValueType} (${profileUnit})`,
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
    
        const heatPumpHeatDatasets =
    (cd.heatPumpProfile || [])
        .filter(series =>
            Array.isArray(series.heatValues) &&
            series.heatValues.some(
                Number.isFinite
            )
        )
        .map(series => ({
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

        const heatPumpCopDatasets =
            (cd.heatPumpProfile || [])
                .filter(series =>
                    Array.isArray(series.copValues) &&
                    series.copValues.some(
                        Number.isFinite
                    )
                )
                .map(series => ({
                    label:
                        `${series.label} COP`,

                    data:
                        series.copValues,

                    type: 'line',

                    borderColor:
                        thermalColours[series.key] ||
                        '#94a3b8',

                    backgroundColor:
                        'transparent',

                    borderDash: [6, 4],
                    pointRadius: 2,
                    pointHoverRadius: 5,

                    tension: 0.3,
                    fill: false,
                    spanGaps: false,
                    yAxisID: 'yCop'
                }));

        const heatPumpDatasets = [
            ...heatPumpHeatDatasets,
            ...heatPumpCopDatasets
        ];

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
                                    ...chartAxisTitleStyle,
                                    display: true,
                                    text: `Heat Pump ${profileValueType} (${profileUnit})`,
                                }
                            },
                            yCop: {
                                ...chartDefaults.scales.y,
                                beginAtZero: true,
                                position: 'right',

                                grid: {
                                    drawOnChartArea: false
                                },

                                title: {
                                    ...chartAxisTitleStyle,
                                    display: true,
                                    text: 'COP'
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
                                ...chartAxisTitleStyle,
                                display: true,
                                text: `LTHW ${profileValueType} (${profileUnit})`,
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

const validRows = periodRows;

const validDayCount =
    state.timeRange === '24h'
        ? 1
        : Object.values(rowsByDate)
            .filter(rows =>
                rows.length > 0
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
    const cclElecRate =
        site.metrics
            ?.cclElectricityFallback ??
        null;

    const cclGasRate =
        site.metrics
            ?.cclGasFallback ??
        null;

    const nightTariffFactor =
        site.metrics
            ?.nightTariffFactorFallback ??
        null;
    // set up variables
    let elecDayVol = 0, elecNightVol = 0, gasVol = 0;
    let elecCost = 0, gasCost = 0;
    let totalExpectedGas = 0, totalExpectedElec = 0, totalContractualCost = 0;

    periodRows.forEach(h => {
        totalExpectedGas += h.expectedGas || 0;
        totalExpectedElec += h.expectedElec || 0;
        gasVol += h.actualGas;

        const gasPrice =
            state.actualTariffs
                ? site.metrics?.actualPriceGas
                : site.metrics?.contractualPriceGas;

        const elecPrice =
            state.actualTariffs
                ? site.metrics?.actualPriceElec
                : site.metrics?.contractualPriceElec;

        if (
            !Number.isFinite(gasPrice) ||
            !Number.isFinite(elecPrice)
        ) {
            return;
        }
        
        let ePrice = elecPrice;
        if (h.time) {
            const hour = parseInt(h.time.split(':')[0] || 0);
            // Night rate applies 00:00-07:59. (The old condition also tested
            // `hour >= 24`, which can never be true - hours are 0-23.)
            if (hour < 8) {
                elecNightVol += h.actualElec;
                ePrice =
                    Number.isFinite(
                        nightTariffFactor
                    )
                        ? elecPrice *
                            nightTariffFactor
                        : elecPrice;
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
        const contractualGasPrice =
            site.metrics
                ?.contractualPriceGas ??
            null;

        const contractualElecPrice =
            site.metrics
                ?.contractualPriceElec ??
            null;

        if (
            Number.isFinite(
                contractualGasPrice
            ) &&
            Number.isFinite(
                contractualElecPrice
            ) &&
            Number.isFinite(
                h.expectedGas
            ) &&
            Number.isFinite(
                h.expectedElec
            )
        ) {
            totalContractualCost +=
                (
                    h.expectedGas *
                    1000 *
                    (
                        contractualGasPrice +
                        cclGasRate
                    )
                ) +
                (
                    h.expectedElec *
                    1000 *
                    (
                        contractualElecPrice +
                        cclElecRate
                    )
                );
        }
    });

    const energyVal = gasVol + elecDayVol + elecNightVol;
    // Carbon factors now come from the site's own metrics, falling back to
    // the global constants. Previously these were hardcoded here while
    // site.metrics.carbonFactorGas/Elec were set in 6 places and read in 0.
    const cfGas =
        site.metrics?.carbonFactorGas ??
        null;
    const cfElec =
        site.metrics?.carbonFactorElec ??
        null;
    const carbonVal =
        Number.isFinite(cfGas) &&
        Number.isFinite(cfElec)
            ? (
                gasVol * cfGas +
                (
                    elecDayVol +
                    elecNightVol
                ) *
                cfElec
            )
            : null;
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

function calculateOverallContractualSavings(site) {
    const rows =
        getFilteredRows(
            site.hourly || []
        );

    if (rows.length === 0) {
        return null;
    }
    const generation =
        calculateTotalEnergyGenerationSavings(site)?.actual;

    const demandSide =
        calculateTotalDemandSideSavings(site)?.actual;

    const valid = [generation, demandSide].filter(Number.isFinite);

    if (valid.length === 0) {
        return null;
    }

    return valid.reduce((sum, val) => sum + val, 0);
}

function calculateOverallActualGuaranteedSavings(site) {
    const tariffGetter =
        getSiteConfig(site.name)
            ?.supportingData
            ?.financialReporting
            ?.actualGuaranteedSavings === true
            ? getActualYtdTariffs
            : getActualTariffForDate;

    const results = [
        
        calculateActualGuaranteedDisplacedElectricityDaySaving(site,tariffGetter),
        calculateActualGuaranteedDisplacedElectricityNightSaving(site,tariffGetter),
        calculateActualGuaranteedChpSteamSaving(site,tariffGetter),
        calculateActualGuaranteedChpLthwSaving(site,tariffGetter),
        calculateActualGuaranteedChpGasInputSaving(site,tariffGetter),
        calculateActualGuaranteedCclSaving(site,tariffGetter),
        calculateActualGuaranteedBoilerEfficiencySaving(site,tariffGetter),
        calculateActualGuaranteedSolarPvSaving(site,tariffGetter),
        calculateActualGuaranteedHeatPumpSaving(site,tariffGetter),
        calculateActualGuaranteedHeatPumpCarbonSaving(site,tariffGetter),
        calculateActualGuaranteedChpDuosSaving(site,tariffGetter)
    ];

    const sumAvailableValues = values => {
        const validValues =
            values.filter(Number.isFinite);

        if (validValues.length === 0) {
            return null;
        }

        return validValues.reduce(
            (total, value) =>
                total + value,
            0
        );
    };

    const forecast =
        sumAvailableValues(
            results.map(result =>
                result?.forecast
            )
        );

    const actual =
        sumAvailableValues(
            results.map(result =>
                result?.actual
            )
        );

    return calculateActualForecastVariance(
        actual,
        forecast
    );
}

function calculateOverallActualTariffSavings(site) {
    const rows =
        getFilteredRows(
            site.hourly || []
        );

    if (rows.length === 0) {
        return null;
    }
    const supportingData =
        getSiteConfig(site.name)
            ?.supportingData;

    if (
        !supportingData?.actualTariffs &&
        !supportingData?.actualYTDTariffs
    ) {
        return null;
    }
    const actualSavingsMethod =
        getSiteConfig(site.name)
            ?.supportingData
            ?.actualSavingsMethods
            ?.displacedElectricity;

    const energySavings =
        actualSavingsMethod === 'interval'
            ? calculateOverallActualSavings(site)
            : calculateOverallEnergySavingsOnActualTariffs(site);

    const demandSideSavings =
        calculateTotalActualDemandSideSavings(site);

    const components = [
        energySavings,
        demandSideSavings
    ].filter(Number.isFinite);

    if (components.length === 0) {
        return null;
    }

    return components.reduce(
        (total, value) =>
            total + value,
        0
    );
}

function renderMetrics(filteredData) {

    const applySignColor = (el, val) => {
        if (!el) return;
        if (!Number.isFinite(val) || val === 0) {
            el.style.color = '';
        } else {
            el.style.color = val > 0 ? 'var(--success)' : 'var(--danger)';
        }
    };

    const sumMetric = (getter) => {
        const values = filteredData
            .map(getter)
            .filter(Number.isFinite);

        return values.length > 0
            ? values.reduce((sum, v) => sum + v, 0)
            : null;
    };

    const formatMWh = (kWh) =>
        Number.isFinite(kWh)
            ? `${(kWh / 1000).toLocaleString('en-GB', {
                minimumFractionDigits: 1,
                maximumFractionDigits: 1
            })} MWh`
            : '—';

    const formatCurrency = (pounds) => {
        if (!Number.isFinite(pounds)) return '—';
        const sign = pounds < 0 ? '-' : '';
        const abs = Math.abs(pounds);
        return abs >= 1000
            ? `${sign}£${(abs / 1000).toFixed(1)}k`
            : `${sign}£${abs.toLocaleString('en-GB', {
                maximumFractionDigits: 0
            })}`;
    };

    // 1. Electrical Load
    const totalElecKWh = sumMetric(
        site => calculateElectricalDemand(site)?.actual
    );
    const elecEl = document.getElementById('electricalLoadValue');
    if (elecEl) elecEl.textContent = formatMWh(totalElecKWh);

    // 2. Thermal Load
    const totalThermalKWh = sumMetric(
        site => calculateThermalDemand(site)?.actual
    );
    const thermalEl = document.getElementById('thermalLoadValue');
    if (thermalEl) thermalEl.textContent = formatMWh(totalThermalKWh);


     // 3. Contractual Carbon Saved
    const totalCarbonTonnes = sumMetric(
        site => calculateNetCarbonSaving(site)?.actual
    );
    const carbonEl = document.getElementById('totalCarbonValue');
    if (carbonEl) {
        carbonEl.textContent = Number.isFinite(totalCarbonTonnes)
            ? `${totalCarbonTonnes.toLocaleString('en-GB', {
                minimumFractionDigits: 1,
                maximumFractionDigits: 1
            })} tonnes`
            : '—';
        applySignColor(carbonEl, totalCarbonTonnes);
    }

    // 4. Actual Carbon Saved
    const actualCarbonTonnes = sumMetric(
        site =>
            calculateActualNetCarbonSaving(
                site
            )?.actual
    );
    const actualCarbonEl = document.getElementById('actualCarbonValue');
    if (actualCarbonEl) {
        actualCarbonEl.textContent = Number.isFinite(actualCarbonTonnes)
            ? `${actualCarbonTonnes.toLocaleString('en-GB', {
                minimumFractionDigits: 1,
                maximumFractionDigits: 1
            })} tonnes`
            : '—';
        applySignColor(actualCarbonEl, actualCarbonTonnes);
    }

    const selectedMetricSite =
    filteredData.length === 1
        ? filteredData[0]
        : null;

    const savingsLabel =
        selectedMetricSite
            ? getSiteConfig(
                selectedMetricSite.name
            )
                ?.supportingData
                ?.financialReporting
                ?.savingsLabel ??
                'Demand-Side'
            : 'Demand-Side';

    const contractualSavingsSubtitle =
        document.getElementById(
            'contractualSavingsSubtitle'
        );

    if (contractualSavingsSubtitle) {
        contractualSavingsSubtitle.textContent =
            `Guaranteed + ${savingsLabel}`;
    }

    // 5. Contractual Savings
    const contractualSavings = sumMetric(
        site => calculateOverallContractualSavings(site)
    );
    const contractualEl = document.getElementById('contractualSavingsValue');
    if (contractualEl) {
        contractualEl.textContent = formatCurrency(contractualSavings);
        applySignColor(contractualEl, contractualSavings);
    }

    const actualSavingsSubtitle =
        document.getElementById(
            'actualSavingsSubtitle'
        );

    if (actualSavingsSubtitle) {
        actualSavingsSubtitle.textContent =
            `Actual Savings + ${savingsLabel}`;
    }

    // 6. Actual-Tariff Savings
    const actualSavings = sumMetric(
        site => calculateOverallActualTariffSavings(site)
    );
    const actualEl = document.getElementById('actualSavingsValue');
    if (actualEl) {
        actualEl.textContent = formatCurrency(actualSavings);
        applySignColor(actualEl, actualSavings);
    }
}

// These are axis positions only. A position with no matching telemetry
// will be plotted as null rather than being filled with invented data.
function get24HourAxis() {
    // Same end time as getFilteredRows(), so the axis, the filtered rows
    // and the coverage subtitle always describe the same window.
    const endTime = get24HourEndTime(getVisibleTelemetry())

    if (!endTime) return [];

    const axis = [];

    for (let p = CONSTANTS.PERIODS_PER_DAY; p >= 1; p--) {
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

async function setTimeRange(range) {
    state.timeRange = range;
    state.customDateStart = '';
    state.customDateEnd = '';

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

    saveState();

    const selectedSite =
        state.selectedSite;

    if (
        selectedSite &&
        selectedSite !== 'all' &&
        isRealDataSite(selectedSite)
    ) {
        try {
            await loadSiteCSV(
                selectedSite,
                {
                    exposeRawData: true
                }
            );
        } catch (error) {
            if (
                error?.name !==
                'AbortError'
            ) {
                console.error(
                    'Could not reload CSV data for the selected range:',
                    error
                );
            }
        }
    }

    if (
        state.selectedSite !==
        selectedSite
    ) {
        return;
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

function renderComparisonCoverageWarning() {
    const warning =
        document.getElementById(
            'comparisonCoverageWarning'
        );

    if (!warning) {
        return;
    }

    const selectedSites =
        getComparisonSiteData();

    if (selectedSites.length === 0) {
        warning.textContent = '';
        warning.style.display = 'none';
        return;
    }

    const range =
        getActiveDateRange();

    const startDate =
        parseISODateLocal(range.from);

    const endDate =
        parseISODateLocal(range.to);

    const totalDays =
        Math.floor(
            (
                endDate -
                startDate
            ) /
            (
                1000 *
                60 *
                60 *
                24
            )
        ) + 1;

    const expectedPeriods =
        state.timeRange === '24h' &&
        !range.custom
            ? CONSTANTS.PERIODS_PER_DAY
            : totalDays *
                CONSTANTS.PERIODS_PER_DAY;

    const coverage = selectedSites.map(
        site => {
            const rows =
                getFilteredRows(
                    site.hourly || []
                );

            const periods =
                new Set(
                    rows.map(row =>
                        `${row.date} ` +
                        `${row.time || '00:00'}`
                    )
                );

            const actualPeriods =
                periods.size;

            return {
                site,
                actualPeriods,
                expectedPeriods
            };
        }
    );

    const incompleteSites =
        coverage.filter(item =>
            item.actualPeriods <
            item.expectedPeriods
        );

    if (incompleteSites.length === 0) {
        warning.textContent = '';
        warning.style.display = 'none';
        return;
    }

    const coverageText =
        incompleteSites
            .map(item =>
                `${item.site.name}: ` +
                `${item.actualPeriods.toLocaleString('en-GB')}` +
                `/${item.expectedPeriods.toLocaleString('en-GB')} periods`
            )
            .join(' · ');

    warning.textContent =
        `Data coverage is incomplete for the selected period: ` +
        coverageText;

    warning.style.display = 'block';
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

    const contractualAvailable =
        selectedSites.filter(site =>
            Number.isFinite(
                calculateOverallContractualSavings(site)
            )
        ).length;

    const actualAvailable =
        selectedSites.filter(site =>
            Number.isFinite(
                calculateOverallActualTariffSavings(site)
            )
        ).length;

    const totalSites =
        selectedSites.length;

    container.replaceChildren();

    const sitesWithFinancialData = selectedSites;

    const contractualTariffSiteCount =
        selectedSites.filter(site =>
            Number.isFinite(
                calculateOverallContractualSavings(site)
            )
        ).length;

    const actualTariffSiteCount =
        selectedSites.filter(site =>
            Number.isFinite(
                calculateOverallActualTariffSavings(site)
            )
        ).length;

    const availability =
        document.getElementById(
            'comparisonFinancialAvailability'
        );

    if (availability) {
        const messages = [];

        if (
            contractualAvailable <
            totalSites
        ) {
            messages.push(
                `Contractual tariffs available for ` +
                `${contractualAvailable} of ${totalSites} selected sites`
            );
        }

        if (
            actualAvailable <
            totalSites
        ) {
            messages.push(
                `Actual tariffs available for ` +
                `${actualAvailable} of ${totalSites} selected sites`
            );
        }

        availability.textContent =
            messages.join(' · ');

        availability.style.display =
            messages.length > 0
                ? 'block'
                : 'none';
    }

    section.style.display =
        sitesWithFinancialData.length > 0
            ? 'block'
            : 'none';

    sitesWithFinancialData.forEach((site, index) => {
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
            'Contractual Savings',
            calculateOverallContractualSavings(site)
        );

        addValue(
            'Actual Tariff Savings',
            calculateOverallActualTariffSavings(site)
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

    const sitesWithKpiData = selectedSites;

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

        return `${Number(value).toFixed(1)}%`;
    };

    const kpis = [
        {
            label: 'Electrical Load',

            value: site => {
                const result =
                    calculateElectricalDemand(site);

                return Number.isFinite(
                    result?.actual
                )
                    ? `${formatNumber(
                        result.actual / 1000,
                        1
                    )} MWh`
                    : 'N/A';
            }
        },
        {
            label: 'Thermal Load',

            value: site => {
                const result =
                    calculateThermalDemand(site);

                return Number.isFinite(
                    result?.actual
                )
                    ? `${formatNumber(
                        result.actual / 1000,
                        1
                    )} MWh`
                    : 'N/A';
            }
        },
        {
            label: 'Contractual Carbon Saved',

            value: site => {
                const result =
                    calculateNetCarbonSaving(site);

                return Number.isFinite(
                    result?.actual
                )
                    ? `${formatNumber(
                        result.actual,
                        1
                    )} tonnes`
                    : 'N/A';
            }
        },
        {
            label: 'Actual Carbon Saved',

            value: site => {
                const result =
                    calculateActualNetCarbonSaving(site);

                return Number.isFinite(
                    result?.actual
                )
                    ? `${formatNumber(
                        result.actual,
                        1
                    )} tonnes`
                    : 'N/A';
            }
        },
        {
            label: 'CHP Run Hours',

            value: site => {
                const result =
                    calculateChpRunHours(site);

                const actual =
                    formatNumber(
                        result?.actual,
                        1
                    );

                const forecast =
                    formatNumber(
                        result?.forecast,
                        1
                    );

                if (
                    actual === 'N/A' &&
                    forecast === 'N/A'
                ) {
                    return 'N/A';
                }

                return forecast === 'N/A'
                    ? `${actual} hrs`
                    : `${actual} hrs / ${forecast} forecast`;
            }
        },
        {
            label: 'CHP Availability',

            value: site =>
                formatPercentage(
                    calculateChpAvailability(
                        site
                    )?.actual
                )
        },
        {
            label: 'CHP Electrical Efficiency',

            value: site =>
                formatPercentage(
                    calculateChpElectricalEfficiency(
                        site
                    )?.actual
                )
        },
        {
            label: 'CHP Thermal Efficiency',

            value: site =>
                formatPercentage(
                    calculateChpHeatEfficiency(
                        site
                    )?.actual
                )
        },
        {
            label: 'Average Hourly Generation',

            value: site => {
                const result =
                    calculateAverageHourlyGeneration(
                        site
                    );

                return Number.isFinite(
                    result?.actual
                )
                    ? `${formatNumber(
                        result.actual,
                        1
                    )} kW`
                    : 'N/A';
            }
        },
        {
            label: 'LTHW Utilisation',

            value: site =>
                formatPercentage(
                    calculateChpLthwUtilisationPercentage(
                        site
                    )?.actual
                )
        },
        {
            label: 'Gas Boiler Efficiency',

            value: site =>
                formatPercentage(
                    calculateGasBoilerEfficiency(
                        site
                    )?.actual
                )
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

            valueCell.textContent =
                kpi.value(site);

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
    const subtitle =
        document.getElementById(
            'dateRangeSubtitle'
        );

    if (subtitle) {
        const activeRange =
            getActiveDateRange();

        const formatComparisonDate =
            isoDate =>
                parseISODateLocal(
                    isoDate
                ).toLocaleDateString(
                    'en-GB',
                    {
                        day: '2-digit',
                        month: 'short',
                        year: 'numeric'
                    }
                );

        const periodLabel =
            activeRange.custom
                ? 'Custom Time Range'
                : (
                    RANGE_LABELS[
                        state.timeRange
                    ] ||
                    'Selected Period'
                );

        subtitle.textContent =
            canCompare
                ? (
                    `Comparing ` +
                    `${selectedSites.length} ` +
                    `selected sites for ` +
                    `${periodLabel.toLowerCase()}: ` +
                    `${formatComparisonDate(activeRange.from)} – ` +
                    `${formatComparisonDate(activeRange.to)}`
                )
                : 'Select at least two sites';
    }

    if (canCompare) {
        renderComparisonCoverageWarning();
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

            if (!rows || rows.length === 0) {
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

                    autoSkip:
                        !shouldShowIntervalPoints(),

                    callback: function(
                        value,
                        index
                    ) {
                        const key =
                            axisKeys[index];

                        if (!key) {
                            return '';
                        }

                        if (
                            !shouldShowIntervalPoints()
                        ) {
                            return this.getLabelForValue(
                                value
                            );
                        }

                        return shouldShowTimeAxisTick(
                            key
                        )
                            ? formatBucketLabel(key)
                            : '';
                    },

                    maxTicksLimit:
                        shouldShowIntervalPoints()
                            ? undefined
                            : 15,

                    maxRotation:
                        shouldShowIntervalPoints()
                            ? 45
                            : 0,

                    minRotation:
                        shouldShowIntervalPoints()
                            ? 45
                            : 0,

                    font: {
                        size: 12
                    }
                },
                grid: {
                    display: false
                },
                title: {
                    ...chartAxisTitleStyle,
                    display: true,
                    text: getTimeAxisTitle(),
                    font: {
                        ...chartAxisTitleStyle.font,
                        weight: '600'
                    }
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
                    ...chartAxisTitleStyle,
                    display: true,
                    text: unit,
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
                                rowsByDate[date]?.length > 0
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
                                            size: 12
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
                                    ...chartAxisTitleStyle,
                                    display: true,
                                    text: 'CHP Running Time (%)',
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
                                            ...chartAxisTitleStyle,
                                            display: true,
                                            text:
                                                'BESS State of Charge (%)',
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

                        const validRows = periodRows;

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

                                                size: 12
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
                                            ...chartAxisTitleStyle,
                                            display: true,

                                            text:
                                                'LTHW Generated (%)',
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
    const standardPage =
        document.getElementById(
            'standardDashboardPage'
        );

    const comparePage =
        document.getElementById(
            'compareSitesPage'
        );

    if (standardPage) {
        standardPage.style.display =
            pageName === 'compare'
                ? 'none'
                : 'block';
    }

    if (comparePage) {
        comparePage.style.display =
            pageName === 'compare'
                ? 'block'
                : 'none';
    }

    const extractButton =
        document.getElementById(
            'extractDataButton'
        );

    if (extractButton) {
        extractButton.style.display =
            pageName === 'site'
                ? ''
                : 'none';
    }

    const rawDataSection =
        document.getElementById(
            'rawDataSection'
        );

    if (rawDataSection) {
        rawDataSection.style.display =
            pageName === 'site'
                ? ''
                : 'none';
    }
}

async function exportPDF() {
    if (
        typeof window.jspdf === 'undefined' ||
        typeof html2canvas === 'undefined'
    ) {
        alert(
            'PDF generation is currently unavailable.'
        );
        return;
    }

    const activePage =
        state.viewMode === 'compare'
            ? document.getElementById(
                'compareSitesPage'
            )
            : document.getElementById(
                'standardDashboardPage'
            );

    if (!activePage) {
        alert(
            'No dashboard content is available to export.'
        );
        return;
    }

    const generateButton =
        document.getElementById(
            'generatePdfButton'
        );

    if (generateButton?.disabled) {
        return;
    }

    const generateButtonText =
        document.getElementById(
            'generatePdfButtonText'
        );

    if (generateButton) {
        generateButton.disabled = true;
        generateButton.setAttribute(
            'aria-busy',
            'true'
        );
        generateButton.style.cursor = 'wait';
        generateButton.style.opacity = '0.65';
    }

    if (generateButtonText) {
        generateButtonText.textContent =
            'Generating PDF...';
    }

    const { jsPDF } =
        window.jspdf;

    const pdf =
        new jsPDF(
            'p',
            'mm',
            'a4'
        );

    const pageWidth =
        pdf.internal.pageSize.getWidth();

    const pageHeight =
        pdf.internal.pageSize.getHeight();

    const margin = 8;

    const printableWidth =
        pageWidth - margin * 2;

    const printableHeight =
        pageHeight - margin * 2;

    let currentY = margin;

    const reportTitle =
        state.viewMode === 'compare'
            ? 'Site Comparison'
            : state.selectedSite === 'all'
                ? 'Dashboard Home'
                : state.selectedSite;

    const reportSubtitle =
        document.getElementById(
            'dateRangeSubtitle'
        )?.textContent.trim() ||
        'Selected reporting period';

    pdf.setTextColor(
        15,
        23,
        42
    );

    pdf.setFont(
        'helvetica',
        'bold'
    );

    pdf.setFontSize(18);

    pdf.text(
        reportTitle,
        margin,
        currentY + 6
    );

    pdf.setFont(
        'helvetica',
        'normal'
    );

    pdf.setFontSize(9);

    pdf.setTextColor(
        71,
        85,
        105
    );

    const subtitleLines =
        pdf.splitTextToSize(
            reportSubtitle,
            printableWidth
        );

    pdf.text(
        subtitleLines,
        margin,
        currentY + 13
    );


    pdf.setDrawColor(
        203,
        213,
        225
    );

    pdf.line(
        margin,
        currentY + 18,
        pageWidth - margin,
        currentY + 18
    );

    currentY += 24;

    const isVisible = element => {
        if (!element) {
            return false;
        }

        const style =
            window.getComputedStyle(element);

        const bounds =
            element.getBoundingClientRect();

        return (
            style.display !== 'none' &&
            style.visibility !== 'hidden' &&
            bounds.width > 0 &&
            bounds.height > 0
        );
    };

    const getRenderableChildren =
        element => {
            return Array.from(
                element.children
            ).filter(isVisible);
        };

    const collectReportBlocks =
        element => {
            const blocks = [];

            getRenderableChildren(
                element
            ).forEach(child => {
                const bounds =
                    child.getBoundingClientRect();

                const estimatedHeight =
                    bounds.height *
                    printableWidth /
                    bounds.width;

                const children =
                    getRenderableChildren(child);

                const isDashboardBlock =
                    child.classList.contains(
                        'card'
                    ) ||
                    child.classList.contains(
                        'table-container'
                    ) ||
                    child.id ===
                        'siteProfileChartsSection' ||
                    child.id ===
                        'excelDashboardSection' ||
                    child.id ===
                        'financialPerformanceSection' ||
                    child.id ===
                        'cefTrackerSection' ||
                    child.id ===
                        'optimizationResultsSection';

                /*
                 * Keep normal-size cards and tables together.
                 * Break oversized section wrappers into their
                 * visible children.
                 */
                if (
                    estimatedHeight <=
                        printableHeight ||
                    children.length === 0 ||
                    (
                        isDashboardBlock &&
                        estimatedHeight <=
                            printableHeight * 1.05
                    )
                ) {
                    blocks.push(child);
                } else {
                    blocks.push(
                        ...collectReportBlocks(
                            child
                        )
                    );
                }
            });

            return blocks;
        };

    const controlsToHide = [
        '.sidebar',
        '.header-actions',
        '.time-range-controls',
        '#profileAggregationControls',
        '#comparisonAggregationControls',
        'button',
        'select',
        'input',
        'textarea',
        '.remove-btn',
        '.close-btn'
    ];

    const temporarilyHidden = [];

    const excludedReportElements = [];

    const excludeFromReport = element => {
        if (!element) {
            return;
        }

        excludedReportElements.push({
            element,
            display: element.style.display
        });

        element.style.display = 'none';
    };

    excludeFromReport(
        document.getElementById(
            'rawDataSection'
        )
    );

    const commentsInput =
        document.getElementById(
            'userComments'
        );

    const commentsSection =
        commentsInput?.closest(
            'section, .card, .table-container'
        ) || commentsInput?.parentElement;

    excludeFromReport(commentsSection);

    const sharpenedCharts = [];

    const exportPixelRatio =
        Math.max(
            window.devicePixelRatio || 1,
            3
        );

    activePage
        .querySelectorAll('canvas')
        .forEach(canvas => {
            const chart =
                typeof Chart !== 'undefined'
                    ? Chart.getChart(canvas)
                    : null;

            if (!chart) {
                return;
            }

            sharpenedCharts.push({
                chart,
                devicePixelRatio:
                    chart.options
                        .devicePixelRatio
            });

            chart.options.devicePixelRatio =
                exportPixelRatio;

            chart.resize();
            chart.update('none');
        });

    controlsToHide.forEach(selector => {
        activePage
            .querySelectorAll(selector)
            .forEach(element => {
                if (!isVisible(element)) {
                    return;
                }

                temporarilyHidden.push({
                    element,
                    visibility:
                        element.style.visibility
                });

                element.style.visibility =
                    'hidden';
            });
    });

    /*
     * Allow Chart.js to complete its current layout
     * before any canvases are converted to images.
     */
    await new Promise(resolve =>
        requestAnimationFrame(() =>
            requestAnimationFrame(resolve)
        )
    );

    const previousFinancialMode = financialSavingsMode;
    let restoredFinancialSection = false;

    const financialSection = document.getElementById(
        'financialPerformanceSection'
    );

    const activeSiteObj =
        state.viewMode === 'site' &&
        state.selectedSite &&
        state.selectedSite !== 'all'
            ? state.data.find(s => s.name === state.selectedSite)
            : null;

    if (
        financialSection &&
        activeSiteObj &&
        isRealDataSite(activeSiteObj.name) &&
        isVisible(financialSection)
    ) {
        setFinancialSavingsMode('contractual');
        const contractualHtml = financialSection.innerHTML;

        setFinancialSavingsMode('actual');
        const actualHtml = financialSection.innerHTML;

        financialSection.innerHTML = `
            <div>${contractualHtml}</div>
            <div style="margin-top: 1.5rem;">${actualHtml}</div>
        `;

        restoredFinancialSection = true;
    }


    const reportBlocks =
        collectReportBlocks(activePage);

    if (reportBlocks.length === 0) {
        temporarilyHidden.forEach(item => {
            item.element.style.visibility =
                item.visibility;
        });

        alert(
            'No visible dashboard sections were found to export.'
        );

        return;
    }

    try {
        for (
            let blockIndex = 0;
            blockIndex < reportBlocks.length;
            blockIndex++
        ) {
            const block =
                reportBlocks[blockIndex];

            const bounds =
                block.getBoundingClientRect();

            if (
                bounds.width <= 0 ||
                bounds.height <= 0
            ) {
                continue;
            }

            const canvas =
                await html2canvas(
                    block,
                    {
                        backgroundColor:
                            '#0f172a',
                        scale: 2,
                        useCORS: true,
                        logging: false,
                        scrollX: 0,
                        scrollY:
                            -window.scrollY,

                        /*
                         * Correct styles that html2canvas
                         * handles differently from the browser.
                         */
                        onclone: clonedDocument => {
                            const clonedBlock =
                                block.id
                                    ? clonedDocument
                                        .getElementById(
                                            block.id
                                        )
                                    : null;

                            clonedDocument
                                .querySelectorAll('*')
                                .forEach(element => {
                                    element.style
                                        .animation = 'none';

                                    element.style
                                        .transition = 'none';

                                    element.style
                                        .caretColor =
                                            'transparent';

                                    const computed =
                                        clonedDocument
                                            .defaultView
                                            .getComputedStyle(
                                                element
                                            );

                                    if (
                                        computed
                                            .webkitTextFillColor ===
                                            'transparent'
                                    ) {
                                        element.style
                                            .background = 'none';

                                        element.style
                                            .webkitBackgroundClip =
                                                'initial';

                                        element.style
                                            .backgroundClip =
                                                'initial';

                                        element.style
                                            .webkitTextFillColor =
                                                '#f8fafc';

                                        element.style
                                            .color =
                                                '#f8fafc';
                                    }
                            });

                            clonedDocument
                                .querySelectorAll(
                                    'h1, h2, h3, .section-title'
                                )
                                .forEach(heading => {
                                    heading.style.background =
                                        'none';

                                    heading.style.backgroundImage =
                                        'none';

                                    heading.style.backgroundColor =
                                        'transparent';

                                    heading.style.webkitBackgroundClip =
                                        'initial';

                                    heading.style.backgroundClip =
                                        'initial';

                                    heading.style.webkitTextFillColor =
                                        '#f8fafc';

                                    heading.style.color =
                                        '#f8fafc';

                                    heading.style.boxShadow =
                                        'none';
                                });

                            /*
                             * Replace Chart.js canvases with fixed-size
                             * images. This prevents a canvas from using
                             * its larger internal bitmap width and
                             * overlapping the neighbouring card.
                             */
                            block
                                .querySelectorAll(
                                    'canvas'
                                )
                                .forEach(
                                    originalCanvas => {
                                        if (
                                            !originalCanvas.id
                                        ) {
                                            return;
                                        }

                                        const clonedCanvas =
                                            clonedDocument
                                                .getElementById(
                                                    originalCanvas.id
                                                );

                                        if (
                                            !clonedCanvas
                                        ) {
                                            return;
                                        }

                                        try {
                                            const canvasBounds =
                                                originalCanvas
                                                    .getBoundingClientRect();

                                            const image =
                                                clonedDocument
                                                    .createElement(
                                                        'img'
                                                    );

                                            image.src =
                                                originalCanvas
                                                    .toDataURL(
                                                        'image/png'
                                                    );

                                            image.style.display =
                                                'block';

                                            image.style.width =
                                                `${canvasBounds.width}px`;

                                            image.style.height =
                                                `${canvasBounds.height}px`;

                                            image.style.maxWidth =
                                                '100%';

                                            image.style.objectFit =
                                                'contain';

                                            clonedCanvas.replaceWith(
                                                image
                                            );
                                        } catch (error) {
                                            console.warn(
                                                'Could not prepare chart for PDF:',
                                                originalCanvas.id,
                                                error
                                            );
                                        }
                                    }
                                );

                            if (clonedBlock) {
                                clonedBlock.style
                                    .overflow = 'hidden';
                            }
                        }
                    }
                );

            if (
                canvas.width === 0 ||
                canvas.height === 0
            ) {
                continue;
            }

            let renderedWidth =
                printableWidth;

            let renderedHeight =
                canvas.height *
                renderedWidth /
                canvas.width;

            /*
             * A genuinely oversized item cannot fit intact on
             * one A4 page. Scale that one item down rather than
             * slicing the card or table.
             */
            if (
                renderedHeight >
                printableHeight
            ) {
                const scaleFactor =
                    printableHeight /
                    renderedHeight;

                renderedWidth *=
                    scaleFactor;

                renderedHeight =
                    printableHeight;
            }

            const blockSpacing = 4;

            if (
                currentY !== margin &&
                currentY +
                    renderedHeight >
                    pageHeight -
                    margin
            ) {
                pdf.addPage();

                currentY = margin;
            }

            const horizontalPosition =
                margin +
                (
                    printableWidth -
                    renderedWidth
                ) / 2;

            const image =
                canvas.toDataURL(
                    'image/png'
                );

            pdf.addImage(
                image,
                'PNG',
                horizontalPosition,
                currentY,
                renderedWidth,
                renderedHeight,
                undefined,
                'FAST'
            );

            currentY +=
                renderedHeight +
                blockSpacing;
        }

        const comments =
            document.getElementById(
                'userComments'
            )?.value.trim();

        if (comments) {
            pdf.addPage();

            pdf.setTextColor(
                15,
                23,
                42
            );

            pdf.setFontSize(16);

            pdf.text(
                'Analyst Comments',
                margin,
                margin + 6
            );

            pdf.setFontSize(10);

            const commentLines =
                pdf.splitTextToSize(
                    comments,
                    printableWidth
                );

            pdf.text(
                commentLines,
                margin,
                margin + 14
            );
        }

        const range =
            getActiveDateRange();

        const reportName =
            state.viewMode === 'compare'
                ? 'Site_Comparison'
                : state.selectedSite ===
                    'all'
                    ? 'Dashboard_Home'
                    : state.selectedSite;

        const safeReportName =
            String(reportName)
                .replace(
                    /[^a-z0-9]+/gi,
                    '_'
                )
                .replace(
                    /^_+|_+$/g,
                    ''
                );

        pdf.save(
            `Vital_Report_${safeReportName}_` +
            `${range.from}_to_${range.to}.pdf`
        );
    } catch (error) {
        console.error(
            'PDF generation failed:',
            error
        );

        alert(
            'The PDF could not be generated. Check the browser console for details.'
        );
    } finally {
        temporarilyHidden.forEach(item => {
            item.element.style.visibility =
                item.visibility;
        });

        excludedReportElements.forEach(item => {
            item.element.style.display =
                item.display;
        });

        if (restoredFinancialSection && activeSiteObj) {
            financialSavingsMode = previousFinancialMode;
            renderFinancialPerformanceTables(activeSiteObj);
        }


        sharpenedCharts.forEach(item => {
            if (
                item.devicePixelRatio ===
                undefined
            ) {
                delete item.chart.options
                    .devicePixelRatio;
            } else {
                item.chart.options
                    .devicePixelRatio =
                        item.devicePixelRatio;
            }

            item.chart.resize();
            item.chart.update('none');
        });

        if (generateButtonText) {
            generateButtonText.textContent =
                'Generate PDF Report';
        }

        if (generateButton) {
            generateButton.disabled = false;
            generateButton.removeAttribute(
                'aria-busy'
            );
            generateButton.style.cursor = '';
            generateButton.style.opacity = '';
        }
    }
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
                'Combi Fired-Side Steam Output (kW)',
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

    if (
        siteCfg &&
        siteCfg.source.type === 'csv'
    ) {
        const activeRange =
            getActiveDateRange();

        filesToTry.push(
            ...buildCsvFilenamesForRange(
                siteName,
                activeRange
            )
        );
    }

    if (siteName === "The Christie") {
        try {
            let jsonUrl = 'christie_dashboard_data.json';
            if (window.location.origin && window.location.origin !== "null") {
                jsonUrl = `${window.location.origin}/christie_dashboard_data.json`;
            }
            const res = await fetch(jsonUrl, { signal });
            const christieSite =
                state.data.find(
                    site =>
                        site.name ===
                        'The Christie'
                );

            if (res.ok) {
                const christieJson =
                    await res.json();

                if (christieSite) {
                    christieSite.dashboardData =
                        christieJson.dashboardData;

                    christieSite.calorificValues =
                        christieJson.calorificValues;

                    christieSite.indexationValues =
                        christieJson.indexationValues;
                }
            } else {
                console.error(
                    'Christie dashboard data could not be loaded:',
                    res.status,
                    res.statusText
                );

                if (christieSite) {
                    christieSite.dashboardData = null;
                    christieSite.financialMetrics = null;
                    christieSite.calorificValues = null;
                    christieSite.indexationValues = null;
                }
            }
        } catch (error) {
            if (
                error.name !==
                'AbortError'
            ) {
                console.error(
                    'Christie dashboard data could not be loaded:',
                    error
                );

                const christieSite =
                    state.data.find(
                        site =>
                            site.name ===
                            'The Christie'
                    );

                if (christieSite) {
                    christieSite.dashboardData =
                        null;

                    christieSite.financialMetrics =
                        null;

                    christieSite.calorificValues =
                        null;

                    christieSite.indexationValues =
                        null;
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

    return rowTime >= startTime && rowTime < endTime;
}

function renderRawDataTable() {
    const header = document.getElementById('csvHeader');
    const body = document.getElementById('csvBody');
    const dateStart = document.getElementById('dateStart').value;
    const dateEnd = document.getElementById('dateEnd').value;
    
    header.innerHTML = '';
    body.innerHTML = '';

    if (
        state.rawCSVHeaders.length === 0 ||
        state.rawCSVRows.length === 0
    ) {
        const emptyTemplate =
            document.getElementById(
                'rawDataEmptyRowTemplate'
            );

        if (!emptyTemplate) {
            console.error(
                'Missing rawDataEmptyRowTemplate'
            );

            return;
        }

        body.replaceChildren(
            emptyTemplate.content.cloneNode(true)
        );

        return;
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

window.drillDownToSite = async function(siteName) {
    state.selectedSite = siteName;
    const select = document.getElementById('siteSelect');
    if (select) {
        select.value = siteName;
    }
    await loadSiteCSV(siteName, { exposeRawData: true });
    if (state.selectedSite !== siteName) {
        return;
    }
    updateDashboard();
    saveState();
};

// --- Management Logic ---
let currentConfirmAction = null;

function showConfirmModal(
    title,
    text,
    onConfirm
) {
    const modal =
        document.getElementById(
            'confirmModal'
        );

    const titleElement =
        document.getElementById(
            'confirmModalTitle'
        );

    const textElement =
        document.getElementById(
            'confirmModalText'
        );

    const cancelButton =
        document.getElementById(
            'confirmModalCancel'
        );

    const confirmButton =
        document.getElementById(
            'confirmModalOk'
        );

    if (
        !modal ||
        !titleElement ||
        !textElement ||
        !cancelButton ||
        !confirmButton
    ) {
        return;
    }

    titleElement.textContent =
        title;

    textElement.textContent =
        text;

    currentConfirmAction =
        onConfirm;

    modal.style.display =
        'flex';

    cancelButton.onclick =
        closeConfirmModal;

    confirmButton.onclick = () => {
        if (
            typeof currentConfirmAction ===
            'function'
        ) {
            currentConfirmAction();
        }

        closeConfirmModal();
    };
}

function closeConfirmModal() {
    const modal =
        document.getElementById(
            'confirmModal'
        );

    if (modal) {
        modal.style.display =
            'none';
    }

    currentConfirmAction =
        null;
}

function openManageModal() {
    document.getElementById('manageModal').style.display = 'flex';
    renderManageList();
}

function closeManageModal() {
    document.getElementById('manageModal').style.display = 'none';
}

function renderManageList() {
    const container =
        document.getElementById(
            'siteListContainer'
        );

    if (!container) {
        return;
    }

    container.replaceChildren();

    state.data.forEach(site => {
        const template =
            document.getElementById(
                'manageSiteItemTemplate'
            );

        if (!template) {
            console.error(
                'Missing manageSiteItemTemplate'
            );
            return;
        }

        const fragment =
            template.content.cloneNode(true);

        const nameElement =
            fragment.querySelector(
                '.manage-site-name'
            );

        const sourceElement =
            fragment.querySelector(
                '.manage-site-source'
            );

        const removeButton =
            fragment.querySelector(
                '.manage-site-remove'
            );

        if (nameElement) {
            nameElement.textContent =
                site.name;
        }

        const siteConfig =
            getSiteConfig(site.name);

        if (sourceElement) {
            if (
                siteConfig?.source?.type ===
                'synthetic' ||
                site.isMock
            ) {
                sourceElement.textContent =
                    'Data source: Simulated demonstration data';
            } else if (
                siteConfig?.source?.type ===
                'csv'
            ) {
                sourceElement.textContent =
                    'Data source: CSV telemetry files';
            } else {
                sourceElement.textContent =
                    'Data source: Not identified';
            }
        }

        if (removeButton) {
            removeButton.addEventListener(
                'click',
                event => {
                    event.preventDefault();

                    handleRemoveSite(
                        site.name
                    );
                }
            );
        }

        container.appendChild(fragment);
    });

    if (window.lucide) {
        lucide.createIcons();
    }
}

function handleRemoveSite(name) {
    showConfirmModal(
        'Remove Site',
        `Remove ${name} from this dashboard? ` +
        'This removes the site from the current dashboard only. ' +
        'It does not delete any source telemetry or supporting data.',
        () => {
            // Remove the site data and its name.
            state.data =
                state.data.filter(
                    site => site.name !== name
                );

            sites =
                sites.filter(
                    siteName => siteName !== name
                );

            // Remove it from comparison mode too.
            state.comparisonSites =
                state.comparisonSites.filter(
                    siteName => siteName !== name
                );

            // Return to Dashboard Home if this was the active site.
            if (state.selectedSite === name) {
                state.selectedSite = 'all';
                state.viewMode = 'home';

                showDashboardPage('home');
            }

            saveState();
            populateSiteSelect();
            updateDashboard();
            renderManageList();
        }
    );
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
            viewMode: state.viewMode,
            explorerConfigs: state.explorerConfigs,
            profileAggregation: state.profileAggregation,
            timeRange: state.timeRange,
            customDateStart: state.customDateStart,
            customDateEnd: state.customDateEnd,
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
                viewMode: state.viewMode,
                explorerConfigs: state.explorerConfigs,
                timeRange: state.timeRange,
                customDateStart: state.customDateStart,
                customDateEnd: state.customDateEnd,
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
                    metrics:
                        getSiteDefaultMetrics(
                            "The Christie"
                        )
                });
            }
        }
        
        state.selectedSite =
            parsed.selectedSite
                ? canonicalSiteName(
                    parsed.selectedSite
                )
                : 'all';
        state.viewMode = parsed.viewMode || 'home';
        state.explorerConfigs = parsed.explorerConfigs || [];
        state.timeRange = parsed.timeRange || 'year';
        state.customDateStart =
            parsed.customDateStart || '';
        state.customDateEnd =
            parsed.customDateEnd || '';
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

        // Registry is the source of truth for configured site metrics.
        // Preserve any additional persisted fields that are not in the registry.
        site.metrics = {
            ...(site.metrics || {}),
            ...getSiteDefaultMetrics(site.name)
        };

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
    const explorerSection =
        document.getElementById(
            'explorerSection'
        );
    if (!container) return;
    
    // Resolve active explorer site & update dynamic badges
    const activeSite = state.data.find(s => s.name === state.selectedSite) || state.data.find(s => s.name === DEFAULT_SITE) || state.data[0];

    const hasRawCsvHeaders =
        Array.isArray(
            activeSite?.rawHeaders
        ) &&
        activeSite.rawHeaders.length > 0;

    if (
        !activeSite ||
        isSyntheticSite(activeSite.name) ||
        !hasRawCsvHeaders
    ) {
        Object.values(
            chartInstances
        ).forEach(chart => {
            chart?.destroy();
        });

        chartInstances = {};

        container.replaceChildren();

        if (emptyState) {
            emptyState.style.display =
                'none';
        }

        if (explorerSection) {
            explorerSection.style.display =
                'none';
        }

        return;
    }

    const activeSiteName = activeSite ? activeSite.name : 'Unknown Site';
    
    const siteNameEl = document.getElementById('explorerSiteName');
    if (siteNameEl) {
        siteNameEl.textContent = activeSiteName;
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
        

        if (headers.length === 0) {
            container.replaceChildren();

            if (emptyState) {
                emptyState.style.display = 'flex';
            }

            if (explorerSection) {
                explorerSection.style.display = 'none';
            }

            return;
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
            card.style.position = 'relative';
            card.style.minHeight = '400px';
            card.style.minWidth = '0';
            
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
        if (chartInstances[id]) {
            chartInstances[id].destroy();
            delete chartInstances[id];
        }

        renderNoDataCharts(
            [`canvas_${id}`],
            site
        );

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

    const colName =
        config.colName;

    if (!colName) {
        return;
    }

    const showIntervalPoints =
        shouldShowIntervalPoints();

    let axisKeys;
    let labels;

    if (showIntervalPoints) {
    if (
            state.timeRange === '24h' &&
            !getActiveDateRange().custom
        ) {
            const axis =
                get24HourAxis();

            axisKeys =
                axis.map(p => p.key);

            labels =
                axis.map(p => p.label);
        } else {
            axisKeys =
                getDateAxis(
                    rowsBase.map(h =>
                        `${h.date} ${h.time}`
                    )
                );

            labels =
                axisKeys.map(
                    formatBucketLabel
                );
        }
    } else {
        axisKeys =
            getDateAxis(
                rowsBase.map(h => h.date)
            );

        labels =
            axisKeys.map(
                formatBucketLabel
            );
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

        if (showIntervalPoints) {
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

                return (
                    h.rawData &&
                    h.rawData[colName] !== undefined
                )
                    ? h.rawData[colName]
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

                if (!dayRows || dayRows.length === 0) {
                    return null;
                }

                let total = 0;
                let validValues = 0;

                dayRows.forEach(h => {
                    let value = null;

                    if (
                        h.rawData &&
                        h.rawData[colName] !== undefined &&
                        h.rawData[colName] !== null
                    ) {
                        value =
                            Number(
                                h.rawData[colName]
                            );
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
                    generateLabels: getLegendLabelsWithDatasetStyles, font: { family: 'Outfit', size: 12 } }
                }
            },
            scales: {
                x: {
                    ticks: {
                        color: '#94a3b8',

                        autoSkip:
                            !showIntervalPoints,

                        maxTicksLimit:
                            showIntervalPoints
                                ? undefined
                                : (
                                    state.timeRange === 'month'
                                        ? 30
                                        : 20
                                ),

                        callback: function(
                            value,
                            index
                        ) {
                            if (!showIntervalPoints) {
                                return this.getLabelForValue(
                                    value
                                );
                            }

                            const key =
                                axisKeys[index];

                            if (!key) {
                                return '';
                            }

                            const [
                                date,
                                time
                            ] = key.split(' ');

                            const range =
                                getActiveDateRange();

                            const start =
                                parseISODateLocal(
                                    range.from
                                );

                            const end =
                                parseISODateLocal(
                                    range.to
                                );

                            const days =
                                Math.floor(
                                    (
                                        end -
                                        start
                                    ) /
                                    (
                                        1000 *
                                        60 *
                                        60 *
                                        24
                                    )
                                ) + 1;

                            let hoursBetweenTicks;

                            if (days <= 1) {
                                hoursBetweenTicks = 2;
                            } else if (days <= 2) {
                                hoursBetweenTicks = 4;
                            } else if (days <= 3) {
                                hoursBetweenTicks = 6;
                            } else if (days <= 5) {
                                hoursBetweenTicks = 8;
                            } else {
                                hoursBetweenTicks = 12;
                            }

                            const [
                                hour,
                                minute
                            ] = time
                                .split(':')
                                .map(Number);

                            if (
                                minute !== 0 ||
                                hour % hoursBetweenTicks !== 0
                            ) {
                                return '';
                            }

                            return formatBucketLabel(
                                key
                            );
                        },

                        maxRotation:
                            showIntervalPoints
                                ? 45
                                : (
                                    state.timeRange === 'month'
                                        ? 45
                                        : 0
                                ),

                        minRotation:
                            showIntervalPoints
                                ? 45
                                : (
                                    state.timeRange === 'month'
                                        ? 45
                                        : 0
                                ),

                        font: {
                            size: 12
                        }
                    },

                    grid: {
                        display: false
                    },
                    font: { size: 12 },
                    title: {
                        ...chartAxisTitleStyle,
                        display: true,
                        text: getTimeAxisTitle(),
                        font: {
                            ...chartAxisTitleStyle.font,
                            weight: '600'
                        }
                    }
                },
                y: { 
                    ticks: { color: '#94a3b8' }, 
                    grid: { color: 'rgba(255,255,255,0.05)' },
                    font: { size: 12 },
                    title: {
                            ...chartAxisTitleStyle,
                            display: true,
                            text: yLabel
                        }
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

// Start App
init();

function renderDashboardComparisonSection() {
    const container = document.getElementById('excelDashboardSection');
    if (!container) return;
    destroyDashboardCharts();
    container.style.display = 'block';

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

    const overviewTpl = document.getElementById('portfolioRegionalOverviewTemplate');
    const fragment = overviewTpl.content.cloneNode(true);

    const summaryTbody = fragment.querySelector('.regional-summary-tbody');
    summaryTbody.innerHTML = regionalData.summary
        .map(row => {
            const isTotal = row.isTotal;
            const borderStyle = isTotal
                ? 'border-top: 2px solid rgba(255,255,255,0.25);'
                : 'border-bottom: 1px solid rgba(255,255,255,0.05);';
            const fontWeight = isTotal ? '700' : 'normal';
            const color = isTotal ? 'white' : 'var(--text-main)';

            return `
                <tr style="${borderStyle} font-weight: ${fontWeight}; color: ${color};">
                    <td style="padding: 0.6rem 0.5rem; font-weight: ${isTotal ? '700' : '600'};">${row.region}</td>
                    <td style="padding: 0.6rem 0.5rem; text-align: right; color: ${isTotal ? 'white' : regValColor(row.monthly)}; font-variant-numeric: tabular-nums;">${fmtRegCur(row.monthly)}</td>
                    <td style="padding: 0.6rem 0.5rem; text-align: right; color: ${isTotal ? 'white' : regValColor(row.ytd)}; font-variant-numeric: tabular-nums;">${fmtRegCur(row.ytd)}</td>
                </tr>
            `;
        })
        .join('');

    const buildSubTableFragment = (regionName, rows) => {
        const subTpl = document.getElementById('regionalSubTableTemplate');
        const subFragment = subTpl.content.cloneNode(true);
        subFragment.querySelector('.regional-subtable-name').textContent = regionName;
        subFragment.querySelector('.regional-subtable-tbody').innerHTML = rows
            .map(row => {
                const isTotal = row.isTotal;
                const borderStyle = isTotal
                    ? 'border-top: 2px solid rgba(255,255,255,0.25);'
                    : 'border-bottom: 1px solid rgba(255,255,255,0.03);';
                const fontWeight = isTotal ? '700' : 'normal';
                const color = isTotal ? 'white' : 'var(--text-main)';

                return `
                    <tr style="${borderStyle} font-weight: ${fontWeight}; color: ${color};">
                        <td style="padding: 0.5rem 0.4rem; font-weight: ${isTotal ? '700' : 'normal'}; color: ${isTotal ? 'white' : 'var(--text-muted)'};">${row.site}</td>
                        <td style="padding: 0.5rem 0.4rem; text-align: right; color: ${isTotal ? 'white' : regValColor(row.monthly)}; font-variant-numeric: tabular-nums;">${fmtRegCur(row.monthly)}</td>
                        <td style="padding: 0.5rem 0.4rem; text-align: right; color: ${isTotal ? 'white' : regValColor(row.ytd)}; font-variant-numeric: tabular-nums;">${fmtRegCur(row.ytd)}</td>
                    </tr>
                `;
            })
            .join('');
        return subFragment;
    };

    const leftCol = fragment.querySelector('.regional-col-left');
    leftCol.append(
        buildSubTableFragment('North East', regionalData.details['North East']),
        buildSubTableFragment('North West', regionalData.details['North West']),
        buildSubTableFragment('London', regionalData.details['London'])
    );

    const rightCol = fragment.querySelector('.regional-col-right');
    rightCol.append(
        buildSubTableFragment('Midlands/South West', regionalData.details['Midlands/South West']),
        buildSubTableFragment('Scotland', regionalData.details['Scotland'])
    );

    container.replaceChildren(fragment);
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
                        font: { size: 12, family: 'Outfit' }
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
                        font: { size: 12, family: 'Outfit' },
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
    const nightTariffFactor =
            site.metrics
                ?.nightTariffFactorFallback;

        const defaultElecNight =
            Number.isFinite(
                site.metrics?.actualPriceElec
            ) &&
            Number.isFinite(
                nightTariffFactor
            )
                ? (
                    site.metrics.actualPriceElec *
                    100 *
                    nightTariffFactor
                ).toFixed(2)
                : '';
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

    const cclElecRate =
        site.metrics
            ?.cclElectricityFallback ??
        null;

    const cclGasRate =
        site.metrics
            ?.cclGasFallback ??
        null;

    if (
        !Number.isFinite(cclElecRate) ||
        !Number.isFinite(cclGasRate)
    ) {
        console.error(
            `CCL values are unavailable for ${site.name}.`
        );

        return {
            totalSavings: 0,
            totalActualCost: 0,
            totalOptimizedCost: 0,
            dailyDetails: {}
        };
    }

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
        
        const gasCvMJPerM3 =
            getSiteGasCvMJPerM3(
                site.name
            );

        const actual_gas_chp =
            (
                h.rawData &&
                h.rawData['CGH.GCHPa.(m3)'] !== undefined &&
                gasCvMJPerM3 !== null
            )
                ? (
                    Number(
                        h.rawData['CGH.GCHPa.(m3)']
                    ) *
                    (
                        gasCvMJPerM3 /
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

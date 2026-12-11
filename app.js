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

    DEFAULT_GAS_CV: 40,           // DEFAULT calorific value - Christie currently 40, cheltenham 38.91
    FY_START_MONTH: 7,              // July, Vital Energi's financial year start
    MJ_PER_KWH: 3.6,                // exact conversion
    KJ_PER_KWH: 3600,
    POWER_EFFICIENCY_MULTIPLIER: 195
};

// Tariff scenario modelling is an inactive prototype.
// Retained for possible future development and validation.
const TARIFF_MODELLING_ENABLED = false;

// INACTIVE PROTOTYPE: Tariff Scenario Modelling.
// Temporary inputs retained for future validation.
// These values must not be used in contractual reporting.
const TARIFF_MODELLING_DEFAULTS = {
    gasPricePencePerKWh: 4.0,
    electricityPricePencePerKWh: 18.0,
    electricityNightFactor: 0.7,
    electricityCclPoundsPerKWh: 0.00775,
    gasCclPoundsPerKWh: 0.00672
};

/*
 * CEF CONTRACT REPORTING - INACTIVE
 *
 * Intended future model:
 * one completed monthly contractual reporting snapshot,
 * with each monthly record also carrying the site's
 * contractual YTD position.
 *
 * It should not follow arbitrary dashboard periods such as
 * Yesterday, Last 30 Days or custom date ranges.
 *
 * Current data source contains April 2026 only.
 * Re-enable once recurring monthly reporting data and the
 * Reporting-team input process are established.
 */
const CEF_TRACKER_ENABLED = false;


const DATA_SOURCE = 'csv';
// Later: 'api'

const STORAGE_KEY =
    'vital_dashboard_state_v2';

// =====================================================================
// SITE REGISTRY
// ---------------------------------------------------------------------
// Single source of configuration for dashboard sites.
//
// Each site's `source` block describes where its telemetry comes from.
// Currently supported:
//   'csv' -> half-hourly telemetry fetched and parsed from CSV files.
//
// New sites should define their source, parser, capabilities,
// contractual/reporting configuration and calculation factors here.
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
                bess: false,
                chillers: false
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
                contractualCarbonFactorElec: 0.48357,
                contractualCarbonFactorGas: 0.18404,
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
            gasCvOverrideMJPerM3: 38.91,
            heatEfficiencyMultiplier: 115,
            referenceBoilerEfficiency: 0.77,
            reducedDemandMaxChpGenerationKWhPerPeriod: 641,

        }
    },

    "The Christie": {
        region: "North West",
        displayAlias: "The Christie Y2",
        aliases: ["The Christie Y2"],
        contractJobNo: "CE20022",
        hasExpectedData: false,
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
                bess: true,
                chillers: false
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
                duosGreenBasePencePerKWh: 0.659,
                contractualCarbonFactorElec: 0.30482,
                contractualCarbonFactorGas: 0.18362,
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
            gasCvOverrideMJPerM3: 40,
            combiBoilerEfficiency: 0.79,
            // specific enthalpy of steam (contractual) assuming
            // feedwater at 80 degrees (specific enthalpy of liquid water ~300)
            netSteamEnthalpyKJPerKg: 2415.60,
            heatEfficiencyMultiplier: 113,
            referenceBoilerEfficiency: 0.79,
            chpRatedElectricalOutputKW: 2681
        },
    },

    "Northwick Park": {
        region: "London",
        displayAlias: "Northwick Park",
        aliases: ["Northwick Park Y4"],
        contractJobNo: "CE20020",
        hasExpectedData: false,
        supportingData: {
            dataFromModelFile: null,
            forecastTariffFile: null,
            indexation: 0,
            financialReporting: {
                duosApplicable: false,
                contractualCarbonLayout: 'combined',
            },
            capabilities: {
                chp: true,
                steam: false,
                lthw: true,
                heatPump: true,
                solar: true,
                bess: true,
                chillers: false
            },
            contractualTariffs: {
                importElectricityDayPencePerKWh: (11.9011503551076*(1+0.113)),
                importElectricityNightPencePerKWh: (8.56810060382152*(1+0.113)),
                electricityCclPencePerKWh: (0.775*(1+0.113)),
                gasPencePerKWh: (1.90099047367165*(1+0.113)),
                gasCclPencePerKWh: (0.465*(1+0.113)),
                //carbonSavingsBaseValuePerTonne: 21, // haven't found this yet
                includeExportInDisplacedElectricity: true,
                contractualCarbonFactorElec: 0.2773,
                contractualCarbonFactorGas: 0.18385,
            },
            actualTariffs: {
                importElectricityDayPencePerKWh: 11.9011503551076,
                importElectricityNightPencePerKWh: 8.56810060382152,
                electricityCclPencePerKWh: 0.775,
                gasPencePerKWh: 1.90099047367165,
                gasCclPencePerKWh: 0.465,
                carbonFactorGas: 0.18385,
                carbonFactorElec: 0.2773,
                //carbonSavingsBaseValuePerTonne: 21 // haven't found this yet
            },
        },

        source: {
            type: "csv",
            pattern: "NorthwickPark_{yyyy}-{MM}-{dd}.csv",
            correctedSuffix: " corrected",
            parser: "nwp"
        },

        calculationFactors: {
            gasCvOverrideMJPerM3: 39.8,
            netSteamEnthalpyKJPerKg: 2440,
            heatEfficiencyMultiplier: 113,
            referenceBoilerEfficiency: 0.73,
            reducedChpRunHourFactor: 0.65,
            chpRatedElectricalOutputKW: 2676,
        },
    },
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
// CHECK IF WE STILL NEED THIS
function isRealDataSite(siteName) {
    const cfg = getSiteConfig(siteName);
    if (!cfg) {
        return false;
    }
    return cfg.source.type === 'csv';
}

// Which parser to use for this site's CSV columns eg. 'cgh', 'christie'
// csv types will automatically use correct parser when added above
function getSiteParser(siteName) {
    const cfg = getSiteConfig(siteName);
    return cfg && cfg.source.type === 'csv' ? cfg.source.parser : null;
}

// Region for a site, accepting canonical names or display aliases.
function getSiteRegion(siteName) {
    const cfg = getSiteConfig(siteName);
    return cfg ? cfg.region : null;
}

// The name this site appears under in the regional report tables (aliases)
// may not need this if we decide to use official name everywhere
function getRegionalReportName(siteName) {
    const cfg = getSiteConfig(siteName);
    return (cfg && cfg.displayAlias) ? cfg.displayAlias : siteName;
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
const DEFAULT_SITE = Object.keys(SITES).find(n => SITES[n].source.type === 'csv')
                     || Object.keys(SITES)[0];

// ---------------------------------------------------------------------

// Makes an array of the site names.
// needed to work with most existing code (most areas expect a list)
let sites = Object.keys(SITES);

// sets Cheltenham as the default site (user can change via dropdown)
let state = {
    selectedSite: null,   // set from DEFAULT_SITE during init()
    viewMode: 'home', // 'site' | 'home' | 'compare'
    comparisonSites: [],
    timeRange: 'lastmonth',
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

function createSiteDataFromRegistry() {
    return sites.map(
        (siteName, index) => ({
            id: index,
            name: siteName,
            hourly: []
        })
    );
}

// --- Dashboard Logic --- 
// global variables any function can use
// this section is chart management
let dbElecProfileChart, dbChpGenerationChart, dbSolarProfileChart, dbEfficiencyChart, dbThermalProfileChart, dbSteamChart, dbLthwChart, dbLthwSplitChart, dbHeatPumpChart, dbBatteryChart, dbChpRunTimeChart, dbTemperatureChart;
let comparisonElectricalProfileChart = null;
let comparisonChpRunTimeChart = null;
let comparisonSolarGenerationChart = null;
let comparisonBessProfileChart = null;
let comparisonEfficiencyChart = null;
let comparisonHeatPumpProfileChart = null;
let comparisonSteamOutputChart = null;
let comparisonLthwReturnTemperatureChart = null;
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
    'dbEfficiencyChart',
    'dbThermalProfileChart',
    'dbSteamChart',
    'dbTemperatureChart',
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
        dbTemperatureChart,
        dbLthwChart,
        dbLthwSplitChart,
        dbSolarProfileChart,
        dbHeatPumpChart,
        dbBatteryChart,
        dbChpRunTimeChart,
        dbEfficiencyChart
    };

    // actual loop to find every chart in list and destroy if exists 
    // and remove from app record and set variable pointing at it to null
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
    dbEfficiencyChart = null;
    dbThermalProfileChart = null;
    dbSteamChart = null;
    dbTemperatureChart = null;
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
        plugins: entry.config.plugins || [],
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
            '520px 500px';

        zoomChartLayout.style.alignItems =
            'center';

        zoomChartLayout.style.justifyContent =
            'center';

        zoomChartLayout.style.gap =
            '1rem';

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
            '1.1rem';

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
    state.timeRange = 'lastmonth';
    state.customDateStart = '';
    state.customDateEnd = '';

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

    document
        .getElementById(
            'profileTotalsButton'
        )
        ?.addEventListener(
            'click',
            () =>
                setProfileAggregation(
                    'total'
                )
        );

    document
        .getElementById(
            'profileAveragesButton'
        )
        ?.addEventListener(
            'click',
            () =>
                setProfileAggregation(
                    'average'
                )
        );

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
        state.data = createSiteDataFromRegistry();
    } else {
        // Ensure newly registered sites exist in state.data.
        const existingNames = new Set(state.data.map(s => s.name));
        const missingSites = sites.filter(name => !existingNames.has(name));
        if (missingSites.length > 0) {
            const registryData =
                createSiteDataFromRegistry();
            missingSites.forEach(name => {
                const siteObj =
                    registryData.find(
                        site =>
                            site.name === name
                    );

                if (siteObj) {
                    state.data.push(
                        siteObj
                    );
                }
            });
            saveState();
        }
    }
    // Automatically persist the state (helps save newly added or healed sites like The Christie)
    saveState();
    populateSiteSelect();
    await loadAllRealSiteCSVs();
    state.telemetryLoading = false;

    // this is for when the selected site gets changed
    // Attach listeners immediately so no user interaction is missed
    document.getElementById('siteSelect').addEventListener('change', async (e) => {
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
            await loadSiteCSV(selectedSite, { exposeRawData: true });

            // If the user switched again while the request was pending
            // don't let old request redraw the screen and use new request
            if (state.selectedSite !== selectedSite) {
                return;
            }
            updateDashboard();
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

    state.telemetryLoading = false;

    // Restore the page the user was viewing.
    showDashboardPage(state.viewMode);

    if (state.viewMode === 'compare') {
        renderCompareSitesPage();
    } else {
        updateDashboard();
    }

    document.getElementById('dashboardLoadingScreen')?.remove();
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

function parseChristieCSVRow(cols, siteName) {
    // Christie-specific column mapping
    const christieConfig = getSiteConfig(siteName);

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
        getSiteGasCvMJPerM3(siteName);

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

    const exportDayKWh =
        sumAvailableValues(
            exportDayReadingsKWh
        );

    const exportNightKWh =
        sumAvailableValues(
            exportNightReadingsKWh
        );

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


    // Boiler steam columns I, J and K are half-hour steam mass in kg.
    // Convert mass to thermal energy using the site's contractual
    // net steam enthalpy. The resulting half-hour kWh values are
    // converted to average kW separately for profile charts.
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
        Number.isFinite(ashp1HeatKWh) &&
        Number.isFinite(ashp1ElecKWh) &&
        ashp1HeatKWh > 0 &&
        ashp1ElecKWh > 0
            ? ashp1HeatKWh / ashp1ElecKWh
            : null;

    const ashp2COP =
        Number.isFinite(ashp2HeatKWh) &&
        Number.isFinite(ashp2ElecKWh) &&
        ashp2HeatKWh > 0 &&
        ashp2ElecKWh > 0
            ? ashp2HeatKWh / ashp2ElecKWh
            : null;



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

    const wshpElectricityKWh =
        wshpElecDayKWh === null &&
        wshpElecNightKWh === null
            ? null
            : (wshpElecDayKWh ?? 0) +
            (wshpElecNightKWh ?? 0);

    const wshpCOP =
        Number.isFinite(wshpHeatKWh) &&
        Number.isFinite(wshpElectricityKWh) &&
        wshpElectricityKWh > 0
            ? wshpHeatKWh / wshpElectricityKWh
            : null;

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

    // Christie system temperatures (°C)
    const ashp1LthwFlowTemp = parseOptionalNumber(cols[78]); // CA
    const ashp2LthwFlowTemp = parseOptionalNumber(cols[79]); // CB
    const wshpFlowTemp = parseOptionalNumber(cols[80]);      // CC

    const energyCentreLthwFlowTemp = parseOptionalNumber(cols[81]); // CD
    const primaryLthwReturnTemp = parseOptionalNumber(cols[82]);   // CE

    const pr18LthwReturnTemp = parseOptionalNumber(cols[84]); // CG
    const pr22LthwReturnTemp = parseOptionalNumber(cols[86]); // CI
    const pr26LthwReturnTemp = parseOptionalNumber(cols[88]); // CK
    const pr32LthwReturnTemp = parseOptionalNumber(cols[90]); // CM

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
            electricityKWh: ashp1ElecKWh,
            cop: ashp1COP
        },
        {
            key: 'ashp2',
            label: 'ASHP 2',
            heatKW: ashp2HeatKW,
            electricityKWh: ashp2ElecKWh,
            cop: ashp2COP
        },
        {
            key: 'wshp',
            label: 'WSHP',
            heatKW: wshpHeatKW,
            electricityKWh: wshpElectricityKWh,
            cop: wshpCOP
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

        temperatureProfile: [
            { key: 'ashp1Flow', label: 'ASHP 1 LTHW Flow', value: ashp1LthwFlowTemp, isLthwReturn: false },
            { key: 'ashp2Flow', label: 'ASHP 2 LTHW Flow', value: ashp2LthwFlowTemp, isLthwReturn: false },
            { key: 'wshpFlow', label: 'WSHP Flow', value: wshpFlowTemp, isLthwReturn: false },
            { key: 'energyCentreFlow', label: 'Energy Centre LTHW Flow', value: energyCentreLthwFlowTemp, isLthwReturn: false },
            { key: 'primaryReturn', label: 'Primary LTHW Return', value: primaryLthwReturnTemp, isLthwReturn: true },
            { key: 'pr18Return', label: 'PR18 LTHW Return', value: pr18LthwReturnTemp, isLthwReturn: true },
            { key: 'pr22Return', label: 'PR22 LTHW Return', value: pr22LthwReturnTemp, isLthwReturn: true },
            { key: 'pr26Return', label: 'PR26 LTHW Return', value: pr26LthwReturnTemp, isLthwReturn: true },
            { key: 'pr32Return', label: 'PR32 LTHW Return', value: pr32LthwReturnTemp, isLthwReturn: true }
        ],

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
        operationalMetrics
    };
}

function parseCheltenhamCSVRow(cols, siteName) {
    // Standard Cheltenham column mapping
    const cheltenhamConfig = getSiteConfig(siteName);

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

    const chpGasVolumeM3 = parseOptionalNumber(cols[10]); // K: CHP Gas Volume (m3)

    const boilerGasVolumeM3 = parseOptionalNumber(cols[11]); // L: Boiler Gas Volume (m3)

    const gasCvMJPerM3 =
        getSiteGasCvMJPerM3(siteName);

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
        steamPressure,
        // Individual temperature sensors for Return and Flow Temperatures graph
        temperatureProfile: [
            {
                key: 'collegeRoadLthwReturn',
                label: 'College Road LTHW Return',
                value: returnTemp1,
                isLthwReturn: true
            },
            {
                key: 'collegeRoadDhwReturn',
                label: 'College Road DHW Return',
                value: returnTemp2,
                isLthwReturn: false
            },
            {
                key: 'daySurgeryLthwReturn',
                label: 'Day Surgery LTHW Return',
                value: returnTemp3,
                isLthwReturn: true
            }
        ],
    };


    return {
        gasM3,
        elecGenDay,
        elecGenNight,
        operationalMetrics
    };
}

function parseNorthwickParkCSVRow(cols, siteName) {
    // Northwick Park CSV: half-hourly telemetry.
    // Start with CHP electricity generation.
    const northwickConfig = getSiteConfig(siteName);

    const elecGenDay =
        parseOptionalNumber(cols[8]); // I: CHP Gen Elec Day

    const elecGenNight =
        parseOptionalNumber(cols[9]); // J: CHP Elec Gen Night

    const generationKWh =
        elecGenDay === null &&
        elecGenNight === null
            ? null
            : (elecGenDay ?? 0) +
              (elecGenNight ?? 0);

    const generationKW =
        generationKWh === null
            ? null
            : generationKWh * 2;

    const chpParasiticDayKWh = parseOptionalNumber(cols[12]); // M

    const chpParasiticNightKWh = parseOptionalNumber(cols[13]); // N

    // Grid electricity imports and exports (half-hourly kWh)
    const importADay = parseOptionalNumber(cols[39]);   // AN
    const importANight = parseOptionalNumber(cols[40]); // AO
    const exportADay = parseOptionalNumber(cols[41]);   // AP
    const exportANight = parseOptionalNumber(cols[42]); // AQ

    const importBDay = parseOptionalNumber(cols[43]);   // AR
    const importBNight = parseOptionalNumber(cols[44]); // AS
    const exportBDay = parseOptionalNumber(cols[45]);   // AT
    const exportBNight = parseOptionalNumber(cols[46]); // AU

    // Workbook DM / DO: Day import and export
    const dayReadings = [
        importADay,
        importBDay,
        exportADay,
        exportBDay
    ];

    const netDay = dayReadings.every(Number.isFinite)
        ? importADay + importBDay - exportADay - exportBDay
        : null;

    const importDayKWh =
        netDay === null ? null : Math.max(netDay, 0);

    const exportDayKWh =
        netDay === null ? null : Math.max(-netDay, 0);

    // Workbook DN / DP: Night import and export
    const nightReadings = [
        importANight,
        importBNight,
        exportANight,
        exportBNight
    ];

    const netNight = nightReadings.every(Number.isFinite)
        ? importANight + importBNight - exportANight - exportBNight
        : null;

    const importNightKWh =
        netNight === null ? null : Math.max(netNight, 0);

    const exportNightKWh =
        netNight === null ? null : Math.max(-netNight, 0);

    const importKWh =
        importDayKWh === null && importNightKWh === null
            ? null
            : (importDayKWh ?? 0) + (importNightKWh ?? 0);

    const exportKWh =
        exportDayKWh === null && exportNightKWh === null
            ? null
            : (exportDayKWh ?? 0) + (exportNightKWh ?? 0);

    const importKW =
        importKWh === null ? null : importKWh * 2;

    const exportKW =
        exportKWh === null ? null : exportKWh * 2;

    const chpRunHours = parseOptionalNumber(cols[59]); // BH: CHP run hours

    // CHP LTHW - half-hourly energy (kWh)
    const chpLthwGeneratedKWh =
        parseOptionalNumber(cols[56]); // BE

    const chpLthwRejectedKWh =
        parseOptionalNumber(cols[57]); // BF

    const chpLthwUtilisedKWh =
        parseOptionalNumber(cols[58]); // BG

    // Convert half-hourly kWh to average kW for graphs
    const chpLthwGeneratedKW =
        chpLthwGeneratedKWh === null
            ? null
            : chpLthwGeneratedKWh * 2;

    const chpLthwUtilisedKW =
        chpLthwUtilisedKWh === null
            ? null
            : chpLthwUtilisedKWh * 2;

    // Rejected heat is negative only for graph display
    const chpLthwToDACKW =
        chpLthwRejectedKWh === null
            ? null
            : -chpLthwRejectedKWh * 2;

    // Solar PV: seven groups, half-hourly kWh
    const solarReadings = [
        [16, 17],
        [18, 19],
        [20, 21],
        [22, 23],
        [24, 25],
        [26, 27],
        [28, 29]
    ].map(([dayIndex, nightIndex], index) => {
        const dayKWh = parseOptionalNumber(cols[dayIndex]);
        const nightKWh = parseOptionalNumber(cols[nightIndex]);

        const totalKWh =
            dayKWh === null && nightKWh === null
                ? null
                : (dayKWh ?? 0) + (nightKWh ?? 0);

        return {
            key: `solar${index + 1}`,
            label: `PV ${index + 1}`,
            dayKWh,
            nightKWh,
            valueKW: totalKWh === null ? null : totalKWh * 2
        };
    });

    const solarGenerationDayKWh =
        solarReadings.some(s => Number.isFinite(s.dayKWh))
            ? solarReadings.reduce(
                (total, s) => total + (s.dayKWh ?? 0),
                0
            )
            : null;

    const solarGenerationNightKWh =
        solarReadings.some(s => Number.isFinite(s.nightKWh))
            ? solarReadings.reduce(
                (total, s) => total + (s.nightKWh ?? 0),
                0
            )
            : null;

    const solarGenerationKWh =
        solarGenerationDayKWh === null &&
        solarGenerationNightKWh === null
            ? null
            : (solarGenerationDayKWh ?? 0) +
            (solarGenerationNightKWh ?? 0);

    // BESS: half-hourly charge/discharge energy
    const bessChargeDayKWh = parseOptionalNumber(cols[30]);
    const bessChargeNightKWh = parseOptionalNumber(cols[31]);

    const bessDischargeDayKWh = parseOptionalNumber(cols[32]);
    const bessDischargeNightKWh = parseOptionalNumber(cols[33]);

    const bessStateOfCharge = parseOptionalNumber(cols[38]);

    const bessChargeKWh =
        bessChargeDayKWh === null &&
        bessChargeNightKWh === null
            ? null
            : (bessChargeDayKWh ?? 0) +
            (bessChargeNightKWh ?? 0);

    const bessDischargeKWh =
        bessDischargeDayKWh === null &&
        bessDischargeNightKWh === null
            ? null
            : (bessDischargeDayKWh ?? 0) +
            (bessDischargeNightKWh ?? 0);

    const bessChargeKW =
        bessChargeKWh === null ? null : bessChargeKWh * 2;

    const bessDischargeKW =
        bessDischargeKWh === null ? null : bessDischargeKWh * 2;

    // Northwick Park heat pumps: half-hourly kWh
    const ashpElectricityDayKWh = parseOptionalNumber(cols[47]);   // AV
    const ashpElectricityNightKWh = parseOptionalNumber(cols[48]); // AW
    const ashpHeatKWh = parseOptionalNumber(cols[49]);             // AX

    const wshpElectricityDayKWh = parseOptionalNumber(cols[50]);   // AY
    const wshpElectricityNightKWh = parseOptionalNumber(cols[51]); // AZ
    const wshpHeatKWh = parseOptionalNumber(cols[52]);             // BA

    // Individual heat-pump electricity consumption (kWh)
    const ashpElectricityKWh =
        ashpElectricityDayKWh === null &&
        ashpElectricityNightKWh === null
            ? null
            : (ashpElectricityDayKWh ?? 0) +
            (ashpElectricityNightKWh ?? 0);

    const wshpElectricityKWh =
        wshpElectricityDayKWh === null &&
        wshpElectricityNightKWh === null
            ? null
            : (wshpElectricityDayKWh ?? 0) +
            (wshpElectricityNightKWh ?? 0);

    // Individual half-hourly COP
    const ashpCOP =
        Number.isFinite(ashpHeatKWh) &&
        Number.isFinite(ashpElectricityKWh) &&
        ashpElectricityKWh > 0
            ? ashpHeatKWh / ashpElectricityKWh
            : null;

    const wshpCOP =
        Number.isFinite(wshpHeatKWh) &&
        Number.isFinite(wshpElectricityKWh) &&
        wshpElectricityKWh > 0
            ? wshpHeatKWh / wshpElectricityKWh
            : null;


    // Combined heat-pump electricity consumption
    const heatPumpElectricityDayKWh =
        ashpElectricityDayKWh === null &&
        wshpElectricityDayKWh === null
            ? null
            : (ashpElectricityDayKWh ?? 0) +
            (wshpElectricityDayKWh ?? 0);

    const heatPumpElectricityNightKWh =
        ashpElectricityNightKWh === null &&
        wshpElectricityNightKWh === null
            ? null
            : (ashpElectricityNightKWh ?? 0) +
            (wshpElectricityNightKWh ?? 0);

    // Combined heat generation
    const heatPumpGeneratedHeatKWh =
        ashpHeatKWh === null && wshpHeatKWh === null
            ? null
            : (ashpHeatKWh ?? 0) + (wshpHeatKWh ?? 0);

    // Individual heat output for the graph (kW)
    const ashpHeatKW =
        ashpHeatKWh === null ? null : ashpHeatKWh * 2;

    const wshpHeatKW =
        wshpHeatKWh === null ? null : wshpHeatKWh * 2;

    // Individual boiler LTHW output (half-hourly kWh)
    const boiler1LthwKWh =
        parseOptionalNumber(cols[53]); // BB

    const boiler2LthwKWh =
        parseOptionalNumber(cols[54]); // BC

    const boiler3LthwKWh =
        parseOptionalNumber(cols[55]); // BD

    const boilerLthwKWh =
        [boiler1LthwKWh, boiler2LthwKWh, boiler3LthwKWh]
            .some(Number.isFinite)
            ? (boiler1LthwKWh ?? 0) +
            (boiler2LthwKWh ?? 0) +
            (boiler3LthwKWh ?? 0)
            : null;

    const boilerLthwKW =
        boilerLthwKWh === null
            ? null
            : boilerLthwKWh * 2;

    const boiler1LthwKW =
        boiler1LthwKWh === null ? null : boiler1LthwKWh * 2;

    const boiler2LthwKW =
        boiler2LthwKWh === null ? null : boiler2LthwKWh * 2;

    const boiler3LthwKW =
        boiler3LthwKWh === null ? null : boiler3LthwKWh * 2;

    // LTHW system temperatures (°C)
    const lthwFlowTemperature =
        parseOptionalNumber(cols[65]); // BN

    const lthwReturnTemperature =
        parseOptionalNumber(cols[66]); // BO

    const lthwCommonReturnTemperature =
        parseOptionalNumber(cols[67]); // BP

    const chpGasVolume = parseOptionalNumber(cols[4]); // E
    const boiler1GasVolume = parseOptionalNumber(cols[5]); // F
    const boiler2GasVolume = parseOptionalNumber(cols[6]); // G
    const boiler3GasVolume = parseOptionalNumber(cols[7]); // H

    const boilerGasReadings = [
        boiler1GasVolume,
        boiler2GasVolume,
        boiler3GasVolume
    ];

    const boilerGasVolumeM3 =
        boilerGasReadings.some(Number.isFinite)
            ? boilerGasReadings.reduce(
                (total, value) => total + (value ?? 0),
                0
            )
            : null;
            
    const outsideAirTemperature = parseOptionalNumber(cols[63]); // BL

    const gasCvMJPerM3 =
        getSiteGasCvMJPerM3(siteName);

    const chpGasEnergyKWh =
        Number.isFinite(chpGasVolume)
            ? chpGasVolume *
            gasCvMJPerM3 /
            CONSTANTS.MJ_PER_KWH
            : null;

    const boilerGasEnergyKWh =
        Number.isFinite(boilerGasVolumeM3)
            ? boilerGasVolumeM3 *
            gasCvMJPerM3 /
            CONSTANTS.MJ_PER_KWH
            : null;

    // RETURNED METRICS FOR GRAPHS/TABLES
    const operationalMetrics = {
        // CHP gas consumption
        chpGasVolumeM3: chpGasVolume,
        chpGasEnergyKWh: chpGasEnergyKWh,
        forecastChpGasEnergyKWh: null,

        // Actual CHP electricity generation
        chpGenerationDayKWh: elecGenDay,
        chpGenerationNightKWh: elecGenNight,

        // Shared electrical profile measurements
        generationKWh,
        generationKW,

        // CHP parasitic electricity
        chpParasiticDayKWh,
        chpParasiticNightKWh,

        // Actual grid electricity
        importElectricityDayKWh: importDayKWh,
        importElectricityNightKWh: importNightKWh,
        exportElectricityDayKWh: exportDayKWh,
        exportElectricityNightKWh: exportNightKWh,

        // Shared Electrical Profile measurements
        importKWh,
        exportKWh,
        importKW,
        exportKW,

        // Forecast inputs will come from model data
        forecastChpGenerationDayKWh: null,
        forecastChpGenerationNightKWh: null,
        forecastChpParasiticDayKWh: null,
        forecastChpParasiticNightKWh: null,
        forecastImportElectricityDayKWh: null,
        forecastImportElectricityNightKWh: null,
        forecastExportElectricityDayKWh: null,
        forecastExportElectricityNightKWh: null,

        chpRunHours,
        forecastChpRunHours: null,
        potentialChpRunHours: 0.5,

        // CHP LTHW - reporting quantities (kWh)
        chpLthwGenerated: chpLthwGeneratedKWh,
        chpLthwRejected: chpLthwRejectedKWh,
        chpLthwUtilised: chpLthwUtilisedKWh,

        // CHP LTHW - graph quantities (kW)
        chpLthwGeneratedKW,
        chpLthwUtilisedKW,
        chpLthwToDACKW,

        // Future modelled LTHW
        forecastChpLthwGenerated: null,
        forecastChpLthwUtilised: null,

        // Solar Profile graph
        solarProfile: solarReadings.map(s => ({
            key: s.key,
            label: s.label,
            valueKW: s.valueKW
        })),

        // Combined solar generation for reporting
        solarGenerationDayKWh,
        solarGenerationNightKWh,

        // Combined solar generation for Electrical Profile
        solarGen: solarGenerationKWh === null
            ? null
            : solarGenerationKWh * 2,

        // Individual solar components for future detailed reporting
        solarComponents: solarReadings.map(s => ({
            key: s.key,
            label: s.label,
            dayKWh: s.dayKWh,
            nightKWh: s.nightKWh
        })),

        // Future model data
        forecastSolarGenerationDayKWh: null,
        forecastSolarGenerationNightKWh: null,

        // Battery storage: reporting and graph values
        bessChargeDayKWh,
        bessChargeNightKWh,
        bessDischargeDayKWh,
        bessDischargeNightKWh,
        bessChargeKWh,
        bessDischargeKWh,
        bessChargeKW,
        bessDischargeKW,
        bessStateOfCharge,

        // Shared BESS Profile graph structure
        batteryProfile: {
            chargeKW: bessChargeKW,
            dischargeKW: bessDischargeKW,
            stateOfCharge: bessStateOfCharge
        },

        // Combined heat-pump reporting values
        heatPumpGeneratedHeatKWh,
        heatPumpElectricityDayKWh,
        heatPumpElectricityNightKWh,

        forecastHeatPumpGeneratedHeatKWh: null,
        forecastHeatPumpElectricityDayKWh: null,
        forecastHeatPumpElectricityNightKWh: null,

        // Individual components for the future Full Report
        heatPumpComponents: [
            {
                key: 'ashp',
                label: 'ASHP',
                cop: ashpCOP,
                electricityKWh: ashpElectricityKWh,
                electricityDayKWh: ashpElectricityDayKWh,
                electricityNightKWh: ashpElectricityNightKWh,
                heatKWh: ashpHeatKWh
            },
            {
                key: 'wshp',
                label: 'WSHP',
                cop: wshpCOP,
                electricityKWh: wshpElectricityKWh,
                electricityDayKWh: wshpElectricityDayKWh,
                electricityNightKWh: wshpElectricityNightKWh,
                heatKWh: wshpHeatKWh
            }
        ],

        // Shared Heat Pump Profile graph
        heatPumpProfile: [
            {
                key: 'ashp',
                label: 'ASHP',
                heatKW: ashpHeatKW,
                electricityKWh: ashpElectricityKWh,
                cop: ashpCOP
            },
            {
                key: 'wshp',
                label: 'WSHP',
                heatKW: wshpHeatKW,
                electricityKWh: wshpElectricityKWh,
                cop: wshpCOP
            }
        ],

        // Shared Thermal Profile heat-pump measurements
        ashpHeatKW,
        wshpHeatKW,

        boilerComponents: [
            {
                key: 'boiler1',
                label: 'Boiler 1',
                lthwKWh: boiler1LthwKWh
            },
            {
                key: 'boiler2',
                label: 'Boiler 2',
                lthwKWh: boiler2LthwKWh
            },
            {
                key: 'boiler3',
                label: 'Boiler 3',
                lthwKWh: boiler3LthwKWh
            }
        ],

        boilerLthwKWh,
        boilerLthwKW,
        boiler1LthwKW,
        boiler2LthwKW,
        boiler3LthwKW,

        // LTHW system temperatures (°C)
        lthwFlowTemperature,
        lthwReturnTemperature,
        lthwCommonReturnTemperature,
        // Individual temperature sensors for shared Return 
        // and Flow Temperatures graph
        temperatureProfile: [
            {
                key: 'primaryLthwFlow',
                label: 'Primary LTHW Flow',
                value: lthwFlowTemperature,
                isLthwReturn: false
            },
            {
                key: 'primaryLthwReturn',
                label: 'Primary LTHW Return',
                value: lthwReturnTemperature,
                isLthwReturn: true
            },
            {
                key: 'secondaryLthwReturn',
                label: 'Secondary LTHW Return',
                value: lthwCommonReturnTemperature,
                isLthwReturn: true
            }
        ],
        outsideAirTemperature: outsideAirTemperature,

        // Gas consumed by the three LTHW boilers
        boilerGasVolumeM3,
        boilerGasEnergyKWh,
        forecastBoilerGasEnergyKWh: null,
        };

    return {
        gasM3: null,
        elecGenDay,
        elecGenNight,
        operationalMetrics
    };
}

// site specific parsers for pulling daily csv rows
const SITE_PARSERS = {
    cgh: parseCheltenhamCSVRow,
    christie: parseChristieCSVRow,
    nwp: parseNorthwickParkCSVRow
};

function parseSiteCSVMultiple(csvTexts, siteName = state.selectedSite, options = {}) {
    // Parse and merge multiple CSVs into a single dataset
    // only shows raw data for currently selected site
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
        // Discard previously loaded telemetry before importing the
        // current CSV rows for this site
        targetSite.hourly = [];
        targetSite.dataError = null;
        targetSite.rawHeaders = headers;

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
                operationalMetrics
            } = parseRow(cols, siteName);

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
        opt.textContent = site;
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
// Read the test-mode date once per page load.
const testModeDate = (() => {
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
})();

function getTestModeDate() {
    return testModeDate;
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
    while (d <= end && out.length < 1000) { // safety cap prevents an invalid range from generating an unbounded axis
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
    contractYearCache.clear();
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

// Cache contract-year lookups by site and date.
const contractYearCache = new Map();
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

    const dateKey =
        dateValue instanceof Date
            ? dateValue.getTime()
            : String(dateValue);

    const cacheKey = `${siteName}:${dateKey}`;

    if (contractYearCache.has(cacheKey)) {
        return contractYearCache.get(cacheKey);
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

    const result = {
        contract,
        start,
        end,
        number:
            start.getFullYear() -
            contract.start.getFullYear() +
            1
    };

    contractYearCache.set(cacheKey, result);

return result;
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

function groupRowsByContractYear(
    site,
    rows
) {
    const groups =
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

        const key =
            contractYear.number;

        if (!groups.has(key)) {
            groups.set(
                key,
                {
                    rows: [],
                    contractYear,
                    contractualData
                }
            );
        }

        groups
            .get(key)
            .rows
            .push(row);
    });

    return groups;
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

// =====================================================================
// // LAST 24 HOURS TELEMETRY WINDOW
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
function getFilteredRows(hourlyData, rangeOverride = null) {
    if (!hourlyData || hourlyData.length === 0) return [];

    const r = rangeOverride ?? getActiveDateRange();

    if (!rangeOverride && state.timeRange === '24h' && !r.custom) {
        const endTime = get24HourEndTime();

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
    return sumAvailableValues(
        rows.map(row =>
            row.operationalMetrics?.[
                fieldName
            ]
        )
    );
}

function sumAvailableValues(values) {
    const validValues =
        values.filter(Number.isFinite);

    return validValues.length > 0
        ? validValues.reduce(
            (total, value) =>
                total + value,
            0
        )
        : null;
}

// Check whether a calculated percentage is outside
// its physically valid 0–100% range.
// Missing values are not classified as invalid.
function isInvalidBoundedPercentage(value) {
    return Number.isFinite(value) &&
        (value < 0 || value > 100);
}

// Average valid LTHW return temperatures for Compare Mode.
// Zero readings are excluded from this calculation only.
function calculateAverageLthwReturnTemperature(metrics) {
    const temperatures =
        (metrics?.temperatureProfile || [])
            .filter(series =>
                series?.isLthwReturn === true &&
                Number.isFinite(series.value) &&
                series.value !== 0
            )
            .map(series => series.value);

    if (temperatures.length === 0) {
        return null;
    }

    return temperatures.reduce(
        (sum, value) => sum + value,
        0
    ) / temperatures.length;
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

// Calculate half-hourly site electrical load for MCR reporting.
// Uses the electrical balance from the reporting workbook.
function calculateMcrSiteLoad(metrics, capabilities = {}) {
    if (!metrics) return null;

    const chp = metrics.generationKW;
    const imported = metrics.importKW;
    const exported = metrics.exportKW;

    const solar = capabilities.solar
        ? metrics.solarGen
        : 0;

    const charging = capabilities.bess
        ? metrics.batteryProfile?.chargeKW
        : 0;

    const discharging = capabilities.bess
        ? metrics.batteryProfile?.dischargeKW
        : 0;

    const values = [
        chp,
        solar,
        imported,
        exported,
        charging,
        discharging
    ];

    if (!values.every(Number.isFinite)) {
        return null;
    }

    return (
        chp +
        solar +
        imported -
        exported +
        charging +
        discharging
    );
}

function calculateMcrLoadFactor(site) {
    const config = getSiteConfig(site.name);

    const mcr =
        config?.calculationFactors
            ?.chpRatedElectricalOutputKW;

    const capabilities =
        config?.supportingData?.capabilities || {};

    if (
        !Number.isFinite(mcr) ||
        mcr <= 0
    ) {
        return calculateActualForecastVariance(null, null);
    }

    const rows = getFilteredRows(site.hourly || []);

    let totalActual = 0;
    let totalTarget = 0;

    rows.forEach(row => {
        const metrics = row.operationalMetrics;

        const siteLoad =
            calculateMcrSiteLoad(metrics, capabilities);

        if (
            !Number.isFinite(siteLoad) ||
            siteLoad <= mcr
        ) {
            return;
        }

        const actualOutput = metrics?.generationKW;

        if (!Number.isFinite(actualOutput)) {
            return;
        }

        totalActual += actualOutput;
        totalTarget += mcr;
    });

    const actual =
        totalTarget > 0
            ? totalActual / totalTarget * 100
            : null;

    return calculateActualForecastVariance(
        actual,
        null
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
    const supportsSteam =
        getSiteConfig(site.name)
            ?.supportingData
            ?.capabilities
            ?.steam !== false;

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
        (supportsSteam
            ? Number.isFinite(actualSteamGenerated)
            : true) &&
        Number.isFinite(chpLthwUtilised.actual) &&
        Number.isFinite(actualGasConsumed) &&
        actualGasConsumed > 0
            ? (
                (
                    (supportsSteam ? actualSteamGenerated : 0) +
                    chpLthwUtilised.actual
                ) /
                actualGasConsumed
            ) * 100
            : null;

    const forecast =
        (supportsSteam
            ? Number.isFinite(forecastSteamGenerated)
            : true) &&
        Number.isFinite(chpLthwUtilised.forecast) &&
        Number.isFinite(forecastGasConsumed) &&
        forecastGasConsumed > 0
            ? (
                (
                    (supportsSteam ? forecastSteamGenerated : 0) +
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

    const capabilities =
        getSiteConfig(site.name)
            ?.supportingData
            ?.capabilities || {};

    const boilerHeatMetric =
        capabilities.steam === false
            ? 'boilerLthwKWh'
            : 'boilerSteamKWh';

    const actual =
        sumOperationalMetric(
            rows,
            boilerHeatMetric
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
    const supportsSteam =
        getSiteConfig(site.name)
            ?.supportingData
            ?.capabilities
            ?.steam !== false;

    const boilerHeatMetric =
        supportsSteam
            ? 'boilerSteamKWh'
            : 'boilerLthwKWh';

    const forecastBoilerHeatMetric =
        supportsSteam
            ? 'forecastBoilerSteamKWh'
            : 'forecastBoilerLthwKWh';
            
    const actualHeat =
        sumOperationalMetric(
            rows,
            boilerHeatMetric
        );

    const actualGasEnergy =
        sumOperationalMetric(
            rows,
            'boilerGasEnergyKWh'
        );

    const forecastHeat =
        sumOperationalMetric(
            rows,
            forecastBoilerHeatMetric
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

    const supportsSteam =
        getSiteConfig(site.name)
            ?.supportingData
            ?.capabilities
            ?.steam !== false;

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
            ...(supportsSteam ? [chpSteam] : []),
            chpLthwUtilised,
            chpGas,
            heatEfficiencyMultiplier
        ];

        if (!values.every(Number.isFinite)) {
            return null;
        }

        return calculateQIFromEnergy(
            generationDay + generationNight,
            (supportsSteam ? chpSteam : 0) + chpLthwUtilised,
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

    const supportsSteam =
        getSiteConfig(site.name)
            ?.supportingData
            ?.capabilities
            ?.steam !== false;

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
            ...(supportsSteam ? [chpSteam] : []),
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
            (supportsSteam ? chpSteam : 0) +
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
                supportsSteam ? 'boilerSteamKWh' : 'boilerLthwKWh'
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
            supportsSteam ? 'forecastboilerSteamKWh' : 'forecastboilerLthwKWh'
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
    const supportsSteam =
        getSiteConfig(site.name)
            ?.supportingData
            ?.capabilities
            ?.steam !== false;

    const rows = getFilteredRows(
        site.hourly || []
    );

    const chpSteamActual =
        sumOperationalMetric(
            rows,
            'chpSteamKWh'
        );

    const boilerLthwActual =
        sumOperationalMetric(
            rows,
            'boilerLthwKWh'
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

    const boilerLthwForecast =
        sumOperationalMetric(
            rows,
            'forecastBoilerLthwKWh'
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
        boilerHeat,
        heatPumpHeat
    ) => {
        const values = [
            ...(supportsSteam ? [chpSteam] : []),
            chpLthw,
            boilerHeat,
            heatPumpHeat
        ];

        if (!values.every(Number.isFinite)) {
            return null;
        }

        return values.reduce(
            (total, value) => total + value,
            0
        );
    };

    const actual = calculateDemand(
        chpSteamActual,
        chpLthwUtilised.actual,
        supportsSteam ? boilerSteamActual : boilerLthwActual,
        heatPumpActual ?? 0
    );

    const forecast = calculateDemand(
        chpSteamForecast,
        chpLthwUtilised.forecast,
        supportsSteam ? boilerSteamForecast : boilerLthwForecast,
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
        getSiteConfig(site.name)
            ?.supportingData
            ?.contractualTariffs
            ?.contractualCarbonFactorElec ?? null;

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
        getSiteConfig(site.name)
            ?.supportingData
            ?.contractualTariffs
            ?.contractualCarbonFactorGas ?? null;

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
        getSiteConfig(site.name)
            ?.supportingData
            ?.contractualTariffs
            ?.contractualCarbonFactorGas ?? null;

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
        getSiteConfig(site.name)
            ?.supportingData
            ?.contractualTariffs
            ?.contractualCarbonFactorGas ?? null;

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
        getSiteConfig(site.name)
            ?.supportingData
            ?.contractualTariffs
            ?.contractualCarbonFactorGas ?? null;

    const electricityCarbonFactor =
        getSiteConfig(site.name)
            ?.supportingData
            ?.contractualTariffs
            ?.contractualCarbonFactorElec ?? null;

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
        getSiteConfig(site.name)
            ?.supportingData
            ?.contractualTariffs
            ?.contractualCarbonFactorElec ?? null;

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

    const actual =
        sumAvailableValues(
            actualComponents
        );

    const forecast =
        sumAvailableValues(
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
function calculateDisplacedElectricityDaySaving(
    site,
    rangeOverride = null
) {
    const rows = getFilteredRows(
        site.hourly || [],
        rangeOverride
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
        sumAvailableValues(
            actualSavings
        );

    const forecast =
        sumAvailableValues(
            forecastSavings
        );

    return calculateActualForecastVariance(
        actual,
        forecast
    );
}

function calculateDisplacedElectricityNightSaving(
    site,
    rangeOverride = null
) {
    const rows = getFilteredRows(
        site.hourly || [],
        rangeOverride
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
        sumAvailableValues(
            actualSavings
        );

    const forecast =
        sumAvailableValues(
            forecastSavings
        );

    return calculateActualForecastVariance(
        actual,
        forecast
    );
}

function calculateChpSteamGuaranteedSaving(
    site,
    rangeOverride = null
) {
    const rows = getFilteredRows(
        site.hourly || [],
        rangeOverride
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
        sumAvailableValues(
            actualSavings
        );

    const forecast =
        sumAvailableValues(
            forecastSavings
        );

    return calculateActualForecastVariance(
        actual,
        forecast
    );
}

function calculateChpLthwGuaranteedSaving(
    site,
    rangeOverride = null
) {
    const rows = getFilteredRows(
        site.hourly || [],
        rangeOverride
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
        sumAvailableValues(
            actualSavings
        );

    const forecast =
        sumAvailableValues(
            forecastSavings
        );

    return calculateActualForecastVariance(
        actual,
        forecast
    );
}

function calculateChpGasInputCost(
    site,
    rangeOverride = null
) {
    const rows = getFilteredRows(
        site.hourly || [],
        rangeOverride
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
        sumAvailableValues(
            actualCosts
        );

    const forecast =
        sumAvailableValues(
            forecastCosts
        );

    return calculateActualForecastVariance(
        actual,
        forecast
    );
}

// Positive contractual adjustment matching the source workbook.
// Reporting team to confirm why boiler-gas CCL is credited 
function calculateBoilerGasCclAdjustment(
    site,
    rangeOverride = null
) {
    const rows = getFilteredRows(
        site.hourly || [],
        rangeOverride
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
        sumAvailableValues(
            actualSavings
        );

    const forecast =
        sumAvailableValues(
            forecastSavings
        );

    return calculateActualForecastVariance(
        actual,
        forecast
    );
}

function calculateBoilerEfficiencyImprovementSaving(
    site,
    rangeOverride = null
) {
    const rows = getFilteredRows(
        site.hourly || [],
        rangeOverride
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
        groupRowsByContractYear(
            site,
            rows
        );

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
        sumAvailableValues(
            actualSavings
        );

    const forecast =
        sumAvailableValues(
            forecastSavings
        );

    return calculateActualForecastVariance(
        actual,
        forecast
    );
}

function calculateSolarPvSaving(
    site,
    rangeOverride = null
) {
    const rows = getFilteredRows(
        site.hourly || [],
        rangeOverride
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
        sumAvailableValues(
            actualSavings
        );

    const forecast =
        sumAvailableValues(
            forecastSavings
        );

    return calculateActualForecastVariance(
        actual,
        forecast
    );
}

function calculateHeatPumpGuaranteeAdjustment(
    site,
    rangeOverride = null
) {
    const rows = getFilteredRows(
        site.hourly || [],
        rangeOverride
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
        groupRowsByContractYear(
            site,
            rows
        );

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
        sumAvailableValues(
            actualSavings
        );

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
        groupRowsByContractYear(
            site,
            rows
        );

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
        sumAvailableValues(
            actualSavings
        );

    const forecast =
        sumAvailableValues(
            forecastSavings
        );

    return calculateActualForecastVariance(
        actual,
        forecast
    );
}

// Heat pump carbon saving - Christie and Northwick use this
function calculateHeatPumpCarbonGuaranteedSaving(
    site,
    rangeOverride = null
) {
    const rows = getFilteredRows(
        site.hourly || [],
        rangeOverride
    );

    const siteConfig =
        getSiteConfig(site.name);

    const referenceBoilerEfficiency =
        siteConfig
            ?.calculationFactors
            ?.referenceBoilerEfficiency;

    const gasCarbonFactor =
        getSiteConfig(site.name)
            ?.supportingData
            ?.contractualTariffs
            ?.contractualCarbonFactorGas ?? null;

    const electricityCarbonFactor =
        getSiteConfig(site.name)
            ?.supportingData
            ?.contractualTariffs
            ?.contractualCarbonFactorElec ?? null;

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
        groupRowsByContractYear(
            site,
            rows
        );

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
        sumAvailableValues(
            actualSavings
        );

    // Workbook Forecast = £0.
    const forecast = 0;

    return calculateActualForecastVariance(
        actual,
        forecast
    );
}

function calculateDuosGuaranteedSaving(
    site,
    rangeOverride = null
) {
    const rows = getFilteredRows(
        site.hourly || [],
        rangeOverride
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
        sumAvailableValues(
            actualSavings
        );

    const forecast =
        sumAvailableValues(
            forecastSavings
        );

    return calculateActualForecastVariance(
        actual,
        forecast
    );
}

// if site has solar...
function calculateSolarDuosGuaranteedSaving(
    site,
    rangeOverride = null
) {
    const rows = getFilteredRows(
        site.hourly || [],
        rangeOverride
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
        sumAvailableValues(
            actualSavings
        );

    const forecast =
        sumAvailableValues(
            forecastSavings
        );

    return calculateActualForecastVariance(
        actual,
        forecast
    );
}

function calculateEcmsDuosSaving(
    site,
    rangeOverride = null
) {
    const rows = getFilteredRows(
        site.hourly || [],
        rangeOverride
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
        groupRowsByContractYear(
            site,
            rows
        );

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

    return sumAvailableValues(
        savings
    );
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
        getSiteConfig(site.name)
            ?.supportingData
            ?.contractualTariffs
            ?.contractualCarbonFactorElec;

    const gasCarbonFactor =
        getSiteConfig(site.name)
            ?.supportingData
            ?.contractualTariffs
            ?.contractualCarbonFactorGas;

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
    site,
    rangeOverride = null
) {
    const rows =
        getFilteredRows(
            site.hourly || [],
            rangeOverride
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
    site,
    rangeOverride = null
) {
    const rows =
        getFilteredRows(
            site.hourly || [],
            rangeOverride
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
        sumAvailableValues(
            adjustments
        );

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
 * 
 * WILL PROBABLY ALSO NEED TO UPDATE FOR RANGE OVERRIDE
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
    site,
    rangeOverride = null
) {
    const displacedElectricityDay =
    calculateDisplacedElectricityDaySaving(
        site,
        rangeOverride
    );

    const displacedElectricityNight =
        calculateDisplacedElectricityNightSaving(
            site,
            rangeOverride
        );

    const chpSteam =
        calculateChpSteamGuaranteedSaving(
            site,
            rangeOverride
        );

    const chpLthw =
        calculateChpLthwGuaranteedSaving(
            site,
            rangeOverride
        );

    const chpGasInput =
        calculateChpGasInputCost(
            site,
            rangeOverride
        );

    const mainChpDuos =
        calculateDuosGuaranteedSaving(
            site,
            rangeOverride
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
// ISN'T UPDATED YET FOR OVERRIDE RANGE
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

function calculateTotalEnergyGenerationSavings(
    site,
    rangeOverride = null
) {
    const results = [
        calculateDisplacedElectricityDaySaving(site, rangeOverride),
        calculateDisplacedElectricityNightSaving(site, rangeOverride),
        calculateChpSteamGuaranteedSaving(site, rangeOverride),
        calculateChpLthwGuaranteedSaving(site, rangeOverride),
        calculateChpGasInputCost(site, rangeOverride),
        calculateBoilerGasCclAdjustment(site, rangeOverride),
        calculateBoilerEfficiencyImprovementSaving(site, rangeOverride),
        calculateSolarPvSaving(site, rangeOverride),
        calculateHeatPumpGuaranteeAdjustment(site, rangeOverride),
        calculateHeatPumpCarbonGuaranteedSaving(site, rangeOverride),
        ...(getSiteConfig(site.name)
            ?.supportingData
            ?.financialReporting
            ?.duosApplicable !== false
            ? [
                calculateDuosGuaranteedSaving(site, rangeOverride),
                calculateSolarDuosGuaranteedSaving(site, rangeOverride),
                calculateEcmsDuosSaving(site, rangeOverride)
            ]
            : []),
        calculateChpDowntimeExcusingCauseSaving(site),
        calculateRestrictedChpOutputGuaranteeAdjustment(site, rangeOverride),
        calculateReducedThermalDemandGuaranteeAdjustment(site, rangeOverride),
        calculateHighReturnTempExcusingCauseAdjustment(site, rangeOverride),
        calculateBoilerEconomiserExcusingCauseAdjustment(site)
    ];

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
function calculateFixedBaseLightingUpgradeSaving(
    site,
    rangeOverride = null
) {
    const rows = getFilteredRows(
        site.hourly || [],
        rangeOverride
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
        groupRowsByContractYear(
            site,
            rows
        );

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
        sumAvailableValues(
            actualSavings
        );

    const forecast =
        sumAvailableValues(
            forecastSavings
        );

    return calculateActualForecastVariance(
        actual,
        forecast
    );
}

function calculateEnergyBasedLightingUpgradeSaving(
    site,
    rangeOverride = null
) {
    const rows = getFilteredRows(
        site.hourly || [],
        rangeOverride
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
        groupRowsByContractYear(
            site,
            rows
        );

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
        sumAvailableValues(
            actualSavings
        );

    const forecast =
        sumAvailableValues(
            forecastSavings
        );

    return calculateActualForecastVariance(
        actual,
        forecast
    );
}

function calculateControlsAndBMSSaving(
    site,
    rangeOverride = null
) {
    const rows = getFilteredRows(
        site.hourly || [],
        rangeOverride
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
        groupRowsByContractYear(
            site,
            rows
        );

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
        sumAvailableValues(
            actualSavings
        );

    const forecast =
        sumAvailableValues(
            forecastSavings
        );

    return calculateActualForecastVariance(
        actual,
        forecast
    );
}

function calculateHeatingDistributionSaving(
    site,
    rangeOverride = null
) {
    const rows = getFilteredRows(
        site.hourly || [],
        rangeOverride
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
        groupRowsByContractYear(
            site,
            rows
        );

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
        sumAvailableValues(
            actualSavings
        );

    const forecast =
        sumAvailableValues(
            forecastSavings
        );

    return calculateActualForecastVariance(
        actual,
        forecast
    );
}

function calculateAirHandlingUnitEcFansSaving(
    site,
    rangeOverride = null
) {
    const rows = getFilteredRows(
        site.hourly || [],
        rangeOverride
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
        groupRowsByContractYear(
            site,
            rows
        );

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
        sumAvailableValues(
            actualSavings
        );

    const forecast =
        sumAvailableValues(
            forecastSavings
        );

    return calculateActualForecastVariance(
        actual,
        forecast
    );
}

function calculateChillerUpgradesSaving(
    site,
    rangeOverride = null
) {
    const rows = getFilteredRows(
        site.hourly || [],
        rangeOverride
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
        groupRowsByContractYear(
            site,
            rows
        );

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
        sumAvailableValues(
            actualSavings
        );

    const forecast =
        sumAvailableValues(
            forecastSavings
        );

    return calculateActualForecastVariance(
        actual,
        forecast
    );
}

function calculateRedundantEnergyCentreFansSaving(
    site,
    rangeOverride = null
) {
    const rows = getFilteredRows(
        site.hourly || [],
        rangeOverride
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
        groupRowsByContractYear(
            site,
            rows
        );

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
        sumAvailableValues(
            forecastSavings
        );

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

function calculateInsulationSaving(site, rangeOverride = null) {
    const rows = getFilteredRows(
        site.hourly || [],
        rangeOverride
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
        groupRowsByContractYear(
            site,
            rows
        );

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
        sumAvailableValues(
            actualSavings
        );

    const forecast =
        sumAvailableValues(
            forecastSavings
        );

    return calculateActualForecastVariance(
        actual,
        forecast
    );
}

function calculateAvoidedSteamLossesSaving(site, rangeOverride = null) {
    const rows = getFilteredRows(
        site.hourly || [],
        rangeOverride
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
        groupRowsByContractYear(
            site,
            rows
        );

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
        sumAvailableValues(
            actualSavings
        );

    const forecast =
        sumAvailableValues(
            forecastSavings
        );

    return calculateActualForecastVariance(
        actual,
        forecast
    );
}

function calculateSteamTrapSaving(site, rangeOverride = null) {
    const rows = getFilteredRows(
        site.hourly || [],
        rangeOverride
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
        groupRowsByContractYear(
            site,
            rows
        );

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
        sumAvailableValues(
            actualSavings
        );

    const forecast =
        sumAvailableValues(
            forecastSavings
        );

    return calculateActualForecastVariance(
        actual,
        forecast
    );
}

function calculateOperationalSaving(site, rangeOverride = null) {
    const rows = getFilteredRows(
        site.hourly || [],
        rangeOverride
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
        groupRowsByContractYear(
            site,
            rows
        );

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
        sumAvailableValues(
            actualSavings
        );

    const forecast =
        sumAvailableValues(
            forecastSavings
        );

    return calculateActualForecastVariance(
        actual,
        forecast
    );
}

function calculateAvoidedCostsSaving(site, rangeOverride = null) {
    const rows = getFilteredRows(
        site.hourly || [],
        rangeOverride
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
        groupRowsByContractYear(
            site,
            rows
        );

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
        sumAvailableValues(
            actualSavings
        );

    const forecast =
        sumAvailableValues(
            forecastSavings
        );

    return calculateActualForecastVariance(
        actual,
        forecast
    );
}

function calculateTotalDemandSideSavings(
    site,
    rangeOverride = null
) {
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
                    site,
                    rangeOverride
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
                    site,
                    rangeOverride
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
                site,
                rangeOverride
            )
        );
    }

    if (
        deemedSavings
            ?.heatingDistribution
    ) {
        results.push(
            calculateHeatingDistributionSaving(
                site,
                rangeOverride
            )
        );
    }

    if (
        deemedSavings
            ?.airHandlingUnitEcFans
    ) {
        results.push(
            calculateAirHandlingUnitEcFansSaving(
                site,
                rangeOverride
            )
        );
    }

    if (
        deemedSavings
            ?.chillerUpgrades
    ) {
        results.push(
            calculateChillerUpgradesSaving(
                site,
                rangeOverride
            )
        );
    }

    if (
        deemedSavings
            ?.redundantEnergyCentreFans
    ) {
        results.push(
            calculateRedundantEnergyCentreFansSaving(
                site,
                rangeOverride
            )
        );
    }

    if (
        deemedSavings
            ?.insulation
    ) {
        results.push(
            calculateInsulationSaving(
                site,
                rangeOverride
            )
        );
    }

    if (
        deemedSavings
            ?.avoidedSteamLosses
    ) {
        results.push(
            calculateAvoidedSteamLossesSaving(
                site,
                rangeOverride
            )
        );
    }

    if (
        deemedSavings
            ?.steamTrapSavings
    ) {
        results.push(
            calculateSteamTrapSaving(
                site,
                rangeOverride
            )
        );
    }

    if (
        deemedSavings
            ?.operationalSavings
    ) {
        results.push(
            calculateOperationalSaving(
                site,
                rangeOverride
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
        sumAvailableValues(
            actualValues
        );

    const forecast =
        sumAvailableValues(
            forecastValues
        );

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
        sumAvailableValues(
            actualSavings
        );

    const forecast =
        sumAvailableValues(
            forecastSavings
        );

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
        sumAvailableValues(
            actualSavings
        );

    const forecast =
        sumAvailableValues(
            forecastSavings
        );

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
        sumAvailableValues(
            actualSavings
        );

    const forecast =
        sumAvailableValues(
            forecastSavings
        );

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
        sumAvailableValues(
            actualSavings
        );

    const forecast =
        sumAvailableValues(
            forecastSavings
        );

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
        sumAvailableValues(
            actualSavings
        );

    const forecast =
        sumAvailableValues(
            forecastSavings
        );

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
        sumAvailableValues(
            actualSavings
        );

    const forecast =
        sumAvailableValues(
            forecastSavings
        );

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
        sumAvailableValues(
            actualSavings
        );

    const forecast =
        sumAvailableValues(
            forecastSavings
        );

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
        sumAvailableValues(
            actualSavings
        );

    const forecast =
        sumAvailableValues(
            forecastSavings
        );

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

    return calculateActualForecastVariance(
        sumAvailableValues(actualValues),
        sumAvailableValues(forecastValues)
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
        ...(getSiteConfig(site.name)
            ?.supportingData
            ?.financialReporting
            ?.duosApplicable !== false
            ? [
                calculateActualGuaranteedChpDuosSaving(site)?.actual,
                calculateActualGuaranteedSolarDuosSaving(site)?.actual,
                calculateActualGuaranteedEcmsDuosSaving(site)?.actual
            ]
            : []),
        calculateActualGuaranteedSolarPvSaving(site)?.actual,
        calculateActualGuaranteedHeatPumpSaving(site)?.actual,
        calculateActualGuaranteedHeatPumpCarbonSaving(site)?.actual,

        // Export Electricity Day / Night are genuine £0 rows.
        0,
        0
    ];

    return sumAvailableValues(
        results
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
        periodFractionOverride ??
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

    return sumAvailableValues(
        components
    );
}

// Section Table: Christie 'Actual Savings'
function calculateActualSavingDisplacedElectricityDay(site) {
    const rows = getFilteredRows(
        site.hourly || []
    );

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

    return sumAvailableValues(
        savings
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

    return sumAvailableValues(
        savings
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

    return sumAvailableValues(
        savings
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

    return sumAvailableValues(
        savings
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

    return sumAvailableValues(
        savings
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

    return sumAvailableValues(
        savings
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

    return sumAvailableValues(
        savings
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

    return sumAvailableValues(
        results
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
                renderDashboardCharts(site);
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
        currentTitleEl.textContent = state.selectedSite;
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

    if (!CEF_TRACKER_ENABLED) {
        container.style.display = 'none';
        return;
    }

    container.style.display = '';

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

    chartCards.push({
        id: 'dbEfficiencyChart',
        title: 'Electrical and Thermal Efficiency'
    });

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

    const hasTemperatureProfile =
        rows.some(row =>
            row.operationalMetrics?.temperatureProfile
                ?.some(series =>
                      Number.isFinite(series.value)
                )
          );

    if (hasTemperatureProfile) {
        chartCards.push({
            id: 'dbTemperatureChart',
            title: 'Return and Flow Temperatures'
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

    const aggregationControls =
        document.getElementById(
            'profileAggregationControls'
        );

    const totalsButton =
        document.getElementById(
            'profileTotalsButton'
        );

    const averagesButton =
        document.getElementById(
            'profileAveragesButton'
        );

    if (aggregationControls) {
        aggregationControls.style.display =
            shouldShowIntervalPoints()
                ? 'none'
                : 'flex';
    }

    totalsButton?.classList.toggle(
        'active',
        state.profileAggregation === 'total'
    );

    averagesButton?.classList.toggle(
        'active',
        state.profileAggregation === 'average'
    );

    grid.replaceChildren();

    chartCards.forEach(chart => {
        const template =
            document.getElementById(
                'siteProfileChartCardTemplate'
            );

        const fragment =
            template.content.cloneNode(true);

        const title =
            fragment.querySelector(
                '.site-profile-chart-title'
            );

        const chartContainer =
            fragment.querySelector(
                '.site-profile-chart-container'
            );

        const canvas =
            fragment.querySelector(
                'canvas'
            );

        title.textContent =
            chart.title;

        canvas.id =
            chart.id;

    if (
        chart.id === 'dbLthwSplitChart' ||
        chart.id === 'dbChpRunTimeChart'
    ) {
        const canvasContainer =
            document.createElement('div');

        canvasContainer.className =
            'site-profile-detail-canvas';

        chartContainer.classList.add(
            'site-profile-detail-chart-container'
        );

        const detailsContainer =
            document.createElement('div');

        detailsContainer.id =
            chart.id === 'dbLthwSplitChart'
                ? 'dbLthwSplitDetails'
                : 'dbChpRunTimeDetails';

        detailsContainer.className =
            'site-profile-detail-panel';

        canvasContainer.appendChild(canvas);

        chartContainer.append(
            canvasContainer,
            detailsContainer
        );
    } else {
        chartContainer.appendChild(canvas);
    }
    grid.appendChild(
    fragment);
    });

    section.style.display = 'block';
}

function buildPerformanceTableCard(
    title,
    rows
) {
    const hasInvalidPercentages = rows.some(row =>
        row.unit === '%' &&
        ['forecast', 'actual'].some(field =>
            isInvalidBoundedPercentage(row.result?.[field])
        )
    );
    const formatValue = (
        value,
        unit,
        checkPercentage = true
    ) => {
        if (!Number.isFinite(value)) {
            return '—';
        }

        if (unit === '%') {
            const formatted = `${value.toFixed(2)}%`;

            return checkPercentage &&
                isInvalidBoundedPercentage(value)
                    ? `<span class="invalid-percentage">${formatted}*</span>`
                    : formatted;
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
                    <tr class="performance-report-section-row">
                        <td colspan="5">
                            ${row.label}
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

        return `
        <tr class="${
            row.highlight
                ? 'performance-report-row-highlight'
                : ''
        }">
            <td>
                ${row.label}
            </td>
            <td>
                ${row.unit}
            </td>
            <td>
                ${formatValue(
                    result?.forecast,
                    row.unit
                )}
            </td>
            <td>
                ${formatValue(
                    result?.actual,
                    row.unit
                )}
            </td>
            <td>
                ${formatValue(
                    result?.variance,
                    row.unit,
                    false
                )}
            </td>
        </tr>
        `;
        })
        .join('');

    const template = document.getElementById('performanceTableCardTemplate');
    const fragment = template.content.cloneNode(true);
    const titleElement =
    fragment.querySelector('.perf-table-title');
    titleElement.textContent = title;
    if (hasInvalidPercentages) {
        const headingRow = document.createElement('div');
        headingRow.className = 'perf-table-heading-row';

        titleElement.parentNode.insertBefore(
            headingRow,
            titleElement
        );

        headingRow.appendChild(titleElement);

        const warning = document.createElement('span');
        warning.className = 'invalid-percentage-warning';
        warning.textContent =
            '* Calculated percentage exceeds 100%. Check source readings.';

        headingRow.appendChild(warning);
    }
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
            return `
                <tr class="${
                    row.highlight
                        ? 'performance-report-row-highlight'
                        : ''
                }">
                    <td>
                        ${row.label}
                    </td>
                    <td>
                        ${row.unit}
                    </td>
                    <td>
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

function buildTwoColumnMasonryLayout(cardsHtml) {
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
        <div class="performance-report-grid">
            <div class="performance-report-column">
                ${leftColumn.join('')}
            </div>

            <div class="performance-report-column">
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

        const noData =
            template.content
                .cloneNode(true)
                .querySelector(
                    '.no-data-state'
                );

        noData.classList.add(
            'report-no-data'
        );

        noData.textContent =
            getNoTelemetryMessage(site);

        const title =
            document.createElement('h2');

        title.className =
            'section-title';

        title.textContent =
            'Site Performance Report';

        container.replaceChildren(
            title,
            noData
        );

        container.style.background =
            'transparent';

        container.style.border =
            'none';

        container.style.padding =
            '0';

        container.style.display =
            'block';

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
        ...(Number.isFinite(
            getSiteConfig(site.name)
                ?.calculationFactors
                ?.chpRatedElectricalOutputKW
        )
            ? [
                {
                    label: 'Load Factor at MCR',
                    unit: '%',
                    result: calculateMcrLoadFactor(site)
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
        <h2 class="section-title performance-report-heading">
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

    const supportsDuos =
        siteConfig
            ?.supportingData
            ?.financialReporting
            ?.duosApplicable !== false;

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

    if (periodRows.length === 0) {
        const sectionTpl =
            document.getElementById(
                'financialPerformanceSectionTemplate'
            );

        const fragment =
            sectionTpl.content.cloneNode(true);

        const contractualButton =
            fragment.querySelector(
                '#financialContractualButton'
            );

        const actualButton =
            fragment.querySelector(
                '#financialActualButton'
            );

        contractualButton?.addEventListener(
            'click',
            () =>
                setFinancialSavingsMode(
                    'contractual'
                )
        );

        actualButton?.addEventListener(
            'click',
            () =>
                setFinancialSavingsMode(
                    'actual'
                )
        );

        contractualButton?.classList.toggle(
            'active',
            financialSavingsMode ===
                'contractual'
        );

        actualButton?.classList.toggle(
            'active',
            financialSavingsMode ===
                'actual'
        );

        const noDataTemplate =
            document.getElementById(
                'chartNoDataStateTemplate'
            );

        if (!noDataTemplate) {
            console.error(
                'Missing chartNoDataStateTemplate'
            );

            return;
        }

        const noData =
            noDataTemplate.content
                .cloneNode(true)
                .querySelector(
                    '.no-data-state'
                );

        noData.classList.add(
            'report-no-data'
        );

        noData.textContent =
            getNoTelemetryMessage(site);

        fragment.querySelector(
            '.financial-tables-slot'
        ).replaceChildren(
            noData
        );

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

    const contractualDUoSRows = supportsDuos ? [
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
    
    ] : [];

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
        ...(supportsDuos ? [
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
            }
        ] : []),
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
        ...(supportsDuos ? [
            {
                label: 'CHP DUoS Savings',
                unit: '£',
                result:
                    calculateActualGuaranteedChpDuosSaving(
                        site,
                        getActualYtdTariffs
                    )
            }
        ] : []),

        ...(supportsDuos && supportsSolar 
            ? [
                {
                    label: 'Solar DUoS Savings',
                    unit: '£',
                    result:
                        calculateActualGuaranteedSolarDuosSaving(site,getActualYtdTariffs)
                }
            ]
            : []),

        ...(supportsDuos && supportsActualEcmsDuos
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
                ...(supportsDuos ? [
                    {
                        label: '2.7 MWe Main CHP DUoS Savings',
                        unit: '£',
                        result: 0
                    }
                ] : []),
                ...(supportsDuos && supportsSolar
                    ? [
                        {
                            label: 'Solar DUoS Savings',
                            unit: '£',
                            result: 0
                        }
                    ]
                    : []),

                ...(supportsDuos && supportsActualEcmsDuos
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
                ...(supportsDuos ? [
                    {
                        label: 'CHP DUoS Savings',
                        unit: '£',
                        result: {
                            actual:
                                calculateActualGuaranteedChpDuosSaving(
                                    site
                                )?.actual
                        }
                    }
                ] : []),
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
            `Actual Tariff ${savingsLabel} Savings`,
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
                <div class="financial-warning">
                    <strong>
                        Actual tariff data is unavailable ${
                            availableTariffPeriods.length > 0
                                ? 'for part of'
                                : 'for'
                        } the selected time range:
                    ${missingTariffPeriods
                        .map(formatTariffPeriodKey)
                        .join(', ')}.
                        </strong>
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

    const contractualButton =
        fragment.querySelector(
            '#financialContractualButton'
        );

    const actualButton =
        fragment.querySelector(
            '#financialActualButton'
        );

    contractualButton?.addEventListener(
        'click',
        () =>
            setFinancialSavingsMode(
                'contractual'
            )
    );

    actualButton?.addEventListener(
        'click',
        () =>
            setFinancialSavingsMode(
                'actual'
            )
    );

    contractualButton?.classList.toggle(
        'active',
        financialSavingsMode ===
            'contractual'
    );

    actualButton?.classList.toggle(
        'active',
        financialSavingsMode ===
            'actual'
    );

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
        const [, month, day] = date.split('-');

        return getActiveDateRange().custom
            ? `${day}/${month} ${time.substring(0, 5)}`
            : time.substring(0, 5);
    }

    const [, month, day] = key.split('-');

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

            const noData =
                template.content
                    .cloneNode(true)
                    .querySelector(
                        '.no-data-state'
                    );

            noData.textContent =
                msg;

            noData.classList.add(
                'detailed-chart-no-data'
            );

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

        const noData =
            template.content
                .cloneNode(true)
                .querySelector(
                    '.no-data-state'
                );

        noData.textContent =
            msg;

        chartContainer.appendChild(
            noData
        );
    });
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
                lineWidth: dataset.isMcrReference
                    ? 4
                    : label.lineWidth,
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

function linePointRadius(context) {
        const values = context.dataset.data;
        const i = context.dataIndex;

        const current = Number.isFinite(values[i]);
        const previous = Number.isFinite(values[i - 1]);
        const next = Number.isFinite(values[i + 1]);

        if (!current) return 0;

        // Larger markers for isolated readings
        if (!previous && !next) return 5;

        // Standard markers match BESS
        return 3;
    }

function linePointBorderWidth(context) {
        return linePointRadius(context) === 5 ? 2 : 1;
    }

function getDashboardChartDefaults() {
    return {
        responsive: true,
        maintainAspectRatio: false,
        elements: {
            point: {
                radius: linePointRadius,
                borderWidth: linePointBorderWidth
            }
        },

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
function renderDashboardCharts(site) {
    if (typeof Chart === 'undefined') return;
    // Show an explicit no-data state when the selected period contains no telemetry.
        if (getFilteredRows(site ? site.hourly : []).length === 0) {
            renderNoDataCharts(
        [
            'dbElecProfileChart',
            'dbChpGenerationChart',
            'dbSolarProfileChart',
            'dbEfficiencyChart',
            'dbThermalProfileChart',
            'dbSteamChart',
            'dbTemperatureChart',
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
                            batteryProfile: {},
                            temperatureProfile: {}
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
                    const temperatureSeries =
                        r.operationalMetrics.temperatureProfile;

                    if (Array.isArray(temperatureSeries)) {
                        temperatureSeries.forEach(series => {
                            if (
                                !series ||
                                !series.key ||
                                !Number.isFinite(series.value)
                            ) {
                                return;
                            }

                            if (
                                !bucket.metrics
                                    .temperatureProfile[series.key]
                            ) {
                                bucket.metrics
                                    .temperatureProfile[series.key] = {
                                        label: series.label || series.key,
                                        total: 0,
                                        count: 0
                                    };
                            }

                            const accumulatedSeries =
                                bucket.metrics
                                    .temperatureProfile[series.key];

                            accumulatedSeries.total += series.value;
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
                                        totalHeatKWh: 0,
                                        totalElectricityKWh: 0,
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

                            if (
                                Number.isFinite(series.heatKW) &&
                                series.heatKW > 0 &&
                                Number.isFinite(series.electricityKWh) &&
                                series.electricityKWh > 0
                            ) {
                                accumulatedSeries.totalHeatKWh +=
                                    series.heatKW * CONSTANTS.HOURS_PER_PERIOD;

                                accumulatedSeries.totalElectricityKWh +=
                                    series.electricityKWh;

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

                if (state.profileAggregation === 'total') {
                    return totalKW * CONSTANTS.HOURS_PER_PERIOD;
                }

                // longer periods display either daily total or avg
                // depending on selected mode by user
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

            const boilerLthwArray = labels.map(key =>
                profileValue(key, 'boilerLthwKW')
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

            const boiler1LthwArrayKW = labels.map(key =>
                profileValue(key, 'boiler1LthwKW')
            );

            const boiler2LthwArrayKW = labels.map(key =>
                profileValue(key, 'boiler2LthwKW')
            );

            const boiler3LthwArrayKW = labels.map(key =>
                profileValue(key, 'boiler3LthwKW')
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

                            return series.totalElectricityKWh > 0
                                ? series.totalHeatKWh /
                                series.totalElectricityKWh
                                : null;
                        })
                    };
                });

            const temperatureSeriesKeys = [
                ...new Set(
                    Object.values(dailyData).flatMap(bucket =>
                        Object.keys(
                            bucket.metrics.temperatureProfile || {}
                        )
                    )
                )
            ];

            const temperatureProfile =
                temperatureSeriesKeys.map(seriesKey => {
                    const firstAvailableSeries =
                        Object.values(dailyData)
                            .map(bucket =>
                                bucket.metrics
                                    .temperatureProfile?.[seriesKey]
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
                                    .temperatureProfile?.[seriesKey];

                            if (
                                !series ||
                                series.count === 0
                            ) {
                                return null;
                            }

                            return series.total / series.count;
                        })
                    };
                });

            // Electrical and thermal efficiency for each chart period.
            const efficiencyProfile = {
                electrical: [],
                thermal: []
            };

            const supportsSteam =
                getSiteConfig(site.name)
                    ?.supportingData
                    ?.capabilities
                    ?.steam !== false;

            axisKeys.forEach(key => {
                const bucket = dailyData[key];

                if (!bucket) {
                    efficiencyProfile.electrical.push(null);
                    efficiencyProfile.thermal.push(null);
                    return;
                }

                const metrics = bucket.metrics;
                const gas = metrics.chpGasEnergyKWh;

                const generation =
                    Number.isFinite(metrics.chpGenerationDayKWh) ||
                    Number.isFinite(metrics.chpGenerationNightKWh)
                        ? (metrics.chpGenerationDayKWh ?? 0) +
                        (metrics.chpGenerationNightKWh ?? 0)
                        : null;

                const lthw = metrics.chpLthwUtilised;
                const recovered = metrics.chpExhaustRecoveredLthwKWh;
                const steam = metrics.chpSteamKWh;

                const electrical =
                    Number.isFinite(gas) &&
                    gas > 0 &&
                    Number.isFinite(generation)
                        ? generation / gas * 100
                        : null;

                const usefulLthw =
                    Number.isFinite(lthw)
                        ? lthw + (recovered ?? 0)
                        : null;

                const thermal =
                    Number.isFinite(gas) &&
                    gas > 0 &&
                    Number.isFinite(usefulLthw) &&
                    (!supportsSteam || Number.isFinite(steam))
                        ? (
                            usefulLthw +
                            (supportsSteam ? steam : 0)
                        ) / gas * 100
                        : null;

                efficiencyProfile.electrical.push(electrical);
                efficiencyProfile.thermal.push(thermal);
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

                    boiler1LthwKW: boiler1LthwArrayKW,
                    boiler2LthwKW: boiler2LthwArrayKW,
                    boiler3LthwKW: boiler3LthwArrayKW,

                    outsideAirTemperature: outsideAirTemperatureArray,
                },
                steamProfile,
                temperatureProfile,
                heatPumpProfile,
                batteryProfile,
                efficiencyProfile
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
            chpLthw: '#a834ec',
            chpLthwToDAC: '#fc133a',

            chpSteam: '#774f2a',
            combiSteam: '#a74d04',

            boiler1Steam: '#ff6803',
            boiler2Steam: '#f8923f',
            boiler3Steam: '#ffaf63',
            firedBoilerSteam: '#ecca05',

            boiler1Lthw: '#f838a2',
            boiler2Lthw: '#f06a92',
            boiler3Lthw: '#faa3c0',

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

    const fullWidthMcrPlugin = {
        id: 'fullWidthMcr',

        afterDatasetsDraw(chart) {
            const mcrDataset = chart.data.datasets.find(
                dataset => dataset.isMcrReference
            );

            if (!mcrDataset || mcrDataset.hidden) return;

            const mcrValue = mcrDataset.data?.[0];

            if (!Number.isFinite(mcrValue)) return;

            const yScale = chart.scales.y;
            if (!yScale) return;

            const y = yScale.getPixelForValue(mcrValue);
            const { left, right, top, bottom } = chart.chartArea;

            if (y < top || y > bottom) return;

            const ctx = chart.ctx;

            ctx.save();
            ctx.beginPath();
            ctx.strokeStyle = '#f8fafc';
            ctx.lineWidth = 4;
            ctx.setLineDash([6, 4]);
            ctx.moveTo(left, y);
            ctx.lineTo(right, y);
            ctx.stroke();
            ctx.restore();
        },

        afterEvent(chart, args) {
            const event = args.event;

            if (event.type !== 'mousemove') return;

            const datasetIndex = chart.data.datasets.findIndex(
                dataset => dataset.isMcrReference
            );

            if (
                datasetIndex === -1 ||
                !chart.isDatasetVisible(datasetIndex)
            ) {
                return;
            }

            const dataset = chart.data.datasets[datasetIndex];
            const mcrValue = dataset.data?.[0];

            if (!Number.isFinite(mcrValue)) return;

            const y = chart.scales.y.getPixelForValue(mcrValue);
            const { left, right } = chart.chartArea;

            if (
                event.x < left ||
                event.x > right ||
                Math.abs(event.y - y) > 8
            ) {
                return;
            }

            const points = chart.getDatasetMeta(datasetIndex).data;

            if (!points.length) return;

            let nearestIndex = 0;
            let nearestDistance = Infinity;

            points.forEach((point, index) => {
                const distance = Math.abs(point.x - event.x);

                if (distance < nearestDistance) {
                    nearestDistance = distance;
                    nearestIndex = index;
                }
            });

            chart.tooltip.setActiveElements(
                [{ datasetIndex, index: nearestIndex }],
                { x: event.x, y: event.y }
            );

            args.changed = true;
        }
    };

    const mcrKW =
        getSiteConfig(site.name)
            ?.calculationFactors
            ?.chpRatedElectricalOutputKW;

    const showMcr =
        Number.isFinite(mcrKW) &&
        mcrKW > 0;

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

        if (showMcr) {
            elecDatasets.push({
                label: profileUnit === 'kWh'
                    ? 'CHP MCR Equivalent'
                    : 'CHP MCR',
                isMcrReference: true,
                data: labels.map(() =>
                    profileUnit === 'kWh'
                        ? mcrKW * 24
                        : mcrKW
                ),
                type: 'line',
                borderColor: '#ffffff',
                backgroundColor: 'transparent',
                borderWidth: 0,
                borderDash: [6, 4],
                pointRadius: 0,
                pointHoverRadius: 0,
                tension: 0,
                fill: false,
                spanGaps: false,
                order: -1
            });
        }
        const electricalAxisMin =
            getPaddedAxisMinimum(
                cd.electricalProfile.exportKW || []
            );

        dbElecProfileChart = new Chart(elecCtx, {
            type: 'bar',
            plugins: [fullWidthMcrPlugin],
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

            // CHP MCR reference
            if (showMcr) {
                generationDatasets.push({
                    label: profileUnit === 'kWh'
                        ? 'CHP MCR Equivalent'
                        : 'CHP MCR',
                    isMcrReference: true,
                    data: labels.map(() =>
                        profileUnit === 'kWh'
                            ? mcrKW * 24
                            : mcrKW
                    ),
                    type: 'line',
                    borderColor: '#ffffff',
                    backgroundColor: 'transparent',
                    borderWidth: 0,
                    borderDash: [6, 4],
                    pointRadius: 0,
                    pointHoverRadius: 0,
                    tension: 0,
                    fill: false,
                    spanGaps: false,
                    order: -1
                });
            }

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

                    pointRadius: linePointRadius,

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
                        plugins: [fullWidthMcrPlugin],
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
            'rgba(4, 71, 19, 0.8)',
            'rgba(4, 110, 13, 0.8)',
            'rgba(7, 161, 53, 0.8)',
            'rgba(0, 255, 85, 0.8)',
            'rgba(148, 255, 153, 0.8)',
            'rgba(191, 247, 186, 0.8)',
            'rgb(255, 255, 255)'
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
        } else {
            renderNoDataCharts(
                ['dbSolarProfileChart'],
                site
            );
        }
    } else if (solarCtx) {
        renderNoDataCharts(
            ['dbSolarProfileChart'],
            site
        );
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
        const hasInvalidStateOfCharge =
            cd.batteryProfile.stateOfChargeValues
                .some(isInvalidBoundedPercentage);

        if (hasInvalidStateOfCharge) {
            const batteryCard = batteryCtx.closest('.card');

            const title = batteryCard?.querySelector(
                '.site-profile-chart-title'
            );

            if (title) {
                const headingRow = document.createElement('div');
                headingRow.className = 'site-profile-chart-heading-row';

                const warning = document.createElement('span');
                warning.className = 'invalid-percentage-warning';
                warning.textContent =
                warning.textContent = '* State of Charge outside the valid 0–100% range. Check source readings.';

                title.parentNode.insertBefore(headingRow, title);
                headingRow.appendChild(title);
                headingRow.appendChild(warning);
            }
        }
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
                backgroundColor: '#96d38a',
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
                borderColor: '#7e701a',
                backgroundColor: 'transparent',
                pointRadius: 3,
                pointHoverRadius: 5,
                pointBackgroundColor: context =>
                    isInvalidBoundedPercentage(
                        context.dataset.data[context.dataIndex]
                    )
                        ? '#f87171'
                        : context.dataset.borderColor,
                pointBorderColor: context =>
                context.dataset.borderColor,

            pointBorderWidth: context =>
                isInvalidBoundedPercentage(
                    context.dataset.data[context.dataIndex]
                )
                    ? 3
                    : linePointBorderWidth(context),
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
                                position: 'right',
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
                                position: 'left',
                                min: 0,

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

    // Chart 6: Electrical and Thermal Efficiency
    const efficiencyCtx =
        document.getElementById('dbEfficiencyChart');

    if (efficiencyCtx && cd?.efficiencyProfile) {

        const hasInvalidEfficiency = [
        ...cd.efficiencyProfile.electrical,
        ...cd.efficiencyProfile.thermal
    ].some(isInvalidBoundedPercentage);

    const efficiencyCard =
        efficiencyCtx.closest('.card');

    if (efficiencyCard && hasInvalidEfficiency) {
        const title = efficiencyCard.querySelector(
            '.site-profile-chart-title'
        );

        if (title) {
            const warning = document.createElement('span');

            warning.className = 'invalid-percentage-warning';
            warning.textContent =
                '* Calculated percentage exceeds 100%. Check source readings.';

            const headingRow = document.createElement('div');
                headingRow.className = 'site-profile-chart-heading-row';

                title.parentNode.insertBefore(headingRow, title);
                headingRow.appendChild(title);
                headingRow.appendChild(warning);
                        }
    }
            
        const efficiencyDatasets = [
            {
                label: 'Electrical Efficiency',
                data: cd.efficiencyProfile.electrical,
                borderColor: '#8facfc',
                backgroundColor: 'transparent',
                borderWidth: 2,
                pointRadius: linePointRadius,
                pointBorderWidth: linePointBorderWidth,
                pointHoverRadius: 5,
                pointBackgroundColor: context =>
                    isInvalidBoundedPercentage(
                        context.dataset.data[context.dataIndex]
                    )
                        ? '#f87171'
                        : context.dataset.borderColor,
                pointBorderColor: context =>
                    context.dataset.borderColor,

                pointBorderWidth: context =>
                    isInvalidBoundedPercentage(
                        context.dataset.data[context.dataIndex]
                    )
                        ? 3
                        : linePointBorderWidth(context),
                tension: 0.3,
                fill: false,
                spanGaps: false
            },
            {
                label: 'Thermal Efficiency',
                data: cd.efficiencyProfile.thermal,
                borderColor: '#a102e0',
                backgroundColor: 'transparent',
                borderWidth: 2,
                pointRadius: linePointRadius,
                pointBorderWidth: linePointBorderWidth,
                pointHoverRadius: 5,
                pointBackgroundColor: context =>
                    isInvalidBoundedPercentage(
                        context.dataset.data[context.dataIndex]
                    )
                        ? '#f87171'
                        : context.dataset.borderColor,
                pointBorderColor: context =>
                    context.dataset.borderColor,

                pointBorderWidth: context =>
                    isInvalidBoundedPercentage(
                        context.dataset.data[context.dataIndex]
                    )
                        ? 3
                        : linePointBorderWidth(context),
                                tension: 0.3,
                                fill: false,
                                spanGaps: false
                            }
        ].filter(dataset =>
            dataset.data.some(Number.isFinite)
        );

        if (efficiencyDatasets.length > 0) {
            dbEfficiencyChart = new Chart(efficiencyCtx, {
                type: 'line',
                data: {
                    labels,
                    datasets: efficiencyDatasets
                },
                options: {
                    ...chartDefaults,
                    scales: {
                        ...chartDefaults.scales,
                        y: {
                            ...chartDefaults.scales.y,
                            beginAtZero: true,
                            title: {
                                ...chartAxisTitleStyle,
                                display: true,
                                text: 'Efficiency (%)'
                            }
                        }
                    }
                }
            });

            registerChart(
                'dbEfficiencyChart',
                dbEfficiencyChart,
                'Electrical and Thermal Efficiency (%)'
            );
        } else {
            renderNoDataCharts(
                ['dbEfficiencyChart'],
                site
            );
        }
    }

    // Chart 7: Thermal Profile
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

        [
            ['boiler1LthwKW', 'Boiler 1 LTHW', 'boiler1Lthw'],
            ['boiler2LthwKW', 'Boiler 2 LTHW', 'boiler2Lthw'],
            ['boiler3LthwKW', 'Boiler 3 LTHW', 'boiler3Lthw']
        ].forEach(([field, label, colour]) => {
            if (hasValues(cd.thermalProfile[field])) {
                thermalDatasets.push({
                    label,
                    data: cd.thermalProfile[field],
                    backgroundColor: thermalColours[colour]
                });
            }
        });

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

        if (thermalDatasets.length === 0) {
            renderNoDataCharts(
                ['dbThermalProfileChart'],
                site
            );
        } else {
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
    }}

    // Chart 8: Steam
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

    // Chart 9: Heat Pump Profile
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

                type: 'bar',

                backgroundColor:
                    thermalColours[series.key] ||
                    '#94a3b8',

                borderWidth: 0,
                stack: 'heatPump',
                yAxisID: 'y',
                order: 2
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
                        series.key.startsWith('ashp')
                            ? '#ff3c00'
                            : series.key === 'wshp'
                                ? '#ff9100'
                                : '#ffee00',

                    backgroundColor:
                        'transparent',

                    pointRadius: linePointRadius,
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
                    type: 'bar',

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
                                stacked: true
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
                                ticks: {
                                    ...chartDefaults.scales.y.ticks,
                                    color: '#a59881d5'
                                },
                                grid: {
                                    drawOnChartArea: false
                                },

                                title: {
                                    ...chartAxisTitleStyle,
                                    display: true,
                                    text: 'COP',
                                    color: '#a5977f'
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

    // Chart 10: Return and Flow Temperatures
    const temperatureCtx =
        document.getElementById('dbTemperatureChart');

    if (temperatureCtx) {
        const temperatureColours = [
            '#56aadb',
            '#f59e0b',
            '#a78bfa',
            '#14d13d',
            '#b30101',
            '#facc15',
            '#004ead',
            '#f472b6',
            '#019c82'
        ];

        const temperatureDatasets =
            (cd.temperatureProfile || [])
                .filter(series =>
                    Array.isArray(series.values) &&
                    series.values.some(Number.isFinite)
                )
                .map((series, index) => ({
                    label: series.label,
                    data: series.values,
                    type: 'line',
                    borderColor:
                        temperatureColours[
                            index % temperatureColours.length
                        ],
                    backgroundColor: 'transparent',
                    borderWidth: 2,
                    pointRadius: linePointRadius,
                    pointHoverRadius: 5,
                    tension: 0.3,
                    fill: false,
                    spanGaps: false
                }));

        if (temperatureDatasets.length > 0) {
            dbTemperatureChart = new Chart(
                temperatureCtx,
                {
                    type: 'line',
                    data: {
                        labels,
                        datasets: temperatureDatasets
                    },
                    options: {
                        ...chartDefaults,
                        scales: {
                            ...chartDefaults.scales,
                            y: {
                                ...chartDefaults.scales.y,
                                title: {
                                    ...chartAxisTitleStyle,
                                    display: true,
                                    text: 'Temperature (°C)'
                                }
                            }
                        }
                    }
                }
            );

            registerChart(
                'dbTemperatureChart',
                dbTemperatureChart,
                'Return and Flow Temperatures (°C)'
            );
        } else {
            renderNoDataCharts(
                ['dbTemperatureChart'],
                site
            );
        }
    }

    // Chart 11: LTHW Utilisation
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

        const hasActualLthw =
            lthwDatasets[0].data.some(value =>
                Number.isFinite(value)
            );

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
                pointRadius: linePointRadius,
                tension: 0.3,
                fill: false,
                order: 0
            });
        }

        if (!hasActualLthw && !hasModelledValues) {
            renderNoDataCharts(
                ['dbLthwChart'],
                site
            );
        } else {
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
    }}

    // Chart 12: LTHW Utilised vs Rejected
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

        periodRows.forEach(row => {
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

    return sumAvailableValues([
        generation,
        demandSide
    ]);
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
        ...(getSiteConfig(site.name)
            ?.supportingData
            ?.financialReporting
            ?.duosApplicable !== false
            ? [
                calculateActualGuaranteedChpDuosSaving(
                    site,
                    tariffGetter
                )
            ]
            : [])
    ];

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

    return sumAvailableValues([
        energySavings,
        demandSideSavings
    ]);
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

    const sumMetric = getter =>
        sumAvailableValues(
            filteredData.map(getter)
        );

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

    // 6. Actual Tariff Savings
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
    const endTime = get24HourEndTime()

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
    if (!tbody) return;

    tbody.replaceChildren();

    const priorityBadge = document.getElementById('priorityBadge');
    if (priorityBadge) {
        priorityBadge.style.display = 'none';
    }

    const sortColumns = [
        'name',
        'actual',
        'exp',
        'varPct',
        'carbon',
        'actualCarbon',
        'contractualCost',
        'actualCost'
    ];

    sortColumns.forEach(id => {
        const el = document.getElementById(`sort-${id}`);
        if (el) {
            el.innerHTML = '&nbsp;';
            el.style.opacity = '0.2';
        }
    });

    // The old status score is no longer used.
    if (!sortColumns.includes(state.sortCol)) {
        state.sortCol = 'name';
        state.sortDir = 'asc';
    }

    const currentIndicator = document.getElementById(
        `sort-${state.sortCol}`
    );

    if (currentIndicator) {
        currentIndicator.textContent =
            state.sortDir === 'asc' ? '↑' : '↓';
        currentIndicator.style.opacity = '1';
    }

    const formatNumber = (value, decimals = 1) =>
        Number.isFinite(value)
            ? value.toLocaleString('en-GB', {
                minimumFractionDigits: decimals,
                maximumFractionDigits: decimals
            })
            : 'Data unavailable';

    const formatCurrency = value =>
        Number.isFinite(value)
            ? `${value < 0 ? '-' : ''}£${Math.abs(value).toLocaleString(
                'en-GB',
                {
                    maximumFractionDigits: 0
                }
            )}`
            : 'Data unavailable';

    const sitePerformance = state.data.map(site => {
        const rows = getFilteredRows(site.hourly || []);

        const actual = sumAvailableValues(
            rows.map(row =>
                Number.isFinite(row.actualGas) &&
                Number.isFinite(row.actualElec)
                    ? row.actualGas + row.actualElec
                    : null
            )
        );

        const expectedGas = sumAvailableValues(
            rows.map(row => row.expectedGas)
        );

        const expectedElec = sumAvailableValues(
            rows.map(row => row.expectedElec)
        );

        const exp =
            Number.isFinite(expectedGas) &&
            Number.isFinite(expectedElec)
                ? expectedGas + expectedElec
                : null;

        const varPct =
            Number.isFinite(actual) &&
            Number.isFinite(exp) &&
            exp !== 0
                ? ((actual - exp) / exp) * 100
                : null;

        const carbon =
            calculateNetCarbonSaving(site)?.actual ?? null;

        const actualCarbon =
            calculateActualNetCarbonSaving(site)?.actual ?? null;

        const contractualCost =
            calculateOverallContractualSavings(site);

        const actualCost =
            calculateOverallActualTariffSavings(site);

        return {
            name: site.name,
            actual,
            exp,
            varPct,
            carbon,
            actualCarbon,
            contractualCost,
            actualCost
        };
    });

    // Missing values always sort to the bottom.
    sitePerformance.sort((a, b) => {
        let valA = a[state.sortCol];
        let valB = b[state.sortCol];

        const missingA =
            valA === null || valA === undefined;
        const missingB =
            valB === null || valB === undefined;

        if (missingA && missingB) return 0;
        if (missingA) return 1;
        if (missingB) return -1;

        if (typeof valA === 'string') {
            return state.sortDir === 'asc'
                ? valA.localeCompare(valB, 'en-GB')
                : valB.localeCompare(valA, 'en-GB');
        }

        return state.sortDir === 'asc'
            ? valA - valB
            : valB - valA;
    });

    sitePerformance.forEach(site => {
        const row = document.createElement('tr');

        if (
            state.viewMode === 'site' &&
            state.selectedSite === site.name
        ) {
            row.classList.add('league-row-selected');
        }

        const values = [
            site.name,
            formatNumber(site.actual),
            formatNumber(site.exp),
            Number.isFinite(site.varPct)
                ? `${site.varPct > 0 ? '+' : ''}${formatNumber(site.varPct)}%`
                : 'Data unavailable',
            formatNumber(site.carbon),
            formatNumber(site.actualCarbon),
            formatCurrency(site.contractualCost),
            formatCurrency(site.actualCost),
            site.status ?? 'Data unavailable'
        ];

        values.forEach((value, index) => {
            const cell = document.createElement('td');
            cell.textContent = value;

            if (index > 0 && value === 'Data unavailable') {
                cell.classList.add('text-muted');
            }

            row.appendChild(cell);
        });

        row.classList.add('clickable-row');
        row.style.cursor = 'pointer';

        row.addEventListener('click', async () => {
            state.selectedSite = site.name;
            state.viewMode = 'site';

            const select = document.getElementById('siteSelect');
            if (select) {
                select.value = site.name;
            }

            showDashboardPage('site');

            await loadSiteCSV(site.name, {
                exposeRawData: true
            });

            if (state.selectedSite !== site.name) return;

            updateDashboard();
            saveState();

            window.scrollTo({
                top: 0,
                behavior: 'smooth'
            });
        });

        tbody.appendChild(row);
    });

    const tableNote = document.getElementById(
        'tableForecastNote'
    );

    if (tableNote) {
        tableNote.remove();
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

let timeRangeUpdating = false;

function setTimeRangeBusy(isBusy) {
    timeRangeUpdating = isBusy;

    const indicator =
        document.getElementById('timeRangeUpdating');

    if (indicator) {
        indicator.hidden = !isBusy;
    }

    document.querySelectorAll('.time-range-btn')
        .forEach(button => {
            button.disabled = isBusy;
        });
}

let comparisonLoadingTimer = null;

function showComparisonLoading(mode = 'compare') {
    clearTimeout(comparisonLoadingTimer);

    comparisonLoadingTimer = setTimeout(() => {
        let overlay = document.getElementById(
            'comparisonLoadingScreen'
        );

        if (!overlay) {
            overlay = document.createElement('div');
            overlay.id = 'comparisonLoadingScreen';

            overlay.innerHTML = `
                <div>
                    <h1>${mode === 'compare' ? 'Updating Comparison...' : 'Updating Site Report...'}</h1>
                    <p>Loading site data and updating reports. Please wait.</p>
                </div>
            `;

            document.body.appendChild(overlay);
        }

        overlay.style.display = 'flex';
    }, 1000);
}

function hideComparisonLoading() {
    clearTimeout(comparisonLoadingTimer);
    comparisonLoadingTimer = null;

    document.getElementById(
        'comparisonLoadingScreen'
    )?.remove();
}

async function setTimeRange(range) {
    if (timeRangeUpdating) return;
        setTimeRangeBusy(true);

    const isComparisonUpdate =
    state.viewMode === 'compare' ||
    state.viewMode === 'site';

    if (isComparisonUpdate) {
        showComparisonLoading(state.viewMode);

        // Allow the browser to display the message
        // before the expensive calculations begin.
        await new Promise(resolve =>
            requestAnimationFrame(() =>
                requestAnimationFrame(resolve)
            )
        );
    }
    try {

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

    const sitesToReload =
        state.viewMode === 'compare'
            ? state.comparisonSites
            : [selectedSite];

    await Promise.all(
        [...new Set(sitesToReload)]
            .filter(siteName =>
                siteName &&
                siteName !== 'all' &&
                isRealDataSite(siteName)
            )
            .map(async siteName => {
                try {
                    await loadSiteCSV(siteName, {
                        exposeRawData:
                            state.viewMode !== 'compare' &&
                            siteName === selectedSite
                    });
                } catch (error) {
                    if (error?.name !== 'AbortError') {
                        console.error(
                            `Could not reload CSV data for ${siteName}:`,
                            error
                        );
                    }
                }
            })
    );

    if (
        state.selectedSite !==
        selectedSite
    ) {
        return;
    }
    if (isComparisonUpdate) {
        // Let the browser process any pending loading
        // indicator before the synchronous chart rendering.
        await new Promise(resolve => setTimeout(resolve, 0));
    }

    updateDashboard();
    saveState();

    } finally {
        if (isComparisonUpdate) {
            hideComparisonLoading();
        }

        setTimeRangeBusy(false);
    }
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
    const siteFinancialResults = selectedSites.map(site => ({
        site,
        contractualSavings: calculateOverallContractualSavings(site),
        actualSavings: calculateOverallActualTariffSavings(site)
    }));

    const contractualAvailable =
        siteFinancialResults.filter(result =>
            Number.isFinite(result.contractualSavings)
        ).length;

    const actualAvailable =
        siteFinancialResults.filter(result =>
            Number.isFinite(result.actualSavings)
        ).length;

    const totalSites =
        selectedSites.length;

    container.replaceChildren();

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
        selectedSites.length > 0
            ? 'block'
            : 'none';

    siteFinancialResults.forEach((result, index) => {
        const { site, contractualSavings, actualSavings } = result;
        const colour = getComparisonSiteColor(site, index);

        const formatCurrency = value => {
            if (
                value === null ||
                value === undefined ||
                !Number.isFinite(Number(value))
            ) {
                return 'Data unavailable';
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

        const template =
            document.getElementById(
                'comparisonFinancialCardTemplate'
            );

        const fragment =
            template.content.cloneNode(true);

        const title =
            fragment.querySelector(
                '.comparison-financial-title'
            );

        const marker =
            fragment.querySelector(
                '.comparison-financial-marker'
            );

        const siteName =
            fragment.querySelector(
                '.comparison-financial-site-name'
            );

        const contractualValue =
            fragment.querySelector(
                '.comparison-contractual-value'
            );

        const actualValue =
            fragment.querySelector(
                '.comparison-actual-value'
            );

        title.style.color =
            colour;

        marker.style.background =
            colour;

        siteName.textContent =
            site.name;

        contractualValue.textContent =
            formatCurrency(
                contractualSavings
            );

        contractualValue.style.color =
            valueColour(
                contractualSavings
            );

        actualValue.textContent =
            formatCurrency(
                actualSavings
            );

        actualValue.style.color =
            valueColour(
                actualSavings
            );

        container.appendChild(
            fragment
        );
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

    section.style.display =
        selectedSites.length > 0
            ? 'block'
            : 'none';

    head.replaceChildren();
    body.replaceChildren();

    if (selectedSites.length === 0) {
        return;
    }

    const headerRow = document.createElement('tr');

    const metricHeading = document.createElement('th');

    metricHeading.textContent = 'KPI Metric';

    metricHeading.className = 'comparison-kpi-heading';

    headerRow.appendChild(metricHeading);

    selectedSites.forEach((site, index) => {
        const siteHeading = document.createElement('th');
        const colour = getComparisonSiteColor(site, index);

        siteHeading.textContent = site.name;

        siteHeading.className = 'comparison-kpi-site-heading';

        siteHeading.style.color = colour;

        headerRow.appendChild(siteHeading);
    });

    head.appendChild(headerRow);

    const formatNumber = (value, decimals = 1) => {
        if (
            value === null ||
            value === undefined ||
            !Number.isFinite(Number(value))
        ) {
            return 'Data unavailable';
        }

        return Number(value).toFixed(decimals);
    };

    const formatPercentage = value => {
        if (
            value === null ||
            value === undefined ||
            !Number.isFinite(Number(value))
        ) {
            return 'Data unavailable';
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
                    : 'Data unavailable';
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
                    : 'Data unavailable';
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
                    : 'Data unavailable';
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
                    : 'Data unavailable';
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
                    actual === 'Data unavailable' &&
                    forecast === 'Data unavailable'
                ) {
                    return 'Data unavailable';
                }

                return forecast === 'Data unavailable'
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
                    : 'Data unavailable';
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

        labelCell.className = 'comparison-kpi-label';

        row.appendChild(labelCell);

        selectedSites.forEach(site => {
            const valueCell =
                document.createElement('td');

            valueCell.textContent =
                kpi.value(site);

            valueCell.className ='comparison-kpi-value';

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

    totalsButton?.classList.toggle(
        'active',
        state.profileAggregation ===
            'total'
    );

    averagesButton?.classList.toggle(
        'active',
        state.profileAggregation ===
            'average'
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
        comparisonEfficiencyChart,
        comparisonHeatPumpProfileChart,
        comparisonLthwReturnTemperatureChart,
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
    comparisonEfficiencyChart = null;
    comparisonHeatPumpProfileChart = null;
    comparisonSteamOutputChart = null;
    comparisonLthwReturnTemperatureChart = null;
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

    function buildSiteEfficiencySeries(site, efficiencyType) {
        const rows = getFilteredRows(site.hourly || []);

        const rowsByPeriod = new Map();

        rows.forEach(row => {
            const key = telemetryBucketKey(row);

            if (!rowsByPeriod.has(key)) {
                rowsByPeriod.set(key, []);
            }

            rowsByPeriod.get(key).push(row);
        });

        const supportsSteam =
            getSiteConfig(site.name)
                ?.supportingData
                ?.capabilities
                ?.steam !== false;

        return axisKeys.map(key => {
            const periodRows = rowsByPeriod.get(key) || [];

            if (periodRows.length === 0) {
                return null;
            }

            const gas = sumOperationalMetric(
                periodRows,
                'chpGasEnergyKWh'
            );

            if (!Number.isFinite(gas) || gas <= 0) {
                return null;
            }

            if (efficiencyType === 'electrical') {
                const day = sumOperationalMetric(
                    periodRows,
                    'chpGenerationDayKWh'
                );

                const night = sumOperationalMetric(
                    periodRows,
                    'chpGenerationNightKWh'
                );

                if (!Number.isFinite(day) &&
                    !Number.isFinite(night)) {
                    return null;
                }

                return ((day ?? 0) + (night ?? 0)) /
                    gas * 100;
            }

            const lthw = sumOperationalMetric(
                periodRows,
                'chpLthwUtilised'
            );

            const recovered = sumOperationalMetric(
                periodRows,
                'chpExhaustRecoveredLthwKWh'
            );

            const steam = sumOperationalMetric(
                periodRows,
                'chpSteamKWh'
            );

            if (!Number.isFinite(lthw) ||
                (supportsSteam && !Number.isFinite(steam))) {
                return null;
            }

            const usefulHeat =
                lthw +
                (recovered ?? 0) +
                (supportsSteam ? steam : 0);

            return usefulHeat / gas * 100;
        });
    }

    // Electrical and Thermal Efficiency comparison datasets
    const efficiencyComparisonDatasets =
        selectedSites.flatMap((site, index) => {
            const colour = getComparisonSiteColor(site, index);

            return [
                {
                    label: `${site.name} - Electrical Efficiency`,
                    data: buildSiteEfficiencySeries(
                        site,
                        'electrical'
                    ),
                    borderColor: colour,
                    backgroundColor: 'transparent',
                    borderWidth: 2,
                    borderDash: [],
                    pointRadius: linePointRadius,
                    pointHoverRadius: 5,
                    tension: 0.3,
                    fill: false,
                    spanGaps: false
                },
                {
                    label: `${site.name} - Thermal Efficiency`,
                    data: buildSiteEfficiencySeries(
                        site,
                        'thermal'
                    ),
                    borderColor: colour,
                    backgroundColor: 'transparent',
                    borderWidth: 2,
                    borderDash: [5, 5],
                    pointRadius: linePointRadius,
                    pointHoverRadius: 5,
                    tension: 0.3,
                    fill: false,
                    spanGaps: false
                }
            ];
        });
    // Average LTHW return temperature for each site.
    // Uses only valid, non-zero return temperature readings.
    const lthwReturnTemperatureSeries =
        selectedSites.map((site, index) => ({
            site,
            colour: getComparisonSiteColor(site, index),
            values: buildSiteMetricSeries(
                site,
                calculateAverageLthwReturnTemperature,
                'average'
            )
        }));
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

                pointRadius: linePointRadius,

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

                                    return sumAvailableValues(
                                        solarProfile.map(series =>
                                            series?.valueKW
                                        )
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

                            pointRadius: linePointRadius,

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

                            pointRadius: linePointRadius,
                            pointBackgroundColor: context =>
                                isInvalidBoundedPercentage(
                                    context.dataset.data[context.dataIndex]
                                )
                                    ? '#f87171'
                                    : context.dataset.borderColor,
                            pointBorderColor: context =>
                                context.dataset.borderColor,

                            pointBorderWidth: context =>
                                isInvalidBoundedPercentage(
                                    context.dataset.data[context.dataIndex]
                                )
                                    ? 3
                                    : linePointBorderWidth(context),
                        };
                    }
                );

                const hasInvalidStateOfCharge =
                    stateOfChargeDatasets.some(dataset =>
                        dataset.data.some(isInvalidBoundedPercentage)
                    );

                if (bessProfileCard) {
                    const title = bessProfileCard.querySelector(
                        '.metric-label'
                    );

                    if (title) {
                        let headingRow = bessProfileCard.querySelector(
                            '.site-profile-chart-heading-row'
                        );

                        if (!headingRow) {
                            headingRow = document.createElement('div');
                            headingRow.className =
                                'site-profile-chart-heading-row';

                            title.parentNode.insertBefore(headingRow, title);
                            headingRow.appendChild(title);
                        }

                        headingRow.querySelector(
                            '.invalid-percentage-warning'
                        )?.remove();

                        if (hasInvalidStateOfCharge) {
                            const warning = document.createElement('span');

                            warning.className =
                                'invalid-percentage-warning';

                            warning.textContent =
                                '* State of Charge outside the valid 0–100% range. Check source readings.';

                            headingRow.appendChild(warning);
                        }
                    }
                }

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

    // Compare Chart 5: Electrical and Thermal Efficiency Comparison
    const efficiencyComparisonCanvas =
        document.getElementById('comparisonEfficiencyChart');

    if (efficiencyComparisonCanvas) {
        const efficiencyCard =
            efficiencyComparisonCanvas.closest('.card');

        const hasInvalidEfficiency =
            efficiencyComparisonDatasets.some(dataset =>
                dataset.data.some(isInvalidBoundedPercentage)
            );

        if (efficiencyCard) {
            const title = efficiencyCard.querySelector('.metric-label');

            if (title) {
                let headingRow = efficiencyCard.querySelector(
                    '.site-profile-chart-heading-row'
                );

                if (!headingRow) {
                    headingRow = document.createElement('div');
                    headingRow.className =
                        'site-profile-chart-heading-row';

                    title.parentNode.insertBefore(headingRow, title);
                    headingRow.appendChild(title);
                }

                headingRow.querySelector(
                    '.invalid-percentage-warning'
                )?.remove();

                if (hasInvalidEfficiency) {
                    const warning = document.createElement('span');

                    warning.className = 'invalid-percentage-warning';
                    warning.textContent =
                        '* Calculated percentage exceeds 100%. Check source readings.';

                    headingRow.appendChild(warning);
                }
            }
        }
        const plottedEfficiencyDatasets =
            efficiencyComparisonDatasets
                .filter(dataset =>
                    dataset.data.some(Number.isFinite)
                )
                .map(dataset => ({
                    ...dataset,
                    pointBackgroundColor: context =>
                        isInvalidBoundedPercentage(
                            context.dataset.data[context.dataIndex]
                        )
                            ? '#f87171'
                            : context.dataset.borderColor,
                        pointBorderColor: context =>
                            context.dataset.borderColor,

                    pointBorderWidth: context =>
                        isInvalidBoundedPercentage(
                            context.dataset.data[context.dataIndex]
                        )
                            ? 3
                            : linePointBorderWidth(context),
                }));

        const efficiencyCapableSites =
            selectedSites.filter(site =>
                (site.hourly || []).some(row => {
                    const metrics = row.operationalMetrics;

                    return Number.isFinite(
                        metrics?.chpGasEnergyKWh
                    ) && (
                        Number.isFinite(
                            metrics?.chpGenerationDayKWh
                        ) ||
                        Number.isFinite(
                            metrics?.chpGenerationNightKWh
                        ) ||
                        Number.isFinite(
                            metrics?.chpLthwUtilised
                        )
                    );
                })
            );

        const efficiencySitesWithoutData =
            efficiencyCapableSites
                .filter(site =>
                    !plottedEfficiencyDatasets.some(dataset =>
                        dataset.label.startsWith(
                            `${site.name} - `
                        )
                    )
                )
                .map(site => site.name);

        updateComparisonChartDataNote(
            'comparisonEfficiencyChart',
            selectedSites.length,
            efficiencyCapableSites.length,
            efficiencySitesWithoutData
        );

        if (plottedEfficiencyDatasets.length > 0) {
            comparisonEfficiencyChart = new Chart(
                efficiencyComparisonCanvas,
                {
                    type: 'line',
                    data: {
                        labels,
                        datasets: plottedEfficiencyDatasets
                    },
                    options: commonOptions('Efficiency (%)')
                }
            );

            registerChart(
                'comparisonEfficiencyChart',
                comparisonEfficiencyChart,
                'Electrical and Thermal Efficiency',
                null
            );
        } else {
            renderComparisonChartEmptyState(
                'comparisonEfficiencyChart',
                selectedSites.length,
                efficiencyCapableSites.length,
                efficiencySitesWithoutData
            );
        }
    }


    // Compare Chart 6: Combined Heat Pump Output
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

                            pointRadius: linePointRadius,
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

    // Compare Chart 7: Steam Output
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

                                    return sumAvailableValues(
                                        steamProfile
                                            .filter(series =>
                                                series?.key !== 'chpSteam'
                                            )
                                            .map(series =>
                                                series?.valueKW
                                            )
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

                        pointRadius: linePointRadius,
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

                        pointRadius: linePointRadius,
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

    // Compare Chart 8: Average LTHW Return Temperature
    const lthwReturnCanvas =
        document.getElementById(
            'comparisonLthwReturnTemperatureChart'
        );

    if (lthwReturnCanvas) {
        const lthwReturnDatasets =
            lthwReturnTemperatureSeries
                .map(({ site, colour, values }) => ({
                    label: site.name,
                    data: values,
                    borderColor: colour,
                    backgroundColor: `${colour}18`,
                    borderWidth: 2,
                    fill: false,
                    tension: 0.3,
                    spanGaps: false,
                    pointRadius: linePointRadius
                }));

        const plottedDatasets =
            lthwReturnDatasets.filter(dataset =>
                dataset.data.some(Number.isFinite)
            );

        const sitesWithoutData =
            lthwReturnDatasets
                .filter(dataset =>
                    !dataset.data.some(Number.isFinite)
                )
                .map(dataset => dataset.label);

        updateComparisonChartDataNote(
            'comparisonLthwReturnTemperatureChart',
            selectedSites.length,
            lthwReturnDatasets.length,
            sitesWithoutData
        );

        if (plottedDatasets.length > 0) {
            comparisonLthwReturnTemperatureChart =
                new Chart(lthwReturnCanvas, {
                    type: 'line',
                    data: {
                        labels,
                        datasets: plottedDatasets
                    },
                    options: commonOptions(
                        'Average LTHW Return Temperature (°C)',
                        {
                            y: {
                                ...commonOptions(
                                    'Average LTHW Return Temperature (°C)'
                                ).scales.y,
                                beginAtZero: false
                            }
                        }
                    )
                });

            comparisonLthwReturnTemperatureChart
                .plottedSiteCount = plottedDatasets.length;

            comparisonLthwReturnTemperatureChart
                .capableSiteCount = lthwReturnDatasets.length;

            comparisonLthwReturnTemperatureChart
                .sitesWithoutData = sitesWithoutData;

            registerChart(
                'comparisonLthwReturnTemperatureChart',
                comparisonLthwReturnTemperatureChart,
                'Average LTHW Return Temperature',
                null
            );
        } else {
            renderComparisonChartEmptyState(
                'comparisonLthwReturnTemperatureChart',
                selectedSites.length,
                lthwReturnDatasets.length,
                sitesWithoutData
            );
        }
    }

    // Compare Chart 9: LTHW Utilised
    const lthwCanvas =
        document.getElementById(
            'comparisonLthwProfileChart'
        );

    if (lthwCanvas) {
        const lthwCard =
            lthwCanvas.closest('.card');

        const getLthwUtilisedKW =
            metrics =>
                Number.isFinite(
                    metrics?.chpLthwUtilisedKW
                )
                    ? metrics.chpLthwUtilisedKW
                    : null;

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

                            pointRadius: linePointRadius,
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

    // Compare Chart 10: LTHW Utilised vs Rejected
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

                        let utilisedKWh = 0;
                        let rejectedKWh = 0;

                        let hasUtilisedData =
                            false;

                        let hasRejectedData =
                            false;

                        periodRows.forEach(row => {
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
    const isHome = pageName === 'home';

    const timeRangeSection = document
        .getElementById('dateStart')
        ?.closest('.nav-section');

    if (timeRangeSection) {
        timeRangeSection.style.display = isHome
            ? 'none'
            : '';
    }

    document.querySelectorAll('.time-range-btn').forEach(button => {
        button.disabled = false;
    });

    ['dateStart', 'dateEnd'].forEach(id => {
        const input = document.getElementById(id);
        if (input) {
            input.disabled = false;
        }
    });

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

        return sumAvailableValues(
            profile.map(item =>
                item?.[valueField]
            )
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
            await loadSiteCSV(siteName, {
                exposeRawData: siteName === state.selectedSite
            });
        } catch (err) {
            console.error(`Failed to load CSV data for ${siteName}:`, err);
        }
    }

    // Populate the raw-data panel only for the site the user is actually viewing.
    const visibleSite = state.selectedSite;
        if (visibleSite === 'all' || !isRealDataSite(visibleSite)) {
        state.rawCSVHeaders = [];
        state.rawCSVRows = [];
    }

    renderRawDataTable();
}

// Cache successfully loaded CSV files by site and filename.
// Reused when switching reporting periods.
const siteCsvCache = new Map();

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
            }
        }
    } catch (e) {
        if (e.name !== 'AbortError') {
            console.info("Directory listing unavailable; using direct CSV requests.");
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
                const cacheKey = `${siteName}:${filename}`;
                if (siteCsvCache.has(cacheKey)) {
                    return {
                        filename,
                        text: siteCsvCache.get(cacheKey)
                    };
                }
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
                        const buffer = await response.arrayBuffer();

                        let text = new TextDecoder('utf-8', {
                            fatal: false
                        }).decode(buffer);

                        if (text.includes('\uFFFD')) {
                            text = new TextDecoder('windows-1252').decode(buffer);
                        }

                        if (!signal.aborted) {
                            siteCsvCache.set(cacheKey, text);
                        }

                        return { filename, text };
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

    const endTime = get24HourEndTime()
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
        th.textContent = h.replace('CGH.', '').replace('CH ', '').replace('NWP ','').replace(/\(.*\)/, '').trim();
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
        // localStorage holds configuration only, never telemetry.
        // Telemetry is re-fetched from each site's configured source.
        const dataToSave = state.data.map(site => {
            const copy = { ...site };
            delete copy.hourly;
            delete copy.metrics;
            return copy;
        });

        localStorage.setItem(STORAGE_KEY, JSON.stringify({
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
            const minimalData =
                state.data.map(s => ({
                    name: s.name
                }));
            localStorage.setItem(STORAGE_KEY, JSON.stringify({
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
        const saved = localStorage.getItem(STORAGE_KEY);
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

            const activeSiteNames =
                new Set(
                    Object.keys(SITES)
                );
            state.data = state.data.filter(s => activeSiteNames.has(s.name));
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
        // Tariff scenario modelling is inactive.
        // Ignore previously saved modelling selections.
        state.liveModel = TARIFF_MODELLING_ENABLED
            ? (parsed.liveModel || false)
            : false;

        state.actualTariffs = TARIFF_MODELLING_ENABLED
            ? (parsed.actualTariffs || false)
            : false;

        if (!TARIFF_MODELLING_ENABLED) {
            state.optParams = null;
        }

        
        // Regenerate telemetry state without restoring legacy metrics.
        state.data.forEach(site => {
            delete site.metrics;

            // Telemetry is never restored from localStorage.
            // It is loaded again from the site's configured source.
            site.hourly = [];
        });
    }
    } catch (e) {
        console.warn("Storage warning: Local storage is corrupt or unavailable. Resetting state.", e);
        try {
            localStorage.removeItem(STORAGE_KEY);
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
                        .replace('NWP ', '')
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
                        .replace('NWP ', '')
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
            card.className = 'explorer-chart-card';
            
            const template = document.getElementById('siteExplorerCardTemplate');
            const fragment = template.content.cloneNode(true);
            const metricSelect = fragment.querySelector('.site-explorer-metric');
            metricSelect.innerHTML = '';
            headers.forEach(header => {
                const option = new Option(
                    header
                        .replace('CGH.', '')
                        .replace(/^CH\s+/, '')
                        .replace('NWP ', '')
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
                        .replace('NWP ', '')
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

    const unitMatch = colName.match(/\(([^()]*)\)\s*$/);

    const yLabel = unitMatch
        ? unitMatch[1].trim()
        : '';

    const cleanColName = colName
        .replace('CGH.', '')
        .replace(/^CH\s+/, '')
        .replace('NWP ', '')
        .replace(/\([^()]*\)\s*$/, '')
        .trim();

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

                            return shouldShowTimeAxisTick(
                                key
                            )
                                ? formatBucketLabel(key)
                                : '';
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
init().catch(error => {
    console.error('Dashboard initialisation failed:', error);

    const loadingScreen =
        document.getElementById('dashboardLoadingScreen');

    if (loadingScreen) {
        loadingScreen.innerHTML = `
            <div>
                <h1>Dashboard could not be loaded.</h1>
                <p>Please refresh the page to try again.</p>
            </div>
        `;
    }
});

function renderDashboardComparisonSection() {

    const container = document.getElementById('excelDashboardSection');
    if (!container) return;

    destroyDashboardCharts();

    container.style.display = 'block';

    const regions = [
        'North East',
        'Midlands/South West',
        'North West',
        'Scotland',
        'London'
    ];

    const regionalDetails = {};

    regions.forEach(region => {
        regionalDetails[region] = [];
    });

    // Build regional reporting from configured sites,
    // independently of whether their data has loaded.

    const reportingEnd = getLastCompletedDate();

    const monthlyStart = new Date(
        reportingEnd.getFullYear(),
        reportingEnd.getMonth(),
        1
    );

    const monthlyEnd = new Date(
        reportingEnd.getFullYear(),
        reportingEnd.getMonth() + 1,
        0
    );

    const monthlyRange = {
        from: toISODateLocal(monthlyStart),
        to: toISODateLocal(monthlyEnd)
    };

    Object.keys(SITES).forEach(siteName => {

        const region = getSiteRegion(siteName);

        if (!region || !regionalDetails[region]) {
            return;
        }

        const site = state.data.find(
            s => s.name === siteName
        );

        let monthly = null;
        let ytd = null;

        if (site?.hourly?.length) {

            const contractYear = getContractYearForDate(
                site,
                reportingEnd
            );

            const ytdRange = contractYear
                ? {
                    from: toISODateLocal(contractYear.start),
                    to: toISODateLocal(reportingEnd)
                }
                : null;

            const calculateVariance = range => {

                if (!range) return null;

                const rows = getFilteredRows(
                    site.hourly,
                    range
                );

                if (!rows.length) return null;

                const generation =
                    calculateTotalEnergyGenerationSavings(
                        site,
                        range
                    );

                const demandSide =
                    calculateTotalDemandSideSavings(
                        site,
                        range
                    );

                const actual = sumAvailableValues([
                    generation?.actual,
                    demandSide?.actual
                ]);

                const forecast = sumAvailableValues([
                    generation?.forecast,
                    demandSide?.forecast
                ]);

                return calculateActualForecastVariance(
                    actual,
                    forecast
                ).variance;
            };

            monthly = calculateVariance(monthlyRange);
            ytd = calculateVariance(ytdRange);
        }

        regionalDetails[region].push({
            site: siteName,
            monthly,
            ytd
        });

    });


    // Calculate regional totals from available site values.
    // Missing values are excluded from arithmetic, but
    // incomplete reporting coverage is retained.

    const regionalSums = {};

    regions.forEach(region => {

        const rows = regionalDetails[region];

        const calculateTotal = (key) => {

            if (!rows.length) {
                return {
                    value: null,
                    incomplete: false
                };
            }

            const available = rows
                .map(row => row[key])
                .filter(value =>
                    typeof value === 'number' &&
                    Number.isFinite(value)
                );

            return {
                value: available.length
                    ? available.reduce((sum, value) => sum + value, 0)
                    : null,

                incomplete: available.length < rows.length
            };
        };

        regionalSums[region] = {
            monthly: calculateTotal('monthly'),
            ytd: calculateTotal('ytd')
        };

    });


    // Add total rows to regional detail tables.

    regions.forEach(region => {

        const totals = regionalSums[region];

        regionalDetails[region].push({
            site: 'Total Variance',
            monthly: totals.monthly.value,
            ytd: totals.ytd.value,
            monthlyIncomplete: totals.monthly.incomplete,
            ytdIncomplete: totals.ytd.incomplete,
            isTotal: true
        });

    });


    // Build portfolio summary.

    const calculatePortfolioTotal = (key) => {

        const totals = regions.map(region => regionalSums[region][key]);

        const available = totals
            .map(total => total.value)
            .filter(value =>
                typeof value === 'number' &&
                Number.isFinite(value)
            );

        return {
            value: available.length
                ? available.reduce((sum, value) => sum + value, 0)
                : null,

            incomplete: totals.some(total => total.incomplete)
        };
    };

    const portfolioMonthly = calculatePortfolioTotal('monthly');
    const portfolioYtd = calculatePortfolioTotal('ytd');

    const regionalData = {

        summary: [

            ...regions.map(region => ({
                region: region === 'Midlands/South West'
                    ? 'Midlands & South West'
                    : region,

                monthly: regionalSums[region].monthly.value,
                ytd: regionalSums[region].ytd.value,

                monthlyIncomplete: regionalSums[region].monthly.incomplete,
                ytdIncomplete: regionalSums[region].ytd.incomplete
            })),

            {
                region: 'Total Variance',
                monthly: portfolioMonthly.value,
                ytd: portfolioYtd.value,
                monthlyIncomplete: portfolioMonthly.incomplete,
                ytdIncomplete: portfolioYtd.incomplete,
                isTotal: true
            }

        ],

        details: regionalDetails
    };


    // Formatting: missing data is not zero.

    const fmtRegCur = (value) => {

        if (
            value === null ||
            value === undefined ||
            !Number.isFinite(value)
        ) {
            return 'Data unavailable';
        }

        const abs = Math.abs(value);
        const sign = value < 0 ? '-' : '';

        return `${sign}£${abs.toLocaleString(undefined, {
            maximumFractionDigits: 0
        })}`;
    };

    const regValColor = (value) =>
        typeof value === 'number' && value < 0
            ? 'var(--danger)'
            : 'var(--text-main)';


    // Render existing regional overview template.

    const overviewTpl = document.getElementById(
        'portfolioRegionalOverviewTemplate'
    );

    const fragment = overviewTpl.content.cloneNode(true);

    const summaryTbody = fragment.querySelector(
        '.regional-summary-tbody'
    );

    const summaryRowTpl = document.getElementById(
        'regionalSummaryRowTemplate'
    );

    regionalData.summary.forEach(row => {
        const rowFragment =
            summaryRowTpl.content.cloneNode(true);

        const tr = rowFragment.querySelector(
            '.regional-summary-row'
        );

        const nameCell = rowFragment.querySelector(
            '.regional-summary-name'
        );

        const monthlyCell = rowFragment.querySelector(
            '.regional-summary-monthly'
        );

        const ytdCell = rowFragment.querySelector(
            '.regional-summary-ytd'
        );

        nameCell.textContent = row.region;

        monthlyCell.textContent = fmtRegCur(
            row.monthly,
            row.monthlyIncomplete
        );

        ytdCell.textContent = fmtRegCur(
            row.ytd,
            row.ytdIncomplete
        );

        if (row.isTotal) {
            tr.classList.add('is-total');
        } else {
            monthlyCell.style.color =
                regValColor(row.monthly);

            ytdCell.style.color =
                regValColor(row.ytd);
        }

        summaryTbody.append(rowFragment);
    });


    // Build regional site breakdown tables.

    const buildSubTableFragment = (regionName, rows) => {

        const subTpl = document.getElementById(
            'regionalSubTableTemplate'
        );

        const subFragment = subTpl.content.cloneNode(true);

        subFragment.querySelector(
            '.regional-subtable-name'
        ).textContent = regionName;

        const tbody = subFragment.querySelector(
            '.regional-subtable-tbody'
        );

        const siteRowTpl = document.getElementById(
            'regionalSiteRowTemplate'
        );

        rows.forEach(row => {
            const rowFragment =
                siteRowTpl.content.cloneNode(true);

            const tr = rowFragment.querySelector(
                '.regional-site-row'
            );

            const nameCell = rowFragment.querySelector(
                '.regional-site-name'
            );

            const monthlyCell = rowFragment.querySelector(
                '.regional-site-monthly'
            );

            const ytdCell = rowFragment.querySelector(
                '.regional-site-ytd'
            );

            nameCell.textContent = row.site;

            monthlyCell.textContent = fmtRegCur(
                row.monthly,
                row.monthlyIncomplete
            );

            ytdCell.textContent = fmtRegCur(
                row.ytd,
                row.ytdIncomplete
            );

            if (row.isTotal) {
                tr.classList.add('is-total');
            } else {
                monthlyCell.style.color =
                    regValColor(row.monthly);

                ytdCell.style.color =
                    regValColor(row.ytd);
            }

            tbody.append(rowFragment);
        });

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
        buildSubTableFragment(
            'Midlands/South West',
            regionalData.details['Midlands/South West']
        ),
        buildSubTableFragment('Scotland', regionalData.details['Scotland'])
    );


    container.replaceChildren(fragment);

    renderRegionalSavingsChart(regionalSums);
}

// --- Tariff Scenario Helpers & Modals ---
function renderRegionalSavingsChart(regionalSums) {
    if (typeof Chart === 'undefined') return;

    const canvas = document.getElementById('regionalSavingsChart');
    if (!canvas) return;

    if (window.regionalSavingsChart instanceof Chart) {
        window.regionalSavingsChart.destroy();
    }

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
                    data: regionKeys.map(region => regionalSums[region].monthly.value),
                    backgroundColor: '#38bdf8',
                    borderRadius: 4,
                    borderWidth: 0
                },
                {
                    label: 'Contractual YTD Variance',
                    data: regionKeys.map(region => regionalSums[region].ytd.value),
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
                            if (value === null) return `${context.dataset.label}: Data unavailable`;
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
    // Pre-populate prices using retained prototype defaults.
    const defaultGas =
        TARIFF_MODELLING_DEFAULTS.gasPricePencePerKWh.toFixed(2);

    const defaultElec =
        TARIFF_MODELLING_DEFAULTS.electricityPricePencePerKWh.toFixed(2);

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
    // Pre-populate prices using retained prototype defaults.
    const defaultGas =
        TARIFF_MODELLING_DEFAULTS.gasPricePencePerKWh.toFixed(2);

    const defaultElecDay =
        TARIFF_MODELLING_DEFAULTS.electricityPricePencePerKWh.toFixed(2);

    const defaultElecNight = (
        TARIFF_MODELLING_DEFAULTS.electricityPricePencePerKWh *
        TARIFF_MODELLING_DEFAULTS.electricityNightFactor
    ).toFixed(2);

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

function getSiteEfficiencies() {
    return {
        eff_elec: 0.36,
        eff_thermal: 0.38,
        eff_boiler: 0.78
    };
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

// tariff modelling: need to look at in future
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
        TARIFF_MODELLING_DEFAULTS.electricityCclPoundsPerKWh;

    const cclGasRate =
        TARIFF_MODELLING_DEFAULTS.gasCclPoundsPerKWh;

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
    if (!TARIFF_MODELLING_ENABLED) {
        const section = document.getElementById(
            'optimizationResultsSection'
        );

        if (section) {
            section.style.display = 'none';
        }

        return;
    }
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

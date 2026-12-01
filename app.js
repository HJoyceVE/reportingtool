<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Energy Performance Dashboard | Vital Energi</title>
    <script>
        window.onerror = function(message, source, lineno, colno, error) {
            const show = () => {
                const errorDiv = document.createElement('div');
                errorDiv.id = 'js-runtime-error-banner';
                errorDiv.style.position = 'fixed';
                errorDiv.style.top = '0';
                errorDiv.style.left = '0';
                errorDiv.style.width = '100%';
                errorDiv.style.backgroundColor = '#ef4444';
                errorDiv.style.color = 'white';
                errorDiv.style.padding = '1.5rem';
                errorDiv.style.zIndex = '999999';
                errorDiv.style.fontFamily = 'monospace';
                errorDiv.style.fontSize = '14px';
                errorDiv.style.lineHeight = '1.5';
                errorDiv.style.boxShadow = '0 10px 15px -3px rgba(0, 0, 0, 0.3)';
                errorDiv.innerHTML = `
                    <div style="max-width: 1200px; margin: 0 auto; display: flex; justify-content: space-between; align-items: flex-start;">
                        <div>
                            <strong style="font-size: 16px;">🚨 JavaScript Runtime Error Detected:</strong><br>
                            <span style="opacity: 0.9;">${message}</span><br>
                            <small style="opacity: 0.7;">Location: ${source}:${lineno}:${colno}</small>
                        </div>
                        <button onclick="try { localStorage.clear(); location.reload(); } catch(e) {}" style="background: white; color: #ef4444; border: none; padding: 0.5rem 1rem; border-radius: 0.25rem; font-weight: bold; cursor: pointer; font-family: sans-serif;">
                            Force Reset & Reload
                        </button>
                    </div>
                `;
                document.body.appendChild(errorDiv);
            };
            if (document.body) {
                show();
            } else {
                document.addEventListener('DOMContentLoaded', show);
            }
            return false;
        };
    </script>
    <link rel="stylesheet" href="style.css">
    <link href="https://fonts.googleapis.com/css2?family=Outfit:wght@300;400;600;700&display=swap" rel="stylesheet">
    <script src="https://cdn.jsdelivr.net/npm/chart.js"></script>
    <script src="https://cdn.jsdelivr.net/npm/jspdf@2.5.2/dist/jspdf.umd.min.js"></script>
    <script src="https://cdnjs.cloudflare.com/ajax/libs/html2canvas/1.4.1/html2canvas.min.js"></script>
    <script src="https://unpkg.com/lucide@latest"></script>
    <script src="https://cdn.jsdelivr.net/npm/xlsx@0.18.5/dist/xlsx.full.min.js"></script>
<style>
        .comparison-page,
        .comparison-section {
            width: 100%;
            min-width: 0;
            box-sizing: border-box;
            border: 1px solid var(--border);
            border-radius: 0.75rem;
            padding: 1.5rem;
            background: rgba(15, 23, 42, 0.3);
        }

        .comparison-page {
            padding: 2rem;
            background: rgba(30, 41, 59, 0.4);
        }

        .comparison-page-header,
        .comparison-section-header,
        .comparison-site-controls,
        .comparison-site-chips,
        .explorer-card-controls {
            display: flex;
            align-items: center;
            gap: 0.75rem;
            flex-wrap: wrap;
        }

        .comparison-page-header,
        .comparison-section-header {
            justify-content: space-between;
            align-items: flex-start;
        }

        .comparison-section {
            margin-top: 1.5rem;
        }

        .comparison-site-controls {
            margin-top: 0.75rem;
            margin-bottom: 1.25rem;
        }

        .comparison-site-chips {
            display: contents;
        }

        .comparison-add-site {
            display: inline-flex;
            align-items: center;
            gap: 0.5rem;
        }

        .comparison-add-site .select-site {
            width: 260px;
            min-width: 260px;
            max-width: 260px;
            height: 40px;
            min-height: 40px;
            margin: 0;
            padding: 0 2.5rem 0 0.85rem;
            box-sizing: border-box;
            flex: 0 0 260px;
            line-height: 40px;
            white-space: nowrap;
        }

        .comparison-add-site .btn {
            height: 40px;
            white-space: nowrap;
        }

        .comparison-site-chip {
            display: inline-flex;
            align-items: center;
            gap: 0.5rem;
            padding: 0.55rem 0.8rem;
            border: 1px solid rgba(129, 140, 248, 0.35);
            border-radius: 999px;
            background: rgba(129, 140, 248, 0.12);
        }

        .comparison-site-chip-remove {
            border: 0;
            background: transparent;
            color: var(--text-muted);
            cursor: pointer;
            font-size: 1rem;
        }

        .comparison-empty-state {
            padding: 1.25rem;
            border: 1px dashed var(--border);
            border-radius: 0.75rem;
            color: var(--text-muted);
            text-align: center;
        }

        .comparison-chart-grid {
            display: grid;
            grid-template-columns: repeat(2, minmax(0, 1fr));
            gap: 1.5rem;
            margin-top: 1.25rem;
        }

        .comparison-kpi-header {
            display: flex;
            align-items: flex-start;
            justify-content: space-between;
            gap: 1rem;
            flex-wrap: wrap;
        }

        .comparison-kpi-copy {
            min-width: 0;
        }

        .comparison-kpi-copy .section-title {
            margin-bottom: 0.35rem;
        }

        .comparison-kpi-copy .text-muted {
            max-width: 720px;
            margin: 0;
            line-height: 1.5;
        }

        .comparison-aggregation-controls {
            display: inline-flex;
            align-items: center;
            gap: 0.35rem;
            padding: 0.25rem;
            border: 1px solid var(--border);
            border-radius: 0.65rem;
            background: rgba(15, 23, 42, 0.45);
            flex: 0 0 auto;
        }

        .comparison-aggregation-controls .btn {
            min-width: 116px;
            height: 36px;
            padding: 0 0.9rem;
            border-radius: 0.45rem;
            font-size: 0.75rem;
            white-space: nowrap;
        }

        .comparison-chart-grid > .card {
            min-width: 0;
            padding: 1.25rem;
        }

        .comparison-chart-grid > .card > .metric-label {
            margin-bottom: 0.9rem;
            color: #cbd5e1;
            font-size: 0.78rem;
            line-height: 1.35;
        }

        .comparison-chart-description {
            margin: 0.25rem 0 0.75rem;
            color: #94a3b8;
            font-size: 0.72rem;
            line-height: 1.35;
        }

        .comparison-chart-medium,
        .explorer-canvas-wrap {
            position: relative;
            width: 100%;
            min-width: 0;
            height: 350px;
        }

        .explorer-card-controls {
            margin-bottom: 1rem;
            flex-wrap: nowrap;
        }

        .explorer-card-controls .select-site {
            height: 40px;
            min-height: 40px;
            margin: 0;
            padding: 0 2.5rem 0 0.85rem;
            box-sizing: border-box;
            line-height: 40px;
            white-space: nowrap;
            font-size: 0.9rem;
        }

        .explorer-card-controls select:first-child {
            flex: 1;
        }

        .explorer-card-controls select:nth-child(2) {
            width: 100px;
        }

        .explorer-remove {
            display: flex;
            width: 38px;
            height: 38px;
            align-items: center;
            justify-content: center;
            padding: 0;
            border: 1px solid rgba(239, 68, 68, 0.2);
            background: rgba(239, 68, 68, 0.1);
            color: #ef4444;
        }

        .supporting-data-list {
            display: grid;
            gap: 0.75rem;
            margin-top: 1.25rem;
        }

        .supporting-data-item {
            display: grid;
            grid-template-columns:
                minmax(0, 1fr)
                minmax(150px, 170px)
                118px;
            align-items: center;
            gap: 1rem;
            min-height: 82px;
            padding: 1.15rem 1.25rem;
            border: 1px solid var(--border);
            border-radius: 0.75rem;
            background:
                linear-gradient(
                    135deg,
                    rgba(30, 41, 59, 0.5),
                    rgba(15, 23, 42, 0.3)
                );
        }

        .supporting-data-copy {
            min-width: 0;
        }

        .supporting-data-title {
            margin: 0;
            color: var(--text-main);
            font-size: 0.95rem;
            font-weight: 700;
        }

        .supporting-data-description {
            max-width: 560px;
            margin: 0.35rem 0 0;
            color: var(--text-muted);
            font-size: 0.75rem;
            line-height: 1.45;
        }

        .supporting-data-status {
            display: inline-flex;
            width: 100%;
            min-height: 34px;
            align-items: center;
            justify-content: center;
            box-sizing: border-box;
            padding: 0.45rem 0.7rem;
            border-radius: 0.45rem;
            font-size: 0.72rem;
            font-weight: 700;
            line-height: 1.2;
            text-align: center;
        }

        .supporting-data-status.loaded {
            border: 1px solid rgba(52, 211, 153, 0.25);
            background: rgba(52, 211, 153, 0.16);
            color: #34d399;
        }

        .supporting-data-status.pending {
            border: 1px solid rgba(251, 191, 36, 0.25);
            background: rgba(251, 191, 36, 0.14);
            color: #fbbf24;
        }

        .supporting-data-action {
            width: 118px;
            min-height: 40px;
            justify-content: center;
            margin: 0;
        }

        #siteListContainer {
            display: grid;
            gap: 0.75rem;
            margin-top: 1.5rem;
        }

        .manage-site-item {
        flex-direction: column;
        align-items: stretch;
        padding: 1rem 1.25rem;
        border: 1px solid var(--border);
        border-radius: 0.75rem;
        background: rgba(30, 41, 59, 0.3);
        }

        .manage-site-header {
            display: flex;
            width: 100%;
            align-items: center;
            justify-content: space-between;
            gap: 1rem;
        }

        .manage-site-actions {
            display: flex;
            align-items: center;
        }

        .manage-site-name {
            display: block;
            color: var(--text-main);
            font-weight: 700;
        }

        .supporting-data-note {
            display: flex;
            align-items: flex-start;
            gap: 0.6rem;
            margin: 1rem 0 0;
            padding: 0.85rem 1rem;
            border: 1px solid rgba(129, 140, 248, 0.18);
            border-radius: 0.65rem;
            background: rgba(129, 140, 248, 0.06);
            color: var(--text-muted);
            font-size: 0.75rem;
            line-height: 1.5;
        }

        .supporting-data-note i {
            width: 16px;
            height: 16px;
            flex: 0 0 auto;
            margin-top: 0.1rem;
            color: #818cf8;
        }

        @media (max-width: 800px) {
            .supporting-data-item {
                grid-template-columns: 1fr auto;
            }

            .supporting-data-copy {
                grid-column: 1 / -1;
            }

            .supporting-data-status {
                width: auto;
                min-width: 150px;
            }
        }

        @media (max-width: 520px) {
            .supporting-data-item {
                grid-template-columns: 1fr;
            }

            .supporting-data-status,
            .supporting-data-action {
                width: 100%;
            }
        }

        @media (max-width: 1100px) {
            .comparison-chart-grid {
                grid-template-columns: 1fr;
            }
        }

        @media (max-width: 720px) {
            .comparison-kpi-header {
                display: block;
            }

            .comparison-aggregation-controls {
                display: flex !important;
                width: 100%;
                margin-top: 1rem;
            }

            .comparison-aggregation-controls .btn {
                min-width: 0;
                flex: 1;
            }
        }

    </style>


    <style id="cefLoadingStateTemplateStyles">
        .cef-loading-state {
            padding: 2rem;
            text-align: center;
        }
    </style>


    <style id="rawDataEmptyRowTemplateStyles">
        .raw-data-empty-cell {
    padding: 2rem;
    color: var(--text-muted);
    text-align: left;
    }

    #csvHeader th {
        border-bottom: 1px solid var(--border);
    }
    </style>


    <style id="chartNoDataStateTemplateStyles">
        .no-data-state {
            display: flex;
            cursor: default;
            height: 100%;
            align-items: center;
            justify-content: center;
            padding: 1rem;
            border: 1px dashed var(--border);
            border-radius: 0.5rem;
            color: var(--text-muted);
            font-size: 0.85rem;
            text-align: center;
        }
    </style>


    <style id="testModeBannerTemplateStyles">
        #testModeBanner {
            position: fixed;
            top: 0;
            right: 0;
            left: 0;
            z-index: 9999;
            padding: 0.35rem;
            background: #fbbf24;
            color: #1e293b;
            font-size: 0.85rem;
            font-weight: 700;
            text-align: center;
        }
    </style>

    <style id="dashboardSettingsSectionTemplateStyles">
        .dashboard-settings-section-title {
            margin-bottom: 1rem;
            padding-bottom: 0.5rem;
            border-bottom: 1px solid var(--border);
            color: var(--primary);
            font-size: 0.85rem;
            letter-spacing: 0.05em;
            text-transform: uppercase;
        }
        .dashboard-settings-section-items {
            display: flex;
            flex-direction: column;
            gap: 0.5rem;
        }
    </style>


    <style id="dashboardSettingsRowTemplateStyles">
        .dashboard-settings-row {
            display: flex;
            align-items: center;
            gap: 1rem;
            padding: 0.75rem;
            border: 1px solid var(--border);
            border-radius: 0.4rem;
            background: rgba(255, 255, 255, 0.03);
        }
        .dashboard-settings-row-main {
            display: flex;
            flex: 1;
            align-items: center;
            gap: 0.75rem;
        }
        .dashboard-settings-visible {
            width: 16px;
            height: 16px;
            cursor: pointer;
        }
        .dashboard-settings-label {
            font-size: 0.85rem;
        }
        .dashboard-settings-row-actions {
            display: flex;
            gap: 0.25rem;
        }
        .dashboard-settings-move {
            padding: 0.25rem;
            border: 0;
            background: none;
        }
        .dashboard-settings-move i {
            width: 16px;
            height: 16px;
        }
    </style>


    <style id="deepDiveStateTemplateStyles">
        .deep-dive-loading-state {
            padding: 2rem;
            text-align: center;
        }
        .deep-dive-empty-state {
            padding: 3rem;
            color: var(--text-muted);
            text-align: center;
        }
        .deep-dive-empty-state i {
            width: 48px;
            height: 48px;
            margin-bottom: 1rem;
            opacity: 0.5;
        }
    </style>


    <style id="optimizationEmptyRowTemplateStyles">
        .optimization-empty-cell {
            padding: 1.5rem;
            color: var(--text-muted);
            text-align: center;
        }
    </style>

</head>
<body>
    <aside class="sidebar">
        <div class="logo-container">
            <div class="logo-icon-wrapper">
                <i data-lucide="activity" class="pink-icon"></i>
                <div class="flashing-dots">
                    <span class="dot"></span>
                    <span class="dot"></span>
                    <span class="dot"></span>
                </div>
            </div>
            <h2 class="logo-text">Vital Checker</h2>
        </div>

        <nav>
        <div class="nav-section">
            <button
                id="dashboardHomeBtn"
                class="btn btn-outline"
                type="button"
                onclick="openDashboardHome()"
                style="width: 100%; display: flex; align-items: center; justify-content: center; gap: 0.5rem;"
            >
                <i data-lucide="house" style="width: 16px; height: 16px;"></i>
                Dashboard Home
            </button>

            <div style="margin-top: 2rem;">
                <p
                    class="metric-label"
                    style="color: #34d399; margin-bottom: 0.5rem;"
                >
                    SELECT A SITE
                </p>

                <select
                    id="siteSelect"
                    class="select-site"
                    style="margin-top: 0; border-color: rgba(52, 211, 153, 0.3);"
                >
                    <option value="" disabled>Select a site</option>
                    <!-- Sites will be populated by JS -->
                </select>

                <button
                    id="compareSitesBtn"
                    class="btn btn-outline"
                    type="button"
                    onclick="openCompareSites()"
                    style="width: 100%; margin-top: 0.75rem; display: flex; align-items: center; justify-content: center; gap: 0.5rem;"
                >
                    <i data-lucide="git-compare-arrows" style="width: 16px; height: 16px;"></i>
                    Compare Sites
                </button>
            </div>
        </div>


            <div class="nav-section" style="margin-top: 3.5rem;">
                <p class="metric-label">TIME RANGE</p>
                <div style="display: flex; flex-direction: column; gap: 0.5rem; margin-top: 0.5rem;">
                    <button class="btn btn-outline time-range-btn" id="timeBtn-24h" onclick="setTimeRange('24h')">Yesterday</button>
                    <button class="btn btn-outline time-range-btn" id="timeBtn-month" onclick="setTimeRange('month')">Last 30 Days</button>
                    <button class="btn btn-outline time-range-btn" id="timeBtn-year" onclick="setTimeRange('year')">Current Financial Year</button>
                    <p
                        class="metric-label"
                        style="margin-top: 0.75rem; margin-bottom: 0;"
                    >
                        CUSTOM TIME RANGE
                    </p>

                    <input
                        type="date"
                        id="dateStart"
                        class="select-site"
                        style="margin-top: 0;"
                        onchange="updateDashboard()"
                    >

                    <input
                        type="date"
                        id="dateEnd"
                        class="select-site"
                        onchange="updateDashboard()"
                    >
                </div>
            </div>

            <div class="nav-section" style="margin-top: 3.5rem;">
                <p class="metric-label" style="color: #fbbf24;">TARIFF SCENARIO MODELLING</p>
                <div style="display: flex; flex-direction: column; gap: 1rem; margin-top: 1rem;">
                    <label style="display: flex; align-items: center; gap: 0.5rem; cursor: pointer; color: var(--text-main);">
                        <input type="radio" name="tariffScenario" id="liveModelToggle" style="accent-color: #fbbf24;"> Fixed Rate Tariff
                    </label>
                    <label style="display: flex; align-items: center; gap: 0.5rem; cursor: pointer; color: var(--text-main);">
                        <input type="radio" name="tariffScenario" id="actualTariffToggle" style="accent-color: #fbbf24;"> Day/Night Variable Tariff
                    </label>
                </div>
            </div>
            <div class="nav-section" style="margin-top: 3.5rem;">
                <p class="metric-label" style="color: #a78bfa;">DATA MANAGEMENT</p>
                <button class="btn btn-manage" style="width: 100%; margin-top: 0.5rem; background: linear-gradient(135deg, #6366f1 0%, #4f46e5 100%); border: none; box-shadow: 0 4px 12px rgba(99, 102, 241, 0.2);" onclick="openManageModal()">
                    <i data-lucide="settings" style="width: 14px; vertical-align: middle;"></i> Manage Dashboard Data
                </button>
            </div>
        </nav>

        <div class="sidebar-footer">
            <button
                id="generatePdfButton"
                type="button"
                class="btn"
                style="width: 100%; background: linear-gradient(135deg, #10b981 0%, #059669 100%); border: none; box-shadow: 0 4px 12px rgba(16, 185, 129, 0.3);"
                onclick="exportPDF()"
            >
                <i
                    data-lucide="download"
                    style="width: 16px; display: inline; vertical-align: middle;"
                ></i>
                <span id="generatePdfButtonText">
                    Generate PDF Report
                </span>
            </button>
        </div>
    </aside>

    <main class="main-content">
        <header class="header">
            <div>
                <h1 id="currentSiteTitle"></h1>
                <p class="text-muted" id="dateRangeSubtitle"></p>
            </div>
            <div style="display: flex; gap: 1rem;">
                <button id="extractDataButton" class="btn btn-outline" onclick="extractData()">
                    <i data-lucide="file-text"></i> Export Selected Period Data
                </button>
            </div>
        </header>

        <div id="compareSitesPage" style="display: none;">
            <section class="comparison-page">
                <div class="comparison-page-header">
                    <div><h1 class="section-title">Compare Sites</h1><p class="text-muted">Add the specific sites you want to compare.</p></div>
                    <button type="button" class="btn btn-outline" onclick="exitComparisonMode()">Back to Site Dashboard</button>
                </div>
                <p class="metric-label">SELECTED SITES</p>
                <div class="comparison-site-controls">
                    <div id="comparisonSiteChips" class="comparison-site-chips"></div>
                    <div class="comparison-add-site">
                        <select id="comparisonSiteSelect" class="select-site">
                            <option value="">Choose another site</option>
                        </select>
                        <button type="button" class="btn btn-primary" onclick="addSelectedComparisonSite()">Add Site</button>
                    </div>
                </div>
                <div id="comparisonEmptyState" class="comparison-empty-state">Add at least one more site to begin comparison.</div>
                <div id="comparisonContent" style="display:none;">
                    <section
                        id="comparisonFinancialSummarySection"
                        class="comparison-section"
                    >
                        <h2 class="section-title">Financial Summary Comparison</h2>

                        <p class="text-muted">
                            Monthly and year-to-date savings variance for the selected sites.
                        </p>

                        <div
                            id="comparisonFinancialSummaryCards"
                            style="
                                display: grid;
                                grid-template-columns:
                                    repeat(auto-fit, minmax(320px, 1fr));
                                gap: 1.5rem;
                                margin-top: 1.25rem;
                            "
                        ></div>
                    </section>
                    <section
                        id="comparisonKpiSummarySection"
                        class="comparison-section"
                    >
                        <h2 class="section-title">
                            Key Operational KPI Comparison
                        </h2>

                        <p class="text-muted">
                            Operational summary metrics for the selected sites.
                        </p>

                        <div
                            class="table-container"
                            style="margin-top: 1.25rem; overflow-x: auto;"
                        >
                            <table
                                id="comparisonKpiSummaryTable"
                                style="
                                    width: 100%;
                                    min-width: 700px;
                                    border-collapse: collapse;
                                "
                            >
                                <thead id="comparisonKpiSummaryHead"></thead>
                                <tbody id="comparisonKpiSummaryBody"></tbody>
                            </table>
                        </div>
                    </section>
                    <section id="comparisonKpiChartsSection" class="comparison-section">
                        <div class="comparison-kpi-header">
                            <div class="comparison-kpi-copy">
                                <h2 class="section-title">Detailed KPI Comparison</h2>
                                <p class="text-muted">Compare the same operational metrics across the selected sites.</p>
                            </div>
                            <div id="comparisonAggregationControls" class="comparison-aggregation-controls">
                                <button type="button" id="comparisonTotalsButton" class="btn" onclick="setComparisonAggregation('total')">Daily Totals</button>
                                <button type="button" id="comparisonAveragesButton" class="btn" onclick="setComparisonAggregation('average')">Daily Averages</button>
                            </div>
                        </div>
                        <div class="comparison-chart-grid">
                            <div class="card"><p class="metric-label">CHP Generated Electricity</p><div class="comparison-chart-medium"><canvas id="comparisonElectricalProfileChart"></canvas></div></div>
                            <div class="card">
                                <p class="metric-label">
                                    CHP Run Time
                                </p>
                                <div class="comparison-chart-medium">
                                    <canvas
                                        id="comparisonChpRunTimeChart"
                                    ></canvas>
                                </div>
                            </div>
                            <div class="card">
                                <p class="metric-label">
                                    Solar Generation
                                </p>

                                <div class="comparison-chart-medium">
                                    <canvas
                                        id="comparisonSolarGenerationChart"
                                    ></canvas>
                                </div>
                            </div>
                            <div class="card">
                                <p class="metric-label">
                                    BESS State of Charge
                                </p>
                                <div class="comparison-chart-medium">
                                    <canvas
                                        id="comparisonBessProfileChart"
                                    ></canvas>
                                </div>
                            </div>
                            <div class="card">
                                <p class="metric-label">
                                    Heat Pump Output
                                </p>

                                <div class="comparison-chart-medium">
                                    <canvas
                                        id="comparisonHeatPumpProfileChart"
                                    ></canvas>
                                </div>
                            </div>
                            <div class="card"><p class="metric-label">Steam Output Comparison</p><div class="comparison-chart-medium"><canvas id="comparisonSteamOutputChart"></canvas></div></div>
                            <div class="card"><p class="metric-label">LTHW Utilised Comparison</p><div class="comparison-chart-medium"><canvas id="comparisonLthwProfileChart"></canvas></div></div>
                        
                        <div class="card">
                            <p class="metric-label">
                                LTHW Utilised vs Rejected
                            </p>
                            <p class="comparison-chart-description">
                                Bright = LTHW utilised • Muted = LTHW rejected / to DAC
                            </p>

                            <div class="comparison-chart-medium">
                                <canvas
                                    id="comparisonLthwSplitChart"
                                ></canvas>
                            </div>
                        </div>
                    </div>
                    </section>
                </div>
            </section>
        </div>

        <div id="standardDashboardPage">

        <!-- Metric Summary -->
        <div class="card-grid">
            <div class="card animate-fade" style="cursor: pointer; transition: transform 0.2s; border: 1px solid var(--border);" onclick="openDeepDive('energy')" onmouseover="this.style.transform='translateY(-4px)'" onmouseout="this.style.transform='translateY(0)'">
                <p class="metric-label">Total Energy Consumption</p>
                <div class="metric-value" id="totalEnergyValue">0 MWh</div>
                <div class="metric-diff" id="energyDiff">
                    <span class="diff-down">-2.4%</span> vs Expected
                </div>
            </div>
            <div class="card animate-fade" style="animation-delay: 0.1s; cursor: pointer; transition: transform 0.2s; border: 1px solid var(--border);" onclick="openDeepDive('carbon')" onmouseover="this.style.transform='translateY(-4px)'" onmouseout="this.style.transform='translateY(0)'">
                <p class="metric-label">Carbon Emissions</p>
                <div class="metric-value" id="totalCarbonValue">0 tCO2e</div>
                <div class="metric-diff" id="carbonDiff">
                    <span class="diff-up">+1.2%</span> vs Expected
                </div>
            </div>
            <div class="card animate-fade" style="animation-delay: 0.2s; cursor: pointer; transition: transform 0.2s; border: 1px solid var(--border);" onclick="openDeepDive('financial')" onmouseover="this.style.transform='translateY(-4px)'" onmouseout="this.style.transform='translateY(0)'">
                <p class="metric-label">Financial Cost</p>
                <div class="metric-value" id="totalCostValue">£0</div>
                <div class="metric-diff" id="costDiff">
                    <span class="diff-down">-£4.2k</span> vs Budget
                </div>
            </div>
            <div class="card animate-fade" style="animation-delay: 0.3s; cursor: pointer; transition: transform 0.2s; border: 1px solid var(--border);" onclick="openDeepDive('deductions')" onmouseover="this.style.transform='translateY(-4px)'" onmouseout="this.style.transform='translateY(0)'">
                <p class="metric-label">Availability Deductions</p>
                <div class="metric-value" id="deductionsValue">£0</div>
                <div class="metric-diff" style="color: var(--danger);">Points: <span id="deductionPoints">0</span></div>
            </div>
            <div class="card animate-fade" style="animation-delay: 0.4s; cursor: pointer; transition: transform 0.2s; border: 1px solid var(--border);" onclick="openDeepDive('savings')" onmouseover="this.style.transform='translateY(-4px)'" onmouseout="this.style.transform='translateY(0)'">
                <p class="metric-label">Avoided Costs (Savings)</p>
                <div class="metric-value" id="avoidedCostsValue">£0</div>
                <div class="metric-diff" style="color: var(--success);">Net Gain</div>
            </div>
            <div class="card animate-fade" style="animation-delay: 0.5s; cursor: pointer; transition: transform 0.2s; border: 1px solid var(--border);" onclick="openDeepDive('potential')" onmouseover="this.style.transform='translateY(-4px)'" onmouseout="this.style.transform='translateY(0)'">
                <p class="metric-label">Potential Savings</p>
                <div class="metric-value" id="savingsValue">£0</div>
                <div class="metric-diff">From Flat Rate Tariff Model</div>
            </div>
        </div>

        <!-- Model Results Section -->
        <div id="optimizationResultsSection" style="display: none; margin-bottom: 3rem; background: rgba(15, 23, 42, 0.5); border: 1px solid rgba(251, 191, 36, 0.3); border-radius: 1rem; padding: 2rem; backdrop-filter: blur(12px); box-shadow: 0 8px 32px rgba(0, 0, 0, 0.4);">
            <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 1.5rem; flex-wrap: wrap; gap: 1rem;">
                <div>
                    <h2 class="section-title" style="margin-bottom: 0.25rem; color: #fbbf24; display: flex; align-items: center; gap: 0.5rem;">
                        <i data-lucide="zap" style="color: #fbbf24; width: 22px; height: 22px;"></i>
                        <span id="optimizationResultsTitle">Tariff Model Results</span>
                    </h2>
                    <p style="color: var(--text-muted); font-size: 0.85rem;" id="optimizationResultsSubtitle">Comparing actual energy operations with the modelled tariff scenario.</p>
                </div>
                <button class="btn btn-outline" style="border-color: rgba(239, 68, 68, 0.4); color: #ef4444;" onclick="resetOptimization()">
                    <i data-lucide="x" style="width: 14px; margin-right: 0.35rem; vertical-align: middle;"></i> Clear Model
                </button>
            </div>

            <!-- Summary KPI Grid -->
            <div class="card-grid" style="grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); margin-bottom: 2rem; gap: 1rem;">
                <div class="card" style="background: rgba(30, 41, 59, 0.3); border-color: rgba(255,255,255,0.05);">
                    <p class="metric-label">Actual Cost (Tariff Baseline)</p>
                    <div class="metric-value" id="optActualCost" style="font-size: 1.8rem; color: white;">£0</div>
                </div>
                <div class="card" style="background: rgba(30, 41, 59, 0.3); border-color: rgba(255,255,255,0.05);">
                    <p class="metric-label">Modelled Cost</p>
                    <div class="metric-value" id="optOptimizedCost" style="font-size: 1.8rem; color: #34d399;">£0</div>
                </div>
                <div class="card" style="background: rgba(251, 191, 36, 0.05); border-color: rgba(251, 191, 36, 0.3);">
                    <p class="metric-label" style="color: #fbbf24;">Potential Savings</p>
                    <div class="metric-value" id="optSavings" style="font-size: 1.8rem; color: #fbbf24; font-weight: 800;">£0</div>
                </div>
            </div>

            <!-- Graph and Table Row -->
            <div style="display: grid; grid-template-columns: 1fr; gap: 2rem;">
                <div class="card" style="background: rgba(30, 41, 59, 0.2); border-color: rgba(255,255,255,0.05); padding: 1.5rem;">
                    <p class="metric-label" style="margin-bottom: 1rem;">Daily Cost Savings Profile</p>
                    <div style="height: 320px; position: relative;">
                        <canvas id="optimizationChart"></canvas>
                    </div>
                </div>
                
                <div class="card" style="background: rgba(30, 41, 59, 0.2); border-color: rgba(255,255,255,0.05); padding: 1.5rem;">
                    <p class="metric-label" style="margin-bottom: 1rem;">Daily Model Breakdown</p>
                    <div class="table-container" style="max-height: 350px; overflow-y: auto;">
                        <table style="width: 100%; border-collapse: collapse; text-align: left;">
                            <thead>
                                <tr style="border-bottom: 1px solid var(--border);">
                                    <th style="padding: 0.75rem; color: var(--text-main);">Date</th>
                                    <th style="padding: 0.75rem; color: var(--text-main); text-align: right;">Actual Gas (MWh)</th>
                                    <th style="padding: 0.75rem; color: var(--text-main); text-align: right;">Actual Electricity (MWh)</th>
                                    <th style="padding: 0.75rem; color: var(--text-main); text-align: right;">Modelled Gas (MWh)</th>
                                    <th style="padding: 0.75rem; color: var(--text-main); text-align: right;">Modelled Electricity (MWh)</th>
                                    <th style="padding: 0.75rem; color: var(--text-main); text-align: right;">Baseline Cost</th>
                                    <th style="padding: 0.75rem; color: var(--text-main); text-align: right;">Modelled Cost</th>
                                    <th style="padding: 0.75rem; color: var(--text-main); text-align: right; color: #fbbf24;">Additional Savings</th>
                                </tr>
                            </thead>
                            <tbody id="optimizationTableBody">
                                <!-- Populated dynamically -->
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>
        </div>

        <div id="financialSummaryContainer" style="display: none; margin-bottom: 2rem;">
            <!-- Financial metrics injected here -->
        </div>

        <section
            id="siteProfileChartsSection"
            style="display: none; margin-bottom: 2rem;"
        >
            <h2 class="section-title">
                Site Performance Profiles
            </h2>

            <div
                id="siteProfileChartsGrid"
                style="
                    display: grid;
                    grid-template-columns: repeat(auto-fit, minmax(min(100%, 520px), 1fr));
                    gap: 1.5rem;
                "
            ></div>
        </section>

        <!-- Excel Financial Dashboard (per-site, dynamically populated) -->
        <div id="excelDashboardSection" style="display: none; margin-bottom: 2rem; background: rgba(30, 41, 59, 0.4); border: 1px solid var(--border); border-radius: 1rem; padding: 2rem; backdrop-filter: blur(12px);">
            <!-- Populated dynamically by renderDashboardSection() -->
        </div>

        <!-- Dynamic Data Explorer -->
        <div id="explorerSection" style="margin-top: 3rem; margin-bottom: 4rem; background: var(--bg-card); padding: 1.5rem; border-radius: 1rem; border: 1px solid var(--border);">
            <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 0.5rem; flex-wrap: wrap; gap: 1rem;">
                <h2 class="section-title" style="margin-bottom: 0; display: flex; align-items: center; gap: 0.75rem; flex-wrap: wrap;">
                    <span>Dynamic Data Explorer</span>
                    <span id="explorerSiteBadge" style="font-size: 0.8rem; font-weight: normal; background: rgba(129, 140, 248, 0.15); border: 1px solid rgba(129, 140, 248, 0.3); color: #a5b4fc; padding: 0.25rem 0.75rem; border-radius: 2rem; display: inline-flex; align-items: center; gap: 0.35rem; vertical-align: middle;">
                        <i data-lucide="map-pin" style="width: 12px; height: 12px; color: #a5b4fc;"></i>
                        <span id="explorerSiteName">Selected Site</span>
                    </span>
                </h2>
                <button class="btn btn-primary" style="height: 38px; padding: 0 1.5rem; font-size: 0.9rem;" onclick="addExplorerChart()">
                    <i data-lucide="plus" style="width: 16px; margin-right: 0.5rem; vertical-align: middle;"></i> Add Graph
                </button>
            </div>
            
            <p id="explorerExplanation" style="color: var(--text-muted); font-size: 0.875rem; margin-top: 0.5rem; margin-bottom: 1.5rem; line-height: 1.6; max-width: 90%;">
                Create custom graphs from the telemetry fields available in the selected site’s CSV data. Use this section to inspect site-specific measurements beyond the standard dashboard charts. 
                Time ranges of a week and under show raw half-hourly data, while longer reporting periods show daily average values. Daily totals are not available because the CSV fields represent different types of measurements and cannot all be meaningfully summed.
            </p>
            
            <div id="explorerChartsContainer" style="display: grid; grid-template-columns: repeat(auto-fit, minmax(min(100%, 600px), 1fr)); gap: 1.5rem;">
                <!-- Chart Cards injected by JS -->
            </div>

            <div id="explorerEmptyState" style="display: none; padding: 4rem; text-align: center; color: var(--text-muted); flex-direction: column; gap: 1rem;">
                <i data-lucide="bar-chart-3" style="width: 48px; height: 48px; opacity: 0.3; margin: 0 auto;"></i>
                <p>No graphs added yet. Click "+ Add Graph" to begin exploring technical data.</p>
            </div>
        </div>

        <!-- CEF Contract Guarantee & Savings Tracker -->
        <div id="cefTrackerSection" style="margin-top: 3rem; margin-bottom: 2rem;">
            <!-- Rendered dynamically by app.js depending on select mode -->
        </div>

        <!-- League Table / Site Breakdown -->
        <div id="leagueTableSection">
            <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 1.5rem;">
                <h2 class="section-title">Site League Table & Performance</h2>
                <div class="badge badge-warning" id="priorityBadge" style="cursor: pointer; transition: all 0.2s;" onclick="toggleHighPriorityFilter()">High Priority: 3 Sites</div>
            </div>
            <div class="table-container">
                <table id="performanceTable">
                    <thead>
                        <tr>
                            <th onclick="handleSort('name')" style="cursor:pointer; position: relative; padding-right: 25px;">Site Name <span id="sort-name" class="sort-indicator"></span></th>
                            <th onclick="handleSort('actual')" style="cursor:pointer; position: relative; padding-right: 25px;">Actual (MWh) <span id="sort-actual" class="sort-indicator"></span></th>
                            <th onclick="handleSort('exp')" style="cursor:pointer; position: relative; padding-right: 25px;">Forecast (MWh) <span id="sort-exp" class="sort-indicator"></span></th>
                            <th onclick="handleSort('varPct')" style="cursor:pointer; position: relative; padding-right: 25px;">Var % <span id="sort-varPct" class="sort-indicator"></span></th>
                            <th onclick="handleSort('carbon')" style="cursor:pointer; position: relative; padding-right: 25px;">Carbon (t) <span id="sort-carbon" class="sort-indicator"></span></th>
                            <th onclick="handleSort('contractualCost')" style="cursor:pointer; position: relative; padding-right: 25px;">Contractual Cost <span id="sort-contractualCost" class="sort-indicator"></span></th>
                            <th onclick="handleSort('actualCost')" style="cursor:pointer; position: relative; padding-right: 25px;">Actual Cost <span id="sort-actualCost" class="sort-indicator"></span></th>
                            <th onclick="handleSort('excusing')" style="cursor:pointer; position: relative; padding-right: 25px;" data-tooltip="Cumulative Year-to-Date (YTD) contractual savings guarantee relief parsed from summary reports.">Excusing Causes (YTD) <span id="sort-excusing" class="sort-indicator"></span></th>
                            <th onclick="handleSort('statusScore')" style="cursor:pointer; position: relative; padding-right: 25px;">Status <span id="sort-statusScore" class="sort-indicator"></span></th>
                        </tr>
                    </thead>
                    <tbody id="tableBody">
                        <!-- Populated by JS -->
                    </tbody>
                </table>
            </div>
        </div>
        
        <!-- Raw Data Section -->
        <div id="rawDataSection" style="margin-top: 3rem;">
            <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 1.5rem;">
                <h2 class="section-title">Detailed Interval Data (CSV)</h2>
                <button class="btn btn-outline" onclick="toggleRawData()">
                    <span id="toggleText">Show Raw Data</span>
                </button>
            </div>
            <div id="rawDataContainer" class="table-container" style="display: none; max-height: 600px; overflow: auto; width: 100%;">
                <table id="csvDataTable" style="width: 100%; min-width: 2500px; border-collapse: collapse;">
                    <thead id="csvHeader">
                        <!-- Populated by JS -->
                    </thead>
                    <tbody id="csvBody">
                        <!-- Populated by JS -->
                    </tbody>
                </table>
            </div>
        </div>

        <!-- Report Comments (Hidden until PDF generation or active view) -->
        <div id="commentSection" style="margin-top: 3rem; background: var(--bg-card); padding: 1.5rem; border-radius: 1rem; border: 1px solid var(--border);">
            <h3 style="margin-bottom: 1rem;">Report Comments</h3>
            <textarea
                id="userComments"
                placeholder="Enter notes or analysis for this report..."
                style="width: 100%; background: rgba(0,0,0,0.2); border: 1px solid var(--border); border-radius: 0.5rem; padding: 1rem; color: white; min-height: 100px;"
            ></textarea>
        </div>

        <!-- Closes standardDashboardPage -->
        </div>

        </main>

    <!-- Management Modal -->
    <div id="manageModal" class="modal">
        <div class="modal-content">
            <div class="modal-header">
                <h2>Manage Dashboard Data</h2>
                <button class="close-btn" onclick="closeManageModal()">&times;</button>
            </div>
            <div class="modal-body">
                <div class="manage-section">
                    <h3>Configured Sites</h3>

                    <p class="text-muted">
                        Review the telemetry sources currently available to the
                        dashboard. Simulated sites are included for demonstration
                        purposes.
                    </p>

                    <div id="siteListContainer">
                        <!-- Populated dynamically -->
                    </div>
                </div>

                <div
                    class="manage-section"
                    style="
                        margin-top: 2rem;
                        padding-top: 2rem;
                        border-top: 1px solid var(--border);
                    "
                >
                    <h3>Supporting Dashboard Data</h3>

                    <p class="text-muted">
                        Manage commercial, contractual and modelling inputs that are
                        not available from the operational telemetry CSV files.
                    </p>

                    <div class="supporting-data-list">
                        <div class="supporting-data-item">
                            <div class="supporting-data-copy">
                                <p class="supporting-data-title">
                                    CEF Contract Data
                                </p>

                                <p class="supporting-data-description">
                                    Contract guarantees, savings, availability and
                                    excusing-cause information.
                                </p>
                            </div>

                            <span class="supporting-data-status loaded">
                                Demonstration data loaded
                            </span>

                            <button
                                type="button"
                                class="btn btn-outline supporting-data-action"
                                disabled
                                title="Import format and storage method are still to be confirmed."
                            >
                                Replace Data
                            </button>
                        </div>

                        <div class="supporting-data-item">
                            <div class="supporting-data-copy">
                                <p class="supporting-data-title">
                                    Forecast &amp; Modelling Data
                                </p>

                                <p class="supporting-data-description">
                                    Forecast profiles, tariffs and other assumptions
                                    required for dashboard modelling.
                                </p>
                            </div>

                            <span class="supporting-data-status pending">
                                Format to be confirmed
                            </span>

                            <button
                                type="button"
                                class="btn btn-outline supporting-data-action"
                                disabled
                                title="Import format and storage method are still to be confirmed."
                            >
                                Upload Data
                            </button>
                        </div>

                        <div class="supporting-data-item">
                            <div class="supporting-data-copy">
                                <p class="supporting-data-title">
                                    Contract-Year Data
                                </p>

                                <p class="supporting-data-description">
                                    Site contract dates used by the Contract Year
                                    reporting-period option.
                                </p>
                            </div>

                            <span class="supporting-data-status loaded">
                                Demonstration data loaded
                            </span>

                            <button
                                type="button"
                                class="btn btn-outline supporting-data-action"
                                disabled
                                title="Import format and storage method are still to be confirmed."
                            >
                                Replace Data
                            </button>
                        </div>
                    </div>

                    <div class="supporting-data-note">
                        <i data-lucide="info"></i>

                        <span>
                            Supporting-data controls are shown for demonstration only.
                            Final file formats, validation rules and storage locations
                            are still to be confirmed.
                        </span>
                    </div>
                 </div>
            </div>
        </div>
    </div>

    <!-- Deep Dive Modal -->
    <div id="deepDiveModal" class="modal">
        <div class="modal-content">
            <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 2rem;">
                <h2 class="section-title" id="deepDiveTitle">Deep Dive</h2>
                <button class="btn btn-outline" onclick="closeDeepDive()">Close</button>
            </div>
            <div id="deepDiveContent">
                <!-- Injected by JS -->
            </div>
        </div>
    </div>
    <!-- Confirm Modal -->
    <div
        id="confirmModal"
        class="modal"
        style="
            z-index: 10001;
            align-items: center;
            justify-content: center;
        "
    >
        <div
            class="modal-content"
            style="
                max-width: 420px;
                padding: 2rem;
                text-align: center;
                border-top: 4px solid var(--danger);
            "
        >
            <i
                data-lucide="triangle-alert"
                style="
                    width: 34px;
                    height: 34px;
                    margin-bottom: 1rem;
                    color: var(--danger);
                "
            ></i>

            <h3
                id="confirmModalTitle"
                style="
                    margin-bottom: 0.75rem;
                    color: white;
                "
            >
                Confirm Action
            </h3>

            <p
                id="confirmModalText"
                style="
                    margin-bottom: 2rem;
                    color: var(--text-muted);
                    font-size: 0.95rem;
                    line-height: 1.5;
                "
            >
                Are you sure?
            </p>

            <div
                style="
                    display: flex;
                    gap: 1rem;
                    justify-content: center;
                "
            >
                <button
                    type="button"
                    class="btn btn-outline"
                    id="confirmModalCancel"
                    style="flex: 1;"
                >
                    Cancel
                </button>

                <button
                    type="button"
                    class="btn"
                    id="confirmModalOk"
                    style="
                        flex: 1;
                        background: var(--danger);
                        border-color: var(--danger);
                    "
                >
                    Remove Site
                </button>
            </div>
        </div>
    </div>

    <!-- Custom Tooltip -->
    <div id="customTooltip" style="position: fixed; display: none; background: rgba(15, 23, 42, 0.95); color: white; padding: 0.8rem 1.2rem; border-radius: 0.5rem; border: 1px solid var(--border); backdrop-filter: blur(12px); z-index: 10000; pointer-events: none; font-size: 0.85rem; max-width: 300px; box-shadow: 0 20px 25px -5px rgba(0, 0, 0, 0.5); line-height: 1.4; font-family: 'Outfit', sans-serif;"></div>

    <script>
        if (window.lucide) {
            lucide.createIcons();
        }
    </script>
    <!-- Zoom Modal -->
    <div id="zoomModal" class="modal">
        <div class="modal-content" style="max-width: 95vw; width: 1400px; height: 85vh; display: flex; flex-direction: column; padding: 2rem;">
            <div class="modal-header" style="margin-bottom: 1rem;">
                <h3 id="zoomModalTitle" style="font-size: 1.5rem;">Chart Detail</h3>
                <span class="close" onclick="closeZoomModal()">&times;</span>
            </div>
            <div style="flex: 1; position: relative; width: 100%;">
                <canvas id="zoomChart"></canvas>
            </div>
        </div>
    </div>
    <!-- Dashboard Customisation Modal -->
    <div id="dashboardSettingsModal" class="modal" style="display: none; z-index: 11000;">
        <div class="modal-content" style="max-width: 800px; width: 90%; max-height: 85vh; display: flex; flex-direction: column; padding: 2rem;">
            <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 1.5rem;">
                <div>
                    <h2 style="font-size: 1.25rem; color: white; margin-bottom: 0.25rem;">Customise Dashboard Display</h2>
                    <p style="font-size: 0.8rem; color: var(--text-muted);">Manage visibility and order of metrics for the current site.</p>
                </div>
                <span class="close" onclick="closeDashboardSettings()">&times;</span>
            </div>

            <div style="flex: 1; overflow-y: auto; padding-right: 1rem; margin-bottom: 1.5rem;">
                <div id="config-sections-container" style="display: grid; grid-template-columns: 1fr; gap: 2.5rem;">
                    <!-- Sections will be generated dynamically by app.js -->
                </div>
            </div>

            <div style="display: flex; justify-content: flex-end; gap: 1rem; border-top: 1px solid var(--border); padding-top: 1.5rem;">
                <button class="btn" style="background: rgba(255,255,255,0.05); border: 1px solid var(--border);" onclick="closeDashboardSettings()">Cancel</button>
                <button class="btn btn-primary" onclick="saveDashboardSettings()">Save Changes</button>
            </div>
        </div>
    </div>

    <!-- Flat Rate Model Modal -->
    <div id="liveModelModal" class="modal" style="z-index: 10002;">
        <div class="modal-content" style="max-width: 500px;">
            <div class="modal-header">
                <h2 style="color: white; margin: 0;">Run Flat Rate Tariff Model</h2>
                <button class="close-btn" onclick="closeLiveModelModal()">&times;</button>
            </div>
            <div class="modal-body">
                <p style="color: var(--text-muted); margin-bottom: 1.5rem; font-size: 0.95rem;">
                    Enter a fixed gas price, electricity import and electricity export price to model the potential cost impact for <strong id="liveModelSiteName" style="color: #fbbf24;">Site</strong>.
                </p>
                <form id="liveModelForm" onsubmit="handleLiveModelSubmit(event)" class="add-form">
                    <div style="display: flex; flex-direction: column; gap: 1rem;">
                        <div>
                            <label style="display: block; margin-bottom: 0.5rem; color: var(--text-main); font-size: 0.9rem;">Electricity Import Price (p/kWh)</label>
                            <input type="number" id="liveModelElecPrice" step="0.01" min="0" placeholder="e.g. 18.0" required style="width: 100%; background: rgba(255, 255, 255, 0.05); border: 1px solid var(--border); color: white; padding: 0.8rem; border-radius: 0.5rem;">
                        </div>
                        <div>
                            <label style="display: block; margin-bottom: 0.5rem; color: var(--text-main); font-size: 0.9rem;">Electricity Export Price (p/kWh)</label>
                            <input type="number" id="liveModelExportPrice" step="0.01" min="0" placeholder="e.g. 5.0" required style="width: 100%; background: rgba(255, 255, 255, 0.05); border: 1px solid var(--border); color: white; padding: 0.8rem; border-radius: 0.5rem;">
                        </div>
                        <div>
                            <label style="display: block; margin-bottom: 0.5rem; color: var(--text-main); font-size: 0.9rem;">Gas Price (p/kWh)</label>
                            <input type="number" id="liveModelGasPrice" step="0.01" min="0" placeholder="e.g. 4.0" required style="width: 100%; background: rgba(255, 255, 255, 0.05); border: 1px solid var(--border); color: white; padding: 0.8rem; border-radius: 0.5rem;">
                        </div>
                    </div>
                    <div style="display: flex; gap: 1rem; margin-top: 1.5rem;">
                        <button type="button" class="btn btn-outline" style="flex: 1;" onclick="closeLiveModelModal()">Cancel</button>
                        <button type="submit" class="btn btn-primary" style="flex: 1; background: #fbbf24; border-color: #fbbf24; color: #1e293b;">Run Model</button>
                    </div>
                </form>
            </div>
        </div>
    </div>

    <!-- Use Day/Night Modal -->
    <div id="actualTariffModal" class="modal" style="z-index: 10002;">
        <div class="modal-content" style="max-width: 600px;">
            <div class="modal-header">
                <h2 style="color: white; margin: 0;">Run Day/Night Variable Tariff Model</h2>
                <button class="close-btn" onclick="closeActualTariffModal()">&times;</button>
            </div>
            <div class="modal-body">
                <p style="color: var(--text-muted); margin-bottom: 1.5rem; font-size: 0.95rem;">
                    Set the time of the day period and enter day/night gas price, electricity import and electricity export price to model the potential cost impact for <strong id="actualTariffSiteName" style="color: #fbbf24;">Site</strong>.
                </p>
                <form id="actualTariffForm" onsubmit="handleActualTariffSubmit(event)" class="add-form">
                    <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 1rem;">
                        <div>
                            <label style="display: block; margin-bottom: 0.5rem; color: var(--text-main); font-size: 0.9rem;">Gas Price (p/kWh)</label>
                            <input type="number" id="actualGasPrice" step="0.01" min="0" placeholder="e.g. 4.0" required style="width: 100%; background: rgba(255, 255, 255, 0.05); border: 1px solid var(--border); color: white; padding: 0.8rem; border-radius: 0.5rem;">
                        </div>
                        <div>
                            <!-- Placeholder to balance grid -->
                        </div>
                        
                        <div>
                            <label style="display: block; margin-bottom: 0.5rem; color: var(--text-main); font-size: 0.9rem;">Day Electricity Import Price (p/kWh)</label>
                            <input type="number" id="actualElecPriceDay" step="0.01" min="0" placeholder="e.g. 18.0" required style="width: 100%; background: rgba(255, 255, 255, 0.05); border: 1px solid var(--border); color: white; padding: 0.8rem; border-radius: 0.5rem;">
                        </div>
                        <div>
                            <label style="display: block; margin-bottom: 0.5rem; color: var(--text-main); font-size: 0.9rem;">Night Electricity Import Price (p/kWh)</label>
                            <input type="number" id="actualElecPriceNight" step="0.01" min="0" placeholder="e.g. 12.0" required style="width: 100%; background: rgba(255, 255, 255, 0.05); border: 1px solid var(--border); color: white; padding: 0.8rem; border-radius: 0.5rem;">
                        </div>

                        <div>
                            <label style="display: block; margin-bottom: 0.5rem; color: var(--text-main); font-size: 0.9rem;">Day Electricity Export Price (p/kWh)</label>
                            <input type="number" id="actualExportPriceDay" step="0.01" min="0" placeholder="e.g. 6.0" required style="width: 100%; background: rgba(255, 255, 255, 0.05); border: 1px solid var(--border); color: white; padding: 0.8rem; border-radius: 0.5rem;">
                        </div>
                        <div>
                            <label style="display: block; margin-bottom: 0.5rem; color: var(--text-main); font-size: 0.9rem;">Night Electricity Export Price (p/kWh)</label>
                            <input type="number" id="actualExportPriceNight" step="0.01" min="0" placeholder="e.g. 4.0" required style="width: 100%; background: rgba(255, 255, 255, 0.05); border: 1px solid var(--border); color: white; padding: 0.8rem; border-radius: 0.5rem;">
                        </div>

                        <div>
                            <label style="display: block; margin-bottom: 0.5rem; color: var(--text-main); font-size: 0.9rem;">Day Period Start</label>
                            <input type="time" id="actualDayStart" value="07:00" required style="width: 100%; background: rgba(255, 255, 255, 0.05); border: 1px solid var(--border); color: white; padding: 0.8rem; border-radius: 0.5rem;">
                        </div>
                        <div>
                            <label style="display: block; margin-bottom: 0.5rem; color: var(--text-main); font-size: 0.9rem;">Day Period End</label>
                            <input type="time" id="actualDayEnd" value="23:00" required style="width: 100%; background: rgba(255, 255, 255, 0.05); border: 1px solid var(--border); color: white; padding: 0.8rem; border-radius: 0.5rem;">
                        </div>
                    </div>
                    <div style="display: flex; gap: 1rem; margin-top: 1.5rem;">
                        <button type="button" class="btn btn-outline" style="flex: 1;" onclick="closeActualTariffModal()">Cancel</button>
                        <button type="submit" class="btn btn-primary" style="flex: 1; background: #fbbf24; border-color: #fbbf24; color: #1e293b;">Run Model</button>
                    </div>
                </form>
            </div>
        </div>
    </div>

    <template id="comparisonSiteChipTemplate"><div class="comparison-site-chip"><span class="comparison-site-chip-name"></span><button type="button" class="comparison-site-chip-remove">&times;</button></div></template>
    <template id="siteExplorerCardTemplate"><div class="explorer-card-controls"><select class="select-site site-explorer-metric"></select><select class="select-site site-explorer-type"><option value="line">Line</option><option value="bar">Bar</option></select><button type="button" class="btn explorer-remove site-explorer-remove" title="Remove graph"><i data-lucide="trash-2"></i></button></div><div class="explorer-canvas-wrap"><canvas></canvas></div></template>
    
    <!-- Reusable configured-site status row -->
    <template id="manageSiteItemTemplate">
        <div class="site-item manage-site-item">
            <div class="manage-site-header">
                <div>
                    <span class="manage-site-name"></span>
                    <p
                        class="text-muted manage-site-source"
                        style="
                            margin: 0.35rem 0 0;
                            font-size: 0.75rem;
                        "
                    ></p>
                </div>

                <div class="manage-site-actions">
                    <button
                        type="button"
                        class="remove-btn manage-site-remove"
                    >
                        Remove
                    </button>
                </div>
            </div>
        </div>
    </template>

    <!-- Fixed CEF loading state -->
    <template id="cefUnavailableStateTemplate">
        <div class="card animate-fade cef-loading-state">
            <p class="text-muted">
                CEF Contract Guarantees &amp; Outages Tracker data is unavailable.
            </p>
        </div>
    </template>

    <!-- Fixed Raw Data empty row -->
    <template id="rawDataEmptyRowTemplate">
        <tr>
            <td class="raw-data-empty-cell" colspan="100">
                No data available for this selection.
            </td>
        </tr>
    </template>

    <!-- Reusable chart no-data message -->
    <template id="chartNoDataStateTemplate">
        <div class="no-data-state"></div>
    </template>

    <!-- Fixed test-mode banner shell -->
    <template id="testModeBannerTemplate">
        <div id="testModeBanner"></div>
    </template>

    <!-- Reusable Dashboard Customisation section shell -->
    <template id="dashboardSettingsSectionTemplate">
        <section class="dashboard-settings-section">
            <h3 class="dashboard-settings-section-title"></h3>
            <div class="dashboard-settings-section-items"></div>
        </section>
    </template>

    <!-- Reusable Dashboard Customisation item row -->
    <template id="dashboardSettingsRowTemplate">
        <div class="dashboard-settings-row">
            <div class="dashboard-settings-row-main">
                <input
                    type="checkbox"
                    class="dashboard-settings-visible"
                    aria-label="Show dashboard item"
                >
                <span class="dashboard-settings-label"></span>
            </div>
            <div class="dashboard-settings-row-actions">
                <button
                    type="button"
                    class="btn dashboard-settings-move dashboard-settings-up"
                    title="Move up"
                    aria-label="Move up"
                >
                    <i data-lucide="chevron-up"></i>
                </button>
                <button
                    type="button"
                    class="btn dashboard-settings-move dashboard-settings-down"
                    title="Move down"
                    aria-label="Move down"
                >
                    <i data-lucide="chevron-down"></i>
                </button>
            </div>
        </div>
    </template>

    <!-- Fixed deep-dive states -->
    <template id="deepDiveLoadingTemplate">
        <div class="deep-dive-loading-state">Loading deep dive data...</div>
    </template>

    <template id="deepDiveNoEnergyDataTemplate">
        <div class="deep-dive-empty-state">
            <i data-lucide="info" aria-hidden="true"></i>
            <p>No hourly energy data available for this site in the selected time range.</p>
        </div>
    </template>


    <!-- Empty state for deep dives that require telemetry calculations -->
    <template id="remainingDeepDiveNoTelemetryTemplate">
        <div class="deep-dive-empty-state">
            <i data-lucide="info" aria-hidden="true"></i>
            <p class="remaining-deep-dive-no-telemetry-message"></p>
        </div>
    </template>


    <!-- Fixed optimisation-table empty row -->
    <template id="optimizationEmptyRowTemplate">
        <tr>
            <td class="optimization-empty-cell" colspan="8">
                No model data for this period.
            </td>
        </tr>
    </template>

<script src="app.js?v=9"></script>
</body>
</html>

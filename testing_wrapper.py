import time
import subprocess
import os
import sys

from selenium import webdriver
from selenium.webdriver.chrome.options import Options
from selenium.webdriver.common.by import By
from selenium.webdriver.support.ui import WebDriverWait
from selenium.webdriver.support import expected_conditions as EC


file_path = (
    r"C:\Users\Hannah.Joyce\OneDrive - Vital Energi Utilities Limited"
    r"\Documents\dashboard_testing"
)

screenshot_path = os.path.join(file_path, "screenshots")
os.makedirs(screenshot_path, exist_ok=True)

# ---- Dashboard mode ----------------------------------------------
# A date string opens the dashboard in test mode "as of" that day.
# None opens it live, using today's date.
TEST_AS_OF = "2026-05-01"
# TEST_AS_OF = None

driver = None
server_process = None


# ============================================================
# HELPERS
# ============================================================

def switch_site(driver, site_name):
    """
    Switch the actual dashboard drop-down and wait for app state
    to confirm that the selected site has changed.
    """
    driver.execute_script(
        """
        const sel = document.getElementById('siteSelect');
        sel.value = arguments[0];
        sel.dispatchEvent(new Event('change'));
        """,
        site_name,
    )

    WebDriverWait(driver, 15).until(
        lambda d: d.execute_script(
            "return state.selectedSite;"
        ) == site_name
    )

    # Give Chart.js/render functions time to complete.
    time.sleep(2.0)


def get_dashboard_snapshot(driver, screenshot_name):
    """
    Read what is ACTUALLY present in the browser after a site switch.

    This looks at:
      - visible headings
      - canvases
      - chartRegistry
      - the real Chart.js instance attached to each canvas
      - dataset labels
      - number of data points
    """

    section = driver.find_element(
        By.ID,
        "excelDashboardSection",
    )

    driver.execute_script(
        "arguments[0].scrollIntoView({block: 'center'});",
        section,
    )

    time.sleep(0.75)

    section.screenshot(
        os.path.join(
            screenshot_path,
            screenshot_name,
        )
    )

    return driver.execute_script(
        """
        const canvasIds = [
            'dbElecProfileChart',
            'dbThermalProfileChart',
            'dbSteamChart',
            'dbLthwChart',
            'dbTempChart',
            'dbMcrChart'
        ];

        const section =
            document.getElementById('excelDashboardSection');

        const headings = Array.from(
            section.querySelectorAll(
                'h3, .metric-label'
            )
        )
        .map(el => el.textContent.trim())
        .filter(Boolean);

        const charts = {};

        for (const id of canvasIds) {

            const canvas =
                document.getElementById(id);

            const registryEntry =
                typeof chartRegistry !== 'undefined'
                    ? chartRegistry[id]
                    : null;

            let chartInstance = null;

            if (
                typeof Chart !== 'undefined' &&
                typeof Chart.getChart === 'function' &&
                canvas
            ) {
                chartInstance =
                    Chart.getChart(canvas);
            }

            let datasets = [];
            let pointCounts = [];

            if (chartInstance) {

                datasets =
                    chartInstance.data.datasets.map(
                        dataset =>
                            dataset.label || ''
                    );

                pointCounts =
                    chartInstance.data.datasets.map(
                        dataset =>
                            Array.isArray(dataset.data)
                                ? dataset.data.length
                                : 0
                    );

            } else if (
                registryEntry &&
                registryEntry.instance &&
                registryEntry.instance.data
            ) {

                datasets =
                    registryEntry.instance.data.datasets.map(
                        dataset =>
                            dataset.label || ''
                    );
            }

            charts[id] = {
                canvasPresent: !!canvas,

                registryPresent:
                    !!registryEntry,

                registryTitle:
                    registryEntry
                        ? registryEntry.title
                        : null,

                registrySite:
                    registryEntry
                        ? registryEntry.siteName || null
                        : null,

                datasetLabels:
                    datasets,

                pointCounts:
                    pointCounts
            };
        }

        return {
            selectedSite:
                typeof state !== 'undefined'
                    ? state.selectedSite
                    : null,

            dashboardDisplay:
                window.getComputedStyle(
                    section
                ).display,

            headings:
                headings,

            charts:
                charts
        };
        """
    )


def print_snapshot(name, snapshot):

    print()
    print("=" * 70)
    print(name)
    print("=" * 70)

    print(
        f"Selected site: "
        f"{snapshot['selectedSite']!r}"
    )

    print(
        f"Dashboard display: "
        f"{snapshot['dashboardDisplay']}"
    )

    print()
    print("Visible dashboard/chart headings:")

    for heading in snapshot["headings"]:
        print(f"  - {heading}")

    print()
    print("Chart.js / chartRegistry state:")

    for chart_id, info in snapshot["charts"].items():

        print()
        print(f"  {chart_id}")

        print(
            f"    Canvas present: "
            f"{info['canvasPresent']}"
        )

        print(
            f"    Registry entry: "
            f"{info['registryPresent']}"
        )

        print(
            f"    Registered site: "
            f"{info['registrySite']!r}"
        )

        print(
            f"    Registered title: "
            f"{info['registryTitle']!r}"
        )

        print(
            f"    Dataset labels: "
            f"{info['datasetLabels']}"
        )

        print(
            f"    Point counts: "
            f"{info['pointCounts']}"
        )


def test_christie_to_cheltenham(
    christie_snapshot,
    cheltenham_snapshot,
):

    print()
    print("=" * 70)
    print(
        "CHRISTIE -> CHELTENHAM "
        "CHART SWITCH TEST"
    )
    print("=" * 70)

    failures = []

    if (
        cheltenham_snapshot["selectedSite"]
        != "Cheltenham General Hospital"
    ):

        failures.append(
            "state.selectedSite did not change "
            "to Cheltenham General Hospital."
        )

    # --------------------------------------------------------
    # Check every chart after the switch.
    # --------------------------------------------------------

    for (
        chart_id,
        cheltenham_chart,
    ) in cheltenham_snapshot["charts"].items():

        # This is definitely wrong.
        if (
            cheltenham_chart["registryPresent"]
            and cheltenham_chart["registrySite"]
            == "The Christie"
        ):

            failures.append(
                f"{chart_id}: chartRegistry still "
                "says this belongs to The Christie."
            )

        # Registry entry exists but its canvas has disappeared.
        # That's stale state.
        if (
            cheltenham_chart["registryPresent"]
            and not cheltenham_chart["canvasPresent"]
        ):

            failures.append(
                f"{chart_id}: chartRegistry contains "
                "an entry but its Cheltenham canvas "
                "does not exist."
            )

    # --------------------------------------------------------
    # Show Christie vs Cheltenham side by side.
    #
    # This isn't automatically an error because some chart
    # names genuinely CAN be the same between sites.
    # --------------------------------------------------------

    print()
    print("CHART COMPARISON")
    print("-" * 70)

    for (
        chart_id,
        christie_chart,
    ) in christie_snapshot["charts"].items():

        cheltenham_chart = (
            cheltenham_snapshot["charts"][chart_id]
        )

        print()
        print(chart_id)

        print(
            "  Christie:"
        )

        print(
            "    title = "
            f"{christie_chart['registryTitle']!r}"
        )

        print(
            "    datasets = "
            f"{christie_chart['datasetLabels']}"
        )

        print(
            "    points = "
            f"{christie_chart['pointCounts']}"
        )

        print(
            "  Cheltenham:"
        )

        print(
            "    title = "
            f"{cheltenham_chart['registryTitle']!r}"
        )

        print(
            "    datasets = "
            f"{cheltenham_chart['datasetLabels']}"
        )

        print(
            "    points = "
            f"{cheltenham_chart['pointCounts']}"
        )

    print()
    print("-" * 70)

    if failures:

        print(
            f"FAIL: found "
            f"{len(failures)} stale-state issue(s)."
        )

        for failure in failures:
            print(f"  - {failure}")

    else:

        print(
            "PASS: no Christie-owned chartRegistry "
            "entries survived the switch."
        )

        print()
        print(
            "NOTE: if the graphs still LOOK wrong "
            "in Chrome, this is useful rather than "
            "a dead end."
        )

        print(
            "The Christie/Cheltenham comparison above "
            "will show us exactly which titles/datasets "
            "are being regenerated incorrectly."
        )

    return failures


# ============================================================
# START LOCAL HTTP SERVER
# ============================================================

print(
    "Starting Threaded HTTP Server "
    "on port 8000..."
)

server_process = subprocess.Popen(
    [
        sys.executable,
        "-c",
        (
            "from http.server import "
            "SimpleHTTPRequestHandler, "
            "ThreadingHTTPServer; "
            "ThreadingHTTPServer("
            "('', 8000), "
            "SimpleHTTPRequestHandler"
            ").serve_forever()"
        ),
    ],
    cwd=file_path,
)

time.sleep(2.0)


# ============================================================
# START BROWSER TEST
# ============================================================

try:

    print("Setting up visible Chrome...")

    chrome_options = Options()

    # DO NOT make this headless.
    # We deliberately want to poke around afterwards.
    chrome_options.add_argument(
        "--no-sandbox"
    )

    chrome_options.add_argument(
        "--disable-dev-shm-usage"
    )

    chrome_options.add_argument(
        "--window-size=1920,1080"
    )

    chrome_options.set_capability(
        "goog:loggingPrefs",
        {
            "browser": "ALL"
        },
    )

    print(
        "Initializing Chrome WebDriver..."
    )

    driver = webdriver.Chrome(
        options=chrome_options
    )

    dashboard_url = "http://localhost:8000/index.html"
    if TEST_AS_OF:
        dashboard_url += f"?asof={TEST_AS_OF}"

    print(f"Mode: {'TEST (as of ' + TEST_AS_OF + ')' if TEST_AS_OF else 'LIVE (today)'}")
    print(f"Navigating to {dashboard_url}...")
    driver.get(dashboard_url)

    wait = WebDriverWait(
        driver,
        15,
    )

    wait.until(
        EC.presence_of_element_located(
            (
                By.ID,
                "siteSelect",
            )
        )
    )

    # --------------------------------------------------------
    # INITIAL STATE
    # --------------------------------------------------------

    init_sel = driver.execute_script(
        "return state.selectedSite;"
    )

    sites_in_data = driver.execute_script(
        "return state.data.map(s => s.name);"
    )

    print()
    print(
        f"Initial state.selectedSite: "
        f"{init_sel!r}"
    )

    print(
        f"Sites available in state.data: "
        f"{sites_in_data}"
    )

    '''
    # ========================================================
    # EXISTING COMPARISON MODE CHECK
    # ========================================================

    print()
    print(
        "Switching to All Sites "
        "(Comparison Mode)..."
    )

    switch_site(
        driver,
        "all",
    )
    '''

    badge_name = driver.find_element(
        By.ID,
        "explorerSiteName",
    ).text

    note_visible = driver.find_element(
        By.ID,
        "explorerComparisonNote",
    ).is_displayed()

    print(
        f"Comparison badge: "
        f"{badge_name!r}"
    )

    print(
        f"Comparison note visible: "
        f"{note_visible}"
    )

    excel_section = driver.find_element(
        By.ID,
        "excelDashboardSection",
    )

    driver.execute_script(
        "arguments[0].scrollIntoView("
        "{block: 'center'}"
        ");",
        excel_section,
    )

    excel_section.screenshot(
        os.path.join(
            screenshot_path,
            "excel_dashboard_labelled.png",
        )
    )

    print(
        "Comparison dashboard "
        "screenshot captured."
    )

    # --------------------------------------------------------
    # Comparison controls screenshot
    # --------------------------------------------------------

    try:

        controls = driver.find_element(
            By.ID,
            "comparisonChartsControls",
        )

        driver.execute_script(
            "arguments[0].scrollIntoView("
            "{block: 'center'}"
            ");",
            controls,
        )

        time.sleep(0.5)

        controls.screenshot(
            os.path.join(
                screenshot_path,
                "comparison_controls.png",
            )
        )

        print(
            "Comparison controls "
            "screenshot captured."
        )

    except Exception as e_ctrl:

        print(
            "Could not capture "
            "comparison controls: "
            f"{e_ctrl}"
        )

    # --------------------------------------------------------
    # Existing CEF comparison checks
    # --------------------------------------------------------

    cef_section = driver.find_element(
        By.ID,
        "cefTrackerSection",
    )

    cef_text = cef_section.text

    comparison_heading_ok = (
        "CEF Contract Guarantees "
        "& Outages Tracker"
        in cef_text
    )

    bridlington_ok = (
        "Bridlington"
        in cef_text
    )

    print(
        "CEF comparison heading present: "
        f"{comparison_heading_ok}"
    )

    print(
        "CEF contains Bridlington: "
        f"{bridlington_ok}"
    )

    assert (
        comparison_heading_ok
    ), "CEF Comparison heading missing"

    assert (
        bridlington_ok
    ), "CEF comparison site table row missing"

    cef_section.screenshot(
        os.path.join(
            screenshot_path,
            "cef_portfolio_comparison.png",
        )
    )

    # ========================================================
    # THE IMPORTANT TEST:
    # CHRISTIE -> CHELTENHAM
    # ========================================================

    print()
    print(
        "Switching to The Christie..."
    )

    switch_site(
        driver,
        "The Christie",
    )

    wait.until(
        lambda d:
        d.find_element(
            By.ID,
            "explorerSiteName",
        ).text
        == "The Christie"
    )

    christie_snapshot = (
        get_dashboard_snapshot(
            driver,
            "chart_switch_1_christie.png",
        )
    )

    print_snapshot(
        "THE CHRISTIE BEFORE SWITCH",
        christie_snapshot,
    )

    # --------------------------------------------------------
    # Clear console history before the problematic switch.
    #
    # That means the next console read contains errors caused
    # specifically by Christie -> Cheltenham.
    # --------------------------------------------------------

    old_logs = driver.get_log(
        "browser"
    )

    if old_logs:

        print()
        print(
            "Console messages BEFORE "
            "the Cheltenham switch:"
        )

        for entry in old_logs:

            print(
                f"  {entry['level']}: "
                f"{entry['message']}"
            )

    # --------------------------------------------------------
    # Reproduce Hannah's actual bug
    # --------------------------------------------------------

    print()
    print(
        "Switching DIRECTLY from "
        "The Christie to "
        "Cheltenham General Hospital..."
    )

    switch_site(
        driver,
        "Cheltenham General Hospital",
    )

    cheltenham_snapshot = (
        get_dashboard_snapshot(
            driver,
            "chart_switch_2_cheltenham.png",
        )
    )

    print_snapshot(
        "CHELTENHAM AFTER SWITCH",
        cheltenham_snapshot,
    )

    failures = (
        test_christie_to_cheltenham(
            christie_snapshot,
            cheltenham_snapshot,
        )
    )

    # ========================================================
    # JAVASCRIPT ERRORS FROM THE SWITCH
    # ========================================================

    print()
    print("=" * 70)
    print(
        "BROWSER CONSOLE DURING "
        "CHRISTIE -> CHELTENHAM"
    )
    print("=" * 70)

    switch_logs = driver.get_log(
        "browser"
    )

    important_logs = [
        entry
        for entry in switch_logs
        if entry.get("level")
        in (
            "SEVERE",
            "WARNING",
        )
    ]

    if important_logs:

        for entry in important_logs:

            print(
                f"{entry['level']}: "
                f"{entry['message']}"
            )

    else:

        print(
            "No WARNING/SEVERE browser "
            "console messages captured "
            "during the switch."
        )

    # ========================================================
    # SINGLE-SITE CEF CHECK
    # ========================================================

    cef_single = driver.find_element(
        By.ID,
        "cefTrackerSection",
    )

    cef_single_text = (
        cef_single.text
    )

    single_heading_ok = (
        "CEF Contract Guarantee "
        "YTD Progress"
        in cef_single_text
    )

    print()
    print(
        "CEF single-site heading present: "
        f"{single_heading_ok}"
    )

    cef_single.screenshot(
        os.path.join(
            screenshot_path,
            "cef_single_site_progress.png",
        )
    )

    # ========================================================
    # FINAL RESULT
    # ========================================================

    print()
    print("=" * 70)
    print("FINAL RESULT")
    print("=" * 70)

    if failures:

        print(
            "Chart-switch regression "
            f"test FAILED with "
            f"{len(failures)} "
            "stale-state issue(s)."
        )

    else:

        print(
            "Chart-switch regression "
            "test PASSED its "
            "stale-state checks."
        )

        print()
        print(
            "IMPORTANT: if the graphs "
            "still look wrong in Chrome, "
            "leave Chrome open."
        )

        print(
            "The Christie/Cheltenham "
            "chart comparison printed "
            "above should then tell us "
            "whether the problem is the "
            "title, datasets, point counts, "
            "or something else."
        )


except Exception as e:

    print()
    print(
        "An error occurred during "
        f"execution: "
        f"{type(e).__name__}: {e}"
    )

    if driver is not None:

        try:

            print()
            print(
                "Browser console "
                "at failure:"
            )

            for entry in driver.get_log(
                "browser"
            ):

                print(
                    f"  {entry['level']}: "
                    f"{entry['message']}"
                )

        except Exception:
            pass


# ============================================================
# KEEP CHROME OPEN FOR MANUAL INSPECTION
# ============================================================

finally:

    print()
    print(
        "The automated checks "
        "have finished."
    )

    # This intentionally preserves your existing workflow.
    # Do NOT remove this if you want to poke around.
    input(
        "Press Enter here when you "
        "have finished checking "
        "the dashboard..."
    )

    if driver is not None:

        print(
            "Closing WebDriver..."
        )

        try:
            driver.quit()
        except Exception:
            pass

    if server_process is not None:

        print(
            "Terminating HTTP "
            "server process..."
        )

        server_process.terminate()

        try:

            server_process.wait(
                timeout=2
            )

        except Exception:
            pass

    print("Done!")

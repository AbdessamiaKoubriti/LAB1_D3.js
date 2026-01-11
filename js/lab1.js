// Global variables to store data and map layers
let allEarthquakeData = [];
let markerLayer = L.layerGroup(); // Group to hold markers (allows clearing)
let map;

// 1. Fetch Data
async function fetchEarthquakeData() {
    const url = "https://earthquake.usgs.gov/earthquakes/feed/v1.0/summary/all_month.geojson";

    try {
        const response = await fetch(url);
        const { features } = await response.json();

        // Process data
        return features
            .filter(({ properties, geometry }) => properties.mag !== null && geometry.coordinates[2] !== null)
            .map(({ properties, geometry }) => ({
                ...geometry,
                properties: {
                    ...properties,
                    mag: Number(properties.mag),
                    depth: Number(geometry.coordinates[2]),
                    time: new Date(properties.time) // Convert time to Date object immediately
                },
            }));
    } catch (error) {
        console.error("Error fetching data:", error);
    }
}

// 2. Initialize Map
function initMap() {
    map = L.map("map").setView([31.110094, -8.37], 3); // Zoomed out to see world

    L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
        attribution: '&copy; OpenStreetMap contributors',
    }).addTo(map);

    markerLayer.addTo(map); // Add the empty layer group to map
    addLegend();
}

// 3. Helper: Get Color by Depth
function getColor(depth) {
    return depth > 90 ? "rgb(255,13,13)"
        : depth > 70 ? "rgb(255,78,17)"
            : depth > 50 ? "rgb(255,142,21)"
                : depth > 30 ? "rgb(250,183,51)"
                    : depth > 10 ? "rgb(172,179,52)"
                        : "rgb(105,179,76)";
}

// 4. Update Function (The Core Logic)
function updateMap() {
    // Clear existing markers
    markerLayer.clearLayers();

    // Get current values from HTML controls
    const minMag = parseFloat(document.getElementById("magInput").value);
    const timeVal = parseInt(document.getElementById("timeSlider").value);

    // Update labels
    document.getElementById("magValue").innerText = minMag;
    document.getElementById("timeValue").innerText = new Date(timeVal).toLocaleDateString();

    // Filter Data
    const filteredData = allEarthquakeData.filter((d) => {
        const isBigEnough = d.properties.mag >= minMag;
        // Show earthquakes that happened AFTER the slider date
        const isRecentEnough = d.properties.time.getTime() >= timeVal;
        return isBigEnough && isRecentEnough;
    });

    // Draw new markers
    filteredData.forEach(({ coordinates, properties }) => {
        const [longitude, latitude, depth] = coordinates;

        const marker = L.circleMarker([latitude, longitude], {
            radius: Math.max(properties.mag * 2, 2), // Ensure tiny quakes are visible
            fillColor: getColor(depth),
            color: "#000",
            weight: 0.5,
            opacity: 1,
            fillOpacity: 0.8,
        });

        marker.bindPopup(`
      <b>Location:</b> ${properties.place}<br>
      <b>Magnitude:</b> ${properties.mag}<br>
      <b>Depth:</b> ${depth} km<br>
      <b>Time:</b> ${properties.time.toLocaleString()}`);

        marker.addTo(markerLayer);
    });
}

// 5. Setup Controls (Time Slider logic)
function setupControls() {
    // Find oldest and newest earthquake to set slider range
    const timeStamps = allEarthquakeData.map(d => d.properties.time.getTime());
    const minTime = Math.min(...timeStamps);
    const maxTime = Math.max(...timeStamps);

    const timeSlider = document.getElementById("timeSlider");
    timeSlider.min = minTime;
    timeSlider.max = maxTime;
    timeSlider.value = minTime; // Start at the beginning

    // Add event listeners
    document.getElementById("magInput").addEventListener("input", updateMap);
    timeSlider.addEventListener("input", updateMap);
}

// 6. Add Legend
function addLegend() {
    const legend = L.control({ position: "bottomright" });
    legend.onAdd = function () {
        const div = L.DomUtil.create("div", "legend");
        const depthRanges = [
            { depth: "0-10", color: "rgb(105,179,76)" },
            { depth: "10-30", color: "rgb(172,179,52)" },
            { depth: "30-50", color: "rgb(250,183,51)" },
            { depth: "50-70", color: "rgb(255,142,21)" },
            { depth: "70-90", color: "rgb(255,78,17)" },
            { depth: "90+", color: "rgb(255,13,13)" },
        ];
        div.innerHTML = "<h4>Depth (km)</h4>";
        depthRanges.forEach((r) => {
            div.innerHTML += `<i style="background:${r.color}; width:18px; height:18px; display:inline-block; margin-right:6px;"></i>${r.depth}<br>`;
        });
        return div;
    };
    legend.addTo(map);
}

// === MAIN EXECUTION ===
initMap();

fetchEarthquakeData().then((data) => {
    if (!data) return;

    allEarthquakeData = data; // Save data globally
    setupControls();          // Configure slider limits
    updateMap();              // Draw initial map
});
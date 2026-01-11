// Set up margins and dimensions
var margin = { top: 20, right: 20, bottom: 40, left: 20 },
    width = 450 - margin.left - margin.right,
    height = 300 - margin.top - margin.bottom;

// Data for the three box plots (Bleu, Rouge, Vert)
var bleu = [86, 51, 42, 29, 89, 56, 73, 37, 81, 57, 54, 74, 72, 85, 56, 60, 72, 75, 57, 89, 53, 77, 97, 77, 60, 86, 86, 60, 53, 77, 74, 50, 64, 90, 51, 90, 73, 86, 55, 74, 64, 57, 75, 66, 58, 79, 55, 65, 62, 68, 20, 50, 82, 76, 79, 71, 63, 78, 69, 76, 53, 91, 92, 83, 47, 72, 91, 80, 51, 71, 64, 75, 78, 49, 92, 52, 82, 78, 57, 41, 28];
var rouge = [56, 77, 74, 50, 64, 90, 51, 90, 67, 98, 100, 54, 65];
var vert = [62, 68, 50, 11, 63, 18, 69, 16, 53];

// Helper function to draw each box plot
function moustache(svg, donnees, y, h, strokeC, fillC, x) {
    // Sort data is required for d3.quantile to work correctly [cite: 8]
    donnees.sort(d3.ascending);

    // Calculate statistics [cite: 126]
    const q1 = d3.quantile(donnees, 0.25);
    const median = d3.quantile(donnees, 0.5);
    const q3 = d3.quantile(donnees, 0.75);
    const min = d3.min(donnees);
    const max = d3.max(donnees);

    // Draw the box (from q1 to q3) [cite: 10]
    svg
        .append("rect")
        .attr("x", x(q1))
        .attr("y", y - h / 2)
        .attr("width", x(q3) - x(q1))
        .attr("height", h)
        .attr("stroke", strokeC)
        .attr("fill", fillC);

    // Draw the median line [cite: 11]
    svg
        .append("line")
        .attr("x1", x(median))
        .attr("x2", x(median))
        .attr("y1", y - h / 2)
        .attr("y2", y + h / 2)
        .attr("stroke", strokeC)
        .attr("stroke-width", 2);

    // Draw the whiskers (lines to min/max) [cite: 12, 13]
    svg.append("line").attr("x1", x(min)).attr("x2", x(q1)).attr("y1", y).attr("y2", y).attr("stroke", strokeC);
    svg.append("line").attr("x1", x(q3)).attr("x2", x(max)).attr("y1", y).attr("y2", y).attr("stroke", strokeC);

    // Draw minimum and maximum vertical lines [cite: 14, 15]
    svg.append("line").attr("x1", x(min)).attr("x2", x(min)).attr("y1", y - h / 4).attr("y2", y + h / 4).attr("stroke", strokeC);
    svg.append("line").attr("x1", x(max)).attr("x2", x(max)).attr("y1", y - h / 4).attr("y2", y + h / 4).attr("stroke", strokeC);
}

// Draw the SVG and axes
d3.select(window).on("load", function () {
    const svg = d3
        .select("body")
        .append("svg")
        .attr("width", width + margin.left + margin.right)
        .attr("height", height + margin.top + margin.bottom)
        .append("g")
        .attr("transform", `translate(${margin.left}, ${margin.top})`);

    const x = d3.scaleLinear().domain([0, 100]).range([0, width]);

    // Draw x-axis
    svg
        .append("g")
        .attr("transform", `translate(0, ${height})`)
        .call(d3.axisBottom(x));

    // Draw box plots for each dataset
    moustache(svg, bleu, 50, 30, "blue", "lightblue", x);
    moustache(svg, vert, 130, 30, "green", "lightgreen", x);
    moustache(svg, rouge, 210, 30, "red", "pink", x);
});
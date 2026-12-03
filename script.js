// GraphLab — Metro network demonstration for graph representation and BFS.
const stations = ["A", "B", "C", "D", "E", "F"];
const stationNames = { A: "Central", B: "Museum", C: "Market", D: "Garden", E: "Airport", F: "Harbour" };
const adjacency = {
  A: ["B", "C"],
  B: ["A", "C", "D"],
  C: ["A", "B", "D", "E"],
  D: ["B", "C", "E"],
  E: ["C", "D", "F"],
  F: ["E"]
};
const coords = {
  A: [105, 150], B: [260, 65], C: [260, 245],
  D: [445, 65], E: [625, 190], F: [690, 280]
};

function renderMatrix() {
  const table = document.getElementById("matrixTable");
  let html = "<tr><th></th>" + stations.map(s => `<th>${s}</th>`).join("") + "</tr>";
  stations.forEach(from => {
    html += `<tr><th>${from}</th>` + stations.map(to => {
      const value = from === to ? "–" : adjacency[from].includes(to) ? "1" : "0";
      const cls = from === to ? "diag" : value === "1" ? "one" : "";
      return `<td class="${cls}">${value}</td>`;
    }).join("") + "</tr>";
  });
  table.innerHTML = html;
}

function renderAdjacencyList() {
  document.getElementById("adjList").innerHTML = stations.map(s => {
    const neighbours = adjacency[s].length ? adjacency[s].join(" · ") : "—";
    return `<div class="adj-row"><span class="adj-station">${s}</span><span class="adj-name">${stationNames[s]}</span><span class="adj-routes">${neighbours}</span></div>`;
  }).join("");
}

function uniqueEdges() {
  const edges = [];
  stations.forEach(from => adjacency[from].forEach(to => {
    if (from < to) edges.push([from, to]);
  }));
  return edges;
}

function drawBfsGraph(levels = {}, traversed = []) {
  const svg = document.getElementById("bfsGraph");
  const edgeMarkup = uniqueEdges().map(([from, to]) => {
    const [x1, y1] = coords[from];
    const [x2, y2] = coords[to];
    const active = traversed.some(([a, b]) =>
      (a === from && b === to) || (a === to && b === from)
    );
    return `<line class="bfs-edge ${active ? "traversed" : ""}" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}"/>`;
  }).join("");

  const stationMarkup = stations.map(s => {
    const [x, y] = coords[s];
    const level = levels[s];
    const levelClass = level === 0 ? "level0" : level === 1 ? "level1" : level === 2 ? "level2" : "";
    return `<g class="bfs-station ${levelClass}" transform="translate(${x} ${y})">
      <circle r="22"/><text y="5">${s}</text><text class="station-name" y="42">${stationNames[s]}</text>
    </g>`;
  }).join("");
  svg.innerHTML = `<g>${edgeMarkup}</g><g>${stationMarkup}</g>`;
}

function runBFS() {
  const start = document.getElementById("startStation").value;
  const queue = [start];
  const distance = { [start]: 0 };
  const order = [];
  const traversed = [];

  // Measure only the BFS queue traversal. DOM updates and visual rendering
  // happen after the timer stops.
  const startedAt = performance.now();

  // Standard BFS: the queue visits stations level by level.
  while (queue.length > 0) {
    const current = queue.shift();
    order.push(current);
    if (distance[current] === 2) continue;

    adjacency[current].forEach(neighbour => {
      traversed.push([current, neighbour]);
      if (distance[neighbour] === undefined) {
        distance[neighbour] = distance[current] + 1;
        queue.push(neighbour);
      }
    });
  }

  const finishedAt = performance.now();
  const executionTime = finishedAt - startedAt;

  // Count distinct undirected connections examined. This calculation is
  // deliberately outside the timed BFS section.
  const exploredConnections = new Set(
    traversed.map(([from, to]) => [from, to].sort().join("-"))
  ).size;

  const levelOne = stations.filter(s => distance[s] === 1);
  const levelTwo = stations.filter(s => distance[s] === 2);

  drawBfsGraph(distance, traversed);
  document.getElementById("visitOrder").innerHTML = order.map((s, index) =>
    `${index ? '<span class="visit-arrow">→</span>' : ""}<span class="visit-token">${s}</span>`
  ).join("");
  document.getElementById("directCount").textContent = levelOne.length;
  document.getElementById("secondCount").textContent = levelTwo.length;
  document.getElementById("directStations").innerHTML = levelOne.length
    ? levelOne.map(s => `<span class="station-chip">${s} · ${stationNames[s]}</span>`).join("")
    : "<small>No stations at this level.</small>";
  document.getElementById("secondStations").innerHTML = levelTwo.length
    ? levelTwo.map(s => `<span class="station-chip two">${s} · ${stationNames[s]}</span>`).join("")
    : "<small>No stations at this level.</small>";

  // Performance results are updated after the measured algorithm completes.
  document.getElementById("bfsExecutionTime").textContent =
    executionTime < 0.01 ? "<0.01" : executionTime.toFixed(3);
  document.getElementById("bfsVerticesVisited").textContent = order.length;
  document.getElementById("bfsEdgesExplored").textContent = exploredConnections;
}
function resetBFS() {
  drawBfsGraph();
  document.getElementById("visitOrder").textContent = "Run BFS to display the visit sequence.";
  document.getElementById("directCount").textContent = "—";
  document.getElementById("secondCount").textContent = "—";
  document.getElementById("directStations").innerHTML = "<small>Waiting for BFS…</small>";
  document.getElementById("secondStations").innerHTML = "<small>Waiting for BFS…</small>";
  document.getElementById("bfsExecutionTime").textContent = "—";
  document.getElementById("bfsVerticesVisited").textContent = "—";
  document.getElementById("bfsEdgesExplored").textContent = "—";
}

renderMatrix();
renderAdjacencyList();
drawBfsGraph();

document.getElementById("runBfs").addEventListener("click", runBFS);
document.getElementById("resetBfs").addEventListener("click", resetBFS);
document.getElementById("startStation").addEventListener("change", resetBFS);

document.querySelectorAll(".station[data-station]").forEach(node => {
  node.addEventListener("click", () => {
    const selected = node.dataset.station;
    document.getElementById("startStation").value = selected;
    resetBFS();
    document.getElementById("explorer").scrollIntoView({ behavior: "smooth" });
  });
});

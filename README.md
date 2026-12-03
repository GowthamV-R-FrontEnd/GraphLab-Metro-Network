# GraphLab — Metro Network

Interactive educational website demonstrating graph representation and Breadth-First Search (BFS) using a six-station metro network.

## Files
- `index.html` — page structure
- `style.css` — visual styling
- `script.js` — graph data, adjacency matrix/list, and BFS logic

## Run locally
Open `index.html` in a modern web browser.

## BFS execution-time analysis
Click **Run BFS** in the BFS Explorer. The performance panel reports:
- BFS queue traversal execution time in milliseconds, measured using `performance.now()`
- Number of vertices visited
- Number of distinct undirected connections examined

The measured interval excludes DOM updates, graph drawing, and animations. Results can vary by browser, device, and graph size. The sample network is small, so timings may be extremely short.

The explorer currently demonstrates reachability through two edges from the selected starting station.

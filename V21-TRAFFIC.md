# V21 — Intelligent Traffic prototype
- AI vehicles spawn on both parallel roads and may traverse connectors; connector movement is linear, not smooth turning. Basic occupancy check, not full intersection reservation or collision avoidance.
- Shared signal clock for displayed main-road signal and AI; complementary cross-axis phase is tested but not rendered or applied to separate cross-road traffic.
- Navigation uses congestion penalties for slow vehicles, recomputes route, and displays heuristic ETA. Existing two-road network retained.
- Roundabouts, full four-way coordination, real Dhaka mapping, overtaking and emergency yielding remain pending.
- 28 Node logic tests passed; JS syntax checked. Vite unavailable, production build and live gameplay not verified.

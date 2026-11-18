---
name: "Lough Ree Pod"
waterway: shannon
phase: pilot
status: comingSoon
region: "Central Shannon, Lough Ree"
town: "Athlone area"
summary: "The pilot pod: a small cluster of solar-powered houseboats on Lough Ree, sharing one central solar farm."
houseboatCountTarget: 5
dummy: true
mapPosition:
  x: 240
  y: 330
  label: left
highlights:
  - "Island and lakeshore kayaking"
  - "Coarse and game angling stretches"
  - "Greenway cycling into the nearest town"
providers:
  - activity: fishing-guided
    name: "Lough Ree Angling Guides"
    kind: guide
    blurb: "Licensed local guides for pike, perch and bream across the lake."
  - activity: fishing-bareboat
    name: "Hodson Bay Boat & Tackle"
    kind: hire
    blurb: "Electric day-boats with rods, nets and a local fishing map."
  - activity: kayaking
    name: "Ree Island Paddle Co."
    kind: hire
    blurb: "Sit-on-top kayaks and guided island circuits."
  - activity: cycling
    name: "Athlone Greenway Cycles"
    kind: hire
    blurb: "Hybrid and e-bike hire with luggage-forwarding to the next pod."
  - activity: golf
    name: "Lakeside Links Golf Club"
    kind: course
    blurb: "Parkland course a short electric transfer from the mooring."
  - activity: stay-put
    name: "Midlands Pod Pantry"
    kind: producer
    blurb: "Farm-to-boat boxes from nearby growers, delivered dockside."
sharedServices:
  - icon: ic_solar
    label: "Central solar farm"
  - icon: ic_charging
    label: "EV and electric boat charging"
  - icon: ic_eco
    label: "Shared grey/black water treatment"
activities:
  - fishing-guided
  - fishing-bareboat
  - kayaking
  - cycling
  - golf
  - stay-put
connections:
  - pod: shannon-derg
    distanceKm: 70
    routeType: blueway
    transferModes:
      - chauffeured
      - self-drive
      - activity-backdrop
  - pod: grand-offaly
    distanceKm: 40
    routeType: both
    transferModes:
      - chauffeured
      - self-drive
      - activity-backdrop
  - pod: royal-longford
    distanceKm: 35
    routeType: blueway
    transferModes:
      - chauffeured
      - self-drive
      - activity-backdrop
---

The pilot pod sits on Lough Ree at the heart of the Shannon. Three to five houseboats share a central solar farm, charging and water treatment, proven here before anything scales.

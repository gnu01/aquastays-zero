---
name: "Upper Erne Pod"
waterway: erne
phase: national
status: planned
region: "Upper Lough Erne"
town: "Fermanagh south"
summary: "Island-studded lakes with strong angling."
houseboatCountTarget: 4
dummy: true
mapPosition:
  x: 300
  y: 130
  label: right
highlights:
  - "Lake island paddling"
  - "Game and coarse angling"
  - "Link from the Shannon-Erne blueway"
providers:
  - activity: fishing-guided
    name: "Upper Erne Pike & Bream Guides"
    kind: guide
    blurb: "Island-hopping guided angling on the upper lake."
  - activity: fishing-bareboat
    name: "Erne Island Boat & Tackle"
    kind: hire
    blurb: "Electric boats, tackle and a lake chart."
  - activity: kayaking
    name: "Fermanagh Lakeland Paddle Co."
    kind: operator
    blurb: "Guided island paddles and self-guided hire."
  - activity: stay-put
    name: "Lakeland Pod Pantry"
    kind: producer
    blurb: "Fermanagh farm produce and smoked fish boxes."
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
  - stay-put
connections:
  - pod: erne-lower
    distanceKm: 45
    routeType: blueway
    transferModes:
      - chauffeured
      - self-drive
      - activity-backdrop
---

The Upper Erne pod is reached by the Shannon-Erne blueway from the Upper Shannon pod.

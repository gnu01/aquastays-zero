---
name: "Upper Shannon Pod"
waterway: shannon
phase: expand
status: planned
region: "Upper Shannon, Leitrim and Roscommon"
town: "Carrick area"
summary: "Quiet upper-Shannon reaches and the gateway to the Shannon-Erne Waterway."
houseboatCountTarget: 4
dummy: true
mapPosition:
  x: 210
  y: 220
  label: left
highlights:
  - "Gateway to the Shannon-Erne blueway"
  - "Quiet river fishing"
  - "Market-town walking tours"
providers:
  - activity: fishing-guided
    name: "Upper Shannon Game & Coarse"
    kind: guide
    blurb: "River and lake guiding with tackle and tuition included."
  - activity: fishing-bareboat
    name: "Drumshanbo Boat Hire"
    kind: hire
    blurb: "Electric boats and tackle for self-guided days."
  - activity: kayaking
    name: "Shannon-Erne Paddle Trails"
    kind: operator
    blurb: "Guided and self-guided paddles on the Shannon-Erne blueway."
  - activity: walking-tours
    name: "Leitrim Heritage Walks"
    kind: tour
    blurb: "Small-group town and landscape walks led by local historians."
  - activity: stay-put
    name: "Cavan Border Pod Pantry"
    kind: producer
    blurb: "Local cheese, bread and vegetables for your galley."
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
  - walking-tours
  - stay-put
connections:
  - pod: shannon-ree
    distanceKm: 55
    routeType: both
    transferModes:
      - chauffeured
      - self-drive
      - activity-backdrop
  - pod: erne-upper
    distanceKm: 55
    routeType: both
    transferModes:
      - chauffeured
      - self-drive
      - activity-backdrop
---

The Upper Shannon pod opens the north of the network and links through to the Erne lakes.

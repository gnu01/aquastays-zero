---
name: "Dublin Basin Pod"
waterway: grandCanal
phase: national
status: planned
region: "Grand Canal, Dublin"
town: "Dublin docklands"
summary: "A city-edge pod for arrivals, with greenway links west."
houseboatCountTarget: 3
dummy: true
mapPosition:
  x: 660
  y: 230
  label: above
highlights:
  - "Short electric transfer from Dublin Airport"
  - "City walking tours"
  - "Greenway west along the canal"
providers:
  - activity: cycling
    name: "Docklands Greenway Cycles"
    kind: hire
    blurb: "City-edge bike hire onto the canal greenway west."
  - activity: walking-tours
    name: "Dublin Waterways Walks"
    kind: tour
    blurb: "Canal and docklands history tours on foot."
  - activity: hiking
    name: "Liffey to Canal Trail Guides"
    kind: guide
    blurb: "Guided urban-edge walks linking parks and towpaths."
  - activity: stay-put
    name: "Basin Pod Pantry"
    kind: producer
    blurb: "City-market boxes delivered to the moorings."
sharedServices:
  - icon: ic_solar
    label: "Central solar farm"
  - icon: ic_charging
    label: "EV and electric boat charging"
  - icon: ic_eco
    label: "Shared grey/black water treatment"
activities:
  - cycling
  - walking-tours
  - hiking
  - stay-put
connections:
  - pod: royal-maynooth
    distanceKm: 25
    routeType: greenway
    transferModes:
      - chauffeured
      - self-drive
      - activity-backdrop
---

The Dublin pod is the arrivals gateway for international visitors, a short electric transfer from the airport.

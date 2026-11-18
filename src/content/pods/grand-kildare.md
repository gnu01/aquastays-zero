---
name: "Kildare Pod"
waterway: grandCanal
phase: expand
status: planned
region: "Grand Canal, Kildare"
town: "Sallins area"
summary: "A commuter-belt escape with towpath greenway and the junction to the Barrow line."
houseboatCountTarget: 4
dummy: true
mapPosition:
  x: 530
  y: 330
  label: above
highlights:
  - "Junction to the Barrow blueway"
  - "Flat towpath cycling"
  - "Golf near the canal"
sharedServices:
  - icon: ic_solar
    label: "Central solar farm"
  - icon: ic_charging
    label: "EV and electric boat charging"
  - icon: ic_eco
    label: "Shared grey/black water treatment"
activities:
  - cycling
  - hiking
  - walking-tours
  - golf
  - stay-put
connections:
  - pod: grand-dublin
    distanceKm: 45
    routeType: greenway
    transferModes:
      - chauffeured
      - self-drive
      - activity-backdrop
  - pod: barrow-athy
    distanceKm: 30
    routeType: blueway
    transferModes:
      - chauffeured
      - self-drive
      - activity-backdrop
---

Kildare is the busiest interchange in the network, joining the Grand Canal main line, the Barrow, and the road to Dublin.

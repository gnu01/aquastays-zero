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
providers:
  - activity: cycling
    name: "Sallins Towpath Bikes"
    kind: hire
    blurb: "Flat towpath cycling with e-bike options."
  - activity: hiking
    name: "Kildare Canal Rambles"
    kind: guide
    blurb: "Easy guided walks along the canal and nearby bogland."
  - activity: walking-tours
    name: "Kildare Stud & Stories Walks"
    kind: tour
    blurb: "Equine heritage and village walking tours."
  - activity: golf
    name: "Naas Road Golf Club"
    kind: course
    blurb: "Inland course reached by chauffeured EV."
  - activity: stay-put
    name: "Kildare Pod Pantry"
    kind: producer
    blurb: "Local produce and craft food for a slow evening aboard."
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

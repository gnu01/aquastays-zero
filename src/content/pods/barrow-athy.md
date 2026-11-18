---
name: "Athy Pod"
waterway: barrow
phase: expand
status: planned
region: "Barrow Navigation, Kildare and Carlow"
town: "Athy area"
summary: "The northern gateway to the Barrow Navigation."
houseboatCountTarget: 3
dummy: true
mapPosition:
  x: 580
  y: 420
  label: right
highlights:
  - "Barrow towpath walks"
  - "Self-guided paddling"
  - "Junction to the Grand Canal"
providers:
  - activity: fishing-bareboat
    name: "Barrow Line Boat & Tackle"
    kind: hire
    blurb: "Electric boats and tackle for self-guided river days."
  - activity: kayaking
    name: "Athy Paddle Hire"
    kind: hire
    blurb: "Single and tandem kayaks for the upper Barrow."
  - activity: hiking
    name: "Barrow Towpath Walks"
    kind: guide
    blurb: "Guided towpath hikes with a local historian."
  - activity: stay-put
    name: "Athy Pod Pantry"
    kind: producer
    blurb: "Local produce and river-town bakery boxes."
sharedServices:
  - icon: ic_solar
    label: "Central solar farm"
  - icon: ic_charging
    label: "EV and electric boat charging"
  - icon: ic_eco
    label: "Shared grey/black water treatment"
activities:
  - fishing-bareboat
  - kayaking
  - hiking
  - stay-put
connections:
  - pod: barrow-lower
    distanceKm: 65
    routeType: blueway
    transferModes:
      - chauffeured
      - self-drive
      - activity-backdrop
---

The Athy pod opens the Barrow Navigation, linked to the Grand Canal at Kildare.

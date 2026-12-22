# King Tilt and Tow — Website & Pricing Calculator

Official website and integrated quoting calculator for **King Tilt and Tow** (Brisbane & South East Queensland · `0401 888 869` · Hino 500 FD 1124 Unit M144).

## Features

- **Customer Website (`/`)**:
  - Nord Polar Night / Frost design system matching the quoting calculator
  - Specialist service showcases for lowered/prestige/non-running vehicles, forklifts/machinery haulage, and long-distance SEQ transport
  - **Customer-Friendly Instant Estimate**: Live suburb/address route lookup or distance slider, job options, transparent GST breakdown, 15% cash payment option, and one-tap Call / pre-filled SMS booking
  - Fleet specifications, transparent standard rate schedule, and South East Queensland service area coverage
- **Full Operator Quoting Calculator (`/calculator`)**:
  - Interactive Leaflet distance map (Truck/Base deadhead + Pickup + Drop-off)
  - Editable quantities, unit rates, descriptions, and cash discount percentage
  - Export clean Quote Card PNG, formal A4 Quote Invoice PNG, and A4 PDF

## Local Development

```bash
npm install
npm run dev
```

## Production Build & Server

```bash
npm run build
npm start
```

The production server listens on `PORT` (default `8080`) and serves both `/` and `/calculator`. A GitHub Pages workflow is also included at `.github/workflows/deploy.yml`.

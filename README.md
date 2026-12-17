# Network & ELV Toolkit

Fast, dependency-free calculators for network and ELV (low-current) engineers —
the sizing questions that come up on almost every site survey, answered in
seconds instead of spreadsheet archaeology.

**Arabic-first (RTL) with a one-click English toggle.** Everything runs in the
browser: no sign-up, no backend, no data leaves the device.

## The problem

Sizing a CCTV recorder, checking whether a switch PoE budget survives 24
cameras, carving a VLAN subnet, or estimating how long a UPS keeps a rack
alive are daily questions in network/ELV delivery. Vendor calculators are
scattered, often locked behind marketing forms, and rarely show their
assumptions. This toolkit puts the four most common calculations on one page
and states every assumption next to the result.

## Calculators

| Tool | Inputs | Output |
|---|---|---|
| **CCTV storage & bandwidth** | cameras, bitrate/camera, retention days, recording hours/day, motion ratio | total TB/GB, GB per day, total Mbps |
| **PoE budget** | device count, watts/device, safety margin, switch PoE budget | required watts incl. margin, remaining budget, utilization, pass/fail |
| **IPv4 subnet** | CIDR address (e.g. `192.168.1.10/24`) | network, broadcast, netmask, usable range, usable hosts |
| **UPS runtime** | load (W), battery Ah, battery voltage, inverter efficiency, depth of discharge | estimated runtime, usable energy (Wh) |

Plus: **copy a results summary** to the clipboard, or **print / save as PDF**
for attaching to a quotation or site-survey report.

## Run it

No build step, no dependencies.

```bash
git clone <this-repo>
cd network-elv-toolkit
# open index.html in any modern browser, or serve it:
python3 -m http.server 8000   # then visit http://localhost:8000
```

It also deploys as-is to any static host (GitHub Pages, Vercel, Netlify).

## Formulas & estimation limits

- **CCTV:** `GB/day = cameras × bitrateMbps × 3600 × hours × motion% ÷ 8 ÷ 1000`
  (decimal GB, matching drive-vendor labelling). Assumes a constant bitrate
  per camera; real VBR streams vary with scene complexity, so add headroom
  before purchasing storage.
- **PoE:** `required = devices × watts × (1 + margin%)`, compared against the
  switch's total PoE budget. Assumes simultaneous full draw; verify per-port
  limits (802.3af/at/bt) and cable-length voltage drop separately.
- **Subnet:** standard IPv4 CIDR math. `/31` and `/32` treat every address as
  usable (point-to-point links / single host).
- **UPS:** `hours = voltage × Ah × efficiency% × depth-of-discharge% ÷ loadW`.
  A rough ceiling — real runtime falls with battery age, temperature, and
  discharge rate. Plan with margin.

These are preliminary-design estimates. Final sizing belongs to device
datasheets and the site survey.

## Tech

- Plain HTML/CSS/JavaScript — no framework, no build, ~30 KB total.
- Calculation logic is isolated in [`calculators.js`](calculators.js) as pure
  functions, shared between the UI and the test suite.
- Responsive, dark UI, RTL/LTR aware.

## Tests

```bash
node --test tests/calculators.test.js
```

Covers each calculator against hand-computed values, edge cases (`/30`,
`/31`, `/32` subnets, PoE overload), and invalid-input rejection.

## License

MIT — see [LICENSE](LICENSE).

"use strict";
const { test } = require("node:test");
const assert = require("node:assert/strict");
const { cctv, poe, subnet, ups } = require("../calculators.js");

const close = (a, b, eps = 1e-9) => assert.ok(Math.abs(a - b) < eps, `${a} != ${b}`);

test("cctv: 16 cameras x 4 Mbps, 30 days, 24h, 50% motion", () => {
  const r = cctv({ cameras: 16, bitrateMbps: 4, days: 30, hoursPerDay: 24, motionPercent: 50 });
  close(r.totalMbps, 64);
  // 64 Mbps * 3600 * 24 * 0.5 / 8 / 1000 = 345.6 GB/day
  close(r.gbPerDay, 345.6);
  close(r.totalGB, 10368);
  close(r.totalTB, 10.368);
});

test("cctv: rejects invalid input", () => {
  assert.throws(() => cctv({ cameras: 0, bitrateMbps: 4, days: 30, hoursPerDay: 24, motionPercent: 50 }));
  assert.throws(() => cctv({ cameras: 4, bitrateMbps: 4, days: 30, hoursPerDay: 25, motionPercent: 50 }));
  assert.throws(() => cctv({ cameras: 4, bitrateMbps: 4, days: 30, hoursPerDay: 24, motionPercent: 101 }));
});

test("poe: 24 devices x 12W + 20% margin vs 370W switch", () => {
  const r = poe({ devices: 24, wattsPerDevice: 12, safetyPercent: 20, switchBudgetW: 370 });
  close(r.loadW, 288);
  close(r.requiredW, 345.6);
  close(r.remainingW, 24.4);
  assert.equal(r.ok, true);
});

test("poe: overload is flagged", () => {
  const r = poe({ devices: 24, wattsPerDevice: 15, safetyPercent: 20, switchBudgetW: 370 });
  close(r.requiredW, 432);
  assert.equal(r.ok, false);
  assert.ok(r.remainingW < 0);
});

test("subnet: 192.168.1.10/24", () => {
  const r = subnet("192.168.1.10/24");
  assert.equal(r.network, "192.168.1.0");
  assert.equal(r.broadcast, "192.168.1.255");
  assert.equal(r.netmask, "255.255.255.0");
  assert.equal(r.firstUsable, "192.168.1.1");
  assert.equal(r.lastUsable, "192.168.1.254");
  assert.equal(r.usableHosts, 254);
});

test("subnet: 10.20.30.40/26 and /30, /32 edge cases", () => {
  const r = subnet("10.20.30.40/26");
  assert.equal(r.network, "10.20.30.0");
  assert.equal(r.broadcast, "10.20.30.63");
  assert.equal(r.usableHosts, 62);
  assert.equal(subnet("172.16.0.5/30").usableHosts, 2);
  const host = subnet("172.16.0.5/32");
  assert.equal(host.network, "172.16.0.5");
  assert.equal(host.broadcast, "172.16.0.5");
  assert.equal(host.usableHosts, 1);
  assert.throws(() => subnet("999.1.1.1/24"));
  assert.throws(() => subnet("192.168.1.1/33"));
  assert.throws(() => subnet("not-an-ip"));
});

test("ups: 500W load, 100Ah 24V, 85% efficiency, 80% DoD", () => {
  const r = ups({ loadW: 500, batteryAh: 100, batteryVoltage: 24, efficiencyPercent: 85, depthOfDischargePercent: 80 });
  close(r.nominalWh, 2400);
  close(r.usableWh, 1632);
  close(r.hours, 3.264);
  close(r.minutes, 195.84);
});

test("ups: rejects invalid input", () => {
  assert.throws(() => ups({ loadW: 0, batteryAh: 100, batteryVoltage: 24, efficiencyPercent: 85 }));
  assert.throws(() => ups({ loadW: 500, batteryAh: 100, batteryVoltage: 24, efficiencyPercent: 120 }));
});

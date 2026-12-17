"use strict";
/* Pure calculation logic — shared by the browser UI and Node tests. */

function num(v, name) {
  const n = Number(v);
  if (!Number.isFinite(n)) throw new Error(name + " must be a number");
  return n;
}
function positive(v, name) {
  const n = num(v, name);
  if (n <= 0) throw new Error(name + " must be greater than 0");
  return n;
}
function percent(v, name, { allowZero = false } = {}) {
  const n = num(v, name);
  if (n < 0 || n > 100 || (!allowZero && n === 0))
    throw new Error(name + " must be between " + (allowZero ? "0" : "1") + " and 100");
  return n;
}

/**
 * CCTV storage & bandwidth.
 * storageGB = cameras * bitrateMbps * 3600 * hoursPerDay * motion% / 8 / 1000 * days
 * (decimal GB, 1 byte = 8 bits)
 */
function cctv({ cameras, bitrateMbps, days, hoursPerDay, motionPercent }) {
  cameras = positive(cameras, "cameras");
  bitrateMbps = positive(bitrateMbps, "bitrateMbps");
  days = positive(days, "days");
  hoursPerDay = positive(hoursPerDay, "hoursPerDay");
  if (hoursPerDay > 24) throw new Error("hoursPerDay must be at most 24");
  motionPercent = percent(motionPercent, "motionPercent");
  const totalMbps = cameras * bitrateMbps;
  const gbPerDay = (totalMbps * 3600 * hoursPerDay * (motionPercent / 100)) / 8 / 1000;
  const totalGB = gbPerDay * days;
  return { totalMbps, gbPerDay, totalGB, totalTB: totalGB / 1000 };
}

/** PoE budget with safety margin against the switch power budget. */
function poe({ devices, wattsPerDevice, safetyPercent, switchBudgetW }) {
  devices = positive(devices, "devices");
  wattsPerDevice = positive(wattsPerDevice, "wattsPerDevice");
  safetyPercent = percent(safetyPercent, "safetyPercent", { allowZero: true });
  switchBudgetW = positive(switchBudgetW, "switchBudgetW");
  const loadW = devices * wattsPerDevice;
  const requiredW = loadW * (1 + safetyPercent / 100);
  const remainingW = switchBudgetW - requiredW;
  return {
    loadW,
    requiredW,
    remainingW,
    utilizationPercent: (requiredW / switchBudgetW) * 100,
    ok: requiredW <= switchBudgetW,
  };
}

function ipToInt(ip) {
  const parts = String(ip).trim().split(".");
  if (parts.length !== 4) throw new Error("Invalid IPv4 address");
  let n = 0;
  for (const p of parts) {
    if (!/^\d{1,3}$/.test(p)) throw new Error("Invalid IPv4 address");
    const o = Number(p);
    if (o > 255) throw new Error("Invalid IPv4 address");
    n = n * 256 + o;
  }
  return n >>> 0;
}
function intToIp(n) {
  return [(n >>> 24) & 255, (n >>> 16) & 255, (n >>> 8) & 255, n & 255].join(".");
}

/** IPv4 subnet calculator. Accepts "192.168.1.10/24" or {ip, cidr}. */
function subnet(input) {
  let ip, cidr;
  if (typeof input === "string") {
    const m = input.trim().match(/^(\d+\.\d+\.\d+\.\d+)\s*\/\s*(\d{1,2})$/);
    if (!m) throw new Error("Use CIDR notation, e.g. 192.168.1.10/24");
    ip = m[1]; cidr = Number(m[2]);
  } else {
    ip = input.ip; cidr = num(input.cidr, "cidr");
  }
  if (!Number.isInteger(cidr) || cidr < 0 || cidr > 32)
    throw new Error("cidr must be an integer between 0 and 32");
  const addr = ipToInt(ip);
  const mask = cidr === 0 ? 0 : (0xffffffff << (32 - cidr)) >>> 0;
  const network = (addr & mask) >>> 0;
  const broadcast = (network | (~mask >>> 0)) >>> 0;
  const totalHosts = Math.pow(2, 32 - cidr);
  const usableHosts = cidr >= 31 ? totalHosts : totalHosts - 2;
  const firstUsable = cidr >= 31 ? network : network + 1;
  const lastUsable = cidr >= 31 ? broadcast : broadcast - 1;
  return {
    ip: intToIp(addr),
    cidr,
    netmask: intToIp(mask),
    wildcard: intToIp(~mask >>> 0),
    network: intToIp(network),
    broadcast: intToIp(broadcast),
    firstUsable: intToIp(firstUsable >>> 0),
    lastUsable: intToIp(lastUsable >>> 0),
    totalHosts,
    usableHosts,
  };
}

/**
 * UPS runtime estimate.
 * hours = batteryVoltage * batteryAh * efficiency% * depthOfDischarge% / loadW
 */
function ups({ loadW, batteryAh, batteryVoltage, efficiencyPercent, depthOfDischargePercent = 80 }) {
  loadW = positive(loadW, "loadW");
  batteryAh = positive(batteryAh, "batteryAh");
  batteryVoltage = positive(batteryVoltage, "batteryVoltage");
  efficiencyPercent = percent(efficiencyPercent, "efficiencyPercent");
  depthOfDischargePercent = percent(depthOfDischargePercent, "depthOfDischargePercent");
  const nominalWh = batteryVoltage * batteryAh;
  const usableWh = nominalWh * (efficiencyPercent / 100) * (depthOfDischargePercent / 100);
  const hours = usableWh / loadW;
  return { nominalWh, usableWh, hours, minutes: hours * 60 };
}

const api = { cctv, poe, subnet, ups, ipToInt, intToIp };
if (typeof module !== "undefined" && module.exports) module.exports = api;
if (typeof window !== "undefined") window.Calculators = api;

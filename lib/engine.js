import { SYSTEM } from "../config/system.js";

export const TEMPLATES = {
  "College ERP": [20,18,15,12,10,12,25,60,110,160,180,170,150,145,160,190,200,180,130,90,65,45,30,25],
  "Food delivery": [8,5,4,3,4,10,25,45,65,80,95,110,100,85,75,90,130,170,190,180,140,90,45,20],
  "Library portal": [5,3,2,2,3,8,20,45,75,90,85,70,65,75,100,115,105,80,55,35,20,12,8,6]
};

export function validateWorkload(w) {
  if (!w || typeof w !== "object") throw new Error("Workload is required.");
  const users = Number(w.users), storageGB = Number(w.storageGB), dataOutGB = Number(w.dataOutGB);
  if (!Number.isInteger(users) || users < 1 || users > 1000000) throw new Error("Users must be an integer from 1 to 1,000,000.");
  if (!Number.isFinite(storageGB) || storageGB < 0 || storageGB > 10000000) throw new Error("Storage must be between 0 and 10,000,000 GB.");
  if (!Number.isFinite(dataOutGB) || dataOutGB < 0 || dataOutGB > 10000000) throw new Error("Data-out must be between 0 and 10,000,000 GB.");
  const curve = Array.isArray(w.traffic) ? w.traffic.map(Number) : TEMPLATES[w.template || "College ERP"];
  if (!curve || curve.length !== 24 || curve.some(x => !Number.isFinite(x) || x < 0 || x > 1000000)) {
    throw new Error("Traffic must contain exactly 24 non-negative requests/second values (maximum 1,000,000 each).");
  }
  return { users, storageGB, dataOutGB, traffic: curve, needsOSControl: Boolean(w.needsOSControl), campusData: Boolean(w.campusData) };
}

export function simulate(traffic) {
  const capacity = SYSTEM.rates.paasCapacity * SYSTEM.targetUtilisation;
  const needed = traffic.map(v => Math.max(SYSTEM.minimumInstances, Math.ceil(v / capacity)));
  const peak = Math.max(...needed);
  // One-hour scale-up delay: at hour h only instances already available from h-1 can serve.
  let available = SYSTEM.minimumInstances;
  const breaches = [];
  const served = [];
  for (let h = 0; h < 24; h++) {
    if (needed[h] > available) breaches.push({ hour: h, required: needed[h], available, requestsPerSecond: traffic[h] });
    served.push(available);
    available = Math.max(available, needed[h]); // new instances become usable next hour
  }
  const scaledHours = needed.reduce((a,b)=>a+b,0);
  const fixedHours = peak * 24;
  const savedMoney = (fixedHours - scaledHours) * SYSTEM.rates.paasHourly;
  const wastePct = fixedHours ? ((fixedHours-scaledHours)/fixedHours)*100 : 0;
  return { needed, fixedInstances: peak, fixedCost: fixedHours*SYSTEM.rates.paasHourly, scaledCost: scaledHours*SYSTEM.rates.paasHourly, savedMoney, wastePct, breaches, served };
}

export function estimate(input) {
  const w = validateWorkload(input);
  const r = SYSTEM.rates;
  const storage = w.storageGB * r.storagePerGBMonth;
  const transfer = w.dataOutGB * r.transferPerGB;
  const peakRps = Math.max(...w.traffic);
  const iaasSize = peakRps <= r.small.capacity*SYSTEM.targetUtilisation ? "small" :
    peakRps <= r.medium.capacity*SYSTEM.targetUtilisation ? "medium" : "large";
  const iaas = r[iaasSize];
  const iaasInstances = Math.max(1, Math.ceil(peakRps/(iaas.capacity*SYSTEM.targetUtilisation)));
  const onDemandCompute = iaasInstances * iaas.hourly * SYSTEM.monthHours;
  const reservedCompute = onDemandCompute * (1-r.reservedDiscount);
  const hourlyPaaS = w.traffic.reduce((sum,v)=>sum+Math.max(1,Math.ceil(v/(r.paasCapacity*SYSTEM.targetUtilisation))),0);
  const paasCompute = hourlyPaaS * 30 * r.paasHourly;
  const saasCompute = w.users * r.saasPerUser;
  const onPremCompute = r.onPremiseCapital/r.onPremiseMonths + r.onPremiseMonthlyUpkeep;
  const options = [
    { id:"onDemandIaaS", name:"On-demand IaaS", compute:onDemandCompute, storage, transfer, total:onDemandCompute+storage+transfer, detail:`${iaasInstances} × ${iaas.label} at ₹${iaas.hourly}/hour` },
    { id:"reservedIaaS", name:"Reserved IaaS", compute:reservedCompute, storage, transfer, total:reservedCompute+storage+transfer, detail:"40% discount; charged for all 720 hours" },
    { id:"paas", name:"PaaS", compute:paasCompute, storage, transfer, total:paasCompute+storage+transfer, detail:"PaaS instances scale hourly at ₹6/hour" },
    { id:"saas", name:"SaaS", compute:saasCompute, storage:0, transfer:0, total:saasCompute, detail:`₹150 per user/month; unlimited capacity` },
    { id:"onPremise", name:"On-premise", compute:onPremCompute, storage, transfer, total:onPremCompute+storage+transfer, detail:"₹2,40,000 / 36 months + ₹3,000 monthly upkeep" }
  ];
  const recommendedService = w.needsOSControl ? "IaaS" : (w.users >= 500 || peakRps >= 250 ? "PaaS" : "SaaS");
  const deployment = w.campusData ? (w.users > 500 ? "Hybrid" : "Private") : "Public";
  const reasons = [
    w.needsOSControl ? "OS-level control is required, so IaaS provides virtual-machine control." : "OS-level control is not required, so managed platforms reduce administration.",
    w.users >= 500 || peakRps >= 250 ? "High user/traffic demand favours an elastic PaaS application." : "The workload is modest, so a subscription-style SaaS model is a simple fit.",
    w.campusData ? "Campus-only data residency points to a private deployment; hybrid is selected for larger user scale." : "No campus-only data constraint was selected, so public cloud is recommended."
  ];
  return { workload:w, recommendation:{serviceModel:recommendedService,deploymentModel:deployment,reasons}, costs:options, simulation:simulate(w.traffic), peakRps };
}

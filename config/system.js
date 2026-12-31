// Official Problem 2 parameters. Keep all hackathon constants here.
export const SYSTEM = Object.freeze({
  targetUtilisation: 0.70,
  minimumInstances: 1,
  scaleUpDelayHours: 1,
  monthHours: 720,
  monthDays: 30,
  rates: {
    small: { label: "IaaS VM Small", hourly: 4, capacity: 100, vcpu: 2, ram: 4 },
    medium: { label: "IaaS VM Medium", hourly: 8, capacity: 200, vcpu: 4, ram: 8 },
    large: { label: "IaaS VM Large", hourly: 16, capacity: 400, vcpu: 8, ram: 16 },
    reservedDiscount: 0.40,
    paasHourly: 6,
    paasCapacity: 150,
    saasPerUser: 150,
    onPremiseCapital: 240000,
    onPremiseMonths: 36,
    onPremiseMonthlyUpkeep: 3000,
    storagePerGBMonth: 2,
    transferPerGB: 5
  }
});

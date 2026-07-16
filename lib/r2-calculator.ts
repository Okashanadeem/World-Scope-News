// lib/r2-calculator.ts

export const R2_PRICING = {
    FREE_STORAGE_GB: 10,
    STORAGE_PRICE_PER_GB: 0.015, // $0.015 / GB-month
    FREE_CLASS_A_OPS: 1_000_000,
    CLASS_A_PRICE_PER_MILLION: 4.50, // $4.50 / million
    FREE_CLASS_B_OPS: 10_000_000,
    CLASS_B_PRICE_PER_MILLION: 0.36, // $0.36 / million
};

export function bytesToGB(bytes: number): number {
    return bytes / (1024 * 1024 * 1024);
}

export function formatCurrency(amount: number): string {
    return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(amount);
}

export function calculateStorageCost(bytes: number): number {
    const gb = bytesToGB(bytes);
    const billable = Math.max(0, gb - R2_PRICING.FREE_STORAGE_GB);
    return billable * R2_PRICING.STORAGE_PRICE_PER_GB;
}

export function calculateClassACost(ops: number): number {
    const billable = Math.max(0, ops - R2_PRICING.FREE_CLASS_A_OPS);
    return (billable / 1_000_000) * R2_PRICING.CLASS_A_PRICE_PER_MILLION;
}

export function calculateClassBCost(ops: number): number {
    const billable = Math.max(0, ops - R2_PRICING.FREE_CLASS_B_OPS);
    return (billable / 1_000_000) * R2_PRICING.CLASS_B_PRICE_PER_MILLION;
}

export function calculateMonthlyR2Cost(bytes: number, classA: number, classB: number): number {
    return calculateStorageCost(bytes) + calculateClassACost(classA) + calculateClassBCost(classB);
}

export function calculateYearlyProjection(monthlyCost: number): number {
    return monthlyCost * 12;
}

export function simulateCost(currentBytes: number, currentClassA: number, currentClassB: number, multiplier: number, fixedBytes?: number): number {
    const projectedBytes = fixedBytes !== undefined ? fixedBytes : currentBytes * multiplier;
    const projectedClassA = currentClassA * multiplier;
    const projectedClassB = currentClassB * multiplier;

    return calculateMonthlyR2Cost(projectedBytes, projectedClassA, projectedClassB);
}

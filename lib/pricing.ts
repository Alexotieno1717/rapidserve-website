export type Speed = "" | "standard" | "rush" | "urgent";
export type ProofType = "" | "aos" | "aoa";

export type PricingInputs = {
  speed: Speed;
  distance: number;
  recipients: number;
  attempts: number;
  bw?: number;
  colour?: number;
  proofType?: ProofType;
  postage?: boolean;
};

export type PricingLine = readonly [label: string, amount: number];

export type PricingResult = {
  subtotal: number;
  gst: number;
  total: number;
  lines: PricingLine[];
};

export const money = (amount: number): string =>
  new Intl.NumberFormat("en-CA", { style: "currency", currency: "CAD" }).format(
    amount || 0,
  );

export function calculate({
  speed,
  distance,
  recipients,
  attempts,
  bw = 0,
  colour = 0,
  proofType = "",
  postage = false,
}: PricingInputs): PricingResult {
  if (!speed) return { subtotal: 0, gst: 0, total: 0, lines: [] };

  const base = 68;
  const speedFee = speed === "rush" ? 35 : speed === "urgent" ? 50 : 0;
  const recipientFee = Math.max(0, recipients - 1) * 30;
  const attemptFee = Math.max(0, attempts) * 30;
  const mileage =
    Math.round(Math.max(0, distance) * 98 * (Math.max(0, attempts) + 1)) / 100;
  const printing = Math.max(0, bw) * 0.35 + Math.max(0, colour);
  const proofFee = proofType === "aos" ? 35 : proofType === "aoa" ? 45 : 0;
  const postageFee = postage ? 5.61 : 0;

  const lines: PricingLine[] = [["First attempt", base]];
  if (speedFee)
    lines.push([
      speed === "rush"
        ? "Rush first attempt within 24 hours"
        : "Urgent first attempt within 2–6 hours",
      speedFee,
    ]);
  if (recipientFee) lines.push(["Additional recipients", recipientFee]);
  if (attemptFee) lines.push(["Additional attempts", attemptFee]);
  if (mileage)
    lines.push([
      `${distance} km × ${attempts + 1} trip${attempts ? "s" : ""}`,
      mileage,
    ]);
  if (printing) lines.push(["Printing", printing]);
  if (proofFee)
    lines.push([
      proofType === "aoa"
        ? "AOA — complete attempted-service proof"
        : "AOS or COS — complete successful-service proof",
      proofFee,
    ]);
  if (postageFee) lines.push(["Estimated postage", postageFee]);

  const subtotal =
    lines.reduce((cents, [, amount]) => cents + Math.round(amount * 100), 0) /
    100;

  return { subtotal, gst: 0, total: subtotal, lines };
}

export function travelPending(distance: number): boolean {
  return !(distance > 0);
}

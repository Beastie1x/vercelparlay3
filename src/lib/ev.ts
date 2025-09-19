export function americanToDecimal(american: number): number {
  return american > 0 ? 1 + american/100 : 1 + 100/Math.abs(american);
}

export function americanToProb(american: number): number {
  return american > 0 ? 100/(american+100) : Math.abs(american)/(Math.abs(american)+100);
}

// Remove vig given two-way market (approx): true prob proportional to inverse odds
export function noVigTwoWay(pA: number, pB: number) {
  const sum = pA + pB;
  return { pA: pA/sum, pB: pB/sum };
}

// Parlay payout (decimal) from independent legs
export function parlayDecimalPayout(decimals: number[]): number {
  return decimals.reduce((acc, d) => acc * d, 1);
}

// Expected value for parlay
export function parlayEV(stake: number, legProbs: number[], parlayDec: number) {
  const winProb = legProbs.reduce((acc, p) => acc*p, 1);
  const profitIfWin = stake * (parlayDec - 1);
  const lossIfLose = stake;
  return (winProb * profitIfWin) - ((1 - winProb) * lossIfLose);
}

// PrizePicks/Underdog EV with fixed payout X for N legs, assuming independence
export function fixedPayoutEV(stake: number, hitProb: number, legs: number, payoutMultiple: number) {
  const winProb = Math.pow(hitProb, legs);
  const profitIfWin = stake * (payoutMultiple - 1);
  const lossIfLose = stake;
  return (winProb * profitIfWin) - ((1 - winProb) * lossIfLose);
}

// Kalshi EV: contract priced at price (0-1), settles at 1 if Yes, 0 if No; fee on profits
export function kalshiEV(buyPrice: number, winProb: number, fee = 0.03, stake = 1) {
  const profitBeforeFee = (1 - buyPrice) * stake;
  const profitAfterFee = profitBeforeFee * (1 - fee);
  const loss = buyPrice * stake;
  return (winProb * profitAfterFee) - ((1 - winProb) * loss);
}

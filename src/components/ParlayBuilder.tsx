'use client';
import { useEffect, useMemo, useState } from 'react';
import { BOOKS, EXCHANGES, PICKEMS, MOCK_GAMES, MOCK_SPORTSBOOK_LINES, PRIZEPICKS_TABLE, UNDERDOG_TABLE } from '@/lib/mockData';
import { ProviderIcon } from './ProviderIcons';
import { americanToDecimal, americanToProb, noVigTwoWay, parlayDecimalPayout, parlayEV, fixedPayoutEV, kalshiEV } from '@/lib/ev';

type Mode = 'Sportsbooks'|'PrizePicks'|'Underdog'|'Kalshi';

type LegUI = {
  id: string;
  label: string;
  gameId: string;
  sameGameKey?: string;
  // sportsbook odds per book
  prices?: Record<string, number>;
  // generic prob estimate
  prob?: number;
};

function randomId() {
  return Math.random().toString(36).slice(2,9);
}

export default function ParlayBuilder() {
  const [mode, setMode] = useState<Mode>('Sportsbooks');
  const [legs, setLegs] = useState<LegUI[]>([]);
  const [stake, setStake] = useState(100);
  const [ppType, setPpType] = useState<'Power'|'Flex'>('Power');
  const [udType, setUdType] = useState<'Insurance'|'Flex'>('Insurance');
  const [kalshiPrice, setKalshiPrice] = useState(0.55);
  const [kalshiProb, setKalshiProb] = useState(0.56);
  const [kalshiFee, setKalshiFee] = useState(0.03);

  // Mock polling
  useEffect(() => {
    const t = setInterval(() => {
      // simulate tiny line movement
      setLegs(prev => prev.map(l => {
        if (!l.prices) return l;
        const newPrices: Record<string, number> = {};
        for (const [book, price] of Object.entries(l.prices)) {
          const drift = Math.random() < 0.3 ? (Math.random() < 0.5 ? 5 : -5) : 0;
          newPrices[book] = price + drift;
        }
        return {...l, prices: newPrices};
      }));
    }, 15000);
    return () => clearInterval(t);
  }, []);

  const addSportsbookLeg = () => {
    const g = MOCK_GAMES[0];
    const linePack = MOCK_SPORTSBOOK_LINES.find(x => x.gameId === g.id);
    if (!linePack) return;
    const pick = Math.random() < 0.5 ? linePack.options[0] : linePack.options[1];
    // pick one side option and build prices record
    const prices = pick.odds as Record<string, number>;
    // Rough prob = average of no-vig adjusted across two sides if available
    const sides = linePack.options;
    const pA = americanToProb(sides[0].odds['DraftKings']);
    const pB = americanToProb(sides[1].odds['DraftKings']);
    const nv = noVigTwoWay(pA, pB);
    const prob = pick.side === sides[0].side ? nv.pA : nv.pB;
    setLegs(l => [...l, {
      id: randomId(),
      label: `${g.awayTeam} @ ${g.homeTeam} • ${linePack.market} • ${pick.side}${'line' in pick ? ' '+pick.line : ''}`,
      gameId: g.id,
      sameGameKey: g.id,
      prices,
      prob,
    }]);
  };

  const addPP = () => {
    const g = MOCK_GAMES[0];
    const prob = 0.56; // mock hit rate
    setLegs(l => [...l, {
      id: randomId(),
      label: `${g.awayTeam} @ ${g.homeTeam} • Player Pts Over 27.5`,
      gameId: g.id,
      sameGameKey: g.id,
      prob,
    }]);
  };

  const addUD = () => {
    const g = MOCK_GAMES[1];
    const prob = 0.55;
    setLegs(l => [...l, {
      id: randomId(),
      label: `${g.awayTeam} @ ${g.homeTeam} • Player Ast Under 7.5`,
      gameId: g.id,
      sameGameKey: g.id,
      prob,
    }]);
  };

  const addKalshi = () => {
    const g = MOCK_GAMES[0];
    setLegs(l => [...l, {
      id: randomId(),
      label: `Yes: ${g.homeTeam} to win (Kalshi-style binary)`,
      gameId: g.id,
      sameGameKey: g.id,
      prob: kalshiProb,
    }]);
  };

  const removeLeg = (id: string) => setLegs(legs.filter(l => l.id !== id));
  const clear = () => setLegs([]);

  // Correlation warnings: same game with multiple legs
  const correlationWarning = useMemo(() => {
    const map = new Map<string, number>();
    legs.forEach(l => {
      if (!l.sameGameKey) return;
      map.set(l.sameGameKey, (map.get(l.sameGameKey) || 0) + 1);
    });
    const conflicts = Array.from(map.entries()).filter(([, c]) => c > 1);
    return conflicts.length ? 'Same-game legs detected. Correlation rules may apply.' : null;
  }, [legs]);

  // Sportsbook best price vs SGP estimate
  const sportsbookSummary = useMemo(() => {
    if (mode !== 'Sportsbooks' || legs.length === 0) return null;
    // best price per leg
    const bestPerLeg = legs.map(l => {
      const best = Object.entries(l.prices || {}).sort((a,b)=> {
        const da = americanToDecimal(a[1]);
        const db = americanToDecimal(b[1]);
        return db - da;
      })[0];
      return { leg: l, book: best?.[0], price: best?.[1] ?? -110 };
    });
    const bestDecimals = bestPerLeg.map(x => americanToDecimal(x.price!));
    const parlayDec = parlayDecimalPayout(bestDecimals);
    const probs = legs.map(l => l.prob ?? 0.5);
    const ev = parlayEV(stake, probs, parlayDec);
    // naive SGP uses average price -110 for all legs
    const sgpDecimals = legs.map(_ => americanToDecimal(-110));
    const sgpParlay = parlayDecimalPayout(sgpDecimals);
    return { bestPerLeg, parlayDec, sgpParlay, ev };
  }, [legs, stake, mode]);

  // PrizePicks EV table
  const prizepicksSummary = useMemo(() => {
    if (mode !== 'PrizePicks' || legs.length === 0) return null;
    const N = legs.length;
    const hit = legs.reduce((a,l)=> a + (l.prob ?? 0.55), 0)/N;
    const power = PRIZEPICKS_TABLE.Power[String(N) as keyof typeof PRIZEPICKS_TABLE.Power];
    const flex  = PRIZEPICKS_TABLE.Flex[String(N) as keyof typeof PRIZEPICKS_TABLE.Flex];
    return {
      N, hit,
      powerEV: power ? fixedPayoutEV(stake, hit, N, power) : null,
      flexEV: flex ? fixedPayoutEV(stake, hit, N, flex) : null,
      power, flex
    };
  }, [mode, legs, stake]);

  // Underdog EV table
  const underdogSummary = useMemo(() => {
    if (mode !== 'Underdog' || legs.length === 0) return null;
    const N = legs.length;
    const hit = legs.reduce((a,l)=> a + (l.prob ?? 0.54), 0)/N;
    const ins = UNDERDOG_TABLE.Insurance[String(N) as keyof typeof UNDERDOG_TABLE.Insurance];
    const flex = UNDERDOG_TABLE.Flex[String(N) as keyof typeof UNDERDOG_TABLE.Flex];
    return {
      N, hit,
      insuranceEV: ins ? fixedPayoutEV(stake, hit, N, ins) : null,
      flexEV: flex ? fixedPayoutEV(stake, hit, N, flex) : null,
      ins, flex
    };
  }, [mode, legs, stake]);

  // Kalshi EV
  const kalshiSummary = useMemo(() => {
    if (mode !== 'Kalshi' || legs.length === 0) return null;
    return {
      ev: kalshiEV(kalshiPrice, kalshiProb, kalshiFee, 1) * stake,
      implied: kalshiPrice,
      prob: kalshiProb,
      fee: kalshiFee
    };
  }, [mode, legs, stake, kalshiPrice, kalshiProb, kalshiFee]);

  // Export JSON + mock deep links
  const exportJSON = () => {
    const payload = {
      mode,
      stake,
      legs,
      timestamp: new Date().toISOString(),
      deeplinks: {
        DraftKings: "https://sportsbook.draftkings.com/",
        FanDuel: "https://sportsbook.fanduel.com/",
        BetMGM: "https://sports.nj.betmgm.com/",
        Caesars: "https://www.caesars.com/sportsbook-and-casino",
        ESPN_BET: "https://espnbet.com/",
        PrizePicks: "https://app.prizepicks.com/",
        Underdog: "https://underdogfantasy.com/",
        Chalkboard: "https://www.chalkboard.io/",
        Kalshi: "https://kalshi.com/"
      }
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `betslip_${Date.now()}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  // Share (mock): download PNG of the card area
  const sharePNG = () => {
    // Simplified: use HTML2Canvas-like approach replaced by toDataURL on a canvas with text
    const canvas = document.createElement('canvas');
    canvas.width = 1200;
    canvas.height = 630;
    const ctx = canvas.getContext('2d')!;
    ctx.fillStyle = '#0a0a0a';
    ctx.fillRect(0,0,1200,630);
    ctx.fillStyle = '#fff';
    ctx.font = '28px sans-serif';
    ctx.fillText('Parlay Builder (Mock Share)', 40, 60);
    legs.forEach((l, i) => {
      ctx.fillText(`• ${l.label}`, 40, 120 + i*40);
    });
    const url = canvas.toDataURL('image/png');
    const a = document.createElement('a');
    a.href = url;
    a.download = 'parlay_share.png';
    a.click();
  };

  return (
    <div className="space-y-4">
      <div className="card flex flex-wrap gap-2 items-center justify-between">
        <div className="flex gap-2 items-center">
          {(['Sportsbooks','PrizePicks','Underdog','Kalshi'] as Mode[]).map(m => (
            <button key={m} onClick={()=>{setMode(m); setLegs([]);}}
              className={`btn ${mode===m?'ring-2 ring-neutral-500':''}`}>{m}</button>
          ))}
        </div>
        <div className="flex items-center gap-3">
          <span>Stake</span>
          <input className="input w-32" type="number" value={stake} onChange={e=>setStake(Number(e.target.value||0))}/>
          <button className="btn" onClick={exportJSON}>Export betslip JSON</button>
          <button className="btn" onClick={sharePNG}>Share to Chalkboard (Mock)</button>
        </div>
      </div>

      <div className="card flex flex-wrap items-center gap-3">
        {mode==='Sportsbooks' && <button className="btn" onClick={addSportsbookLeg}>+ Add sportsbook leg</button>}
        {mode==='PrizePicks' && <>
          <select className="input" value={ppType} onChange={e=>setPpType(e.target.value as any)}>
            <option>Power</option>
            <option>Flex</option>
          </select>
          <button className="btn" onClick={addPP}>+ Add PrizePicks prop</button>
        </>}
        {mode==='Underdog' && <>
          <select className="input" value={udType} onChange={e=>setUdType(e.target.value as any)}>
            <option>Insurance</option>
            <option>Flex</option>
          </select>
          <button className="btn" onClick={addUD}>+ Add Underdog prop</button>
        </>}
        {mode==='Kalshi' && <>
          <label className="text-sm">Price (0-1)</label>
          <input className="input w-24" type="number" step="0.01" value={kalshiPrice} onChange={e=>setKalshiPrice(Number(e.target.value))}/>
          <label className="text-sm">Prob (0-1)</label>
          <input className="input w-24" type="number" step="0.01" value={kalshiProb} onChange={e=>setKalshiProb(Number(e.target.value))}/>
          <label className="text-sm">Fee</label>
          <input className="input w-24" type="number" step="0.01" value={kalshiFee} onChange={e=>setKalshiFee(Number(e.target.value))}/>
          <button className="btn" onClick={addKalshi}>+ Add Kalshi contract</button>
        </>}
        <button className="btn" onClick={clear}>Clear</button>
      </div>

      {correlationWarning && (
        <div className="card border-yellow-600 text-yellow-400">{correlationWarning}</div>
      )}

      <div className="grid md:grid-cols-2 gap-4">
        <div className="card">
          <h2 className="text-lg font-semibold mb-3">Legs</h2>
          <div className="space-y-2">
            {legs.map(l => (
              <div key={l.id} className="flex items-center justify-between gap-3 p-2 rounded-xl bg-neutral-950 border border-neutral-800">
                <div className="flex-1">
                  <div className="text-sm">{l.label}</div>
                  {l.prices && (
                    <div className="flex flex-wrap gap-2 mt-2">
                      {Object.entries(l.prices).map(([book, price]) => (
                        <div key={book} className="flex items-center gap-2 px-2 py-1 rounded-lg bg-neutral-900 border border-neutral-800">
                          <ProviderIcon name={book}/>
                          <div className="text-xs">{book}: {price>0?`+${price}`:price}</div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
                <button className="btn" onClick={()=>removeLeg(l.id)}>Remove</button>
              </div>
            ))}
            {!legs.length && <div className="text-neutral-400 text-sm">No legs yet. Add some above.</div>}
          </div>
        </div>

        <div className="card">
          <h2 className="text-lg font-semibold mb-3">Summary</h2>
          {mode==='Sportsbooks' && (
            <div className="space-y-2 text-sm">
              {legs.length>0 && sportsbookSummary && (<>
                <div>Best price plan parlay decimal: <b>{sportsbookSummary.parlayDec.toFixed(2)}</b></div>
                <div>Naive SGP (at -110 each) decimal: <b>{sportsbookSummary.sgpParlay.toFixed(2)}</b></div>
                <div>EV on ${'{'}stake{'}'}: <b>${sportsbookSummary.ev.toFixed(2)}</b></div>
                <div className="mt-2">Best per-leg:</div>
                <ul className="list-disc ml-5">
                  {sportsbookSummary.bestPerLeg.map((x,i)=>(
                    <li key={i}>{x.leg.label} — <b>{x.book}</b> at <b>{x.price>0?`+${x.price}`:x.price}</b></li>
                  ))}
                </ul>
              </>)}
            </div>
          )}
          {mode==='PrizePicks' && prizepicksSummary && (
            <div className="space-y-2 text-sm">
              <div>Legs: <b>{prizepicksSummary.N}</b> • Avg hit prob: <b>{(prizepicksSummary.hit*100).toFixed(1)}%</b></div>
              <div>Power payout: {prizepicksSummary.power ? `${prizepicksSummary.power}x` : 'N/A'} • EV: {prizepicksSummary.powerEV !== null ? `$${prizepicksSummary.powerEV.toFixed(2)}` : 'N/A'}</div>
              <div>Flex payout: {prizepicksSummary.flex ? `${prizepicksSummary.flex}x` : 'N/A'} • EV: {prizepicksSummary.flexEV !== null ? `$${prizepicksSummary.flexEV.toFixed(2)}` : 'N/A'}</div>
            </div>
          )}
          {mode==='Underdog' && underdogSummary && (
            <div className="space-y-2 text-sm">
              <div>Legs: <b>{underdogSummary.N}</b> • Avg hit prob: <b>{(underdogSummary.hit*100).toFixed(1)}%</b></div>
              <div>Insurance payout: {underdogSummary.ins ? `${underdogSummary.ins}x` : 'N/A'} • EV: {underdogSummary.insuranceEV !== null ? `$${underdogSummary.insuranceEV.toFixed(2)}` : 'N/A'}</div>
              <div>Flex payout: {underdogSummary.flex ? `${underdogSummary.flex}x` : 'N/A'} • EV: {underdogSummary.flexEV !== null ? `$${underdogSummary.flexEV.toFixed(2)}` : 'N/A'}</div>
            </div>
          )}
          {mode==='Kalshi' && kalshiSummary && (
            <div className="space-y-2 text-sm">
              <div>Price: <b>{kalshiSummary.implied.toFixed(2)}</b> • Implied prob ~ <b>{(kalshiSummary.implied*100).toFixed(1)}%</b></div>
              <div>Assumed win prob: <b>{(kalshiSummary.prob*100).toFixed(1)}%</b> • Fee: <b>{(kalshiSummary.fee*100).toFixed(1)}%</b></div>
              <div>EV on ${'{'}stake{'}'}: <b>${kalshiSummary.ev.toFixed(2)}</b></div>
            </div>
          )}
        </div>
      </div>

      <div className="card">
        <h2 className="text-lg font-semibold mb-3">Included Platforms</h2>
        <div className="flex flex-wrap gap-3">
          {BOOKS.map(b => (<div key={b} className="flex items-center gap-2 px-3 py-2 rounded-xl bg-neutral-900 border border-neutral-800"><ProviderIcon name={b}/><span className="text-sm">{b}</span></div>))}
          {PICKEMS.map(b => (<div key={b} className="flex items-center gap-2 px-3 py-2 rounded-xl bg-neutral-900 border border-neutral-800"><ProviderIcon name={b}/><span className="text-sm">{b}</span></div>))}
          {EXCHANGES.map(b => (<div key={b} className="flex items-center gap-2 px-3 py-2 rounded-xl bg-neutral-900 border border-neutral-800"><ProviderIcon name={b}/><span className="text-sm">{b}</span></div>))}
        </div>
      </div>
    </div>
  );
}

export type BookName =
  | 'DraftKings' | 'FanDuel' | 'BetMGM' | 'Caesars' | 'ESPN BET' | 'BetRivers' | 'Fanatics'
  | 'Betway' | 'Unibet' | '888sport' | 'Bet365' | 'Pinnacle';

export type PickemName = 'PrizePicks' | 'Underdog';
export type ExchangeName = 'Kalshi';

export type MarketType = 'moneyline' | 'spread' | 'total' | 'player_prop';

export interface Leg {
  id: string;
  league: 'NBA'|'NFL'|'MLB';
  gameId: string;
  team?: string;
  player?: string;
  market: MarketType;
  value?: number; // spread/total/prop line
  side?: string;  // e.g., Over/Under or Home/Away
  price?: number; // American odds (sportsbooks) or fixed payout reference for pick’em
  book?: BookName | PickemName | ExchangeName;
  sameGameKey?: string; // to detect correlation
}

export const MOCK_GAMES = [
  { id: 'game-1', league: 'NBA', homeTeam: 'LAL', awayTeam: 'GSW', startTime: '2025-09-18T23:00:00Z' },
  { id: 'game-2', league: 'NBA', homeTeam: 'BOS', awayTeam: 'MIA', startTime: '2025-09-18T23:30:00Z' },
];

export const BOOKS: BookName[] = [
  'DraftKings','FanDuel','BetMGM','Caesars','ESPN BET','BetRivers','Fanatics','Betway','Unibet','888sport'
];

export const PICKEMS: PickemName[] = ['PrizePicks','Underdog'];

export const EXCHANGES: ExchangeName[] = ['Kalshi'];

export const MOCK_SPORTSBOOK_LINES = [
  // For game-1
  { gameId: 'game-1', market: 'moneyline', options: [
    { side: 'LAL', odds: {'DraftKings': -120, 'FanDuel': -118, 'BetMGM': -122, 'Caesars': -120, 'ESPN BET': -121, 'BetRivers': -119, 'Fanatics': -120, 'Betway': -121, 'Unibet': -120, '888sport': -121 } },
    { side: 'GSW', odds: {'DraftKings': +105, 'FanDuel': +104, 'BetMGM': +102, 'Caesars': +105, 'ESPN BET': +104, 'BetRivers': +106, 'Fanatics': +104, 'Betway': +105, 'Unibet': +104, '888sport': +104 } }
  ]},
  { gameId: 'game-1', market: 'total', options: [
    { side: 'Over', line: 231.5, odds: {'DraftKings': -110, 'FanDuel': -108, 'BetMGM': -112, 'Caesars': -110, 'ESPN BET': -109, 'BetRivers': -111, 'Fanatics': -110, 'Betway': -111, 'Unibet': -110, '888sport': -110 } },
    { side: 'Under', line: 231.5, odds: {'DraftKings': -110, 'FanDuel': -112, 'BetMGM': -108, 'Caesars': -110, 'ESPN BET': -111, 'BetRivers': -109, 'Fanatics': -110, 'Betway': -109, 'Unibet': -110, '888sport': -110 } }
  ]},
  { gameId: 'game-1', market: 'player_prop', options: [
    { player: 'LeBron James', side: 'Over', line: 27.5, odds: {'DraftKings': -115, 'FanDuel': -114, 'BetMGM': -112, 'Caesars': -113, 'ESPN BET': -114, 'BetRivers': -113, 'Fanatics': -114, 'Betway': -115, 'Unibet': -114, '888sport': -115 } },
    { player: 'LeBron James', side: 'Under', line: 27.5, odds: {'DraftKings': -105, 'FanDuel': -106, 'BetMGM': -108, 'Caesars': -107, 'ESPN BET': -106, 'BetRivers': -107, 'Fanatics': -106, 'Betway': -105, 'Unibet': -106, '888sport': -105 } }
  ]},
];

// PrizePicks/Underdog payout tables (typical mock values)
export const PRIZEPICKS_TABLE = {
  Power: { "2": 3.0, "3": 5.0, "4": 10.0, "5": 10.0, "6": 25.0 },
  Flex:  { "3": 2.25, "4": 2.0, "5": 2.0, "6": 2.0 }
};

export const UNDERDOG_TABLE = {
  Insurance: { "2": 2.5, "3": 1.5, "4": 1.5, "5": 1.5 },
  Flex:      { "3": 5.0, "4": 10.0, "5": 20.0 }
};

// Kalshi fee % (mock adjustable in Admin)
export const DEFAULT_KALSHI_FEE = 0.03;

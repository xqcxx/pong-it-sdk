import type { Chain, Currency } from './types';

// ── Contract Addresses ──

export const CONTRACTS: Record<Chain, string> = {
  testnet: '0xFbC138F3C64928FD43ddab6030B0cEF3DB1D2d5F',
  mainnet: '0xBb9bdf5654E26dBFbEa48Dae5E1f307452F87586',
};

// ── Token Addresses ──

export const TOKENS: Record<Chain, Record<string, string>> = {
  testnet: {
    cUSD: '0xdE9e4C3ce781b4bA68120d6261cbad65ce0aB00b',
    USDC: '0x2F25deB3848C207fc8E0c34035B3Ba7fC157602B',
    USDT: '0xd077A400968890Eacc75cdc901F0356c943e4fDb',
  },
  mainnet: {
    cUSD: '0x765DE816845861e75A25fCA122bb6898B8B1282a',
    USDC: '0xcebA9300f2b948710d2653dD7B07f33A8B32118C',
    USDT: '0x48065fbbe25f71c9282ddf5e1cd6d6a887483d5e',
  },
};

// ── Fee Currency Adapters (6-decimal tokens) ──

export const FEE_ADAPTERS: Record<Chain, Record<string, string>> = {
  testnet: {
    USDC: '0x4822e58de6f5e485eF90df51C41CE01721331dC0',
    USDT: '0x0e2a3e05bc9a16f5292a6170456a710cb89c6f72',
  },
  mainnet: {
    USDC: '0x2F25deB3848C207fc8E0c34035B3Ba7fC157602B',
    USDT: '0x0e2a3e05bc9a16f5292a6170456a710cb89c6f72',
  },
};

// ── Currency Metadata ──

export const CURRENCY_META: Record<Currency, { decimals: number }> = {
  CELO: { decimals: 18 },
  cUSD: { decimals: 18 },
  USDC: { decimals: 6 },
  USDT: { decimals: 6 },
};

// ── Default RPC URLs ──

export const DEFAULT_RPC: Record<Chain, string> = {
  testnet: 'https://forno.celo-sepolia.celo-testnet.org',
  mainnet: 'https://forno.celo.org',
};

// ── Chain IDs ──

export const CHAIN_IDS: Record<Chain, number> = {
  testnet: 11142220,
  mainnet: 42220,
};

// ── Zero Address ──

export const ZERO_ADDRESS = '0x0000000000000000000000000000000000000000' as const;

// ── PongEscrow ABI (full) ──

export const PONG_ESCROW_ABI = [
  // Constants
  { inputs: [], name: 'NATIVE_TOKEN', outputs: [{ internalType: 'address', name: '', type: 'address' }], stateMutability: 'view', type: 'function' },
  { inputs: [], name: 'JOIN_TIMEOUT', outputs: [{ internalType: 'uint256', name: '', type: 'uint256' }], stateMutability: 'view', type: 'function' },
  { inputs: [], name: 'CLAIM_TIMEOUT', outputs: [{ internalType: 'uint256', name: '', type: 'uint256' }], stateMutability: 'view', type: 'function' },
  // View
  { inputs: [{ internalType: 'string', name: 'roomCode', type: 'string' }], name: 'getMatch', outputs: [{ components: [{ internalType: 'address', name: 'player1', type: 'address' }, { internalType: 'address', name: 'player2', type: 'address' }, { internalType: 'uint256', name: 'stakeAmount', type: 'uint256' }, { internalType: 'address', name: 'stakeToken', type: 'address' }, { internalType: 'address', name: 'winner', type: 'address' }, { internalType: 'enum PongEscrow.MatchStatus', name: 'status', type: 'uint8' }, { internalType: 'uint256', name: 'createdAt', type: 'uint256' }, { internalType: 'uint256', name: 'completedAt', type: 'uint256' }], internalType: 'struct PongEscrow.Match', name: '', type: 'tuple' }], stateMutability: 'view', type: 'function' },
  { inputs: [{ internalType: 'string', name: 'roomCode', type: 'string' }], name: 'getMatchStatus', outputs: [{ internalType: 'enum PongEscrow.MatchStatus', name: '', type: 'uint8' }], stateMutability: 'view', type: 'function' },
  { inputs: [{ internalType: 'string', name: 'roomCode', type: 'string' }], name: 'isRoomCodeAvailable', outputs: [{ internalType: 'bool', name: '', type: 'bool' }], stateMutability: 'view', type: 'function' },
  { inputs: [], name: 'backendOracle', outputs: [{ internalType: 'address', name: '', type: 'address' }], stateMutability: 'view', type: 'function' },
  // Write — staking
  { inputs: [{ internalType: 'string', name: 'roomCode', type: 'string' }, { internalType: 'address', name: 'token', type: 'address' }, { internalType: 'uint256', name: 'amount', type: 'uint256' }], name: 'stakeAsPlayer1', outputs: [], stateMutability: 'payable', type: 'function' },
  { inputs: [{ internalType: 'string', name: 'roomCode', type: 'string' }, { internalType: 'uint256', name: 'amount', type: 'uint256' }], name: 'stakeAsPlayer2', outputs: [], stateMutability: 'payable', type: 'function' },
  // Write — claiming
  { inputs: [{ internalType: 'string', name: 'roomCode', type: 'string' }, { internalType: 'bytes', name: 'signature', type: 'bytes' }], name: 'claimPrize', outputs: [], stateMutability: 'nonpayable', type: 'function' },
  { inputs: [{ internalType: 'string', name: 'roomCode', type: 'string' }], name: 'claimRefund', outputs: [], stateMutability: 'nonpayable', type: 'function' },
  { inputs: [{ internalType: 'string', name: 'roomCode', type: 'string' }], name: 'claimExpiredMatchRefund', outputs: [], stateMutability: 'nonpayable', type: 'function' },
  // Boost — engagement
  { inputs: [], name: 'checkIn', outputs: [], stateMutability: 'nonpayable', type: 'function' },
  { inputs: [], name: 'claimDailyReward', outputs: [], stateMutability: 'nonpayable', type: 'function' },
  { inputs: [{ internalType: 'string', name: 'roomCode', type: 'string' }], name: 'gg', outputs: [], stateMutability: 'nonpayable', type: 'function' },
  { inputs: [], name: 'practiceMode', outputs: [], stateMutability: 'nonpayable', type: 'function' },
  { inputs: [{ internalType: 'string', name: 'roomCode', type: 'string' }, { internalType: 'address', name: 'token', type: 'address' }, { internalType: 'uint256', name: 'amount', type: 'uint256' }], name: 'createChallenge', outputs: [], stateMutability: 'nonpayable', type: 'function' },
  { inputs: [{ internalType: 'string', name: 'roomCode', type: 'string' }], name: 'acceptChallenge', outputs: [], stateMutability: 'nonpayable', type: 'function' },
  { inputs: [{ internalType: 'string', name: 'roomCode', type: 'string' }, { internalType: 'uint8', name: 'score1', type: 'uint8' }, { internalType: 'uint8', name: 'score2', type: 'uint8' }], name: 'reportMatch', outputs: [], stateMutability: 'nonpayable', type: 'function' },
] as const;

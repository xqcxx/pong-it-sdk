import type { WalletClient, Transport, Hash, TransactionReceipt } from 'viem';

export type Chain = 'testnet' | 'mainnet';
export type Currency = 'CELO' | 'cUSD' | 'USDC' | 'USDT';

export interface PongClientConfig {
  walletClient?: WalletClient;
  chain?: Chain;
  transport?: Transport;
  contractAddress?: string;
}

export interface StakeOpts {
  roomCode: string;
  currency: Currency;
  amount: string;
  feeCurrency?: Currency;
}

export interface ApproveOpts {
  currency: Currency;
  amount: string;
}

export interface Match {
  player1: string;
  player2: string;
  stakeAmount: bigint;
  stakeToken: string;
  winner: string;
  status: number;
  createdAt: bigint;
  completedAt: bigint;
}

export interface PongClientInterface {
  // Read
  isRoomCodeAvailable(roomCode: string): Promise<boolean>;
  getMatch(roomCode: string): Promise<Match>;
  getMatchStatus(roomCode: string): Promise<number>;
  getBalance(address: string, currency: Currency): Promise<string>;
  backendOracle(): Promise<`0x${string}`>;

  // Stake
  approveToken(opts: ApproveOpts): Promise<Hash>;
  stakeAsPlayer1(opts: StakeOpts): Promise<Hash>;
  stakeAsPlayer2(opts: StakeOpts): Promise<Hash>;

  // Claim
  claimPrize(roomCode: string, signature: string): Promise<Hash>;
  claimRefund(roomCode: string): Promise<Hash>;

  // Boost
  checkIn(): Promise<Hash>;
  claimDailyReward(): Promise<Hash>;
  gg(roomCode: string): Promise<Hash>;
  practiceMode(): Promise<Hash>;
  createChallenge(roomCode: string, currency: Currency, amount: string): Promise<Hash>;
  acceptChallenge(roomCode: string): Promise<Hash>;
  reportMatch(roomCode: string, score1: number, score2: number): Promise<Hash>;

  // Utility
  wait(txHash: string): Promise<TransactionReceipt>;
}

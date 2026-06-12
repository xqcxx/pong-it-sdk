import {
  createPublicClient,
  http as viemHttp,
  type PublicClient,
  type WalletClient,
  type Transport,
  type Hash,
} from 'viem';
import { celo, celoSepolia } from 'viem/chains';
import type { Chain, Currency, PongClientConfig, StakeOpts, ApproveOpts, Match, PongClientInterface } from './types';
import { CONTRACTS, TOKENS, FEE_ADAPTERS, CURRENCY_META, ZERO_ADDRESS, PONG_ESCROW_ABI, DEFAULT_RPC } from './constants';
import { erc20Abi, parseUnits, parseEther, formatUnits } from 'viem';

export class PongClient implements PongClientInterface {
  public walletClient?: WalletClient;
  public publicClient: PublicClient;
  public chain: Chain;
  public contractAddress: string;

  constructor(config: PongClientConfig = {}) {
    this.walletClient = config.walletClient;
    this.chain = config.chain || 'testnet';
    this.contractAddress = config.contractAddress || CONTRACTS[this.chain];

    const transport = config.transport || viemHttp(DEFAULT_RPC[this.chain]);

    this.publicClient = createPublicClient({
      chain: this.chain === 'mainnet' ? celo : celoSepolia,
      transport,
    });
  }

  // ── Internal helpers ──

  private requireWallet(): asserts this is { walletClient: WalletClient } {
    if (!this.walletClient) {
      throw new Error('walletClient is required for write operations');
    }
  }

  resolveToken(currency: Currency): string | null {
    if (currency === 'CELO') return null;
    return TOKENS[this.chain][currency] || null;
  }

  resolveFeeCurrency(currency: Currency): string | null {
    if (currency === 'CELO') return null;
    const adapter = FEE_ADAPTERS[this.chain][currency];
    if (adapter) return adapter;
    return TOKENS[this.chain][currency] || null;
  }

  // ── Utility ──

  async wait(txHash: string): Promise<Awaited<ReturnType<PublicClient['waitForTransactionReceipt']>>> {
    return this.publicClient.waitForTransactionReceipt({
      hash: txHash as Hash,
      confirmations: 1,
    });
  }

  // ── Read ──

  async isRoomCodeAvailable(roomCode: string): Promise<boolean> {
    return this.publicClient.readContract({
      address: this.contractAddress as `0x${string}`,
      abi: PONG_ESCROW_ABI,
      functionName: 'isRoomCodeAvailable',
      args: [roomCode],
    }) as Promise<boolean>;
  }

  async getMatch(roomCode: string): Promise<Match> {
    return this.publicClient.readContract({
      address: this.contractAddress as `0x${string}`,
      abi: PONG_ESCROW_ABI,
      functionName: 'getMatch',
      args: [roomCode],
    }) as Promise<Match>;
  }

  async getMatchStatus(roomCode: string): Promise<number> {
    return this.publicClient.readContract({
      address: this.contractAddress as `0x${string}`,
      abi: PONG_ESCROW_ABI,
      functionName: 'getMatchStatus',
      args: [roomCode],
    }) as Promise<number>;
  }

  async getBalance(address: string, currency: Currency): Promise<string> {
    if (currency === 'CELO') {
      const bal = await this.publicClient.getBalance({ address: address as `0x${string}` });
      return formatUnits(bal, 18);
    }
    const token = this.resolveToken(currency);
    if (!token) throw new Error(`Unknown currency: ${currency}`);
    const bal = await this.publicClient.readContract({
      address: token as `0x${string}`,
      abi: erc20Abi,
      functionName: 'balanceOf',
      args: [address as `0x${string}`],
    });
    return formatUnits(bal as bigint, CURRENCY_META[currency].decimals);
  }

  async backendOracle(): Promise<`0x${string}`> {
    return this.publicClient.readContract({
      address: this.contractAddress as `0x${string}`,
      abi: PONG_ESCROW_ABI,
      functionName: 'backendOracle',
    }) as Promise<`0x${string}`>;
  }

  // ── Stake ──

  async approveToken(opts: ApproveOpts): Promise<Hash> {
    this.requireWallet();
    const token = this.resolveToken(opts.currency);
    if (!token) throw new Error('Cannot approve native CELO');
    const amountWei = parseUnits(opts.amount, CURRENCY_META[opts.currency].decimals);
    return this.walletClient.writeContract({
      account: this.walletClient.account!,
      address: token as `0x${string}`,
      abi: erc20Abi,
      functionName: 'approve',
      args: [this.contractAddress as `0x${string}`, amountWei],
      feeCurrency: this.resolveFeeCurrency(opts.currency) as `0x${string}` | undefined,
    });
  }

  async stakeAsPlayer1(opts: StakeOpts): Promise<Hash> {
    this.requireWallet();
    const token = this.resolveToken(opts.currency);
    const amountWei = token ? parseUnits(opts.amount, CURRENCY_META[opts.currency].decimals) : 0n;
    const feeCurrency = this.resolveFeeCurrency(opts.feeCurrency || opts.currency);

    return this.walletClient.writeContract({
      account: this.walletClient.account!,
      address: this.contractAddress as `0x${string}`,
      abi: PONG_ESCROW_ABI,
      functionName: 'stakeAsPlayer1',
      args: [opts.roomCode, (token || ZERO_ADDRESS) as `0x${string}`, amountWei],
      value: token ? undefined : parseEther(opts.amount),
      feeCurrency: feeCurrency as `0x${string}` | undefined,
    });
  }

  async stakeAsPlayer2(opts: StakeOpts): Promise<Hash> {
    this.requireWallet();
    const token = this.resolveToken(opts.currency);
    const amountWei = token ? parseUnits(opts.amount, CURRENCY_META[opts.currency].decimals) : 0n;
    const feeCurrency = this.resolveFeeCurrency(opts.feeCurrency || opts.currency);

    return this.walletClient.writeContract({
      account: this.walletClient.account!,
      address: this.contractAddress as `0x${string}`,
      abi: PONG_ESCROW_ABI,
      functionName: 'stakeAsPlayer2',
      args: [opts.roomCode, amountWei],
      value: token ? undefined : parseEther(opts.amount),
      feeCurrency: feeCurrency as `0x${string}` | undefined,
    });
  }

  // ── Claim ──

  async claimPrize(roomCode: string, signature: string): Promise<Hash> {
    this.requireWallet();
    return this.walletClient.writeContract({
      account: this.walletClient.account!,
      address: this.contractAddress as `0x${string}`,
      abi: PONG_ESCROW_ABI,
      functionName: 'claimPrize',
      args: [roomCode, signature as `0x${string}`],
    });
  }

  async claimRefund(roomCode: string): Promise<Hash> {
    this.requireWallet();
    return this.walletClient.writeContract({
      account: this.walletClient.account!,
      address: this.contractAddress as `0x${string}`,
      abi: PONG_ESCROW_ABI,
      functionName: 'claimRefund',
      args: [roomCode],
    });
  }

  // ── Boost ──

  async checkIn(): Promise<Hash> {
    this.requireWallet();
    return this.walletClient.writeContract({
      account: this.walletClient.account!,
      address: this.contractAddress as `0x${string}`,
      abi: PONG_ESCROW_ABI,
      functionName: 'checkIn',
    });
  }

  async claimDailyReward(): Promise<Hash> {
    this.requireWallet();
    return this.walletClient.writeContract({
      account: this.walletClient.account!,
      address: this.contractAddress as `0x${string}`,
      abi: PONG_ESCROW_ABI,
      functionName: 'claimDailyReward',
    });
  }

  async gg(roomCode: string): Promise<Hash> {
    this.requireWallet();
    return this.walletClient.writeContract({
      account: this.walletClient.account!,
      address: this.contractAddress as `0x${string}`,
      abi: PONG_ESCROW_ABI,
      functionName: 'gg',
      args: [roomCode],
    });
  }

  async practiceMode(): Promise<Hash> {
    this.requireWallet();
    return this.walletClient.writeContract({
      account: this.walletClient.account!,
      address: this.contractAddress as `0x${string}`,
      abi: PONG_ESCROW_ABI,
      functionName: 'practiceMode',
    });
  }

  async createChallenge(roomCode: string, currency: Currency, amount: string): Promise<Hash> {
    this.requireWallet();
    const token = this.resolveToken(currency);
    const amountWei = parseUnits(amount, CURRENCY_META[currency].decimals);
    return this.walletClient.writeContract({
      account: this.walletClient.account!,
      address: this.contractAddress as `0x${string}`,
      abi: PONG_ESCROW_ABI,
      functionName: 'createChallenge',
      args: [roomCode, (token || ZERO_ADDRESS) as `0x${string}`, amountWei],
    });
  }

  async acceptChallenge(roomCode: string): Promise<Hash> {
    this.requireWallet();
    return this.walletClient.writeContract({
      account: this.walletClient.account!,
      address: this.contractAddress as `0x${string}`,
      abi: PONG_ESCROW_ABI,
      functionName: 'acceptChallenge',
      args: [roomCode],
    });
  }

  async reportMatch(roomCode: string, score1: number, score2: number): Promise<Hash> {
    this.requireWallet();
    return this.walletClient.writeContract({
      account: this.walletClient.account!,
      address: this.contractAddress as `0x${string}`,
      abi: PONG_ESCROW_ABI,
      functionName: 'reportMatch',
      args: [roomCode, score1, score2],
    });
  }
}

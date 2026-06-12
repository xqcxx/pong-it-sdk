import { describe, it, expect, beforeAll } from 'vitest';
import { createWalletClient, http, privateKeyToAccount } from 'viem';
import { celoSepolia } from 'viem/chains';
import { PongClient } from '../src/client';

const hasKey = !!process.env.PRIVATE_KEY;

describe('PongClient integration (testnet)', () => {
  let pong: PongClient;

  beforeAll(() => {
    if (!hasKey) return;
    const account = privateKeyToAccount(process.env.PRIVATE_KEY! as `0x${string}`);
    const walletClient = createWalletClient({
      account,
      chain: celoSepolia,
      transport: http(),
    });
    pong = new PongClient({ walletClient, chain: 'testnet' });
  });

  it('reads backendOracle from deployed contract', { skip: !hasKey }, async () => {
    const oracle = await pong.backendOracle();
    expect(oracle).toMatch(/^0x[a-fA-F0-9]{40}$/);
  });

  it('checks room code availability', { skip: !hasKey }, async () => {
    const available = await pong.isRoomCodeAvailable('TEST00');
    expect(typeof available).toBe('boolean');
  });

  it('reads a match status', { skip: !hasKey }, async () => {
    const status = await pong.getMatchStatus('TEST00');
    expect(status).toBe(0); // NOT_CREATED
  });

  it('resolves token addresses', () => {
    const p = new PongClient({ chain: 'testnet' });
    expect(p.resolveToken('CELO')).toBeNull();
    expect(p.resolveToken('cUSD')).toMatch(/^0x/);
    expect(p.resolveToken('USDC')).toMatch(/^0x/);
    expect(p.resolveToken('USDT')).toMatch(/^0x/);
  });

  it('resolves fee currency adapters', () => {
    const p = new PongClient({ chain: 'testnet' });
    expect(p.resolveFeeCurrency('CELO')).toBeNull();
    expect(p.resolveFeeCurrency('cUSD')).toMatch(/^0x/);
    expect(p.resolveFeeCurrency('USDC')).toMatch(/^0x/);
    expect(p.resolveFeeCurrency('USDT')).toMatch(/^0x/);
  });

  it('resolves mainnet addresses', () => {
    const p = new PongClient({ chain: 'mainnet' });
    expect(p.resolveToken('cUSD')).toBe('0x765DE816845861e75A25fCA122bb6898B8B1282a');
    expect(p.resolveFeeCurrency('USDC')).toBe('0x2F25deB3848C207fc8E0c34035B3Ba7fC157602B');
  });

  it('throws on write without wallet', async () => {
    const readOnly = new PongClient({ chain: 'testnet' });
    await expect(readOnly.checkIn()).rejects.toThrow('walletClient is required');
  });
});

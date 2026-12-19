import { NextResponse } from 'next/server';
import { requireAuth } from '@/lib/api-auth';
import { getBanks } from '@/lib/paystack';
import { UserRepo } from '@/lib/repositories';
import type { UserUpdateData } from '@/lib/repositories';
import { logger } from '@/lib/logger';

export async function GET() {
  const auth = await requireAuth();
  if (auth.error) return auth.error;

  const user = await UserRepo.findById(auth.user.id);
  if (!user) {
    return NextResponse.json({ error: 'User not found' }, { status: 404 });
  }

  return NextResponse.json({
    name: user.name,
    businessName: user.businessName,
    businessDescription: user.businessDescription,
    businessAddress: user.businessAddress,
    phoneNumber: user.phoneNumber,
    bankName: user.bankName,
    bankCode: user.bankCode,
    accountNumber: user.accountNumber,
    accountName: user.accountName,
  });
}

export async function PUT(request: Request) {
  const auth = await requireAuth();
  if (auth.error) return auth.error;

  try {
    const body = await request.json();
    const { name, businessName, phoneNumber, businessDescription, businessAddress, bankCode, accountNumber, accountName } = body;

    if (accountNumber && !/^\d{10}$/.test(accountNumber)) {
      return NextResponse.json({ error: 'Account number must be exactly 10 digits' }, { status: 400 });
    }

    let bankName: string | null = null;
    if (bankCode) {
      try {
        const banks = await getBanks('NG');
        const bank = banks.find(b => b.code === bankCode);
        bankName = bank?.name || null;
      } catch {
        logger.error('Failed to fetch bank name', { bankCode });
      }
    }

    const updateData: UserUpdateData = {};
    if (name) updateData.name = name;
    if (businessName) updateData.businessName = businessName;
    if (phoneNumber !== undefined) updateData.phoneNumber = phoneNumber;
    if (businessDescription !== undefined) updateData.businessDescription = businessDescription || null;
    if (businessAddress !== undefined) updateData.businessAddress = businessAddress || null;
    if (bankCode) { updateData.bankCode = bankCode; updateData.bankName = bankName || null; }
    if (accountNumber !== undefined) updateData.accountNumber = accountNumber || null;
    if (accountName !== undefined) updateData.accountName = accountName || null;

    await UserRepo.update(auth.user.id, updateData);

    logger.info('User profile updated', { userId: auth.user.id });
    return NextResponse.json({ success: true });
  } catch (err) {
    logger.error('Failed to update profile', err);
    return NextResponse.json({ error: 'Failed to update profile' }, { status: 500 });
  }
}

import { prisma } from './prisma';

type UserCreateData = {
  name: string;
  email: string | null;
  businessName: string;
  passwordHash?: string | null;
  phoneNumber?: string | null;
  businessCategory?: string | null;
  businessDescription?: string | null;
  businessAddress?: string | null;
  bankName?: string | null;
  bankCode?: string | null;
  accountNumber?: string | null;
  accountName?: string | null;
  onboardingCompleted: boolean;
  emailVerified?: boolean;
  emailVerifiedAt?: Date | null;
};

export type UserUpdateData = Partial<{
  name: string;
  email: string | null;
  businessName: string;
  phoneNumber: string | null;
  businessCategory: string | null;
  businessDescription: string | null;
  businessAddress: string | null;
  bankName: string | null;
  bankCode: string | null;
  accountNumber: string | null;
  accountName: string | null;
  onboardingCompleted: boolean;
  kycStatus: string;
  bvn: string | null;
  bvnVerifiedAt: Date | null;
  emailVerified: boolean;
  emailVerifiedAt: Date | null;
  passwordHash: string | null;
}>;

export const UserRepo = {
  findById(id: string) {
    return prisma.user.findUnique({ where: { id } });
  },

  findByEmail(email: string) {
    return prisma.user.findUnique({ where: { email } });
  },

  create(data: UserCreateData) {
    return prisma.user.create({ data });
  },

  update(id: string, data: UserUpdateData) {
    return prisma.user.update({ where: { id }, data });
  },
};

export const SessionRepo = {
  create(userId: string, token: string, expiresAt: Date) {
    return prisma.session.create({
      data: { userId, token, expiresAt },
    });
  },

  findByToken(token: string) {
    return prisma.session.findUnique({
      where: { token },
      include: { user: true },
    });
  },

  deleteByToken(token: string) {
    return prisma.session.deleteMany({ where: { token } });
  },

  deleteById(id: string) {
    return prisma.session.delete({ where: { id } });
  },
};

export const OAuthAccountRepo = {
  findUnique(provider: string, providerAccountId: string) {
    return prisma.oAuthAccount.findUnique({
      where: { provider_providerAccountId: { provider, providerAccountId } },
      include: { user: true },
    });
  },

  create(data: {
    userId: string;
    provider: string;
    providerAccountId: string;
    providerEmail?: string | null;
    providerUsername?: string | null;
  }) {
    return prisma.oAuthAccount.create({ data });
  },
};

type ProductCreateData = {
  userId: string;
  name: string;
  description: string;
  priceKobo: number;
  slug: string;
  imageUrl: string;
};

export const ProductRepo = {
  findByUser(userId: string) {
    return prisma.product.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' },
    });
  },

  findBySlug(slug: string) {
    return prisma.product.findUnique({
      where: { slug },
      include: { user: true },
    });
  },

  create(data: ProductCreateData) {
    return prisma.product.create({ data });
  },

  countActiveByUser(userId: string) {
    return prisma.product.count({
      where: { userId, isActive: true },
    });
  },

  findIdsByUser(userId: string) {
    return prisma.product.findMany({
      where: { userId },
      select: { id: true },
    });
  },
};

export const OrderRepo = {
  create(data: {
    productId: string;
    buyerEmail: string;
    buyerName?: string;
    amountKobo: number;
    txRef: string;
  }) {
    return prisma.order.create({ data });
  },

  findByTxRef(txRef: string) {
    return prisma.order.findUnique({
      where: { txRef },
      include: { product: { include: { user: true } } },
    });
  },

  findById(id: string) {
    return prisma.order.findUnique({
      where: { id },
      include: { product: { include: { user: true } } },
    });
  },

  findByUser(userId: string) {
    return prisma.order.findMany({
      where: { product: { userId } },
      include: { product: { select: { name: true, slug: true } } },
      orderBy: { createdAt: 'desc' },
    });
  },

  countPaidByProductIds(productIds: string[]) {
    return prisma.order.count({
      where: { productId: { in: productIds }, status: 'paid' },
    });
  },

  sumPaidByProductIds(productIds: string[]) {
    return prisma.order.aggregate({
      where: { productId: { in: productIds }, status: 'paid' },
      _sum: { amountKobo: true },
    });
  },

  updateStatus(id: string, status: 'paid' | 'failed') {
    return prisma.order.update({ where: { id }, data: { status } });
  },
};

export const PaymentRepo = {
  create(data: {
    orderId: string;
    gatewayReference: string;
    status: 'successful' | 'failed';
    paidAt: Date;
  }) {
    return prisma.payment.create({ data });
  },
};

export const ChargebackRepo = {
  async upsert(data: {
    transactionRef: string;
    amountKobo: number;
    reason: string | null;
    status: string;
    paystackEvent: string;
  }) {
    const order = await prisma.order.findUnique({
      where: { txRef: data.transactionRef },
      include: { product: true },
    });
    if (!order) {
      return null;
    }
    return prisma.chargeback.create({
      data: {
        orderId: order.id,
        userId: order.product.userId,
        transactionRef: data.transactionRef,
        amountKobo: data.amountKobo,
        reason: data.reason,
        status: data.status,
        paystackEvent: data.paystackEvent,
      },
    });
  },

  findByOrder(orderId: string) {
    return prisma.chargeback.findMany({ where: { orderId } });
  },
};

export const PayoutRepo = {
  create(data: {
    userId: string;
    amountKobo: number;
    reference: string;
    bankName: string;
    bankCode: string;
    accountNumber: string;
    accountName: string;
    narration?: string | null;
  }) {
    return prisma.payout.create({ data });
  },

  findByReference(reference: string) {
    return prisma.payout.findUnique({
      where: { reference },
      include: { user: true },
    });
  },

  findByUser(userId: string) {
    return prisma.payout.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' },
    });
  },

  updateStatus(reference: string, status: string, paystackId?: number) {
    return prisma.payout.update({
      where: { reference },
      data: { status, ...(paystackId ? { paystackId } : {}), ...(status === 'successful' ? { paidAt: new Date() } : {}) },
    });
  },

  sumPaidByUser(userId: string) {
    return prisma.payout.aggregate({
      where: { userId, status: 'successful' },
      _sum: { amountKobo: true },
    });
  },
};

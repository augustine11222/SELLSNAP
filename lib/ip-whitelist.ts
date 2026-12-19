const PAYSTACK_CIDR_BLOCKS = [
  '52.31.139.75/32',
  '52.49.173.169/32',
  '52.214.14.220/32',
];

function ipToInt(ip: string): number {
  return ip.split('.').reduce((acc, octet) => (acc << 8) + parseInt(octet, 10), 0) >>> 0;
}

function isIpInCidr(ip: string, cidr: string): boolean {
  const [rangeIp, bits] = cidr.split('/');
  const mask = ~(2 ** (32 - parseInt(bits, 10)) - 1);
  return (ipToInt(ip) & mask) === (ipToInt(rangeIp) & mask);
}

export function isPaystackIp(ip: string | null): boolean {
  if (!ip) return false;

  const customIps = (process.env.PAYSTACK_WHITELIST_IPS || '').split(',').map(s => s.trim()).filter(Boolean);
  if (customIps.length > 0) {
    return customIps.some(cidr => isIpInCidr(ip, cidr));
  }

  return PAYSTACK_CIDR_BLOCKS.some(cidr => isIpInCidr(ip, cidr));
}

export function extractClientIp(request: Request): string | null {
  return (
    request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ||
    request.headers.get('x-real-ip') ||
    request.headers.get('cf-connecting-ip') ||
    null
  );
}

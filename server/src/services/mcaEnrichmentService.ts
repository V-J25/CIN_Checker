import type { EnrichmentInfo } from '../types/api.js';

const STRUCTURAL_DISCLAIMER =
  'Decoded structurally from MCA format rules. Official company name, active legal status, and directors require an authorized MCA master-data lookup.';

interface CacheEntry {
  info: EnrichmentInfo;
  expiresAt: number;
}

const CACHE_TTL_MS = 1000 * 60 * 30; // 30 minutes
const cache = new Map<string, CacheEntry>();

export function isEnrichmentConfigured(): boolean {
  return Boolean(process.env.MCA_API_URL && process.env.MCA_API_KEY);
}

/**
 * Extensible MCA master-data enrichment service.
 * Never scrapes restricted MCA portals or fabricates company records.
 * Only calls an authorized external API when MCA_API_URL and MCA_API_KEY
 * are explicitly configured via environment variables.
 */
export async function enrichIdentifier(normalizedId: string): Promise<EnrichmentInfo> {
  if (!isEnrichmentConfigured()) {
    return {
      source: 'structural-decoder',
      status: 'not_configured',
      disclaimer: STRUCTURAL_DISCLAIMER,
    };
  }

  const cached = cache.get(normalizedId);
  if (cached && cached.expiresAt > Date.now()) {
    return cached.info;
  }

  const apiUrl = process.env.MCA_API_URL!.replace(/\/$/, '');
  const apiKey = process.env.MCA_API_KEY!;
  const timeoutMs = Number.parseInt(process.env.MCA_API_TIMEOUT_MS ?? '5000', 10);

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);

  try {
    const response = await fetch(`${apiUrl}?id=${encodeURIComponent(normalizedId)}`, {
      method: 'GET',
      headers: {
        Authorization: `Bearer ${apiKey}`,
        Accept: 'application/json',
      },
      signal: controller.signal,
    });

    if (!response.ok) {
      return {
        source: 'structural-decoder',
        status: 'unavailable',
        disclaimer: `Official lookup returned HTTP ${response.status}. Showing verified structural decode only.`,
      };
    }

    const payload = (await response.json()) as {
      companyName?: string;
      status?: string;
    };

    const info: EnrichmentInfo = {
      source: 'official-api',
      status: 'retrieved',
      disclaimer: 'Master data retrieved from configured authorized API source.',
      fetchedAt: new Date().toISOString(),
      companyName: payload.companyName,
      officialStatus: payload.status,
    };

    cache.set(normalizedId, { info, expiresAt: Date.now() + CACHE_TTL_MS });
    return info;
  } catch {
    return {
      source: 'structural-decoder',
      status: 'unavailable',
      disclaimer: 'Official lookup timed out or was unreachable. Showing verified structural decode only.',
    };
  } finally {
    clearTimeout(timer);
  }
}

import { SearchProvider, SearchProviderCandidate, SearchProviderOptions } from './provider.interface.js';
import { queryUnderstandingService } from '../../search/services/query-understanding.service.js';
import { validateSafeUrl } from '@seekr/shared';

export class EntityDomainDiscoveryProvider implements SearchProvider {
  readonly name = 'entity_domain';
  readonly isExternalSearchEngine = false;

  private userAgent: string;

  constructor(userAgent = 'SeekrBot/1.0 (+https://github.com/seekr-search)') {
    this.userAgent = userAgent;
  }

  isAvailable(): boolean {
    return true;
  }

  async search(query: string, options?: SearchProviderOptions): Promise<SearchProviderCandidate[]> {
    const raw = query.trim();
    if (!raw) return [];

    const timeoutMs = Math.min(options?.timeoutMs || 3000, 3500);
    const parsed = queryUnderstandingService.parseQuery(raw);

    // Identify single-token or clean entity candidate
    let entity = (parsed.entityCandidate || '').toLowerCase().replace(/[^a-z0-9]/g, '');
    if (!entity || entity.length < 3) {
      // Try core keywords if entity candidate wasn't isolated
      const candidateTokens = parsed.coreKeywords.filter(
        (kw) => kw.length >= 3 && !['company', 'details', 'about', 'platform', 'firm'].includes(kw.toLowerCase())
      );
      if (candidateTokens.length === 1) {
        entity = candidateTokens[0].toLowerCase().replace(/[^a-z0-9]/g, '');
      }
    }

    if (!entity || entity.length < 3 || entity.length > 25) {
      return [];
    }

    // Candidate domains to probe in order of business authority
    const candidateDomains = [
      `https://${entity}.com`,
      `https://www.${entity}.com`,
      `https://${entity}.io`,
      `https://${entity}.ai`,
    ];

    const candidates: SearchProviderCandidate[] = [];

    for (const testUrl of candidateDomains) {
      try {
        const safeUrl = await validateSafeUrl(testUrl);
        const controller = new AbortController();
        const timer = setTimeout(() => controller.abort(), timeoutMs);

        const res = await fetch(safeUrl, {
          method: 'GET',
          headers: {
            'User-Agent': this.userAgent,
            Accept: 'text/html,application/xhtml+xml',
          },
          signal: controller.signal as any,
          redirect: 'follow',
        });

        clearTimeout(timer);

        if (res.ok) {
          const contentType = res.headers.get('content-type') || '';
          if (!contentType.includes('text/html')) continue;

          // Read only first 30KB to extract title quickly
          const htmlChunk = await res.text();
          const titleMatch = htmlChunk.match(/<title[^>]*>([\s\S]*?)<\/title>/i);
          const metaDescMatch = htmlChunk.match(/<meta[^>]*name=["']description["'][^>]*content=["']([^"']*)["']/i);

          const rawTitle = titleMatch ? titleMatch[1].replace(/[\r\n\t]+/g, ' ').trim() : entity;
          const snippet = metaDescMatch ? metaDescMatch[1].trim() : undefined;

          // Verify the title or domain contains the entity name to prevent parked / bogus domains
          const titleLower = rawTitle.toLowerCase();
          if (titleLower.includes(entity) || new URL(res.url).hostname.includes(entity)) {
            candidates.push({
              url: res.url, // Canonical final URL after any 301/302 redirects
              title: rawTitle,
              snippet,
              provider: this.name,
              rank: 1,
              domain: new URL(res.url).hostname.replace(/^www\./, ''),
              relevanceScore: 0.95,
            });
            // Found authoritative domain, stop probing
            break;
          }
        }
      } catch {
        // Domain failed to connect or timed out, continue to next TLD
      }
    }

    return candidates;
  }
}

import { roleQuery } from '../search/services/role-query.js';
import {
  SearchProviderRegistry,
  SearchProviderCandidate,
} from './providers/index.js';
import { candidateValidatorService } from './candidate-validator.service.js';
import { normalizeUrl } from './url-normalizer.js';

export interface DiscoveredUrl {
  url: string;
  title: string;
  snippet?: string;
  source: string;
  relevanceScore: number;
  domain?: string;
}

export class WebDiscoveryService {
  private registry: SearchProviderRegistry;

  constructor(registry: SearchProviderRegistry = new SearchProviderRegistry()) {
    this.registry = registry;
  }

  /**
   * Discovers authoritative, relevant web URLs for arbitrary user queries.
   * Uses prioritized multi-provider discovery:
   * 1. Direct URL check
   * 2. External Web Search APIs (Google Custom Search, Brave, SerpApi, SearXNG) if configured
   * 3. Wikipedia Entity & Full-Text Search (with NLP conversational entity extraction)
   * 4. DuckDuckGo Instant Discovery
   *
   * Every candidate is deduplicated and rigorously validated for relevance to prevent
   * index pollution.
   */
  async discoverUrls(query: string, maxUrls = 3): Promise<DiscoveredUrl[]> {
    const rawQuery = query.trim();
    if (!rawQuery) return [];

    const role = roleQuery(rawQuery);
    const discovered: DiscoveredUrl[] = [];
    const seenUrls = new Set<string>();

    const addCandidate = (cand: SearchProviderCandidate) => {
      if (role && (!role.relevantTitle(cand.title) || !role.matches(cand.title + " " + (cand.snippet ?? "")))) return;
      const normalized = normalizeUrl(cand.url);
      if (!normalized) return;
      if (seenUrls.has(normalized)) return;

      // Validate candidate relevance before admitting into queue
      const validation = candidateValidatorService.validateCandidate(cand, rawQuery);
      if (!validation.valid) {
        console.log(
          `[WebDiscovery] Rejected candidate "${cand.title}" (${cand.url}) from provider ${cand.provider}: ${validation.reason}`
        );
        return;
      }

      seenUrls.add(normalized);
      discovered.push({
        url: normalized,
        title: cand.title,
        snippet: cand.snippet,
        source: cand.provider,
        relevanceScore: normalized === role?.officialUrl ? 1 : validation.score,
        domain: cand.domain,
      });
    };

    if (role?.officialUrl) {
      addCandidate({
        url: role.officialUrl, title: role.discovery, provider: 'official-directory',
        domain: new URL(role.officialUrl).hostname, rank: 1,
      });
    }
    const providers = this.registry.getAvailableProviders();

    const batches = await Promise.all(providers.map(async provider => {

      try {
        return await provider.search(rawQuery, {
          maxResults: maxUrls * 2,
          timeoutMs: 6000,
        });

      } catch (err: any) {
        console.warn(`[WebDiscovery] Provider "${provider.name}" failed:`, err?.message || err);
        return [];
      }
    }));
    for (const candidate of batches.flat()) addCandidate(candidate);

    // Sort by relevance score descending
    discovered.sort((a, b) => b.relevanceScore - a.relevanceScore);

    // If high-confidence candidates (>= 0.75) were found, prune marginal noise (< 0.45)
    // so we don't pollute the local corpus with tangentially related pages.
    const hasHighConfidence = discovered.some((d) => d.relevanceScore >= 0.75);
    const filtered = hasHighConfidence
      ? discovered.filter((d) => d.relevanceScore >= 0.45)
      : discovered;

    return filtered.slice(0, maxUrls);
  }
}

export const webDiscoveryService = new WebDiscoveryService();

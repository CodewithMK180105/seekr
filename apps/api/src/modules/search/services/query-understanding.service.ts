/**
 * Query Understanding Service
 * 
 * Provides robust, generic query classification, normalization, keyword extraction,
 * and intent detection without hardcoded person names, cities, or domain-specific heuristics.
 */

export type QueryCategory =
  | 'FACTUAL'
  | 'CONCEPTUAL'
  | 'TROUBLESHOOTING'
  | 'COMPARISON'
  | 'TECHNICAL_KEYWORD'
  | 'DIRECT_URL'
  | 'GIBBERISH'
  | 'AMBIGUOUS_SHORT';

export interface ParsedQuery {
  /** The untouched original query entered by the user */
  originalQuery: string;
  /** Normalized query with excess whitespace cleaned, retaining technical punctuation */
  normalizedQuery: string;
  /** Stripped query for lexical search engines without conversational prefixes */
  cleanedQuery: string;
  /** Core meaningful keywords extracted for relevance scoring */
  coreKeywords: string[];
  /** Primary named entity or subject candidate */
  entityCandidate?: string;
  /** Primary classified intent */
  category: QueryCategory;
  /** Whether the query has conversational phrasing (e.g. "Can you tell me...") */
  isConversational: boolean;
  /** Whether the query explicitly requests recent/fresh information */
  requiresFreshness: boolean;
  /** Whether the query is classified as gibberish/keyboard-mashing */
  isGibberish: boolean;
  /** Classification confidence score (0 to 1.0) */
  confidence: number;
}

const COMMON_STOP_WORDS = new Set([
  'a', 'about', 'above', 'after', 'again', 'against', 'all', 'am', 'an', 'and', 'any',
  'are', 'as', 'at', 'be', 'because', 'been', 'before', 'being', 'below', 'between',
  'both', 'but', 'by', 'can', 'could', 'did', 'do', 'does', 'doing', 'down', 'during',
  'each', 'few', 'for', 'from', 'further', 'had', 'has', 'have', 'having', 'he',
  'her', 'here', 'hers', 'herself', 'him', 'himself', 'his', 'how', 'i', 'if', 'in',
  'into', 'is', 'it', 'its', 'itself', 'just', 'me', 'more', 'most', 'my', 'myself',
  'no', 'nor', 'not', 'now', 'of', 'off', 'on', 'once', 'only', 'or', 'other', 'our',
  'ours', 'ourselves', 'out', 'over', 'own', 'same', 'she', 'should', 'so', 'some',
  'such', 'than', 'that', 'the', 'their', 'theirs', 'them', 'themselves', 'then',
  'there', 'these', 'they', 'this', 'those', 'through', 'to', 'too', 'under', 'until',
  'up', 'very', 'was', 'we', 'were', 'what', 'when', 'where', 'which', 'while', 'who',
  'whom', 'why', 'will', 'with', 'you', 'your', 'yours', 'yourself', 'yourselves'
]);

const CONVERSATIONAL_PREFIX_REGEX = /^(?:(?:can|could|would)\s+you\s+)?(?:please\s+)?(?:can\s+you\s+)?(?:tell\s+me(?:\s+everything|\s+all|\s+more)?(?:\s+(?:about|on))?|give\s+me(?:\s+the)?\s+(?:details|information|info)(?:\s+(?:about|on|for))?|show\s+me(?:\s+information|\s+info)?(?:\s+(?:about|on))?|provide\s+(?:details|information|info)(?:\s+(?:about|on|for))?|explain(?:\s+to\s+me)?(?:\s+(?:about|how))?|what\s+(?:is|are|was|were)|who\s+(?:is|was|were)|where\s+(?:is|was|were)|why\s+(?:is|was|are|does|do)|how\s+(?:does|do|can|to))\s+/i;

const TROUBLESHOOTING_REGEX = /\b(fail|failing|failed|error|deadlock|oom|crash|exception|timeout|slow|debug|troubleshoot|fix|issue|problem|broken|recovering|retry|retrying)\b/i;

const COMPARISON_REGEX = /\b(vs|versus|difference\s+between|compare|compared\s+to|better\s+than|or)\b/i;

const FRESHNESS_REGEX = /\b(latest|recent|recently|newest|current|today|2024|2025|2026|new|updated|release\s+notes)\b/i;

const URL_REGEX = /^(https?:\/\/[^\s]+|([a-zA-Z0-9-]+\.)+[a-zA-Z]{2,}(\/[^\s]*)?)$/i;

export class QueryUnderstandingService {
  /**
   * Parses and classifies a user search query.
   */
  parseQuery(rawQuery: string): ParsedQuery {
    const originalQuery = typeof rawQuery === 'string' ? rawQuery.trim() : '';
    if (!originalQuery) {
      return {
        originalQuery: '',
        normalizedQuery: '',
        cleanedQuery: '',
        coreKeywords: [],
        category: 'GIBBERISH',
        isConversational: false,
        requiresFreshness: false,
        isGibberish: true,
        confidence: 1.0,
      };
    }

    // 1. Direct URL detection
    if (URL_REGEX.test(originalQuery)) {
      return {
        originalQuery,
        normalizedQuery: originalQuery,
        cleanedQuery: originalQuery,
        coreKeywords: [originalQuery],
        category: 'DIRECT_URL',
        isConversational: false,
        requiresFreshness: false,
        isGibberish: false,
        confidence: 0.98,
      };
    }

    // 2. Gibberish detection
    const isGibberish = this.detectGibberish(originalQuery);
    if (isGibberish) {
      return {
        originalQuery,
        normalizedQuery: originalQuery.toLowerCase(),
        cleanedQuery: originalQuery,
        coreKeywords: [],
        category: 'GIBBERISH',
        isConversational: false,
        requiresFreshness: false,
        isGibberish: true,
        confidence: 0.95,
      };
    }

    // 3. Normalized query (collapse spaces, keep case for acronyms/entities)
    const normalizedQuery = originalQuery.replace(/\s+/g, ' ');

    // 4. Conversational prefix detection & cleaning
    const isConversational = CONVERSATIONAL_PREFIX_REGEX.test(normalizedQuery);
    let cleanedQuery = normalizedQuery.replace(CONVERSATIONAL_PREFIX_REGEX, '').replace(/[?!.]+$/, '').trim();
    if (!cleanedQuery) {
      cleanedQuery = normalizedQuery;
    }

    // 5. Freshness intent
    const requiresFreshness = FRESHNESS_REGEX.test(normalizedQuery);

    // 6. Keyword extraction
    const coreKeywords = this.extractKeywords(cleanedQuery);

    // 7. Entity candidate (first proper noun phrase or cleaned core)
    const entityCandidate = this.extractEntityCandidate(cleanedQuery);

    // 8. Category classification
    const category = this.classifyCategory(normalizedQuery, coreKeywords);

    return {
      originalQuery,
      normalizedQuery,
      cleanedQuery,
      coreKeywords,
      entityCandidate,
      category,
      isConversational,
      requiresFreshness,
      isGibberish: false,
      confidence: 0.90,
    };
  }

  /**
   * Extracts meaningful keywords while preserving technical terms and short acronyms.
   */
  extractKeywords(text: string): string[] {
    const tokens = text
      .toLowerCase()
      .replace(/[^a-z0-9_\-+#.]/g, ' ')
      .split(/\s+/)
      .filter((t) => t.length > 0);

    const keywords: string[] = [];
    for (const t of tokens) {
      // Clean leading/trailing punctuation while preserving C++, .NET, etc.
      const cleaned = t.replace(/^[.\-_]+|[.\-_]+$/g, '');
      if (cleaned.length === 0) continue;

      // Allow valid 2-letter tech acronyms (e.g. go, ip, ai, db, io, os, vm, ci, cd)
      if (cleaned.length === 1 && !['c', 'r'].includes(cleaned)) continue;

      if (!COMMON_STOP_WORDS.has(cleaned)) {
        keywords.push(cleaned);
        // Include individual sub-tokens for hyphenated or underscored compound terms (e.g. crispr-cas9 -> crispr, cas9)
        if (cleaned.includes('-') || cleaned.includes('_')) {
          const subTokens = cleaned.split(/[-_]+/).filter((s) => s.length > 1 && !COMMON_STOP_WORDS.has(s));
          for (const st of subTokens) {
            if (!keywords.includes(st)) {
              keywords.push(st);
            }
          }
        }
      }
    }

    return keywords.length > 0 ? keywords : tokens.filter((t) => t.length > 1);
  }

  /**
   * Generic gibberish and keyboard mash detector.
   * Protects legitimate technical terms, acronyms, and foreign names.
   */
  detectGibberish(text: string): boolean {
    const trimmed = text.trim();
    if (trimmed.length < 3) return false;

    // Check for extreme repeated punctuation/symbols: e.g. !@#$%^&*
    const alphaCount = (trimmed.match(/[a-zA-Z0-9]/g) || []).length;
    if (alphaCount === 0 || alphaCount / trimmed.length < 0.3) {
      return true;
    }

    const words = trimmed.split(/\s+/);
    if (words.length === 1) {
      const word = words[0];
      const lower = word.toLowerCase();

      // Check if it's an all-caps acronym of 2 to 6 letters (e.g. SSRF, HNSW, RDB, AOF, CRUD)
      if (/^[A-Z]{2,6}$/.test(word)) {
        return false;
      }

      // Check alphanumeric tech terms like K8s, IPv6, B2B, MP3, S3
      if (/^[a-zA-Z0-9]{2,6}$/.test(word) && /\d/.test(word) && /[a-zA-Z]/.test(word)) {
        return false;
      }

      // 4+ identical consecutive characters: e.g. aaaaa, zzzzz
      if (/(.)\1{3,}/.test(lower)) {
        return true;
      }

      // Letters-only inspection
      const alphaOnly = lower.replace(/[^a-z]/g, '');
      if (alphaOnly.length >= 5) {
        const vowels = (alphaOnly.match(/[aeiouy]/g) || []).length;

        // In English/Latin text, words of 5+ letters with zero vowels are gibberish (e.g. fttxtx, bcdfgh, jklmnp)
        if (vowels === 0) {
          return true;
        }

        // 5+ consecutive consonants without vowel (except common linguistic roots)
        if (/[^aeiouy]{5,}/.test(alphaOnly)) {
          const exceptions = ['strengths', 'lengths', 'angsts', 'catchphrase', 'rhythms', 'glycyl'];
          if (!exceptions.some((ex) => alphaOnly.includes(ex))) {
            return true;
          }
        }

        // Keyboard row mash: e.g. asdfgh, asdfghjk, qwertyuiop, zxcvbn
        const mashPatterns = [
          'asdfgh', 'dfghjk', 'fghjkl',
          'qwerty', 'wertyu', 'ertyui', 'rtyuio', 'tyuiop',
          'zxcvbn', 'xcvbnm'
        ];
        if (mashPatterns.some((pat) => alphaOnly.includes(pat))) {
          return true;
        }
      }
    }

    return false;
  }

  private extractEntityCandidate(cleanedQuery: string): string | undefined {
    // Strip leading articles
    const stripped = cleanedQuery.replace(/^(the|a|an)\s+/i, '').trim();
    if (!stripped) return undefined;

    // 1. Role/attribute-of-entity pattern: e.g. "CEO of Apple", "founder of SpaceX", "winner of IPL 2026"
    const roleOfEntityMatch = stripped.match(
      /^(?:the\s+)?(?:ceo|cto|cfo|coo|founder|co-founder|owner|president|prime\s+minister|chairman|chairperson|director|head|leader|capital|population|currency|winner|author|creator)\s+(?:of|for)\s+(?:the\s+)?(.+)$/i
    );
    if (roleOfEntityMatch && roleOfEntityMatch[1]) {
      const target = roleOfEntityMatch[1].trim();
      if (target.length >= 2) {
        return target;
      }
    }

    // 2. Strip leading question words/interrogative verbs if still present
    // e.g. "Who won the IPL in 2026" -> "IPL in 2026"
    const withoutInterrogative = stripped
      .replace(
        /^(?:who|what|which|when|where|why|how)\s+(?:is|are|was|were|did|does|do|has|have|had|can|could|will|would|won|founded|created|invented|built|made|owns|leads|runs|directed|wrote|discovered)?\s*(?:the|a|an)?\s*/i,
        ''
      )
      .trim();

    const searchSpace = withoutInterrogative || stripped;

    // 3. Detect proper multi-word capitalized entities or acronym phrases anywhere in the query
    // e.g. "Donald Trump", "Industrial Revolution", "Great Wall", "TATA IPL"
    const properNounPhraseMatch = searchSpace.match(
      /\b((?:[A-Z][a-z0-9]+|[A-Z]{2,}[0-9]*)(?:\s+(?:[A-Z][a-z0-9]+|[A-Z]{2,}[0-9]*))+)\b/
    );
    if (properNounPhraseMatch) {
      return properNounPhraseMatch[1];
    }

    // 4. Detect single proper noun or all-caps acronym (e.g. "Quantiphi", "IPL", "Redis", "PostgreSQL")
    const properMatches = searchSpace.match(/\b([A-Z][a-zA-Z0-9]{1,}|[A-Z]{2,}[0-9]*)\b/g);
    if (properMatches) {
      const genericSentenceStarters = new Set([
        'ceo', 'cto', 'cfo', 'coo', 'company', 'details', 'info', 'information',
        'history', 'overview', 'introduction', 'guide', 'tutorial', 'list',
        'difference', 'comparison', 'best', 'top', 'latest', 'modern',
      ]);
      const wordCount = searchSpace.split(/\s+/).length;
      for (const candidate of properMatches) {
        const lower = candidate.toLowerCase();
        if (COMMON_STOP_WORDS.has(lower) || candidate.length < 2) continue;
        // Skip generic nouns like "History" when they merely capitalize the start of a multi-word phrase
        const isFirstWord = searchSpace.startsWith(candidate);
        if (isFirstWord && wordCount >= 3 && genericSentenceStarters.has(lower)) {
          continue;
        }
        if (!genericSentenceStarters.has(lower) || wordCount <= 2) {
          return candidate;
        }
      }
    }

    // 5. Fallback for short, non-interrogative phrases (e.g. "paris", "clevertap", "vector similarity")
    const startsWithQuestion = /^(?:who|what|which|when|where|why|how)\b/i.test(stripped);
    if (!startsWithQuestion) {
      const words = searchSpace.split(/\s+/);
      if (words.length <= 4) {
        return searchSpace;
      }
    }

    return undefined;
  }

  private classifyCategory(query: string, keywords: string[]): QueryCategory {
    if (COMPARISON_REGEX.test(query)) {
      return 'COMPARISON';
    }
    if (TROUBLESHOOTING_REGEX.test(query)) {
      return 'TROUBLESHOOTING';
    }
    if (/^(how\s+(does|do|can|to)|what\s+is\s+(the\s+concept\s+of|a)?|explain)\b/i.test(query)) {
      return 'CONCEPTUAL';
    }
    if (
      /^(who\s+(is|was|were|are|won|founded|created|invented|built|directed|wrote|discovered|leads|owns)|where\s+(is|was|were)|when\s+(was|were|did)|what\s+(is|was)\s+the\s+(capital|ceo|founder|president|prime\s+minister|winner|population|currency))\b/i.test(
        query
      )
    ) {
      return 'FACTUAL';
    }
    if (keywords.length <= 2) {
      return 'AMBIGUOUS_SHORT';
    }
    return 'TECHNICAL_KEYWORD';
  }
}

export const queryUnderstandingService = new QueryUnderstandingService();

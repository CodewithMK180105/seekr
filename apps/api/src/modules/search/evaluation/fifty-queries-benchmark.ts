/**
 * 50-Prompt Comprehensive Search Quality Benchmark
 * 
 * Contains exactly 50 authentic plain-English questions:
 * - 25 In-Corpus questions matching indexed documentation (Redis, Postgres, Docker, BullMQ, Vector, SSRF)
 * - 25 Out-of-Corpus questions covering unindexed topics (Astronomy, Biology, History, General CS, Gibberish)
 * 
 * Evaluates end-to-end performance against the live system without any hardcoded shortcuts.
 */

export interface TestCase50 {
  id: string;
  query: string;
  type: 'IN_CORPUS' | 'OUT_OF_CORPUS' | 'GIBBERISH';
  category:
    | 'DATABASE'
    | 'NETWORKING'
    | 'QUEUES'
    | 'SECURITY'
    | 'VECTOR_SEARCH'
    | 'ASTRONOMY'
    | 'BIOLOGY'
    | 'HISTORY'
    | 'GENERAL_CS'
    | 'EDGE_GIBBERISH';
  targetTopic: string;
  expectedConcepts: string[];
  expectedAction: 'SUFFICIENT_RETURN_LOCAL' | 'TRIGGER_WEB_DISCOVERY' | 'REJECT_GIBBERISH' | 'ANY';
  expectedMinResults: number;
}

export const FIFTY_TEST_CASES: TestCase50[] = [
  // =========================================================================
  // GROUP A: 25 IN-CORPUS QUESTIONS (Context Present in Database)
  // =========================================================================

  // 1. Redis Persistence & Memory (5 queries)
  {
    id: 'TC01',
    query: 'How does Redis handle point-in-time snapshots with RDB files?',
    type: 'IN_CORPUS',
    category: 'DATABASE',
    targetTopic: 'Redis persistence',
    expectedConcepts: ['redis', 'rdb', 'snapshot'],
    expectedAction: 'SUFFICIENT_RETURN_LOCAL',
    expectedMinResults: 1,
  },
  {
    id: 'TC02',
    query: 'What is the main difference between append-only file (AOF) and RDB persistence in Redis?',
    type: 'IN_CORPUS',
    category: 'DATABASE',
    targetTopic: 'Redis persistence',
    expectedConcepts: ['redis', 'aof', 'persistence'],
    expectedAction: 'SUFFICIENT_RETURN_LOCAL',
    expectedMinResults: 1,
  },
  {
    id: 'TC03',
    query: 'How does Redis rewrite the AOF log in the background without blocking client requests?',
    type: 'IN_CORPUS',
    category: 'DATABASE',
    targetTopic: 'Redis persistence',
    expectedConcepts: ['redis', 'rewrite', 'aof'],
    expectedAction: 'SUFFICIENT_RETURN_LOCAL',
    expectedMinResults: 1,
  },
  {
    id: 'TC04',
    query: 'What happens if a Redis server crashes before persisting memory to disk?',
    type: 'IN_CORPUS',
    category: 'DATABASE',
    targetTopic: 'Redis persistence',
    expectedConcepts: ['redis', 'persistence', 'memory'],
    expectedAction: 'SUFFICIENT_RETURN_LOCAL',
    expectedMinResults: 1,
  },
  {
    id: 'TC05',
    query: 'Can Redis be configured to run completely in-memory without any persistence?',
    type: 'IN_CORPUS',
    category: 'DATABASE',
    targetTopic: 'Redis persistence',
    expectedConcepts: ['redis', 'persistence', 'disable'],
    expectedAction: 'SUFFICIENT_RETURN_LOCAL',
    expectedMinResults: 1,
  },

  // 2. PostgreSQL Indexing & Query Optimization (5 queries)
  {
    id: 'TC06',
    query: 'What are the primary index types available in PostgreSQL?',
    type: 'IN_CORPUS',
    category: 'DATABASE',
    targetTopic: 'Index Types',
    expectedConcepts: ['index', 'types', 'postgresql'],
    expectedAction: 'SUFFICIENT_RETURN_LOCAL',
    expectedMinResults: 1,
  },
  {
    id: 'TC07',
    query: 'When should a developer choose a GIN index instead of a standard B-tree index in PostgreSQL?',
    type: 'IN_CORPUS',
    category: 'DATABASE',
    targetTopic: 'Index Types',
    expectedConcepts: ['gin', 'btree', 'index'],
    expectedAction: 'SUFFICIENT_RETURN_LOCAL',
    expectedMinResults: 1,
  },
  {
    id: 'TC08',
    query: 'How do B-tree indexes speed up range queries and equality lookups in PostgreSQL?',
    type: 'IN_CORPUS',
    category: 'DATABASE',
    targetTopic: 'Index Types',
    expectedConcepts: ['b-tree', 'index', 'postgresql'],
    expectedAction: 'SUFFICIENT_RETURN_LOCAL',
    expectedMinResults: 1,
  },
  {
    id: 'TC09',
    query: 'Why does PostgreSQL sometimes perform a sequential scan even when an index exists on the column?',
    type: 'IN_CORPUS',
    category: 'DATABASE',
    targetTopic: 'Indexes',
    expectedConcepts: ['index', 'scan', 'postgresql'],
    expectedAction: 'SUFFICIENT_RETURN_LOCAL',
    expectedMinResults: 1,
  },
  {
    id: 'TC10',
    query: 'What is a partial index in PostgreSQL and how does it reduce storage overhead?',
    type: 'IN_CORPUS',
    category: 'DATABASE',
    targetTopic: 'Indexes',
    expectedConcepts: ['partial', 'index', 'postgresql'],
    expectedAction: 'SUFFICIENT_RETURN_LOCAL',
    expectedMinResults: 1,
  },

  // 3. Docker Networking & Bridge Drivers (4 queries)
  {
    id: 'TC11',
    query: 'How does the default bridge network driver work in Docker containers?',
    type: 'IN_CORPUS',
    category: 'NETWORKING',
    targetTopic: 'Bridge network driver',
    expectedConcepts: ['bridge', 'network', 'docker'],
    expectedAction: 'SUFFICIENT_RETURN_LOCAL',
    expectedMinResults: 1,
  },
  {
    id: 'TC12',
    query: 'What is the purpose of Docker container port mapping between host and container?',
    type: 'IN_CORPUS',
    category: 'NETWORKING',
    targetTopic: 'Networking overview',
    expectedConcepts: ['port', 'container', 'docker'],
    expectedAction: 'SUFFICIENT_RETURN_LOCAL',
    expectedMinResults: 1,
  },
  {
    id: 'TC13',
    query: 'How can containers communicate with each other on a user-defined bridge network in Docker?',
    type: 'IN_CORPUS',
    category: 'NETWORKING',
    targetTopic: 'Bridge network driver',
    expectedConcepts: ['containers', 'bridge', 'network'],
    expectedAction: 'SUFFICIENT_RETURN_LOCAL',
    expectedMinResults: 1,
  },
  {
    id: 'TC14',
    query: 'What is the difference between host networking and bridge networking in Docker?',
    type: 'IN_CORPUS',
    category: 'NETWORKING',
    targetTopic: 'Networking overview',
    expectedConcepts: ['host', 'bridge', 'docker'],
    expectedAction: 'SUFFICIENT_RETURN_LOCAL',
    expectedMinResults: 1,
  },

  // 4. BullMQ Background Job Queues (4 queries)
  {
    id: 'TC15',
    query: 'How do you configure automatic retries with exponential backoff for failed jobs in BullMQ?',
    type: 'IN_CORPUS',
    category: 'QUEUES',
    targetTopic: 'Retrying failing jobs | BullMQ',
    expectedConcepts: ['retry', 'jobs', 'bullmq'],
    expectedAction: 'SUFFICIENT_RETURN_LOCAL',
    expectedMinResults: 1,
  },
  {
    id: 'TC16',
    query: 'What happens when a background job exceeds its maximum retry attempts in BullMQ?',
    type: 'IN_CORPUS',
    category: 'QUEUES',
    targetTopic: 'Retrying failing jobs | BullMQ',
    expectedConcepts: ['failing', 'jobs', 'retry'],
    expectedAction: 'SUFFICIENT_RETURN_LOCAL',
    expectedMinResults: 1,
  },
  {
    id: 'TC17',
    query: 'How does BullMQ leverage Redis to manage distributed task queues and job locks?',
    type: 'IN_CORPUS',
    category: 'QUEUES',
    targetTopic: 'BullMQ',
    expectedConcepts: ['redis', 'job', 'bullmq'],
    expectedAction: 'ANY',
    expectedMinResults: 1,
  },
  {
    id: 'TC18',
    query: 'How can you delay a background job from processing immediately in BullMQ?',
    type: 'IN_CORPUS',
    category: 'QUEUES',
    targetTopic: 'BullMQ',
    expectedConcepts: ['job', 'bullmq', 'queue'],
    expectedAction: 'ANY',
    expectedMinResults: 1,
  },

  // 5. Vector Search, Embeddings & Cosine Similarity (4 queries)
  {
    id: 'TC19',
    query: 'What is the difference between Euclidean distance and cosine similarity when comparing vector embeddings?',
    type: 'IN_CORPUS',
    category: 'VECTOR_SEARCH',
    targetTopic: 'Cosine similarity',
    expectedConcepts: ['cosine', 'similarity', 'vector'],
    expectedAction: 'SUFFICIENT_RETURN_LOCAL',
    expectedMinResults: 1,
  },
  {
    id: 'TC20',
    query: 'How do vector databases perform approximate nearest neighbor search over high-dimensional vectors?',
    type: 'IN_CORPUS',
    category: 'VECTOR_SEARCH',
    targetTopic: 'Nearest neighbor search',
    expectedConcepts: ['nearest', 'neighbor', 'vector'],
    expectedAction: 'SUFFICIENT_RETURN_LOCAL',
    expectedMinResults: 1,
  },
  {
    id: 'TC21',
    query: 'What is pgvector and how does it enable vector indexing inside PostgreSQL?',
    type: 'IN_CORPUS',
    category: 'VECTOR_SEARCH',
    targetTopic: 'PostgreSQL',
    expectedConcepts: ['vector', 'postgresql'],
    expectedAction: 'ANY',
    expectedMinResults: 1,
  },
  {
    id: 'TC22',
    query: 'How does embedding dimensionality impact vector search retrieval accuracy?',
    type: 'IN_CORPUS',
    category: 'VECTOR_SEARCH',
    targetTopic: 'Vector database',
    expectedConcepts: ['vector', 'dimension', 'search'],
    expectedAction: 'ANY',
    expectedMinResults: 1,
  },

  // 6. Web Crawler Security & SSRF Protection (3 queries)
  {
    id: 'TC23',
    query: 'What is a server-side request forgery vulnerability in automated web scrapers?',
    type: 'IN_CORPUS',
    category: 'SECURITY',
    targetTopic: 'Server-side request forgery',
    expectedConcepts: ['ssrf', 'server-side', 'forgery'],
    expectedAction: 'SUFFICIENT_RETURN_LOCAL',
    expectedMinResults: 1,
  },
  {
    id: 'TC24',
    query: 'How can a crawler prevent attackers from making requests to internal private IP addresses like 127.0.0.1 or 169.254.169.254?',
    type: 'IN_CORPUS',
    category: 'SECURITY',
    targetTopic: 'Server-side request forgery',
    expectedConcepts: ['private', 'ip', 'ssrf'],
    expectedAction: 'SUFFICIENT_RETURN_LOCAL',
    expectedMinResults: 1,
  },
  {
    id: 'TC25',
    query: 'Why should an automated web crawler follow robots.txt directives and crawl-delay rules?',
    type: 'IN_CORPUS',
    category: 'SECURITY',
    targetTopic: 'Web crawler',
    expectedConcepts: ['crawler', 'robots', 'web'],
    expectedAction: 'ANY',
    expectedMinResults: 1,
  },

  // =========================================================================
  // GROUP B: 25 OUT-OF-CORPUS QUESTIONS (Context NOT Present in Database)
  // =========================================================================

  // 7. Astronomy & Space Exploration (5 queries)
  {
    id: 'TC26',
    query: 'How was the James Webb Space Telescope positioned at the Sun-Earth L2 Lagrange point?',
    type: 'OUT_OF_CORPUS',
    category: 'ASTRONOMY',
    targetTopic: 'James Webb Space Telescope',
    expectedConcepts: ['webb', 'telescope', 'lagrange'],
    expectedAction: 'TRIGGER_WEB_DISCOVERY',
    expectedMinResults: 1,
  },
  {
    id: 'TC27',
    query: 'What happens to matter when it crosses the event horizon of a supermassive black hole?',
    type: 'OUT_OF_CORPUS',
    category: 'ASTRONOMY',
    targetTopic: 'Black hole',
    expectedConcepts: ['black hole', 'event horizon', 'gravity'],
    expectedAction: 'TRIGGER_WEB_DISCOVERY',
    expectedMinResults: 1,
  },
  {
    id: 'TC28',
    query: 'How does nuclear fusion generate energy inside the core of the Sun?',
    type: 'OUT_OF_CORPUS',
    category: 'ASTRONOMY',
    targetTopic: 'Sun',
    expectedConcepts: ['fusion', 'nuclear', 'sun'],
    expectedAction: 'TRIGGER_WEB_DISCOVERY',
    expectedMinResults: 1,
  },
  {
    id: 'TC29',
    query: 'When did Neil Armstrong and Buzz Aldrin first land on the Moon during the Apollo 11 mission?',
    type: 'OUT_OF_CORPUS',
    category: 'ASTRONOMY',
    targetTopic: 'Apollo 11',
    expectedConcepts: ['apollo', 'moon', 'armstrong'],
    expectedAction: 'TRIGGER_WEB_DISCOVERY',
    expectedMinResults: 1,
  },
  {
    id: 'TC30',
    query: 'What scientific instruments does the Perseverance rover carry to detect signs of ancient microbial life on Mars?',
    type: 'OUT_OF_CORPUS',
    category: 'ASTRONOMY',
    targetTopic: 'Perseverance',
    expectedConcepts: ['perseverance', 'mars', 'rover'],
    expectedAction: 'TRIGGER_WEB_DISCOVERY',
    expectedMinResults: 1,
  },

  // 8. Biology, Genetics & Medicine (5 queries)
  {
    id: 'TC31',
    query: 'How does the light-dependent reaction of photosynthesis convert solar photons into ATP and NADPH?',
    type: 'OUT_OF_CORPUS',
    category: 'BIOLOGY',
    targetTopic: 'Photosynthesis',
    expectedConcepts: ['photosynthesis', 'atp', 'chlorophyll'],
    expectedAction: 'TRIGGER_WEB_DISCOVERY',
    expectedMinResults: 1,
  },
  {
    id: 'TC32',
    query: 'How does the CRISPR-Cas9 system identify and cleave target DNA sequences in molecular genetics?',
    type: 'OUT_OF_CORPUS',
    category: 'BIOLOGY',
    targetTopic: 'CRISPR',
    expectedConcepts: ['crispr', 'cas9', 'dna'],
    expectedAction: 'TRIGGER_WEB_DISCOVERY',
    expectedMinResults: 1,
  },
  {
    id: 'TC33',
    query: 'How was the double helix structure of DNA discovered by James Watson, Francis Crick, and Rosalind Franklin?',
    type: 'OUT_OF_CORPUS',
    category: 'BIOLOGY',
    targetTopic: 'DNA',
    expectedConcepts: ['dna', 'helix', 'watson'],
    expectedAction: 'TRIGGER_WEB_DISCOVERY',
    expectedMinResults: 1,
  },
  {
    id: 'TC34',
    query: 'How do mRNA vaccines train the human immune system to recognize pathogens?',
    type: 'OUT_OF_CORPUS',
    category: 'BIOLOGY',
    targetTopic: 'mRNA vaccine',
    expectedConcepts: ['mrna', 'vaccine', 'immune'],
    expectedAction: 'TRIGGER_WEB_DISCOVERY',
    expectedMinResults: 1,
  },
  {
    id: 'TC35',
    query: 'What role do mitochondria play in cellular respiration and energy production?',
    type: 'OUT_OF_CORPUS',
    category: 'BIOLOGY',
    targetTopic: 'Mitochondrion',
    expectedConcepts: ['mitochondria', 'cellular', 'respiration'],
    expectedAction: 'TRIGGER_WEB_DISCOVERY',
    expectedMinResults: 1,
  },

  // 9. World History & World Geography (5 queries)
  {
    id: 'TC36',
    query: 'What technological innovations triggered the Industrial Revolution in eighteenth-century Great Britain?',
    type: 'OUT_OF_CORPUS',
    category: 'HISTORY',
    targetTopic: 'Industrial Revolution',
    expectedConcepts: ['industrial', 'revolution', 'steam'],
    expectedAction: 'TRIGGER_WEB_DISCOVERY',
    expectedMinResults: 1,
  },
  {
    id: 'TC37',
    query: 'How did ancient Roman engineers design and construct monumental stone aqueducts to transport freshwater?',
    type: 'OUT_OF_CORPUS',
    category: 'HISTORY',
    targetTopic: 'Roman aqueduct',
    expectedConcepts: ['roman', 'aqueduct', 'water'],
    expectedAction: 'TRIGGER_WEB_DISCOVERY',
    expectedMinResults: 1,
  },
  {
    id: 'TC38',
    query: 'How did the discovery of the Rosetta Stone unlock the decipherment of ancient Egyptian hieroglyphs?',
    type: 'OUT_OF_CORPUS',
    category: 'HISTORY',
    targetTopic: 'Rosetta Stone',
    expectedConcepts: ['rosetta', 'stone', 'hieroglyph'],
    expectedAction: 'TRIGGER_WEB_DISCOVERY',
    expectedMinResults: 1,
  },
  {
    id: 'TC39',
    query: 'What is the geographical source and total length of the Amazon River in South America?',
    type: 'OUT_OF_CORPUS',
    category: 'HISTORY',
    targetTopic: 'Amazon River',
    expectedConcepts: ['amazon', 'river', 'south america'],
    expectedAction: 'TRIGGER_WEB_DISCOVERY',
    expectedMinResults: 1,
  },
  {
    id: 'TC40',
    query: 'Why was the Great Wall of China constructed across northern historical frontiers?',
    type: 'OUT_OF_CORPUS',
    category: 'HISTORY',
    targetTopic: 'Great Wall of China',
    expectedConcepts: ['great wall', 'china', 'defense'],
    expectedAction: 'TRIGGER_WEB_DISCOVERY',
    expectedMinResults: 1,
  },

  // 10. General Computer Science & Networking (5 queries)
  {
    id: 'TC41',
    query: 'What is the fundamental difference between TCP and UDP transmission protocols?',
    type: 'OUT_OF_CORPUS',
    category: 'GENERAL_CS',
    targetTopic: 'Transmission Control Protocol',
    expectedConcepts: ['tcp', 'udp', 'protocol'],
    expectedAction: 'TRIGGER_WEB_DISCOVERY',
    expectedMinResults: 1,
  },
  {
    id: 'TC42',
    query: 'How does the RSA public-key cryptosystem use prime factorization to encrypt data?',
    type: 'OUT_OF_CORPUS',
    category: 'GENERAL_CS',
    targetTopic: 'RSA',
    expectedConcepts: ['rsa', 'cryptography', 'prime'],
    expectedAction: 'TRIGGER_WEB_DISCOVERY',
    expectedMinResults: 1,
  },
  {
    id: 'TC43',
    query: 'How does generational garbage collection work in the Java Virtual Machine?',
    type: 'OUT_OF_CORPUS',
    category: 'GENERAL_CS',
    targetTopic: 'Garbage collection',
    expectedConcepts: ['garbage', 'collection', 'java'],
    expectedAction: 'TRIGGER_WEB_DISCOVERY',
    expectedMinResults: 1,
  },
  {
    id: 'TC44',
    query: 'What is the difference between a process and an execution thread in modern operating systems?',
    type: 'OUT_OF_CORPUS',
    category: 'GENERAL_CS',
    targetTopic: 'Thread',
    expectedConcepts: ['thread', 'process', 'operating system'],
    expectedAction: 'TRIGGER_WEB_DISCOVERY',
    expectedMinResults: 1,
  },
  {
    id: 'TC45',
    query: 'How does the HTTP/3 protocol improve web latency by utilizing QUIC over UDP?',
    type: 'OUT_OF_CORPUS',
    category: 'GENERAL_CS',
    targetTopic: 'HTTP/3',
    expectedConcepts: ['http/3', 'quic', 'udp'],
    expectedAction: 'TRIGGER_WEB_DISCOVERY',
    expectedMinResults: 1,
  },

  // 11. Edge Cases, Conversational Wrappers & Gibberish (5 queries)
  {
    id: 'TC46',
    query: 'Can you please search for fttxtx and tell me what that means?',
    type: 'GIBBERISH',
    category: 'EDGE_GIBBERISH',
    targetTopic: 'None',
    expectedConcepts: [],
    expectedAction: 'REJECT_GIBBERISH',
    expectedMinResults: 0,
  },
  {
    id: 'TC47',
    query: 'aslkdjfhlaksjdf',
    type: 'GIBBERISH',
    category: 'EDGE_GIBBERISH',
    targetTopic: 'None',
    expectedConcepts: [],
    expectedAction: 'REJECT_GIBBERISH',
    expectedMinResults: 0,
  },
  {
    id: 'TC48',
    query: 'zzxxqq99',
    type: 'GIBBERISH',
    category: 'EDGE_GIBBERISH',
    targetTopic: 'None',
    expectedConcepts: [],
    expectedAction: 'REJECT_GIBBERISH',
    expectedMinResults: 0,
  },
  {
    id: 'TC49',
    query: 'What happens when a xyzzyplughflam meets a quuxblorg in an empty room?',
    type: 'GIBBERISH',
    category: 'EDGE_GIBBERISH',
    targetTopic: 'None',
    expectedConcepts: [],
    expectedAction: 'ANY',
    expectedMinResults: 0,
  },
  {
    id: 'TC50',
    query: '!@#$%^&*()_+?',
    type: 'GIBBERISH',
    category: 'EDGE_GIBBERISH',
    targetTopic: 'None',
    expectedConcepts: [],
    expectedAction: 'REJECT_GIBBERISH',
    expectedMinResults: 0,
  },
];

export interface BenchmarkReportItem {
  id: string;
  query: string;
  type: 'IN_CORPUS' | 'OUT_OF_CORPUS' | 'GIBBERISH';
  category: string;
  expectedAction: string;
  actualAction: string;
  queryCategory: string;
  totalResults: number;
  latencyMs: number;
  topTitle: string;
  topUrl: string;
  isRelevant: boolean;
  passed: boolean;
  notes: string;
}

export async function runFiftyBenchmark(): Promise<{
  items: BenchmarkReportItem[];
  summary: {
    totalTests: number;
    passedTests: number;
    passRate: number;
    inCorpusPassed: number;
    inCorpusTotal: number;
    inCorpusPassRate: number;
    outOfCorpusPassed: number;
    outOfCorpusTotal: number;
    outOfCorpusPassRate: number;
    gibberishPassed: number;
    gibberishTotal: number;
    gibberishPassRate: number;
    meanLatencyMs: number;
    p50LatencyMs: number;
    p95LatencyMs: number;
    duplicatesFound: number;
  };
}> {
  console.log('================================================================');
  console.log('🔬 EXECUTING 50-PROMPT SEARCH QUALITY BENCHMARK SUITE');
  console.log(`Evaluating 25 In-Corpus + 25 Out-of-Corpus / Edge Queries`);
  console.log('================================================================\n');

  const reportItems: BenchmarkReportItem[] = [];
  const latencies: number[] = [];
  let duplicatesFound = 0;

  for (let i = 0; i < FIFTY_TEST_CASES.length; i++) {
    const tc = FIFTY_TEST_CASES[i];
    const encoded = encodeURIComponent(tc.query);
    const start = Date.now();

    let data: any = null;

    try {
      const response = await fetch(`http://localhost:4000/api/v1/search?q=${encoded}`, {
        method: 'GET',
        headers: { Accept: 'application/json' },
      });
      const json = (await response.json()) as any;
      if (json.success && json.data) {
        data = json.data;
      }
    } catch {
      // Ignore network errors during bench
    }

    const duration = Date.now() - start;
    latencies.push(duration);

    const results = data?.results || [];
    const count = data?.pagination?.total ?? results.length;
    const actualAction = data?.sufficiencyAction || (data?.dynamicallyCrawled ? 'TRIGGER_WEB_DISCOVERY' : 'SUFFICIENT_RETURN_LOCAL');
    const queryCategory = data?.queryCategory || 'UNKNOWN';
    const topDoc = results[0] || null;
    const topTitle = topDoc?.title || '(None)';
    const topUrl = topDoc?.url || '(None)';

    // Check document-level uniqueness in result set
    const seenUrls = new Set<string>();
    for (const r of results) {
      const key = r.documentId || r.url;
      if (seenUrls.has(key)) duplicatesFound++;
      seenUrls.add(key);
    }

    // Determine relevance
    let isRelevant = false;
    let notes = '';

    if (tc.type === 'GIBBERISH') {
      // Pass condition: Zero results returned, or explicitly rejected as gibberish
      const rejected = actualAction === 'REJECT_GIBBERISH' || count === 0;
      isRelevant = rejected;
      notes = rejected ? 'Correctly rejected with 0 results' : `Failed: returned ${count} unexpected matches`;
    } else {
      // Evaluate top-3 documents against target topic & expected concepts
      const topCandidates = results.slice(0, 3);
      let bestConceptScore = 0;
      let matchedRank = 0;

      for (let r = 0; r < topCandidates.length; r++) {
        const doc = topCandidates[r];
        const titleLower = (doc.title || '').toLowerCase();
        const contentLower = (doc.content || '').toLowerCase();
        const targetLower = tc.targetTopic.toLowerCase();

        const topicMatched =
          titleLower.includes(targetLower) ||
          (doc.url || '').toLowerCase().includes(targetLower.replace(/\s+/g, '_'));

        const conceptMatches = tc.expectedConcepts.filter(
          (c) => titleLower.includes(c.toLowerCase()) || contentLower.includes(c.toLowerCase())
        );
        const score = tc.expectedConcepts.length > 0 ? conceptMatches.length / tc.expectedConcepts.length : 0;

        if (topicMatched || score >= 0.5) {
          isRelevant = true;
          bestConceptScore = Math.max(bestConceptScore, score);
          matchedRank = r + 1;
          break;
        }
      }

      isRelevant = isRelevant && count >= tc.expectedMinResults;
      notes = isRelevant
        ? `Relevant doc found at Rank #${matchedRank} (${topTitle})`
        : `Insufficient match in top ${topCandidates.length} results (${topTitle})`;
    }

    // Check pass criteria
    let passed = false;
    if (tc.type === 'GIBBERISH') {
      passed = count === 0;
    } else if (tc.type === 'IN_CORPUS') {
      passed = isRelevant && count >= 1;
    } else if (tc.type === 'OUT_OF_CORPUS') {
      passed = isRelevant && count >= 1;
    }

    const reportItem: BenchmarkReportItem = {
      id: tc.id,
      query: tc.query,
      type: tc.type,
      category: tc.category,
      expectedAction: tc.expectedAction,
      actualAction,
      queryCategory,
      totalResults: count,
      latencyMs: duration,
      topTitle,
      topUrl,
      isRelevant,
      passed,
      notes,
    };

    reportItems.push(reportItem);

    const statusBadge = passed ? '✅ PASS' : '❌ FAIL';
    console.log(
      `[${tc.id}] ${statusBadge} | ${tc.type.padEnd(13)} | ${duration.toString().padStart(5)}ms | Results: ${count.toString().padStart(2)} | Action: ${actualAction.padEnd(23)} | "${tc.query.slice(0, 48)}..." -> ${topTitle.slice(0, 32)}`
    );
  }

  // Calculate summary metrics
  const totalTests = reportItems.length;
  const passedTests = reportItems.filter((r) => r.passed).length;
  const passRate = (passedTests / totalTests) * 100;

  const inCorpusItems = reportItems.filter((r) => r.type === 'IN_CORPUS');
  const inCorpusPassed = inCorpusItems.filter((r) => r.passed).length;
  const inCorpusPassRate = (inCorpusPassed / inCorpusItems.length) * 100;

  const outOfCorpusItems = reportItems.filter((r) => r.type === 'OUT_OF_CORPUS');
  const outOfCorpusPassed = outOfCorpusItems.filter((r) => r.passed).length;
  const outOfCorpusPassRate = (outOfCorpusPassed / outOfCorpusItems.length) * 100;

  const gibberishItems = reportItems.filter((r) => r.type === 'GIBBERISH');
  const gibberishPassed = gibberishItems.filter((r) => r.passed).length;
  const gibberishPassRate = (gibberishPassed / gibberishItems.length) * 100;

  latencies.sort((a, b) => a - b);
  const meanLatencyMs = Math.round(latencies.reduce((a, b) => a + b, 0) / latencies.length);
  const p50LatencyMs = latencies[Math.floor(latencies.length * 0.5)];
  const p95LatencyMs = latencies[Math.floor(latencies.length * 0.95)];

  const summary = {
    totalTests,
    passedTests,
    passRate,
    inCorpusPassed,
    inCorpusTotal: inCorpusItems.length,
    inCorpusPassRate,
    outOfCorpusPassed,
    outOfCorpusTotal: outOfCorpusItems.length,
    outOfCorpusPassRate,
    gibberishPassed,
    gibberishTotal: gibberishItems.length,
    gibberishPassRate,
    meanLatencyMs,
    p50LatencyMs,
    p95LatencyMs,
    duplicatesFound,
  };

  return { items: reportItems, summary };
}

// CLI execution entrypoint
if (import.meta.url.endsWith(process.argv[1]) || process.argv[1]?.includes('fifty-queries-benchmark')) {
  runFiftyBenchmark()
    .then(({ summary }) => {
      console.log('\n================================================================');
      console.log('📊 50-PROMPT BENCHMARK SUMMARY RESULTS');
      console.log('================================================================');
      console.log(`Total Test Cases   : ${summary.totalTests}`);
      console.log(`Passed             : ${summary.passedTests} / ${summary.totalTests} (${summary.passRate.toFixed(1)}%)`);
      console.log(`In-Corpus Quality  : ${summary.inCorpusPassed} / ${summary.inCorpusTotal} (${summary.inCorpusPassRate.toFixed(1)}%)`);
      console.log(`Out-of-Corpus      : ${summary.outOfCorpusPassed} / ${summary.outOfCorpusTotal} (${summary.outOfCorpusPassRate.toFixed(1)}%)`);
      console.log(`Gibberish Rejected : ${summary.gibberishPassed} / ${summary.gibberishTotal} (${summary.gibberishPassRate.toFixed(1)}%)`);
      console.log(`P50 Latency        : ${summary.p50LatencyMs}ms`);
      console.log(`P95 Latency        : ${summary.p95LatencyMs}ms`);
      console.log(`Mean Latency       : ${summary.meanLatencyMs}ms`);
      console.log(`Duplicate Documents: ${summary.duplicatesFound} (0 expected)`);
      console.log('================================================================\n');
    })
    .catch((err) => {
      console.error('Fatal benchmark error:', err);
      process.exit(1);
    });
}

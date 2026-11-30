import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createHash } from 'node:crypto';
import dotenv from 'dotenv';
import { prisma, getEmbeddingProvider } from '@seekr/shared';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
dotenv.config({ path: path.resolve(__dirname, '../.env') });
dotenv.config();

interface CorpusItem {
  chunkId: string;
  docTitle: string;
  docUrl: string;
  chunkIndex: number;
  snippet: string;
  content: string;
}

async function main() {
  console.log('🌱 Starting Seekr Corpus Seed to Neon Database...');

  const corpusPath = path.resolve(__dirname, '../scratch/corpus-chunks.json');
  if (!fs.existsSync(corpusPath)) {
    console.error(`❌ Corpus file not found at: ${corpusPath}`);
    process.exit(1);
  }

  const raw = fs.readFileSync(corpusPath, 'utf-8');
  const items: CorpusItem[] = JSON.parse(raw);
  console.log(`📋 Loaded ${items.length} chunks from scratch/corpus-chunks.json`);

  // Group chunks by document URL
  const docMap = new Map<string, { title: string; chunks: CorpusItem[] }>();
  for (const item of items) {
    if (!docMap.has(item.docUrl)) {
      docMap.set(item.docUrl, { title: item.docTitle, chunks: [] });
    }
    docMap.get(item.docUrl)!.chunks.push(item);
  }

  console.log(`📚 Found ${docMap.size} unique documents to seed.`);

  const provider = getEmbeddingProvider();
  console.log(`🤖 Using embedding provider: ${provider.name} (${provider.dimension} dimensions)`);

  let docCount = 0;
  let chunkCount = 0;

  for (const [url, docData] of docMap.entries()) {
    try {
      const parsedUrl = new URL(url);
      const domain = parsedUrl.hostname.replace(/^www\./, '');

      // 1. Ensure Source exists
      let source = await prisma.source.findFirst({
        where: { baseUrl: parsedUrl.origin },
      });

      if (!source) {
        source = await prisma.source.create({
          data: {
            name: domain,
            baseUrl: parsedUrl.origin,
            sourceType: url.includes('wikipedia.org') ? 'WIKIPEDIA_API' : 'DOCUMENTATION',
            status: 'ACTIVE',
          },
        });
      }

      // 2. Ensure Document exists
      const fullContent = docData.chunks.map((c) => c.content).join('\n\n');
      const contentHash = createHash('sha256').update(fullContent).digest('hex');

      const document = await prisma.document.upsert({
        where: { url },
        create: {
          sourceId: source.id,
          url,
          title: docData.title,
          content: fullContent,
          contentHash,
          crawledAt: new Date(),
        },
        update: {
          title: docData.title,
          content: fullContent,
          contentHash,
          updatedAt: new Date(),
        },
      });

      // 3. Generate embeddings in batch for these chunks
      const textsToEmbed = docData.chunks.map((c) => `${docData.title}\n\n${c.content}`);
      let embeddings: number[][];
      try {
        embeddings = await provider.embedBatch(textsToEmbed);
      } catch (err: any) {
        console.warn(`⚠️ Embedding batch failed for ${url} (${err?.message}); using zero-vector fallback.`);
        embeddings = docData.chunks.map(() => new Array(provider.dimension || 768).fill(0));
      }

      // 4. Insert chunks
      for (let i = 0; i < docData.chunks.length; i++) {
        const c = docData.chunks[i];
        const emb = embeddings[i] || new Array(provider.dimension || 768).fill(0);
        const vectorString = `[${emb.join(',')}]`;
        const tokenCount = Math.ceil(c.content.length / 4);

        await prisma.$executeRaw`
          INSERT INTO "document_chunks" (
            "id", "document_id", "chunk_index", "content", "embedding", "search_vector", "token_count", "created_at"
          ) VALUES (
            ${c.chunkId}::uuid,
            ${document.id}::uuid,
            ${c.chunkIndex},
            ${c.content},
            ${vectorString}::vector,
            setweight(to_tsvector('english', ${docData.title}), 'A') || setweight(to_tsvector('english', ${c.content}), 'B'),
            ${tokenCount},
            NOW()
          )
          ON CONFLICT ("document_id", "chunk_index") DO UPDATE SET
            "content" = EXCLUDED."content",
            "embedding" = EXCLUDED."embedding",
            "search_vector" = EXCLUDED."search_vector"
        `;
        chunkCount++;
      }

      docCount++;
      console.log(`✅ [${docCount}/${docMap.size}] Seeded: "${docData.title}" (${docData.chunks.length} chunks)`);
    } catch (docErr: any) {
      console.error(`❌ Failed seeding document ${url}:`, docErr?.message || docErr);
    }
  }

  console.log(`\n🎉 Corpus seeding complete!`);
  console.log(`📊 Successfully seeded ${docCount} documents and ${chunkCount} chunks into Neon.`);
}

main()
  .catch((e) => {
    console.error('Fatal seeding error:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });

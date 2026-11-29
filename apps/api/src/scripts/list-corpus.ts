import { prisma } from '@seekr/shared';

async function main() {
  const docs = await prisma.document.findMany({
    select: {
      id: true,
      title: true,
      url: true,
      _count: { select: { chunks: true } },
    },
    orderBy: { crawledAt: 'desc' },
  });

  console.log(`TOTAL_DOCUMENTS=${docs.length}`);
  docs.forEach((d, i) => {
    console.log(`${i + 1}. [${d.title}] (${d._count.chunks} chunks) -> ${d.url}`);
  });
}

main()
  .catch(console.error)
  .finally(async () => {
    await prisma.$disconnect();
  });

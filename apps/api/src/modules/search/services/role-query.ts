export function roleQuery(query: string) {
  const match = query.trim().match(/^(?:(?:who|what) (?:is|was) )?(?:the )?(?:current )?(ceo|cto|cfo|coo|founder|co-founder|owner|president|prime minister|chairman|chairperson|director|head|leader|capital|population|currency|winner|author|creator)\s+(?:of|for)\s+(?:the\s+)?(.+?)\s*[?.!]*$/i);
  if (!match) return;
  const groups = [['uk', 'u.k', 'united kingdom'], ['usa', 'u.s.a', 'united states', 'united states of america', 'u.s']];
  const names = groups.find(group => group.includes(match[2].toLowerCase())) ?? [match[2]];
  const normalize = (s: string) => ' ' + s.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, ' ').trim() + ' ';
  const office = match[1].toLowerCase();
  // Seed stable office pages only. The incumbent must come from the fetched document.
  const officialUrl = office === 'prime minister' && names.includes('united kingdom')
    ? 'https://www.gov.uk/government/ministers/prime-minister'
    : undefined;
  return {
    officialUrl,
    relevantTitle: (title: string) =>
      !/^(?:spouses?|wives|husbands?|children|family|residence|salary) of (?:the )?/i.test(title.trim()),
    matches: (text: string) => names.some(name => normalize(text).includes(normalize(name))),
    discovery: match[1] + ' of ' + (names[2] ?? match[2]),
  };
}

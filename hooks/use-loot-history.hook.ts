import { useLocalStorage } from './use-local-storage.hook';
import type { LootFormValues } from '../components/loot/LootGeneratorForm';
import type { LootItemType } from '../components/loot';

export interface GenerationEntry {
  timestamp: number;
  partyLevel: number;
  srdItemCount: number;
  randomItemCount: number;
  context: string;
  loot: LootItemType[];
  lootQuality?: LootFormValues['lootQuality'];
  includeEffects?: boolean;
  aiEnabled?: boolean;
}

export function formatLootSummary(entry: GenerationEntry) {
  const items = entry.loot.filter((item) => item.item && !item.coins).length;

  return [
    'Level ' + entry.partyLevel,
    items + (items === 1 ? ' item' : ' items'),
    entry.context,
  ]
    .filter(Boolean)
    .join(' \u2022 ');
}

export function useLootHistory() {
  const [history, setHistory] = useLocalStorage<GenerationEntry[]>(
    'lootHistory',
    [],
  );

  function addEntry(
    entry: Omit<GenerationEntry, 'timestamp'>,
  ): GenerationEntry {
    const newEntry: GenerationEntry = { ...entry, timestamp: Date.now() };
    setHistory((prev) => [newEntry, ...prev].slice(0, 10));

    return newEntry;
  }

  function removeEntry(timestamp: number) {
    setHistory((prev) => prev.filter((e) => e.timestamp !== timestamp));
  }

  function clearHistory() {
    setHistory([]);
  }

  return { history, addEntry, removeEntry, clearHistory };
}

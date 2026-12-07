import {
  pickDefaultAdventureId,
  recentAdventureIds,
} from '../defaultAdventure';

const adventure = (id: string, createdAt: string) => ({
  _id: id,
  createdAt: new Date(createdAt),
});

const encounter = (
  campaignId: string,
  adventureId: string | null,
  createdAt: string,
) => ({ campaignId, adventureId, createdAt });

describe('recentAdventureIds', () => {
  it('lists the adventures of a campaign by their newest encounter', () => {
    const encounters = [
      encounter('c', 'old', '2024-01-01T00:00:00.000Z'),
      encounter('c', 'new', '2024-03-01T00:00:00.000Z'),
      encounter('c', 'middle', '2024-02-01T00:00:00.000Z'),
    ];

    expect(recentAdventureIds(encounters, 'c')).toEqual([
      'new',
      'middle',
      'old',
    ]);
  });

  it('lists each adventure once', () => {
    const encounters = [
      encounter('c', 'one', '2024-01-01T00:00:00.000Z'),
      encounter('c', 'two', '2024-02-01T00:00:00.000Z'),
      encounter('c', 'one', '2024-03-01T00:00:00.000Z'),
    ];

    expect(recentAdventureIds(encounters, 'c')).toEqual(['one', 'two']);
  });

  it('ignores other campaigns and encounters without an adventure', () => {
    const encounters = [
      encounter('other', 'elsewhere', '2024-03-01T00:00:00.000Z'),
      encounter('c', null, '2024-02-01T00:00:00.000Z'),
      encounter('c', 'here', '2024-01-01T00:00:00.000Z'),
    ];

    expect(recentAdventureIds(encounters, 'c')).toEqual(['here']);
  });

  it('is empty without a campaign', () => {
    const encounters = [encounter('c', 'here', '2024-01-01T00:00:00.000Z')];

    expect(recentAdventureIds(encounters, undefined)).toEqual([]);
  });

  it('puts encounters without a usable date last', () => {
    const encounters = [
      { campaignId: 'c', adventureId: 'undated' },
      encounter('c', 'dated', '2024-01-01T00:00:00.000Z'),
    ];

    expect(recentAdventureIds(encounters, 'c')).toEqual(['dated', 'undated']);
  });
});

describe('pickDefaultAdventureId', () => {
  const adventures = [
    adventure('first', '2024-01-01'),
    adventure('second', '2024-02-01'),
  ];

  it('picks nothing when there are no adventures', () => {
    expect(pickDefaultAdventureId([], ['first'])).toBeUndefined();
  });

  it('picks the only adventure', () => {
    expect(pickDefaultAdventureId([adventures[0]], ['second'])).toBe('first');
  });

  it('picks the most recently used adventure', () => {
    expect(pickDefaultAdventureId(adventures, ['first', 'second'])).toBe(
      'first',
    );
  });

  it('skips recently used adventures that are not offered', () => {
    expect(pickDefaultAdventureId(adventures, ['gone', 'first'])).toBe('first');
  });

  it('picks the newest adventure when none was used', () => {
    expect(pickDefaultAdventureId(adventures, [])).toBe('second');
    expect(pickDefaultAdventureId([...adventures].reverse(), ['gone'])).toBe(
      'second',
    );
  });
});

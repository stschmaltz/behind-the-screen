import '@testing-library/jest-dom';
import React from 'react';
import { fireEvent, render, screen } from '@testing-library/react';
import MonsterStatBlock from '../MonsterStatBlock';
import { EncounterCharacter } from '../../../types/encounters';

jest.mock('../../../context/SpellsContext', () => ({
  useSpells: () => ({ spells: [], isLoading: false, error: null }),
}));

jest.mock('../../../hooks/use-monster-reference', () => ({
  useMonsterReference: () => null,
}));

const wolf: EncounterCharacter = {
  _id: 'wolf-1',
  name: 'Wolf',
  maxHP: 11,
  armorClass: 13,
  img_url: 'https://images.example.com/wolf.jpeg',
};

describe('MonsterStatBlock image', () => {
  it('shows the monster image while it loads', () => {
    render(<MonsterStatBlock monster={wolf} />);

    expect(screen.getByRole('img', { name: 'Wolf' })).toBeInTheDocument();
  });

  it('removes the image instead of showing a placeholder when it fails', () => {
    render(<MonsterStatBlock monster={wolf} />);

    fireEvent.error(screen.getByRole('img', { name: 'Wolf' }));

    expect(screen.queryByRole('img')).not.toBeInTheDocument();
    expect(screen.getByText('Wolf')).toBeInTheDocument();
  });

  it('tries again when the stat block switches to another monster', () => {
    const { rerender } = render(<MonsterStatBlock monster={wolf} />);
    fireEvent.error(screen.getByRole('img', { name: 'Wolf' }));

    rerender(
      <MonsterStatBlock
        monster={{
          ...wolf,
          _id: 'bandit-1',
          name: 'Bandit',
          img_url: 'https://images.example.com/bandit.jpeg',
        }}
      />,
    );

    expect(screen.getByRole('img', { name: 'Bandit' })).toBeInTheDocument();
  });
});

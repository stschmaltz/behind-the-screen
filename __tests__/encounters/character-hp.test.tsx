import '@testing-library/jest-dom';
import React from 'react';
import { render, screen } from '@testing-library/react';
import { CharacterHP } from '../../pages/encounters/[id]/ActiveEncounter/_components/CharacterHP';

const renderHP = (props: {
  currentHP: number;
  maxHP?: number;
  tempHP?: number;
}) =>
  render(
    <CharacterHP
      {...props}
      modifierType="damage"
      setModifierType={jest.fn()}
      modifierValue=""
      setModifierValue={jest.fn()}
      onApplyModifier={jest.fn()}
    />,
  );

describe('CharacterHP without a max HP', () => {
  it('does not paint temp HP in the same colour as the pill behind it', () => {
    renderHP({ currentHP: 12, tempHP: 5 });

    const tempHP = screen.getByText('(+5)');
    const pill = screen.getByText(/HP: 12/);

    expect(pill).toHaveClass('bg-info', 'text-info-content');
    expect(tempHP).not.toHaveClass('text-info');
  });

  it('uses the neutral pairing at 0 HP', () => {
    renderHP({ currentHP: 0 });

    const pill = screen.getByText(/HP: 0/);

    expect(pill).toHaveClass('bg-neutral', 'text-neutral-content');
    expect(pill).not.toHaveClass('text-white');
  });
});

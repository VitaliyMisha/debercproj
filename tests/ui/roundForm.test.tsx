// @vitest-environment jsdom

import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { type ChangeEvent, useState } from 'react';
import { afterEach, describe, expect, it } from 'vitest';
import RoundForm from '../../src/components/RoundForm';
import '../../src/i18n';

afterEach(cleanup);

const players = [
  { id: 1, name: 'Alice', winCount: 0 },
  { id: 2, name: 'Bob', winCount: 0 },
];

function Harness() {
  const [scores, setScores] = useState<Record<string, string>>({});
  return (
    <RoundForm
      players={players}
      scores={scores}
      onScoreChange={(e: ChangeEvent<HTMLInputElement>, id: number) => setScores((s) => ({ ...s, [id]: e.target.value }))}
      onAddRound={() => {}}
      roundNumber={1}
      isAddDisabled={false}
    />
  );
}

// Labels read «Встановити <token> для <name>»; the leading space keeps «ХВ» from matching «Б+ХВ».
const chip = (token: string, name: string) => screen.getByLabelText(new RegExp(` ${token} .*${name}`)) as HTMLButtonElement;

describe('RoundForm Б+ХВ chip', () => {
  it('fills БХВ and takes the Б slot from the other players', () => {
    render(<Harness />);
    fireEvent.click(chip('Б\\+ХВ', 'Alice'));
    expect((screen.getByLabelText(/Alice/, { selector: 'input' }) as HTMLInputElement).value).toBe('БХВ');
    expect(chip('Б\\+ХВ', 'Bob').disabled).toBe(true);
    expect(chip('Б', 'Bob').disabled).toBe(true);
    expect(chip('ХВ', 'Bob').disabled).toBe(false);
  });
});

describe('RoundForm photo score', () => {
  it('opens the photo sheet for a player and writes the total into their field', () => {
    render(<Harness />);
    fireEvent.click(screen.getByRole('button', { name: 'Очки з фото для Bob' }));
    fireEvent.click(screen.getByRole('button', { name: 'Козир ♠' }));
    fireEvent.click(screen.getByRole('button', { name: /Остання взятка/ }));
    fireEvent.click(screen.getByRole('button', { name: /Вписати 10 для Bob/ }));
    expect((screen.getByLabelText(/Bob/, { selector: 'input' }) as HTMLInputElement).value).toBe('10');
    expect(screen.queryByRole('button', { name: /Вписати/ })).toBeNull();
  });
});

describe('RoundForm table photo', () => {
  it('opens one sheet for the whole table', () => {
    render(<Harness />);
    fireEvent.click(screen.getByRole('button', { name: 'Одне фото на всіх' }));
    expect(screen.getByText('Очки з фото столу')).toBeTruthy();
  });
});

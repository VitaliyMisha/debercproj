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

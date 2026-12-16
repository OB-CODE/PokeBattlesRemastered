import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import '@testing-library/jest-dom';
import GameWonModal from './GameWonModal';

describe('GameWonModal', () => {
  test('renders nothing while closed', () => {
    render(<GameWonModal open={false} onClose={() => {}} finalScore={1234} rank="Pokémon Master" />);
    expect(screen.queryByText(/You caught them all/i)).not.toBeInTheDocument();
  });

  test('shows the score, rank and a parade of all 151 Pokémon', () => {
    render(<GameWonModal open onClose={() => {}} finalScore={42000} rank="Pokémon Master" />);

    expect(screen.getByText(/You caught them all/i)).toBeInTheDocument();
    expect(screen.getByText('151 / 151')).toBeInTheDocument();
    expect(screen.getByText('42,000')).toBeInTheDocument();
    expect(screen.getByText('Pokémon Master')).toBeInTheDocument();

    // Each Pokemon appears twice in its lane so the parade can loop.
    const sprites = Array.from(document.querySelectorAll('img')).map((img) => img.getAttribute('src'));
    const uniqueDexNumbers = new Set(sprites.map((src) => src?.match(/\/(\d+)\.png$/)?.[1]));
    expect(uniqueDexNumbers.size).toBe(151);
    expect(sprites).toHaveLength(302);
  });

  test('Keep playing closes the celebration', () => {
    const onClose = jest.fn();
    render(<GameWonModal open onClose={onClose} finalScore={100} rank="Novice Trainer" />);
    fireEvent.click(screen.getByRole('button', { name: /keep playing/i }));
    expect(onClose).toHaveBeenCalledTimes(1);
  });
});

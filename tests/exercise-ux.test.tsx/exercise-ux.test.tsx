import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';

import ExercisePage from '../components/ExercisePage';

const renderExercisePage = (
  exerciseZoneFilter: '🟢 Green' | '🟡 Yellow' | '🔴 Red' | 'All' | null = 'All',
  onExerciseZoneFilterChange: (zone: '🟢 Green' | '🟡 Yellow' | '🔴 Red' | 'All') => void = () => {},
) => render(
  <MemoryRouter><ExercisePage
    fatigueZone={null}
    exerciseZoneFilter={exerciseZoneFilter}
    isMyelomaPatient={false}
    onExerciseZoneFilterChange={onExerciseZoneFilterChange}
  /></MemoryRouter>
);

describe('Exercise UX', () => {
  afterEach(cleanup);

  it('moves the energy-zone filter with arrow keys and keeps a single Tab stop', async () => {
    const onExerciseZoneFilterChange = vi.fn();
    renderExercisePage('All', onExerciseZoneFilterChange);

    const user = userEvent.setup();
    const zoneGroup = screen.getByRole('radiogroup', { name: /Energy filter/ });
    const allRadio = within(zoneGroup).getByRole('radio', { name: 'All' });
    const greenRadio = within(zoneGroup).getByRole('radio', { name: '🟢 Green' });
    const redRadio = within(zoneGroup).getByRole('radio', { name: '🔴 Red' });

    expect(allRadio).toHaveAttribute('tabindex', '0');
    expect(greenRadio).toHaveAttribute('tabindex', '-1');

    allRadio.focus();
    await user.keyboard('{ArrowRight}');

    expect(onExerciseZoneFilterChange).toHaveBeenCalledWith('🟢 Green');
    expect(greenRadio).toHaveFocus();

    allRadio.focus();
    await user.keyboard('{ArrowLeft}');

    expect(onExerciseZoneFilterChange).toHaveBeenCalledWith('🔴 Red');
    expect(redRadio).toHaveFocus();
  });
});

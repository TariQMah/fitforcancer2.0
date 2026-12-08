import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';

import NutritionPage from '../components/NutritionPage';
import type { Recipe } from '../types';

const noop = () => {};

const renderNutritionPage = (
  recipeZoneFilter: '🟢 Green' | '🟡 Yellow' | '🔴 Red' | 'All' | null = 'All',
  onRecipeZoneFilterChange: (zone: '🟢 Green' | '🟡 Yellow' | '🔴 Red' | 'All') => void = noop,
  onCategoryFilterChange: (category: Recipe['category'] | 'All') => void = noop,
) => render(
  <MemoryRouter><NutritionPage
    fatigueZone={null}
    recipeZoneFilter={recipeZoneFilter}
    recipeCategoryFilter="All"
    recipeSearchQuery=""
    onRecipeZoneFilterChange={onRecipeZoneFilterChange}
    onCategoryFilterChange={onCategoryFilterChange}
    onSearchChange={noop}
  /></MemoryRouter>
);

describe('Nutrition UX', () => {
  afterEach(cleanup);

  it('uses plain-language benefit wording and the fatigue-first page intro', () => {
    renderNutritionPage();

    expect(screen.getByText(/Low-effort, treatment-aware food ideas/i)).toBeInTheDocument();
    expect(screen.getAllByText('Why it may help').length).toBeGreaterThan(0);
    expect(screen.queryByText('Nutritional Benefit')).not.toBeInTheDocument();
  });

  it('orders Red recipes from lowest-effort options first', () => {
    renderNutritionPage('🔴 Red');

    const recipeTitles = screen.getAllByRole('heading', { level: 3 }).map((heading) => heading.textContent);

    expect(recipeTitles).toEqual([
      'Energy Blitz Greek Yoghurt',
      'Custard & Pear Cup',
      'Creamed Rice Cup',
      'Fortified Milky Drink',
      'The "Crash" Shake',
      'Hydrating Watermelon & Mint Cooler',
    ]);
  });

  it('moves the energy-zone filter with arrow keys and keeps a single Tab stop', async () => {
    const onRecipeZoneFilterChange = vi.fn();
    renderNutritionPage('All', onRecipeZoneFilterChange);

    const user = userEvent.setup();
    const zoneGroup = screen.getByRole('radiogroup', { name: 'Nutrition energy zone filter' });
    const allRadio = within(zoneGroup).getByRole('radio', { name: 'All' });
    const greenRadio = within(zoneGroup).getByRole('radio', { name: '🟢 Green' });
    const redRadio = within(zoneGroup).getByRole('radio', { name: '🔴 Red' });

    expect(allRadio).toHaveAttribute('tabindex', '0');
    expect(greenRadio).toHaveAttribute('tabindex', '-1');

    allRadio.focus();
    await user.keyboard('{ArrowRight}');

    expect(onRecipeZoneFilterChange).toHaveBeenCalledWith('🟢 Green');
    expect(greenRadio).toHaveFocus();

    allRadio.focus();
    await user.keyboard('{ArrowLeft}');

    expect(onRecipeZoneFilterChange).toHaveBeenCalledWith('🔴 Red');
    expect(redRadio).toHaveFocus();
  });

  it('moves the recipe category filter with arrow keys and keeps a single Tab stop', async () => {
    const onCategoryFilterChange = vi.fn();
    renderNutritionPage('All', undefined, onCategoryFilterChange);

    const user = userEvent.setup();
    const categoryGroup = screen.getByRole('radiogroup', { name: 'Recipe category filter' });
    const allRadio = within(categoryGroup).getByRole('radio', { name: 'All' });
    const highProteinRadio = within(categoryGroup).getByRole('radio', { name: 'High Protein' });

    expect(allRadio).toHaveAttribute('tabindex', '0');
    expect(highProteinRadio).toHaveAttribute('tabindex', '-1');

    allRadio.focus();
    await user.keyboard('{ArrowRight}');

    expect(onCategoryFilterChange).toHaveBeenCalledWith('High Protein');
    expect(highProteinRadio).toHaveFocus();
  });
});

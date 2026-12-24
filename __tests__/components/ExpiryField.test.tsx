import React from 'react';
import { act, fireEvent, render, screen } from '@testing-library/react-native';
import { addDays, format } from 'date-fns';
import { ExpiryField } from '@/components/ExpiryField';
import { ISO_DATE_FORMAT } from '@/utils/date';

const inDays = (days: number) => format(addDays(new Date(), days), ISO_DATE_FORMAT);
const freshPlan = {
  suggestion: { date: inDays(7), note: 'Keeps about 7 days' },
  latestDate: inDays(7),
};
const isChecked = (id: string) => screen.getByTestId(id).props.accessibilityState?.checked;

describe('ExpiryField', () => {
  it('starts on the suggestion, with the custom date folded away', async () => {
    await render(
      <ExpiryField foodName="Tomato" value={inDays(7)} onChange={jest.fn()} plan={freshPlan} />
    );
    expect(screen.getByText('Keeps about 7 days')).toBeTruthy();
    expect(isChecked('date-suggestion')).toBe(true);
    expect(isChecked('date-custom')).toBe(false);
    expect(screen.queryByTestId('date-field-trigger')).toBeNull();
  });

  it('opens a calendar capped at the shelf life for a custom date', async () => {
    await render(
      <ExpiryField foodName="Tomato" value={inDays(7)} onChange={jest.fn()} plan={freshPlan} />
    );
    await act(async () => void fireEvent.press(screen.getByTestId('date-custom')));
    expect(isChecked('date-custom')).toBe(true);
    expect(screen.getByTestId('date-field-helper')).toHaveTextContent(/won't keep past/);
    const picker = screen.getByTestId('ios-date-picker');
    expect(format(new Date(picker.props.maximumDate), ISO_DATE_FORMAT)).toBe(inDays(7));
  });

  it('shows a saved custom date, and goes back to the suggestion', async () => {
    const onChange = jest.fn();
    await render(
      <ExpiryField foodName="Tomato" value={inDays(3)} onChange={onChange} plan={freshPlan} />
    );
    expect(isChecked('date-custom')).toBe(true);
    await act(async () => void fireEvent.press(screen.getByTestId('date-suggestion')));
    expect(onChange).toHaveBeenCalledWith(inDays(7));
  });

  it('is only a date picker when the food is unknown', async () => {
    const plan = { suggestion: null, latestDate: null };
    await render(<ExpiryField foodName="Dragon fruit" value="" onChange={jest.fn()} plan={plan} />);
    expect(screen.getByTestId('date-field-trigger')).toBeTruthy();
    expect(screen.queryByTestId('date-custom')).toBeNull();
  });

  it('locks the date of spoiled fresh food', async () => {
    const plan = { suggestion: null, latestDate: inDays(-2) };
    await render(
      <ExpiryField foodName="Tomato" value={inDays(-2)} onChange={jest.fn()} plan={plan} />
    );
    expect(screen.getByTestId('expiry-locked')).toBeTruthy();
    expect(screen.queryByTestId('date-field-trigger')).toBeNull();
  });
});

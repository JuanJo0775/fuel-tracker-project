import { act, fireEvent, screen } from '@testing-library/react';

export async function chooseOption(label, option) {
  await act(async () => fireEvent.click(screen.getByRole('combobox', { name: label })));
  await act(async () => fireEvent.click(screen.getByRole('option', { name: option })));
}

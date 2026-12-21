import { EMPTY_ITEM_SLOT, EngineResult, INITIAL_ITEMS_STATE, ItemSlotState } from '../types/adTypes';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { clothingTypes, straightQuotes } from '../adFormatting';
import { PreviewBar } from '../components/PreviewBar';
import App from '../App';

describe('Ad formatting', () => {
  it.each([
    ['', []], ['   ', []], ['2', ['2']], [' 2, 03, 2 ,5 ', ['2', '3', '5']],
    ['2,', null], ['2,,5', null], ['-2', null], ['0', null], ['2.5', null],
    ['2 3', null], ['3x', null], ['9007199254740992', null],
  ] as const)('validates types %s', (raw, expected) => {
    expect(clothingTypes(raw)).toEqual(expected);
  });

  it.each(['real estate', 'auto', 'items', 'business', 'work', 'dating', 'services'])(
    'normalizes %s output without changing punctuation or whitespace', category => {
      expect(straightQuotes('“' + category + '”  ‘owner’s’!')).toBe('"' + category + '"  \'owner\'s\'!');
    }
  );

  it.each([149, 150, 151])('counts and copies exactly %i characters', async length => {
    const writeText = vi.fn().mockResolvedValue(undefined);
    Object.assign(navigator, { clipboard: { writeText } });
    const text = '“' + 'a'.repeat(length - 2) + '”';
    render(<PreviewBar result={{ text, charCount: 0, validations: [], hasErrors: false, copyDisabled: false }}
      onClearAll={vi.fn()} />);
    expect(screen.getByTestId('char-counter')).toHaveTextContent(length + ' / 150 chars');
    fireEvent.click(screen.getByText('Copy AD'));
    await screen.findByText('Copied AD');
    expect(writeText).toHaveBeenCalledWith(screen.getByTestId('ad-preview').textContent);
    expect(writeText).toHaveBeenCalledWith(straightQuotes(text));
  });
});

// Opt in only with the isolated loopback fixture running. Never forward test requests elsewhere.
describe.runIf(import.meta.env.VITE_LOCAL_AD_TEST === '1')('Local protected generation', () => {
  it('preserves clothing modifiers, three item slots and the 150-character warning', async () => {
    const post = async (route: string, body: object, session?: string) => {
      const res = await fetch('http://127.0.0.1:8787/functions/v1/' + route, {
        method: 'POST',
        redirect: 'error',
        headers: {
          'Content-Type': 'application/json',
          Origin: 'http://127.0.0.1:5173',
          'x-device-id': 'isolated-items-test',
          ...(session ? { Authorization: 'Bearer ' + session } : {}),
        },
        body: JSON.stringify({ ...body, deviceId: 'isolated-items-test' }),
      });
      expect(res.ok).toBe(true);
      return res.json();
    };
    const { sessionToken } = await post('license-activate', { licenseKey: 'LOCAL-TEST', appSlug: 'rp-adbuilder' });
    const generate = async (...slots: ItemSlotState[]) => {
      const { result } = await post('protected-ad-generate', {
        category: 'items', state: { ...INITIAL_ITEMS_STATE, slots },
      }, sessionToken);
      return result as EngineResult;
    };
    const scarf: ItemSlotState = {
      ...EMPTY_ITEM_SLOT, source: 'clothing', selectedName: 'desert scarf mask', typeNumber: '2,3',
      color: 'red', luminous: true, gender: 'women', adjective: 'stylish',
    };
    const phrase = 'stylish red luminous desert scarf masks of types 2 and 3 for women';
    expect((await generate({ ...scarf, usePlural: true })).text).toContain(phrase);
    expect((await generate({ ...scarf, inBulk: true })).text).toContain(phrase + ' in bulk');
    expect((await generate({ ...scarf, quantity: '2' })).text).toContain('2 ' + phrase);
    expect((await generate({ ...scarf, typeNumber: '2,,3' })).hasErrors).toBe(true);
    const three = await generate(scarf, scarf, scarf);
    expect(three.text.match(/of types 2 and 3/g)).toHaveLength(3);
    expect(three.validations).toContainEqual(expect.objectContaining({ id: 'char-limit-warning' }));
    const baseLength = (await generate(scarf)).text.length;
    for (const length of [150, 151]) {
      const result = await generate({ ...scarf, color: 'a'.repeat(length - baseLength + scarf.color.length) });
      expect(result.text).toHaveLength(length);
      expect(result.validations.some(v => v.id === 'char-limit-warning')).toBe(length > 150);
    }
    for (const juice of ['attack juice', 'protection juice', 'juice']) {
      const result = await generate({
        ...EMPTY_ITEM_SLOT, selectedName: juice + '/s (10%, 20%, 25%)', variantValue: '25%,10%,25%',
      });
      expect(result.text).toContain('10% and 25% ' + juice);
    }
  });

  it('checks clothing, juice, prices and reset against the local engine', async () => {
    localStorage.clear();
    const http = globalThis.fetch;
    vi.stubGlobal('fetch', (url: string, init: RequestInit) => {
      if (new URL(url).origin !== 'http://127.0.0.1:8787') throw Error('Nonlocal test URL');
      return http(url, { ...init, redirect: 'error', headers: { ...init.headers, Origin: 'http://127.0.0.1:5173' } });
    });
    try {
      render(<App />);
      const change = (field: HTMLElement, value: string) => fireEvent.change(field, { target: { value } });
      const click = (name: string) => fireEvent.click(screen.getByText(name));
      const preview = async (expected: string) => {
        await waitFor(() => expect(screen.getByTestId('ad-preview').textContent).toBe(expected));
        expect(screen.getByTestId('char-counter')).toHaveTextContent(expected.length + ' / 150 chars');
      };
      change(await screen.findByLabelText('Activation Key'), 'LOCAL-TEST');
      click('Activate');
      fireEvent.click(await screen.findByRole('tab', { name: /Other Items/i }));
      click('Clothing');
      const select = (search: RegExp, name: string) => {
        const field = screen.getByPlaceholderText(search);
        fireEvent.focus(field);
        change(field, name);
        fireEvent.mouseDown(screen.getByText(name));
      };
      select(/Search clothing/, 'desert scarf mask');
      const types = screen.getByPlaceholderText('e.g. 2, 3, 5');
      for (const [verb, label] of [['Selling', 'Price'], ['Buying', 'Budget']]) {
        click(verb);
        for (const [raw, suffix] of [['', ''], ['2', ' of type 2'], [' 2, 3, 2 ', ' of types 2 and 3'], ['2,3,5', ' of types 2, 3 and 5']]) {
          change(types, raw);
          await preview(verb + ' desert scarf mask' + suffix + '. ' + label + ': Negotiable.');
        }
        expect(screen.getByText(/Add Item.*1\/3/)).toBeInTheDocument();
        change(types, '2,-1');
        expect(types).toHaveAttribute('aria-invalid', 'true');
        expect(screen.getByText('Copy AD')).toBeDisabled();
        change(types, '');
      }
      click('Clear All');
      select(/Search item/i, 'juice/s (10%, 20%, 25%)');
      for (const [verb, label] of [['Selling', 'Price'], ['Buying', 'Budget']]) {
        click(verb);
        for (const expected of ['10%', '20%', '25%', '10% and 20%', '10% and 25%', '20% and 25%', '10%, 20% and 25%']) {
          for (const pct of ['25%', '20%', '10%']) {
            const box = screen.getByLabelText(pct) as HTMLInputElement;
            if (box.checked !== expected.includes(pct)) fireEvent.click(box);
          }
          await preview(verb + ' a ' + expected + ' juice. ' + label + ': Negotiable.');
        }
        const price = document.getElementById('items-shared-price')!;
        change(price, '330k');
        await preview(verb + ' a 10%, 20% and 25% juice. ' + label + ': $330.000');
        change(price, '');
      }
      click('Clear All');
      expect(screen.queryByLabelText('10%')).toBeNull();
      await waitFor(() => expect(screen.getByTestId('char-counter')).toHaveTextContent('0 / 150'));
    } finally {
      vi.unstubAllGlobals();
    }
  }, 20000);
});

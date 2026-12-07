import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import App from '../App';

const MOCK_CATALOG = {
  vehicles: {
    cars: [{ name: 'Albany Cassian', stateValue: '$3.500.000' }],
    motorcycles: [{ name: 'Akuma', stateValue: '$199.000' }],
    boats: [{ name: 'Dinghy', stateValue: '$75.000' }],
    planes: [{ name: 'Alpha-Z1', stateValue: '$2.000.000' }],
    helicopters: [{ name: 'Buzzard', stateValue: '$8.500.000' }],
  },
  vehicleAliases: {
    aliases: [{ oldName: 'Albany Escalade', newName: 'Albany Cassian', category: 'car' }],
  },
  items: {
    items: [
      {
        raw: 'battery/batteries',
        singular: 'battery',
        plural: 'batteries',
        subCategory: 'general',
        countable: true,
        isMass: false,
        isPluralOnly: false,
        variantType: 'none',
        variants: null,
        typeRange: null,
        fixedColor: null,
      },
    ],
  },
  clothing: {
    items: [
      {
        name: 'T-shirt',
        pluralName: 'T-shirts',
        isPluralOnly: false,
        category: 'TOP',
        genderScope: 'men',
      },
    ],
    brandComparison: [{ realBrand: 'Adidas', fakeBrand: 'Abibas' }],
  },
  classifications: {
    topTypes: [{ typeNumber: 1, item: 'red OFF luminous T-shirt' }],
    pantsTypes: [{ typeNumber: 1, item: 'Up-Green luminous pants of type 1' }],
    spatialSoundTracks: [{ typeNumber: 1, name: 'Sad Violin', fullText: 'spatial sound track of type 1 (Sad Violin)' }],
    monowheels: [{ typeNumber: 1, color: 'gold', fullText: 'gold Monowheel' }],
  },
  locations: {
    locations: [
      { name: 'Vinewood Hills', case: 'upper', prepositions: ['in', 'near'], allowedCategories: ['real_estate', 'business'] },
    ],
  },
  businesses: {
    genericTypes: [{ id: 'private_business', label: 'Private business', outputName: 'private business' }],
    officialTypes: [{ name: '24/7 Store', aliases: [] }],
    plantationBeds: [10, 15, 20],
    plantationSeeds: ['Cabbage', 'Pineapple', 'Pumpkin', 'Mandarin'],
  },
  jobs: {
    constructionSites: [{ number: 1, locationPhrase: 'on Vespucci Boulevard' }],
    constructionRoles: [{ name: 'driver', plural: 'drivers', isGeneric: false, aliases: [] }],
    generalJobs: [{ name: 'driver', plural: 'drivers', aliases: [] }],
  },
  datingPermittedTypes: [
    { id: 'date', label: 'Looking for a date', template: 'Looking for a date.' },
    { id: 'specific_person', label: 'Looking for a specific person', template: 'Looking for {fullName}.' },
  ],
};

describe('RPAdBuilder-Licensed Integration', () => {
  beforeEach(() => {
    localStorage.clear();
    vi.restoreAllMocks();
  });

  it('shows Activation screen initially and rejects invalid or expired keys', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValueOnce(
      new Response(
        JSON.stringify({ ok: false, code: 'EXPIRED', message: 'License has expired.' }),
        { status: 403, headers: { 'Content-Type': 'application/json' } }
      )
    );

    render(<App />);
    expect(screen.getByTestId('license-status-badge')).toHaveTextContent('Unlicensed');
    expect(screen.queryByRole('tab', { name: 'Real Estate' })).not.toBeInTheDocument();

    fireEvent.change(screen.getByLabelText('Activation Key'), {
      target: { value: 'VLM-RPAD-EXPI-RED1-0001' },
    });
    fireEvent.click(screen.getByRole('button', { name: /Activate/i }));

    await waitFor(() => {
      expect(screen.getByRole('alert')).toHaveTextContent('License has expired.');
      expect(screen.getByTestId('license-status-badge')).toHaveTextContent('Expired');
    });
  });

  it('unlocks builder on valid key, calls protected backend for generation, supports Copy/Clear, and locks on revocation', async () => {
    let revoked = false;
    const writeText = vi.fn().mockResolvedValue(undefined);
    Object.assign(navigator, { clipboard: { writeText } });

    vi.spyOn(globalThis, 'fetch').mockImplementation(async (input, init) => {
      const url = String(input);
      if (url.endsWith('/functions/v1/license-activate')) {
        return new Response(
          JSON.stringify({
            ok: true,
            sessionToken: 'tok-valid-123',
            licenseStatus: 'active',
            isLifetime: false,
            firstActivatedAt: '2026-12-07T12:00:00.000Z',
            expiresAt: '2026-12-14T12:00:00.000Z',
            sessionExpiresAt: '2026-12-07T12:15:00.000Z',
            maxDevices: 1,
            customerName: 'Licensed User',
          }),
          { status: 200 }
        );
      }
      if (url.endsWith('/functions/v1/protected-ad-catalog')) {
        return new Response(JSON.stringify({ ok: true, catalog: MOCK_CATALOG }), { status: 200 });
      }
      if (url.endsWith('/functions/v1/protected-ad-generate')) {
        if (revoked) {
          return new Response(
            JSON.stringify({ ok: false, code: 'REVOKED', message: 'License has been revoked.' }),
            { status: 403 }
          );
        }
        const body = JSON.parse(String(init?.body ?? '{}'));
        const gs = body.state?.garageSpaces ? ` with ${body.state.garageSpaces} g.s.` : '';
        const text = `Selling a house${gs}. Price: Negotiable.`;
        return new Response(
          JSON.stringify({
            ok: true,
            result: { text, charCount: text.length, validations: [], hasErrors: false, copyDisabled: false },
          }),
          { status: 200 }
        );
      }
      return new Response(JSON.stringify({ ok: false }), { status: 404 });
    });

    render(<App />);
    fireEvent.change(screen.getByLabelText('Activation Key'), {
      target: { value: 'VLM-RPAD-GOOD-KEY1-9999' },
    });
    fireEvent.click(screen.getByRole('button', { name: /Activate/i }));

    await waitFor(() => {
      expect(screen.getByTestId('active-license-info')).toHaveTextContent('Licensed User');
      expect(screen.getByTestId('ad-preview')).toHaveTextContent(
        'Selling a house. Price: Negotiable.'
      );
    });

    // Click horizontal 5 g.s. checkbox -> protected API updates preview
    fireEvent.click(screen.getByLabelText('5 g.s.'));
    await waitFor(() => {
      expect(screen.getByTestId('ad-preview')).toHaveTextContent(
        'Selling a house with 5 g.s.. Price: Negotiable.'
      );
    });

    // Copy AD works
    fireEvent.click(screen.getByRole('button', { name: /Copy AD/i }));
    await waitFor(() => {
      expect(writeText).toHaveBeenCalledWith('Selling a house with 5 g.s.. Price: Negotiable.');
    });

    // Simulate license revocation on next backend call
    revoked = true;
    fireEvent.click(screen.getByRole('button', { name: /Clear All/i }));

    await waitFor(() => {
      expect(screen.getByRole('alert')).toHaveTextContent('License has been revoked.');
      expect(screen.getByTestId('license-status-badge')).toHaveTextContent('Revoked');
    });
  });

  it('sends x-device-id header on protected requests and ends session cleanly on Deactivate', async () => {
    const seenDeviceHeaders: Array<string | null> = [];

    vi.spyOn(globalThis, 'fetch').mockImplementation(async (input, init) => {
      const headers = new Headers(init?.headers);
      seenDeviceHeaders.push(headers.get('x-device-id'));
      const url = String(input);

      if (url.endsWith('/functions/v1/license-activate')) {
        return new Response(
          JSON.stringify({
            ok: true,
            sessionToken: 'tok-dev-hdr',
            licenseStatus: 'active',
            isLifetime: false,
            firstActivatedAt: '2026-12-07T12:00:00.000Z',
            expiresAt: '2026-12-08T12:00:00.000Z',
            sessionExpiresAt: '2026-12-07T12:15:00.000Z',
            maxDevices: 1,
            customerName: 'Bound Device User',
          }),
          { status: 200 }
        );
      }
      if (url.endsWith('/functions/v1/protected-ad-catalog')) {
        return new Response(JSON.stringify({ ok: true, catalog: MOCK_CATALOG }), { status: 200 });
      }
      if (url.endsWith('/functions/v1/protected-ad-generate')) {
        const text = 'Selling a house. Price: Negotiable.';
        return new Response(
          JSON.stringify({
            ok: true,
            result: { text, charCount: text.length, validations: [], hasErrors: false, copyDisabled: false },
          }),
          { status: 200 }
        );
      }
      if (url.endsWith('/functions/v1/license-deactivate')) {
        return new Response(JSON.stringify({ ok: true, deviceBindingReleased: false }), { status: 200 });
      }
      return new Response(JSON.stringify({ ok: false }), { status: 404 });
    });

    render(<App />);
    fireEvent.change(screen.getByLabelText('Activation Key'), {
      target: { value: 'VLM-RPAD-HDR1-TEST-0001' },
    });
    fireEvent.click(screen.getByRole('button', { name: /Activate/i }));

    await waitFor(() => {
      expect(screen.getByTestId('active-license-info')).toHaveTextContent('Bound Device User');
    });

    fireEvent.click(screen.getByRole('button', { name: /Deactivate/i }));
    await waitFor(() => {
      expect(screen.getByTestId('license-status-badge')).toHaveTextContent('Unlicensed');
      expect(screen.getByRole('alert')).toHaveTextContent(
        'Session ended. Enter your bound activation key to unlock.'
      );
    });

    expect(seenDeviceHeaders.length).toBeGreaterThanOrEqual(4);
    expect(seenDeviceHeaders.every((val) => typeof val === 'string' && val.startsWith('web-'))).toBe(true);
  });
});

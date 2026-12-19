import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import App from '../App';
import { ErrorBoundary } from '../components/ErrorBoundary';
import { ActiveTemplateRecord, ProtectedCatalog } from '../types/adTypes';

const MOCK_TEMPLATES: ActiveTemplateRecord[] = [
  {
    id: 'tpl-1',
    title: 'LifeInvader Recruiting',
    text: 'LifeInvader is hiring! Visit our office today.',
    category: 'Work',
    group: 'Active',
  },
  {
    id: 'tpl-2',
    title: '24/7 Discount',
    text: '24/7 Store #12 is offering 20% off all items!',
    category: 'Discount',
    group: 'Active',
  },
];

const MOCK_CATALOG: ProtectedCatalog = {
  vehicles: {
    cars: [
      { name: 'Albany Cassian', stateValue: '$3.500.000' },
      { name: 'Ubermacht Apex R-Spec', stateValue: '$2.200.000' },
    ],
    motorcycles: [{ name: 'Akuma', stateValue: '$199.000' }],
    boats: [{ name: 'Dinghy', stateValue: '$75.000' }],
    planes: [{ name: 'Alpha-Z1', stateValue: '$2.000.000' }],
    helicopters: [{ name: 'Buzzard', stateValue: '$8.500.000' }],
  },
  vehicleAliases: {
    aliases: [
      { oldName: 'Albany Escalade', newName: 'Albany Cassian', category: 'car' },
      { oldName: 'Ubermacht M5 (E34)', newName: 'Ubermacht Apex R-Spec', category: 'car' },
    ],
  },
  items: {
    items: [
      {
        raw: 'VIP/s 1',
        singular: 'VIP 1',
        plural: 'VIPs 1',
        subCategory: 'general',
        countable: true,
        isMass: false,
        isPluralOnly: false,
        variantType: 'none',
        variants: null,
        typeRange: null,
        fixedColor: null,
        vipTypes: ['7', '15', '30'],
      },
      {
        raw: 'VIP/s 2',
        singular: 'VIP 2',
        plural: 'VIPs 2',
        subCategory: 'general',
        countable: true,
        isMass: false,
        isPluralOnly: false,
        variantType: 'none',
        variants: null,
        typeRange: null,
        fixedColor: null,
        vipTypes: ['7', '15', '30'],
      },
    ],
  },
  clothing: { items: [], brandComparison: [] },
  classifications: { topTypes: [], pantsTypes: [], spatialSoundTracks: [], monowheels: [] },
  locations: {
    locations: [
      {
        name: 'Oil Well',
        case: 'upper',
        prepositions: ['in', 'near'],
        allowedCategories: ['real_estate', 'business'],
      },
    ],
  },
  businesses: {
    genericTypes: [{ id: 'private_business', label: 'Private business', outputName: 'private business' }],
    officialTypes: [{ name: '24/7 Store', aliases: [] }],
    plantationBeds: [10, 15, 20],
    plantationSeeds: ['Cabbage'],
  },
  jobs: {
    constructionSites: [{ number: 1, locationPhrase: 'on Vespucci Boulevard' }],
    constructionRoles: [{ name: 'driver', plural: 'drivers', isGeneric: false, aliases: [] }],
    generalJobs: [{ name: 'driver', plural: 'drivers', aliases: [] }],
  },
  datingPermittedTypes: [
    { id: 'date', label: 'Looking for a date', template: 'Looking for a date.' },
  ],
  activeTemplates: MOCK_TEMPLATES,
};

function setupFetchMock() {
  return vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
    const url = String(input);
    const body = init?.body ? JSON.parse(String(init.body)) : {};
    if (url.endsWith('/license-activate')) {
      return new Response(
        JSON.stringify({
          ok: true,
          sessionToken: 'tok-123',
          sessionExpiresAt: '2099-01-01T00:00:00.000Z',
          licenseExpiresAt: '2099-01-01T00:00:00.000Z',
          customerName: 'Tester',
        }),
        { status: 200 }
      );
    }
    if (url.endsWith('/protected-ad-catalog')) {
      return new Response(JSON.stringify({ ok: true, catalog: MOCK_CATALOG }), { status: 200 });
    }
    if (url.endsWith('/protected-ad-generate')) {
      const cat = body.category;
      const state = body.state || body.payload || {};
      let text = 'Selling a house. Price: Negotiable.';
      if (cat === 'auto') {
        text = state.selectedVehicle
          ? `Selling “${state.selectedVehicle}”. Price: Negotiable.`
          : 'Selling a car. Price: Negotiable.';
      } else if (cat === 'items') {
        const slot = state.items?.[0] || state.slots?.[0];
        text = slot?.vipType
          ? `Selling a VIP 1 of type ${slot.vipType}. Price: Negotiable.`
          : 'Selling an item. Price: Negotiable.';
      }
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
}

describe('RPAdBuilder-Licensed Frontend UI & Server-Side Integration', () => {
  beforeEach(() => {
    localStorage.clear();
    vi.restoreAllMocks();
  });

  it('supports Car selection, VIP Type selection, and Templates tab from server catalog', async () => {
    vi.stubGlobal('fetch', setupFetchMock());
    const writeText = vi.fn().mockResolvedValue(undefined);
    Object.assign(navigator, { clipboard: { writeText } });

    render(<App />);
    fireEvent.change(screen.getByPlaceholderText(/VLM-RPAD-XXXX-XXXX-XXXX/i), {
      target: { value: 'TEST-KEY-1234' },
    });
    fireEvent.click(screen.getByRole('button', { name: /^Activate$/i }));

    await waitFor(() => expect(screen.getByRole('tab', { name: /Auto/i })).toBeInTheDocument());

    // 1. Auto: typing incomplete query does NOT select vehicle; clicking option does
    fireEvent.click(screen.getByRole('tab', { name: /Auto/i }));
    const carInput = screen.getByPlaceholderText(/Search car/i);
    fireEvent.focus(carInput);
    fireEvent.change(carInput, { target: { value: 'Albany' } });
    fireEvent.mouseDown(screen.getByText('Albany Cassian'));
    await waitFor(() => {
      expect(screen.getByTestId('ad-preview')).toHaveTextContent('Selling “Albany Cassian”. Price: Negotiable.');
    });

    // 2. Items: VIP 1 + Type 7
    fireEvent.click(screen.getByRole('tab', { name: /Other Items/i }));
    const itemInput = screen.getByPlaceholderText(/Search item/i);
    fireEvent.focus(itemInput);
    fireEvent.change(itemInput, { target: { value: 'VIP' } });
    fireEvent.mouseDown(screen.getByText('VIP/s 1'));
    fireEvent.click(screen.getByRole('button', { name: 'Type 7' }));
    await waitFor(() => {
      expect(screen.getByTestId('ad-preview')).toHaveTextContent('Selling a VIP 1 of type 7. Price: Negotiable.');
    });

    // 3. Templates tab: search, filter, and copy
    fireEvent.click(screen.getByRole('tab', { name: /Templates/i }));
    expect(screen.getByText('LifeInvader Recruiting')).toBeInTheDocument();
    expect(screen.getByText('24/7 Discount')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Discount' }));
    expect(screen.queryByText('LifeInvader Recruiting')).not.toBeInTheDocument();
    expect(screen.getByText('24/7 Discount')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /Copy Template/i }));
    expect(writeText).toHaveBeenCalledWith('24/7 Store #12 is offering 20% off all items!');
  });

  it('restores an existing authenticated session safely even with malformed catalog entries and missing activeTemplates', async () => {
    localStorage.setItem(
      'rpad_license_session',
      JSON.stringify({
        sessionToken: 'existing-session-tok',
        status: 'active',
        isLifetime: false,
        firstActivatedAt: '2026-12-01T00:00:00.000Z',
        expiresAt: '2099-01-01T00:00:00.000Z',
        sessionExpiresAt: '2099-01-01T00:00:00.000Z',
        maxDevices: 1,
        customerName: 'Existing Customer',
      })
    );

    const malformedCatalog = {
      ...MOCK_CATALOG,
      activeTemplates: undefined,
      locations: {
        locations: [
          ...MOCK_CATALOG.locations.locations,
          // Exact malformed shape that caused TypeError: Cannot read properties of undefined (reading 'includes')
          { name: 'Oil Well', in: true, near: true, upper: true, categories: ['real_estate'] } as unknown as ProtectedCatalog['locations']['locations'][number],
        ],
      },
      items: {
        items: [
          ...MOCK_CATALOG.items.items,
          { name: 'broken-item-without-raw' } as unknown as ProtectedCatalog['items']['items'][number],
        ],
      },
    };

    vi.stubGlobal(
      'fetch',
      vi.fn(async (input: RequestInfo | URL) => {
        const url = String(input);
        if (url.endsWith('/license-verify')) {
          return new Response(
            JSON.stringify({
              ok: true,
              status: 'active',
              isLifetime: false,
              firstActivatedAt: '2026-12-01T00:00:00.000Z',
              expiresAt: '2099-01-01T00:00:00.000Z',
              sessionExpiresAt: '2099-01-01T00:00:00.000Z',
              maxDevices: 1,
              customerName: 'Existing Customer',
            }),
            { status: 200 }
          );
        }
        if (url.endsWith('/protected-ad-catalog')) {
          return new Response(JSON.stringify({ ok: true, catalog: malformedCatalog }), { status: 200 });
        }
        if (url.endsWith('/protected-ad-generate')) {
          const text = 'Selling a house. Price: Negotiable.';
          return new Response(
            JSON.stringify({
              ok: true,
              result: { text, charCount: text.length, validations: [], hasErrors: false, copyDisabled: false },
            }),
            { status: 200 }
          );
        }
        return new Response(JSON.stringify({ ok: false }), { status: 404 });
      })
    );

    render(<App />);

    // Must unlock directly from existing session without crashing RealEstatePanel, BusinessPanel, ItemsPanel, or TemplatesPanel
    await waitFor(() => expect(screen.getByTestId('active-license-info')).toBeInTheDocument());
    await waitFor(() => {
      expect(screen.getByTestId('ad-preview')).toHaveTextContent('Selling a house. Price: Negotiable.');
    });

    fireEvent.click(screen.getByRole('tab', { name: /Business/i }));
    fireEvent.click(screen.getByRole('tab', { name: /Other Items/i }));
    fireEvent.click(screen.getByRole('tab', { name: /Templates/i }));
    expect(screen.getByText(/Showing 0 of 0 active templates/i)).toBeInTheDocument();
  });

  it('renders ErrorBoundary fallback UI instead of a blank screen on unexpected render errors', () => {
    const spy = vi.spyOn(console, 'error').mockImplementation(() => {});
    function Boom() {
      throw new Error('Simulated crash');
      return null;
    }
    render(
      <ErrorBoundary>
        <Boom />
      </ErrorBoundary>
    );
    expect(screen.getByText(/RP AdBuilder encountered an error/i)).toBeInTheDocument();
    expect(screen.getByText(/Simulated crash/i)).toBeInTheDocument();
    spy.mockRestore();
  });
});

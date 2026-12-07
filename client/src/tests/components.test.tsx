import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { describe, expect, it, vi } from 'vitest';
import { AdSpace, Button, CarCard, Input, ProductCard } from '@/components';

describe('Phase 1 Design System Components', () => {
  it('renders Button with loading and click handling', async () => {
    const user = userEvent.setup();
    const onClick = vi.fn();

    render(<Button onClick={onClick}>Explore Mini Cars</Button>);
    await user.click(screen.getByRole('button', { name: 'Explore Mini Cars' }));
    expect(onClick).toHaveBeenCalledTimes(1);

    render(<Button isLoading>Saving</Button>);
    expect(screen.getByRole('button', { name: 'Saving' })).toBeDisabled();
  });

  it('renders Input error state accessibly', () => {
    render(<Input label="Email" error="Invalid email" />);
    const input = screen.getByLabelText('Email');
    expect(input).toHaveAttribute('aria-invalid', 'true');
    expect(screen.getByRole('alert')).toHaveTextContent('Invalid email');
  });

  it('renders ProductCard in LKR with discount and stock status', () => {
    render(
      <MemoryRouter>
        <ProductCard
          product={{
            id: 'p1',
            name: 'BMW M3 E30 1:18',
            slug: 'bmw-m3-e30-118',
            brandName: 'AUTOart',
            scale: '1:18',
            price: 40000,
            discountPercent: 10,
            stock: 2,
            imageUrl: '/test.jpg',
          }}
          onAddToCart={vi.fn()}
        />
      </MemoryRouter>,
    );

    expect(screen.getByText('LKR 36,000')).toBeInTheDocument();
    expect(screen.getByText('-10%')).toBeInTheDocument();
    expect(screen.getByText('Only 2 left')).toBeInTheDocument();
  });

  it('renders CarCard with Not available for null specifications', () => {
    render(
      <MemoryRouter>
        <CarCard
          car={{
            id: 'c1',
            manufacturerName: 'BMW',
            manufacturerSlug: 'bmw',
            model: 'M5',
            generation: 'F90',
            slug: 'm5-f90',
            productionYearsLabel: '2017–2023',
            imageUrl: '/m5.jpg',
            maxPowerHp: 600,
            zeroToHundredSec: null,
            drivetrain: 'AWD',
          }}
        />
      </MemoryRouter>,
    );

    expect(screen.getByText('600 hp')).toBeInTheDocument();
    expect(screen.getByText('Not available')).toBeInTheDocument();
  });

  it('renders AdSpace placeholder with reserved height and label', () => {
    render(<AdSpace slotKey="home_below_hero" minHeightPx={120} />);
    const aside = screen.getByLabelText('Advertisement');
    expect(aside).toHaveStyle({ minHeight: '120px' });
    expect(screen.getByText('Advertisement')).toBeInTheDocument();
  });
});

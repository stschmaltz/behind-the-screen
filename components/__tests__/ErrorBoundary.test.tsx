import '@testing-library/jest-dom';
import React from 'react';
import { render, screen } from '@testing-library/react';
import ErrorBoundary from '../ErrorBoundary';

const Broken: React.FC = () => {
  throw new Error('render failed');
};

describe('ErrorBoundary', () => {
  let consoleError: jest.SpyInstance;

  beforeEach(() => {
    consoleError = jest.spyOn(console, 'error').mockImplementation(() => {});
  });

  afterEach(() => {
    consoleError.mockRestore();
  });

  it('shows its children while they render', () => {
    render(
      <ErrorBoundary fallback={<p>Something broke</p>}>
        <p>All good</p>
      </ErrorBoundary>,
    );

    expect(screen.getByText('All good')).toBeInTheDocument();
    expect(screen.queryByText('Something broke')).not.toBeInTheDocument();
  });

  it('shows the fallback and reports the error when a child throws', () => {
    const onError = jest.fn();

    render(
      <ErrorBoundary fallback={<p>Something broke</p>} onError={onError}>
        <Broken />
      </ErrorBoundary>,
    );

    expect(screen.getByText('Something broke')).toBeInTheDocument();
    expect(onError).toHaveBeenCalledWith(
      expect.objectContaining({ message: 'render failed' }),
    );
  });
});

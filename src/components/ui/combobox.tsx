'use client';

import * as React from 'react';
import { Check, ChevronsUpDown, Plus } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover';
import { Input } from '@/components/ui/input';

export interface ComboboxOption {
  value: string;
  label: string;
  metadata?: Record<string, any>;
}

export interface ComboboxProps {
  options: ComboboxOption[];
  value: string;
  onChange: (value: string) => void;
  onCreateNew?: (inputValue: string) => Promise<void> | void;
  placeholder?: string;
  emptyMessage?: string;
  searchPlaceholder?: string;
  allowCustom?: boolean;
  disabled?: boolean;
  className?: string;
  isLoading?: boolean;
}

export function Combobox({
  options,
  value,
  onChange,
  onCreateNew,
  placeholder = 'Select option...',
  emptyMessage = 'No options found.',
  searchPlaceholder = 'Search...',
  allowCustom = false,
  disabled = false,
  className,
  isLoading = false,
}: ComboboxProps) {
  const [open, setOpen] = React.useState(false);
  const [searchValue, setSearchValue] = React.useState('');
  const [creating, setCreating] = React.useState(false);

  // Get selected option label
  const selectedOption = options.find((option) => option.value === value);
  const displayValue = selectedOption?.label || placeholder;

  // Filter options based on search
  const filteredOptions = React.useMemo(() => {
    if (!searchValue) return options;

    const lowerSearch = searchValue.toLowerCase();
    return options.filter((option) =>
      option.label.toLowerCase().includes(lowerSearch)
    );
  }, [options, searchValue]);

  // Check if search value matches any existing option
  const exactMatch = options.find(
    (option) => option.label.toLowerCase() === searchValue.toLowerCase()
  );

  // Show "Create new" option when:
  // 1. allowCustom is true
  // 2. There's a search value
  // 3. No exact match exists
  // 4. onCreateNew handler is provided
  const showCreateNew =
    allowCustom && searchValue.trim() && !exactMatch && onCreateNew;

  const handleSelect = (selectedValue: string) => {
    onChange(selectedValue === value ? '' : selectedValue);
    setOpen(false);
    setSearchValue('');
  };

  const handleCreateNew = async () => {
    if (!onCreateNew || !searchValue.trim() || creating) return;

    setCreating(true);
    try {
      await onCreateNew(searchValue.trim());
      setSearchValue('');
      setOpen(false);
    } catch (error) {
      console.error('Error creating new option:', error);
    } finally {
      setCreating(false);
    }
  };

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button
          variant="outline"
          role="combobox"
          aria-expanded={open}
          className={cn(
            'w-full justify-between cursor-pointer',
            !selectedOption && 'text-muted-foreground',
            className
          )}
          disabled={disabled || isLoading}
        >
          <span className="truncate">{isLoading ? 'Loading...' : displayValue}</span>
          <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
        </Button>
      </PopoverTrigger>
      <PopoverContent
        className="w-[var(--radix-popover-trigger-width)] p-0 z-[100] shadow-lg border-2 border-gray-200 dark:border-gray-700"
        align="start"
        sideOffset={4}
        style={{
          backgroundColor: 'var(--select-bg, #ffffff)',
          color: 'var(--select-fg, #000000)',
        }}
      >
        <div className="flex flex-col" style={{ backgroundColor: 'var(--select-bg, #ffffff)' }}>
          {/* Search Input */}
          <div className="border-b p-2" style={{ backgroundColor: 'var(--select-bg, #ffffff)' }}>
            <Input
              placeholder={searchPlaceholder}
              value={searchValue}
              onChange={(e) => setSearchValue(e.target.value)}
              className="h-9 border-0 focus-visible:ring-0"
              style={{
                backgroundColor: 'var(--select-bg, #ffffff)',
                color: 'var(--select-fg, #000000)',
              }}
              autoFocus
            />
          </div>

          {/* Options List */}
          <div className="max-h-[300px] overflow-y-auto" style={{ backgroundColor: 'var(--select-bg, #ffffff)' }}>
            {filteredOptions.length === 0 && !showCreateNew && (
              <div className="p-4 text-center text-sm" style={{ color: 'var(--select-fg, #000000)' }}>
                {emptyMessage}
              </div>
            )}

            {filteredOptions.map((option) => (
              <button
                key={option.value}
                onClick={() => handleSelect(option.value)}
                className={cn(
                  'flex w-full items-center gap-2 px-3 py-2 text-sm hover:opacity-80 transition-opacity cursor-pointer',
                  value === option.value && 'opacity-100'
                )}
                style={{
                  color: 'var(--select-fg, #000000)',
                }}
              >
                <Check
                  className={cn(
                    'h-4 w-4 shrink-0',
                    value === option.value ? 'opacity-100' : 'opacity-0'
                  )}
                  style={{ color: 'var(--select-fg, #000000)' }}
                />
                <span className="truncate">{option.label}</span>
              </button>
            ))}

            {/* Create New Option */}
            {showCreateNew && (
              <button
                onClick={handleCreateNew}
                disabled={creating}
                className="flex w-full items-center gap-2 border-t px-3 py-2 text-sm font-medium hover:opacity-80 disabled:opacity-50 transition-opacity cursor-pointer"
                style={{
                  color: 'var(--select-fg, #000000)',
                  borderTopColor: 'rgba(255, 255, 255, 0.1)',
                }}
              >
                <Plus className="h-4 w-4 shrink-0" style={{ color: 'var(--select-fg, #000000)' }} />
                <span className="truncate">
                  {creating ? 'Creating...' : `Create "${searchValue}"`}
                </span>
              </button>
            )}
          </div>
        </div>
      </PopoverContent>
    </Popover>
  );
}

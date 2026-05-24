import { SearchInput } from './SearchInput';

interface SearchBarProps {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  loading?: boolean;
  error?: boolean;
}

export function SearchBar({ value, onChange, placeholder = 'Buscar patrimônios...', loading, error }: SearchBarProps) {
  return (
    <div className="relative w-full">
      <SearchInput
        type="text"
        placeholder={placeholder}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        onClear={() => onChange('')}
        loading={loading}
        error={error}
        className="bg-input-background border-border h-12"
      />
    </div>
  );
}

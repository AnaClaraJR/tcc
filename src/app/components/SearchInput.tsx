import { useState, forwardRef } from 'react';
import { Search, X, Loader2, AlertCircle } from 'lucide-react';
import { Input } from './ui/input';

interface SearchInputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  loading?: boolean;
  error?: boolean;
  onClear?: () => void;
}

export const SearchInput = forwardRef<HTMLInputElement, SearchInputProps>(
  ({ loading, error, onClear, className, ...props }, ref) => {
    const [isFocused, setIsFocused] = useState(false);

    return (
      <div className="relative">
        <Search
          className={`absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 transition-colors duration-200 ${
            error
              ? 'text-destructive'
              : isFocused
                ? 'text-primary'
                : 'text-muted-foreground'
          }`}
        />
        <Input
          ref={ref}
          {...props}
          onFocus={(e) => {
            setIsFocused(true);
            props.onFocus?.(e);
          }}
          onBlur={(e) => {
            setIsFocused(false);
            props.onBlur?.(e);
          }}
          className={`pl-10 pr-10 transition-all duration-200 ${
            error
              ? 'border-destructive focus-visible:ring-destructive'
              : isFocused
                ? 'border-primary'
                : ''
          } ${className || ''}`}
        />
        <div className="absolute right-3 top-1/2 -translate-y-1/2 flex items-center gap-2">
          {loading && <Loader2 className="w-4 h-4 animate-spin text-primary" />}
          {error && <AlertCircle className="w-4 h-4 text-destructive" />}
          {props.value && !loading && onClear && (
            <button
              onClick={onClear}
              className="text-muted-foreground hover:text-foreground transition-colors duration-200"
              aria-label="Limpar busca"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>
    );
  }
);

SearchInput.displayName = 'SearchInput';

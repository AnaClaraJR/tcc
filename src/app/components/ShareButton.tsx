import { useState } from 'react';
import { Share2, Check, Facebook, Twitter, Link as LinkIcon } from 'lucide-react';
import { Button } from './ui/button';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from './ui/popover';
import { toast } from 'sonner';

interface ShareButtonProps {
  title: string;
  url?: string;
  variant?: 'default' | 'outline' | 'secondary' | 'ghost';
  size?: 'default' | 'sm' | 'lg' | 'icon';
}

export function ShareButton({
  title,
  url = window.location.href,
  variant = 'outline',
  size = 'default'
}: ShareButtonProps) {
  const [copied, setCopied] = useState(false);
  const [isOpen, setIsOpen] = useState(false);

  const shareOptions = [
    {
      name: 'Facebook',
      icon: Facebook,
      color: 'hover:bg-[#1877f2] hover:text-white',
      onClick: () => {
        window.open(
          `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}`,
          '_blank',
          'width=600,height=400'
        );
        setIsOpen(false);
      },
    },
    {
      name: 'Twitter',
      icon: Twitter,
      color: 'hover:bg-[#1da1f2] hover:text-white',
      onClick: () => {
        window.open(
          `https://twitter.com/intent/tweet?url=${encodeURIComponent(url)}&text=${encodeURIComponent(title)}`,
          '_blank',
          'width=600,height=400'
        );
        setIsOpen(false);
      },
    },
    {
      name: 'Copiar Link',
      icon: copied ? Check : LinkIcon,
      color: copied ? 'bg-primary text-primary-foreground' : 'hover:bg-primary hover:text-primary-foreground',
      onClick: async () => {
        try {
          await navigator.clipboard.writeText(url);
          setCopied(true);
          toast.success('Link copiado para a área de transferência!');
          setTimeout(() => setCopied(false), 2000);
        } catch {
          toast.error('Erro ao copiar o link');
        }
      },
    },
  ];

  return (
    <Popover open={isOpen} onOpenChange={setIsOpen}>
      <PopoverTrigger asChild>
        <Button
          variant={variant}
          size={size}
          className="transition-all duration-200 hover:scale-105 active:scale-95"
        >
          <Share2 className="w-4 h-4 mr-2" />
          Compartilhar
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-64 p-3">
        <div className="space-y-2">
          <p className="text-sm font-medium mb-3">Compartilhar patrimônio</p>
          {shareOptions.map((option) => (
            <button
              key={option.name}
              onClick={option.onClick}
              className={`w-full flex items-center gap-3 px-4 py-2.5 rounded-md transition-all duration-200 ${option.color}`}
            >
              <option.icon className="w-4 h-4" />
              <span className="text-sm font-medium">{option.name}</span>
            </button>
          ))}
        </div>
      </PopoverContent>
    </Popover>
  );
}

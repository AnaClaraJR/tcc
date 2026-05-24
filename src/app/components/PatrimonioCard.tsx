import { Link } from 'react-router';
import { MapPin, Tag } from 'lucide-react';
import { Patrimonio } from '../types/patrimonio';
import { Card, CardContent } from './ui/card';
import { Badge } from './ui/badge';

interface PatrimonioCardProps {
  patrimonio: Patrimonio;
}

export function PatrimonioCard({ patrimonio }: PatrimonioCardProps) {

  const descricao =
    patrimonio.descricao ||
    patrimonio.descricao_historica ||
    'Patrimônio cultural de Rondônia';

  const localizacao =
    patrimonio.localizacao ||
    patrimonio.endereco ||
    patrimonio.cidade ||
    'Porto Velho - RO';

  return (
    <Link to={`/patrimonios/${patrimonio.slug || patrimonio.id}`} className="group">
      <Card className="overflow-hidden hover:shadow-xl hover:shadow-primary/10 transition-all duration-300 h-full border-2 hover:border-primary/30">
          <div className="aspect-[4/3] overflow-hidden bg-muted relative">
            <img 
              src={patrimonio.imagem_principal || patrimonio.imagem || '/placeholder.png'} 
              alt={patrimonio.nome}
              className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110" 
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
          </div>
        <CardContent className="p-5">
          <h3 className="font-semibold mb-2 line-clamp-2 group-hover:text-primary transition-colors duration-200">
            {patrimonio.nome || 'Patrimônio sem nome'}
          </h3>
          <p className="text-sm text-muted-foreground mb-4 line-clamp-2 leading-relaxed">
            {descricao.substring(0, 120)}
            {descricao.length > 120 ? '...' : ''}
          </p>
          <div className="space-y-2.5">
            {patrimonio.categoria && (
              <div className="flex items-center gap-2 text-sm">
                <Tag className="w-4 h-4 text-primary flex-shrink-0" />
                <Badge variant="secondary" className="text-xs">
                  {patrimonio.categoria}
                </Badge>
              </div>
            )}
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <MapPin className="w-4 h-4 flex-shrink-0" />
              <span className="line-clamp-1">{localizacao}</span>
            </div>
          </div>
        </CardContent>
      </Card>
    </Link>
  );
}

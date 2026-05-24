import { Building2, Mail, MapPin } from 'lucide-react';

export function Footer() {
  return (
    <footer className="bg-primary text-primary-foreground mt-auto">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <div>
            <div className="flex items-center gap-2 mb-4">
              <Building2 className="w-6 h-6" />
              <h3 className="font-semibold">Acervo Rondoniense</h3>
            </div>
            <p className="text-sm opacity-90">
              Plataforma de catalogação e preservação dos patrimônios culturais materiais e 
              pontos turísticos de Rondônia.
            </p>
          </div>

          <div>
            <h3 className="font-semibold mb-4">Contato</h3>
            <div className="space-y-2 text-sm opacity-90">
              <div className="flex items-center gap-2">
                <MapPin className="w-4 h-4" />
                <span>Porto Velho, Rondônia</span>
              </div>
              <div className="flex items-center gap-2">
                <Mail className="w-4 h-4" />
                <span>patrimonio@portovelho.ro.gov.br</span>
              </div>
            </div>
          </div>

          <div>
            <h3 className="font-semibold mb-4">Sobre o Projeto</h3>
            <p className="text-sm opacity-90">
              Iniciativa dedicada à preservação da memória cultural e histórica de Rondônia, 
              promovendo o acesso público ao acervo do estado.
            </p>
          </div>
        </div>

        <div className="border-t border-primary-foreground/20 mt-8 pt-8 text-center text-sm opacity-75">
          <p>&copy; {new Date().getFullYear()} Acervo Rondoniense. Todos os direitos reservados.</p>
        </div>
      </div>
    </footer>
  );
}

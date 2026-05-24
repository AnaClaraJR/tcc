import { Building2, Heart, Users, BookOpen } from 'lucide-react';
import { Card, CardContent } from '../components/ui/card';

export function Sobre() {
  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <div className="text-center mb-12">
        <h1 className="text-4xl font-semibold mb-4">Sobre o Projeto</h1>
        <p className="text-lg text-muted-foreground">
          Preservando a memória cultural de Rondônia
        </p>
      </div>

      <div className="space-y-8 mb-12">
        <Card>
          <CardContent className="p-8">
            <div className="flex items-start gap-4 mb-4">
              <div className="p-3 bg-primary/10 rounded-lg">
                <Building2 className="w-6 h-6 text-primary" />
              </div>
              <div>
                <h2 className="text-2xl font-semibold mb-3">Nossa Missão</h2>
                <p className="text-muted-foreground leading-relaxed">
                  O Acervo Rondoniense é uma plataforma web dedicada à catalogação, 
                  preservação e divulgação dos patrimônios culturais materiais e pontos turísticos 
                  do estado. Nosso objetivo é tornar acessível à população e aos turistas 
                  o rico acervo histórico e cultural que compõe a identidade de nossa região.
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-8">
            <div className="flex items-start gap-4 mb-4">
              <div className="p-3 bg-primary/10 rounded-lg">
                <Heart className="w-6 h-6 text-primary" />
              </div>
              <div>
                <h2 className="text-2xl font-semibold mb-3">Preservação Cultural</h2>
                <p className="text-muted-foreground leading-relaxed">
                  Através desta plataforma digital, trabalhamos para preservar a memória histórica de 
                  Rondônia, documentando monumentos, museus, prédios históricos, igrejas, espaços 
                  culturais e marcos naturais que contam a história de nossa região. Cada patrimônio 
                  catalogado representa uma parte importante da nossa identidade cultural e histórica.
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-8">
            <div className="flex items-start gap-4 mb-4">
              <div className="p-3 bg-primary/10 rounded-lg">
                <Users className="w-6 h-6 text-primary" />
              </div>
              <div>
                <h2 className="text-2xl font-semibold mb-3">Acesso Público</h2>
                <p className="text-muted-foreground leading-relaxed">
                  Acreditamos que o patrimônio cultural pertence a todos. Por isso, nossa plataforma 
                  oferece acesso livre e gratuito ao acervo digital, facilitando a pesquisa, o 
                  conhecimento e a valorização da história de Porto Velho. Seja você um morador, 
                  estudante, pesquisador ou turista, todos são bem-vindos a explorar nosso patrimônio.
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-8">
            <div className="flex items-start gap-4 mb-4">
              <div className="p-3 bg-primary/10 rounded-lg">
                <BookOpen className="w-6 h-6 text-primary" />
              </div>
              <div>
                <h2 className="text-2xl font-semibold mb-3">Educação e Turismo</h2>
                <p className="text-muted-foreground leading-relaxed">
                  A plataforma serve como ferramenta educacional para escolas e universidades, além 
                  de ser um guia turístico digital para visitantes que desejam conhecer os principais 
                  pontos históricos e culturais de Rondônia. Cada patrimônio conta com informações 
                  detalhadas, imagens e dados históricos que enriquecem a experiência de aprendizado 
                  e visitação.
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="bg-muted rounded-lg p-8 text-center">
        <h2 className="text-2xl font-semibold mb-4">Contribua com o Projeto</h2>
        <p className="text-muted-foreground mb-6 max-w-2xl mx-auto">
          Este é um projeto em constante desenvolvimento. Se você possui informações, fotografias ou 
          conhecimentos sobre patrimônios culturais de Rondônia que não estão catalogados em nossa 
          plataforma, entre em contato conosco. Juntos, podemos preservar e valorizar ainda mais 
          nossa rica história cultural.
        </p>
        <p className="text-sm text-muted-foreground">
          Email: patrimonio@portovelho.ro.gov.br
        </p>
      </div>
    </div>
  );
}
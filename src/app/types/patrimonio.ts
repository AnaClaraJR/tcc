export type CategoriaPatrimonio = string;
export type ClassificacaoHistorica = string;

export interface Patrimonio {
  id: string;
  nome: string;
  descricao_historica: string;
  endereco: string;
  cidade: string;
  // Opcionais
  descricao?: string;
  localizacao?: string;
  descricaoCompleta?: string;
  dataFundacao?: string;
  periodoHistorico?: string;
  slug?: string;           
  coordenadas?: string;
  destaque?: boolean;
  bairro?: string;
  categoria?: string;
  classificacao?: string;
  ano?: number;
  imagem?: string;
  imagem_principal?: string;
  galeria_fotos?: string;
  estado_conservacao?: string;
  galeria?: string[];
  latitude?: number;
  longitude?: number;
  referencias?: string;
  autor_nome?: string;
}
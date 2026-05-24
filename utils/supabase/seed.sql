INSERT INTO categorias (nome, descricao) VALUES
('Monumento', 'Monumentos históricos e culturais'),
('Museu', 'Museus e espaços de exposição'),
('Prédio Histórico', 'Edificações de relevância histórica'),
('Espaço Cultural', 'Centros culturais e espaços artísticos'),
('Igreja', 'Templos religiosos históricos'),
('Marco Natural', 'Marcos naturais e paisagísticos'),
('Estação Ferroviária', 'Estações e patrimônio ferroviário')
ON CONFLICT (nome) DO NOTHING;

INSERT INTO pontos_turisticos (
  nome,
  descricao_historica,
  endereco,
  cidade,
  coordenadas,
  estado_conservacao,
  ano_construcao,
  website_oficial,
  visitacao_aberta
) VALUES
(
  'Estrada de Ferro Madeira-Mamoré',
  'A Estrada de Ferro Madeira-Mamoré foi construída entre 1907 e 1912 para superar os trechos não navegáveis do Rio Madeira. Conhecida como a "Ferrovia do Diabo" devido às difíceis condições de construção, representa um marco importante na história de Rondônia e da engenharia brasileira. Hoje funciona como museu ferroviário preservando locomotivas, vagões e a memória dos trabalhadores que construíram a ferrovia.',
  'Praça Madeira-Mamoré, s/n - Centro',
  'Porto Velho',
  ST_SetSRID(ST_MakePoint(-63.9003, -8.7619), 4326),
  'Bom',
  1912,
  null,
  true
),
(
  'Palácio Getúlio Vargas',
  'Sede do Poder Executivo Estadual, o Palácio Getúlio Vargas é um importante marco da arquitetura modernista em Porto Velho. Construído na década de 1960, abriga o gabinete do governador e principais secretarias estaduais. Sua arquitetura reflete o período desenvolvimentista brasileiro e simboliza a consolidação de Rondônia como estado.',
  'Av. Farquar, 2986 - Centro',
  'Porto Velho',
  ST_SetSRID(ST_MakePoint(-63.8998, -8.7608), 4326),
  'Excelente',
  1960,
  'https://www.rondonia.ro.gov.br',
  false
),
(
  'Catedral Sagrado Coração de Jesus',
  'Principal templo católico de Porto Velho, a Catedral Sagrado Coração de Jesus foi inaugurada em 1930. Sua arquitetura neogótica destaca-se na paisagem urbana, com torres que marcam o skyline da cidade. É um importante centro religioso e cultural, palco de celebrações e eventos que reúnem a comunidade católica rondoniense.',
  'Rua José de Alencar, 2674 - Centro',
  'Porto Velho',
  ST_SetSRID(ST_MakePoint(-63.8987, -8.7615), 4326),
  'Bom',
  1930,
  null,
  true
),
(
  'Museu Internacional do Presépio',
  'Único no gênero na América Latina, o Museu Internacional do Presépio abriga uma coleção de mais de 700 presépios de 45 países diferentes. Fundado em 1989, o museu preserva e divulga a arte presepista mundial, promovendo intercâmbio cultural e religioso. Suas peças variam de artesanato popular a obras de arte sofisticadas.',
  'Rua Dom Pedro II, 862 - Centro',
  'Porto Velho',
  ST_SetSRID(ST_MakePoint(-63.8991, -8.7602), 4326),
  'Excelente',
  1989,
  null,
  true
),
(
  'Mercado Cultural',
  'Antigo Mercado Municipal, transformado em espaço cultural na década de 2000. O Mercado Cultural abriga feiras de artesanato, apresentações artísticas, gastronomia regional e eventos comunitários. Sua estrutura preserva características da arquitetura original, sendo ponto de encontro da cultura popular rondoniense.',
  'Av. Presidente Dutra, s/n - Centro',
  'Porto Velho',
  ST_SetSRID(ST_MakePoint(-63.8995, -8.7625), 4326),
  'Bom',
  1950,
  null,
  true
),
(
  'Praça das Três Caixas d''Água',
  'Marco urbano de Porto Velho, as Três Caixas d''Água foram construídas na década de 1910 para abastecer a cidade durante a construção da ferrovia. Hoje são símbolo histórico da cidade, tombadas como patrimônio municipal. A praça ao redor é espaço de lazer e contemplação da história local.',
  'Av. 7 de Setembro - Centro',
  'Porto Velho',
  ST_SetSRID(ST_MakePoint(-63.8982, -8.7598), 4326),
  'Restaurado',
  1912,
  null,
  true
),
(
  'Complexo da Estrada de Ferro Madeira-Mamoré - CEMF',
  'O complexo histórico preserva as instalações originais da ferrovia, incluindo oficinas, galpões, museu ferroviário e locomotivas históricas. É o principal conjunto arquitetônico remanescente da epopeia da construção da ferrovia, oferecendo aos visitantes uma imersão na história da região amazônica.',
  'Praça Madeira-Mamoré - Centro',
  'Porto Velho',
  ST_SetSRID(ST_MakePoint(-63.9005, -8.7622), 4326),
  'Bom',
  1912,
  null,
  true
);
# Acervo Rondoniense

Plataforma web desenvolvida para catalogação, preservação e divulgação do patrimônio histórico, cultural e turístico de Rondônia, com foco na organização e no acesso às informações sobre os patrimônios do estado.

O projeto disponibiliza uma interface pública para consulta dos patrimônios cadastrados e um ambiente administrativo destinado ao gerenciamento dos registros e à análise das solicitações enviadas pelos colaboradores.

## Objetivos

- Centralizar informações sobre patrimônios históricos, culturais e turísticos de Rondônia.
- Facilitar a consulta e a exploração dos registros pela população e por visitantes.
- Permitir o envio de solicitações de criação e atualização de patrimônios.
- Organizar o processo de análise e aprovação das contribuições.
- Apoiar a preservação e a divulgação digital do patrimônio regional.

## Tecnologias utilizadas

| Tecnologia | Finalidade |
|---|---|
| Next.js 16.2.0 | Framework para desenvolvimento da aplicação web |
| React | Construção da interface e dos componentes |
| TypeScript | Tipagem estática e organização do código |
| Tailwind CSS | Estilização da interface |
| Shadcn UI | Componentes de interface |
| Supabase | Serviços de backend e integração com o banco de dados |
| PostgreSQL 17.11.0.003 | Gerenciamento e armazenamento dos dados |
| Supabase Auth | Autenticação e gerenciamento de usuários |
| Row Level Security (RLS) | Controle de acesso aos registros do banco de dados |
| Vercel | Hospedagem e implantação da aplicação |
| Figma | Prototipação e planejamento da interface |

## Funcionalidades

### Área pública

- Visualização dos patrimônios cadastrados.
- Pesquisa e consulta de registros.
- Acesso às informações históricas e descritivas.
- Visualização de fotografias e dados relacionados aos patrimônios.

### Área de colaboradores

- Cadastro e autenticação de usuários.
- Envio de solicitações para criação de novos patrimônios.
- Envio de solicitações para atualização de registros existentes.
- Inclusão de informações e fotografias nas solicitações.

### Área administrativa

- Consulta das solicitações recebidas.
- Análise das informações enviadas pelos colaboradores.
- Aprovação ou rejeição das solicitações.
- Registro do processamento da análise administrativa.

## Banco de dados

O projeto utiliza PostgreSQL, por meio do Supabase, para armazenar os dados da aplicação.

Entre as principais tabelas utilizadas estão:

| Tabela | Finalidade |
|---|---|
| `categorias` | Armazenamento das categorias dos patrimônios |
| `pontos_turisticos` | Armazenamento dos registros de patrimônios |
| `galeria_fotos` | Armazenamento das fotografias associadas aos patrimônios |
| `solicitacoes_patrimonio` | Armazenamento das solicitações de criação e atualização |

As tabelas possuem relacionamentos por meio de chaves estrangeiras, permitindo associar categorias, patrimônios, fotografias e solicitações.

## Processamento automático das solicitações

O banco de dados possui a função `processar_aprovacao_patrimonio()`, executada pelo gatilho `trg_sincronizar_aprovacao`, configurado como `BEFORE UPDATE` na tabela `solicitacoes_patrimonio`.

A função é responsável por executar operações quando uma solicitação muda para o status `aprovado`.

O processamento contempla duas situações:

**1. Criação de patrimônio (`CRIAR`)**

- Insere os dados da solicitação na tabela `pontos_turisticos`.
- Recupera o identificador do patrimônio criado.
- Registra esse identificador no campo `ponto_turistico_id` da solicitação.
- Processa as fotografias enviadas, quando há imagens na solicitação.

**2. Atualização de patrimônio (`ATUALIZAR`)**

- Localiza o patrimônio por meio do campo `ponto_turistico_id`.
- Atualiza os dados correspondentes na tabela `pontos_turisticos`.
- Processa as fotografias enviadas, quando há imagens na solicitação.

**Sincronização da galeria**

Quando a solicitação contém um array não vazio em `fotos_sugeridas`, a função substitui as fotografias existentes do patrimônio pelas imagens recebidas.

Os dados das fotografias são obtidos dos campos `url_imagem` ou `url`, além de `legenda` e `e_principal`. Caso nenhuma imagem esteja marcada como principal, a primeira fotografia é definida automaticamente como principal.

Quando `fotos_sugeridas` está vazio ou é `NULL`, as fotografias existentes são mantidas.

**Registro da análise**

Após o processamento da aprovação, o campo `analisado_em` recebe a data e o horário da operação, por meio da função `NOW()`.

A função está configurada com `SECURITY DEFINER` e `search_path=public`.

## Segurança e controle de acesso

O projeto utiliza os recursos de autenticação e segurança do Supabase.

- **Supabase Auth:** gerenciamento da autenticação dos usuários.
- **Row Level Security (RLS):** aplicação de políticas de acesso diretamente no banco de dados.
- **Controle administrativo:** determinadas operações são restritas a usuários identificados como administradores.
- **Leitura pública:** as políticas da galeria permitem a consulta pública das fotografias.
- **Operações administrativas:** as permissões de inserção e gerenciamento são controladas pelas políticas configuradas no banco de dados.

As políticas RLS são aplicadas às tabelas conforme as permissões definidas para cada operação e perfil de acesso.

## Estrutura do projeto

A aplicação está organizada em diretórios que separam as responsabilidades da interface, dos componentes reutilizáveis, das funcionalidades e da integração com os serviços do Supabase.

A estrutura pode ser consultada diretamente no repositório, considerando a organização atual dos arquivos do projeto.

## Execução do projeto

Para executar a aplicação localmente:

1. Clone o repositório.
2. Acesse a pasta do projeto.
3. Instale as dependências.
4. Configure as variáveis de ambiente necessárias para a conexão com o Supabase.
5. Execute o servidor de desenvolvimento.

Comandos básicos:

```bash
git clone URL_DO_REPOSITORIO
cd acervo-rondoniense
npm install
npm run dev
```

As variáveis de ambiente devem ser configuradas localmente, conforme os nomes utilizados pela aplicação. Não compartilhe arquivos `.env` nem publique chaves privadas ou credenciais no repositório.

## Testes

O projeto possui cenários de teste identificados de CT01 a CT08, destinados à verificação de funcionalidades como consulta, autenticação, envio e processamento de solicitações e controle de acesso.

Os resultados apresentados na documentação devem corresponder aos procedimentos efetivamente executados. A aprovação de uma solicitação do tipo `CRIAR`, por exemplo, não deve ser apresentada como validação da operação `ATUALIZAR` quando esta não tiver sido testada.

## Direitos autorais

Este repositório apresenta o desenvolvimento do projeto Acervo Rondoniense, incluindo sua implementação e documentação.

Os materiais, códigos e demais conteúdos de terceiros eventualmente utilizados permanecem sujeitos às respectivas licenças e condições de uso. A utilização ou redistribuição dos materiais deste projeto deve respeitar os direitos autorais aplicáveis e as licenças dos componentes e dependências utilizados.

# Acervo Rondoniense 🏛️

O **Acervo Rondoniense** é uma plataforma web para catalogação, preservação e difusão do patrimônio histórico, cultural e turístico do estado de Rondônia. O sistema permite que usuários colaborem enviando novas sugestões de patrimónios ou edições de registros existentes, contando com um fluxo de curadoria e aprovação por parte de administradores.

Este projeto foi desenvolvido como Trabalho de Conclusão de Curso (TCC).

---

## 🚀 Tecnologias Utilizadas

- **Frontend:** React, Next.js / React Router, TypeScript, Tailwind CSS, Shadcn UI, Lucide React.
- **Backend & Banco de Dados:** Supabase (PostgreSQL), Autenticação Nativa (GoTrue), Row Level Security (RLS).

---

## 🛠️ Arquitetura do Fluxo de Aprovação e Sincronização

Para garantir o desempenho e a integridade dos dados, o projeto utiliza uma arquitetura baseada em **Triggers (Gatilhos) no PostgreSQL**. Este fluxo resolve de forma automatizada dois problemas críticos comuns em sistemas cadastrais:

### 1. Persistência Total da Ficha Técnica
Quando o administrador aprova uma sugestão no painel (`AdminDashboard.tsx`), todos os campos preenchidos e revisados da ficha técnica — incluindo o **Estado de Conservação**, as **Referências Bibliográficas** e o **Nome do Autor/Colaborador** — são injetados diretamente na tabela oficial de `pontos_turisticos`.

### 2. Mecanismo Anti-Duplicação de Imagens
Para evitar que imagens fiquem duplicadas na galeria pública caso uma sugestão seja reeditada ou aprovada múltiplas vezes, a função do banco realiza uma limpeza prévia estruturada:
1. Identifica o ID do patrimônio associado.
2. Executa um comando `DELETE` cirúrgico na tabela `galeria_fotos` para aquele ID específico.
3. Realiza o loop de inserção (`INSERT`) com o novo lote de fotos revisado e formatado em JSONB pelo painel administrativo.

---

Atenção: alguns arquivos e outras informações foram omitidas por conterem dados sensíveis.

### AVISO DE DIREITOS AUTORAIS E PROPRIEDADE INTELECTUAL

Projeto: Acervo Rondoniense

Autora: Ana Clara de Jesus Régis

Ano: 2026

Todos os direitos reservados ©


**1. PROPRIEDADE DO SOFTWARE**

Este software, incluindo todo o seu código-fonte, arquitetura de banco de dados (tabelas, triggers, funções e relacionamentos no Supabase), interface gráfica, design e documentação associada, é de propriedade exclusiva da autora acima identificada, sendo protegido pelas leis de direitos autorais e de propriedade intelectual aplicáveis.

**2. RESTRIÇÕES DE USO**

O código contido neste repositório é disponibilizado estritamente para fins de avaliação académica, auditoria e portfólio pessoal. É expressamente proibida a:
- Reprodução, duplicação ou cópia total ou parcial do sistema sem autorização prévia por escrito;
- Comercialização, distribuição ou sublicenciamento do código ou do produto derivado;
- Engenharia reversa ou utilização da estrutura de dados em aplicações comerciais de terceiros.

**3. ISENÇÃO DE RESPONSABILIDADE**

O software é fornecido "no estado em que se encontra" (as is), sem garantias de qualquer tipo, expressas ou implícitas, incluindo, mas não se limitando a, garantias de desempenho ou adequação a um propósito específico. Em nenhum caso a autora será responsável por quaisquer danos ou falhas decorrentes do uso inadequado deste código por terceiros.

---

## ⚙️ Configuração Estrutural do Banco de Dados (Supabase)

Abaixo está o script SQL definitivo que gerencia a integridade do ecossistema de aprovações. Ele deve ser executado no **SQL Editor** do Supabase:

```sql
-- 1. Remoção de vínculos antigos para evitar conflitos de cache
DROP TRIGGER IF EXISTS trg_sincronizar_aprovacao ON public.solicitacoes_patrimonio;
DROP FUNCTION IF EXISTS public.processar_aprovacao_patrimonio() CASCADE;

-- 2. Criação da Função de Sincronização com sanitização de ENUM (UPPER) e Anti-Duplicação
CREATE OR REPLACE FUNCTION public.processar_aprovacao_patrimonio()
RETURNS TRIGGER AS $$
DECLARE
    novo_ponto_id UUID;
    foto_item JSONB;
BEGIN
    IF (NEW.status = 'aprovado' AND (OLD.status IS NULL OR OLD.status != 'aprovado')) THEN
        
        -- Fluxo A: Inserção de Novo Patrimônio
        IF UPPER(NEW.tipo_acao::text) = 'CRIAR' THEN
            INSERT INTO public.pontos_turisticos (
                nome, descricao_historica, estado_conservacao, referencias, autor_nome, slug, categoria_id
            )
            VALUES (
                NEW.nome, NEW.descricao_historica, NEW.estado_conservacao, NEW.referencias, NEW.autor_nome, NEW.slug, NEW.categoria_id
            )
            RETURNING id INTO novo_ponto_id;

        -- Fluxo B: Atualização de Patrimônio Existente
        ELSIF UPPER(NEW.tipo_acao::text) = 'ATUALIZAR' AND NEW.ponto_turistico_id IS NOT NULL THEN
            UPDATE public.pontos_turisticos
            SET nome = NEW.nome,
                descricao_historica = NEW.descricao_historica,
                estado_conservacao = NEW.estado_conservacao,
                referencias = NEW.referencias,
                autor_nome = NEW.autor_nome,
                categoria_id = NEW.categoria_id
            WHERE id = NEW.ponto_turistico_id;
            
            novo_ponto_id := NEW.ponto_turistico_id;
        END IF;

        -- Resolução de Duplicidade na Galeria de Fotos
        IF novo_ponto_id IS NOT NULL THEN
            DELETE FROM public.galeria_fotos WHERE ponto_id = novo_ponto_id;
            
            IF NEW.fotos_sugeridas IS NOT NULL AND jsonb_array_length(NEW.fotos_sugeridas) > 0 THEN
                FOR foto_item IN SELECT jsonb_array_elements(NEW.fotos_sugeridas) LOOP
                    INSERT INTO public.galeria_fotos (ponto_id, url_imagem, legenda, e_principal)
                    VALUES (
                        novo_ponto_id, 
                        COALESCE(foto_item->>'url_imagem', foto_item->>'url'), 
                        COALESCE(foto_item->>'legenda', ''),
                        COALESCE((foto_item->>'e_principal')::boolean, false)
                    );
                END LOOP;
            END IF;
        END IF;

        NEW.analisado_em := NOW();
    END IF;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- 3. Amarração do Gatilho à Tabela de Solicitações
CREATE TRIGGER trg_sincronizar_aprovacao
AFTER UPDATE ON public.solicitacoes_patrimonio
FOR EACH ROW
EXECUTE FUNCTION public.processar_aprovacao_patrimonio();

-- 4. Políticas de Segurança (Row Level Security - RLS)
ALTER TABLE galeria_fotos ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Permitir leitura pública de fotos" 
ON galeria_fotos FOR SELECT USING (true);

CREATE POLICY "Permitir controle total para service_role" 
ON galeria_fotos FOR ALL TO service_role USING (true) WITH CHECK (true);
import { useEffect, useState } from 'react';
import { supabase } from '@/app/lib/supabase';

export function usePatrimonios() {
  const [items, setItems] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchData() {
      const { data, error } = await supabase
        .from('pontos_turisticos')
        .select(`
          *,
          categorias (nome),
          galeria_fotos (*)
        `);

      if (error) {
        console.error('Erro ao buscar dados:', error);
      } else {
        const adaptedData = data.map(ponto => ({
          id: ponto.id,
          nome: ponto.nome,
          descricao: ponto.descricao_historica,
          categoria: ponto.categorias?.nome || 'Sem categoria',
          imagem: ponto.galeria_fotos?.find((f: any) => f.e_principal)?.url_imagem 
                  || ponto.galeria_fotos[0]?.url_imagem 
                  || 'https://via.placeholder.com/400',
          destaque: true
        }));
        setItems(adaptedData);
      }
      setLoading(false);
    }

    fetchData();
  }, []);

  return { items, loading };
}
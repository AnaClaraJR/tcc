import { useEffect } from 'react';
import { useNavigate } from 'react-router';
import { supabase } from '@/app/lib/supabase';
import { Loader2 } from 'lucide-react';

export function AuthCallback() {
  const navigate = useNavigate();

  useEffect(() => {
    supabase.auth.onAuthStateChange((event, session) => {
      if (event === 'SIGNED_IN' && session) {
        navigate('/minhas-contribuicoes');
      }
    });
  }, [navigate]);

  return (
    <div className="flex h-screen w-full items-center justify-center">
      <div className="text-center">
        <Loader2 className="h-10 w-10 animate-spin text-primary mx-auto mb-4" />
        <h2 className="text-xl font-semibold">Finalizando login...</h2>
      </div>
    </div>
  );
}
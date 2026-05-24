import { useState } from 'react';
import { supabase } from '../lib/supabase';
import { useNavigate } from 'react-router';
import { toast } from 'sonner';

export function RedefinirSenha() {
  const [novaSenha, setNovaSenha] = useState('');
  const [confirmarSenha, setConfirmarSenha] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleUpdatePassword = async (e: React.FormEvent) => {
    e.preventDefault();

    if (novaSenha !== confirmarSenha) {
      toast.error('As senhas não coincidem');
      return;
    }

    if (novaSenha.length < 8) {
      toast.error('A senha deve ter no mínimo 8 caracteres');
      return;
    }

    const regexSenhaForte = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/;
    if (!regexSenhaForte.test(novaSenha)) {
      toast.error('A nova senha precisa conter letras maiúsculas, minúsculas, números e símbolos.');
      return;
    }

    setLoading(true);

    try {
      const { error } = await supabase.auth.updateUser({
        password: novaSenha
      });

      if (error) {
        if (error.message.includes('pwned') || error.status === 422) {
          toast.error('Esta senha foi detectada em vazamentos de dados públicos antigos. Por segurança, escolha outra.');
        } else {
          toast.error('Erro ao atualizar senha: ' + error.message);
        }
      } else {
        toast.success('Senha alterada com sucesso!');
        navigate('/auth?tab=login');
      }
    } catch (err: any) {
      toast.error('Erro inesperado ao atualizar.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex flex-col items-center justify-center min-h-[calc(100vh-200px)] p-4">
      <form
        onSubmit={handleUpdatePassword}
        className="w-full max-w-md space-y-6 bg-white p-8 rounded-xl shadow-lg border border-gray-100"
      >
        <div className="text-center">
          <h2 className="text-2xl font-bold text-gray-900">Definir Nova Senha</h2>
          <p className="text-sm text-gray-500 mt-2">
            Insira os requisitos de segurança definidos (Letras maiúsculas, minúsculas, números e símbolos)
          </p>
        </div>

        <div className="space-y-4">
          <div>
            <label htmlFor="novaSenha" className="block text-sm font-medium text-gray-700 mb-2">
              Nova Senha
            </label>
            <input
              id="novaSenha"
              type="password"
              placeholder="Digite sua nova senha"
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[var(--color-primary)] focus:border-transparent outline-none transition-all"
              value={novaSenha}
              onChange={(e) => setNovaSenha(e.target.value)}
              required
            />
          </div>

          <div>
            <label htmlFor="confirmarSenha" className="block text-sm font-medium text-gray-700 mb-2">
              Confirmar Senha
            </label>
            <input
              id="confirmarSenha"
              type="password"
              placeholder="Confirme a nova senha"
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[var(--color-primary)] focus:border-transparent outline-none transition-all"
              value={confirmarSenha}
              onChange={(e) => setConfirmarSenha(e.target.value)}
              required
            />
          </div>
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full bg-[var(--color-primary)] text-white py-3 px-4 rounded-lg font-medium hover:opacity-90 transition-opacity disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {loading ? 'Atualizando...' : 'Redefinir Senha'}
        </button>

        <div className="text-center">
          <button
            type="button"
            onClick={() => navigate('/auth?tab=login')}
            className="text-sm text-[var(--color-primary)] hover:underline"
          >
            Voltar para o login
          </button>
        </div>
      </form>
    </div>
  );
}
import { useCallback, useEffect, useState } from 'react';
import { supabase } from '../lib/supabase.js';

export const TABLES = ['tasks', 'projects', 'notes', 'habits', 'habit_logs', 'workouts', 'workout_sets', 'transactions'];
const PAGE = 1000; // limite padrão de linhas por requisição da API do Supabase

// Busca a tabela inteira em páginas, para não cortar o histórico em silêncio.
async function fetchAll(table) {
  const rows = [];
  for (let from = 0; ; from += PAGE) {
    const { data, error } = await supabase.from(table).select('*').order('created_at', { ascending: false }).order('id').range(from, from + PAGE - 1);
    if (error) return { data: rows, error };
    rows.push(...data);
    if (data.length < PAGE) return { data: rows, error: null };
  }
}

const empty = () => Object.fromEntries(TABLES.map(table => [table, []]));

export function useWorkspace(userId) {
  const [data, setData] = useState(empty);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true; // descarta respostas de uma sessão anterior
    setData(empty());
    setLoading(true);
    setError('');

    Promise.all(TABLES.map(fetchAll))
      .then(results => {
        if (!active) return;
        const failed = TABLES.filter((_, i) => results[i].error);
        setData(Object.fromEntries(TABLES.map((table, i) => [table, results[i].data ?? []])));
        if (failed.length) setError(`Alguns dados não carregaram (${failed.join(', ')}). Verifique a conexão com o Supabase.`);
      })
      .catch(() => active && setError('Não foi possível carregar seus dados. Verifique se o projeto Supabase está ativo.'))
      .finally(() => active && setLoading(false));

    return () => { active = false; };
  }, [userId]);

  const create = useCallback(async (table, values) => {
    const { data: row, error: err } = await supabase.from(table).insert({ ...values, user_id: userId }).select().single();
    if (err) throw err;
    setData(prev => ({ ...prev, [table]: [row, ...prev[table]] }));
  }, [userId]);

  const update = useCallback(async (table, id, patch) => {
    const { error: err } = await supabase.from(table).update(patch).eq('id', id);
    if (err) throw err;
    setData(prev => ({ ...prev, [table]: prev[table].map(row => (row.id === id ? { ...row, ...patch } : row)) }));
  }, []);

  const remove = useCallback(async (table, id) => {
    const { error: err } = await supabase.from(table).delete().eq('id', id);
    if (err) throw err;
    setData(prev => {
      const next = { ...prev, [table]: prev[table].filter(row => row.id !== id) };
      // O banco apaga os registros do hábito em cascata; a tela acompanha.
      if (table === 'habits') next.habit_logs = prev.habit_logs.filter(log => log.habit_id !== id);
      if (table === 'workouts') next.workout_sets = prev.workout_sets.filter(set => set.workout_id !== id);
      return next;
    });
  }, []);

  return { data, loading, error, setError, create, update, remove };
}

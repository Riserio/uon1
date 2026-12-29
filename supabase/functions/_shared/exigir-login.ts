// Barreira das funções chamadas pelas telas que não têm outra checagem.
// A chave pública do site acompanha qualquer pedido e não identifica ninguém:
// só vale a sessão de um usuário ativo da equipe interna (parceiro não entra).

type Papel = { role: string };
interface Db {
  auth: { getUser(token: string): Promise<{ data: { user: { id: string } | null } }> };
  // deno-lint-ignore no-explicit-any
  from(tabela: string): any;
}

export type Acesso = { ok: true; userId: string; papeis: string[] } | { ok: false; status: 401 | 403; erro: string };

/** `db` precisa ser o cliente com a chave de serviço (lê perfil e papéis). */
export async function exigirEquipeInterna(req: Request, db: Db): Promise<Acesso> {
  const token = (req.headers.get("Authorization") ?? "").replace(/^Bearer\s+/i, "");
  if (!token) return { ok: false, status: 401, erro: "Faça login para continuar" };
  const { data: { user } } = await db.auth.getUser(token);
  if (!user) return { ok: false, status: 401, erro: "Faça login para continuar" };
  const [{ data: perfil }, { data: papeis }] = await Promise.all([
    db.from("profiles").select("ativo").eq("id", user.id).maybeSingle(),
    db.from("user_roles").select("role").eq("user_id", user.id),
  ]);
  const roles = ((papeis ?? []) as Papel[]).map((p) => p.role);
  if (!perfil?.ativo || !roles.length || roles.includes("parceiro")) return { ok: false, status: 403, erro: "Sem permissão para enviar mensagens" };
  return { ok: true, userId: user.id, papeis: roles };
}

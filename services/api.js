import axios from "axios";

// ENDEREÇO PRINCIPAL DA API
const api = axios.create({
  baseURL: "https://jsonplaceholder.typicode.com",
  timeout: 10000,
});

// =================================
// BUSCAR USUÁRIOS
// =================================

export async function buscarUsuarios() {
  const resposta = await api.get("/users");

  console.log("Usuários recebidos:", resposta.data);

  return resposta.data;
}

// =================================
// BUSCAR PUBLICAÇÕES
// =================================

export async function buscarPublicacoes(userId) {
  const resposta = await api.get(`/posts?userId=${userId}`);

  console.log("Publicações recebidas:", resposta.data);

  return resposta.data;
}

// =================================
// BUSCAR TAREFAS(GET)
// =================================

export async function buscarTarefas() {
  const resposta = await api.get("/todos?_limit=10");

  console.log("Tarefas recebidas:", resposta.data);

  return resposta.data;
}

// =================================
// CADASTRAR TAREFAS(POST)
// =================================

export async function criarTarefa(tarefa) {
  const resposta = await api.post("/todos", tarefa);

  console.log("Tarefa criada:", resposta.data);

  return resposta.data;
}

// =================================
// ATUALIZAR TAREFAS(PUT)
// =================================

export async function atualizarTarefa(id, tarefa) {
  const resposta = await api.put(`/todos/${id}`, tarefa);

  console.log("Tarefa Atualizada:", resposta.data);

  return resposta.data;
}

// =================================
// ATUALIZAR PARCIALMENTE(PATCH)
// =================================

export async function atualizarStatusTarefa(id, completed) {
  const resposta = await api.patch(`/todos/${id}`, { completed });

  console.log("Status Atualizado:", resposta.data);

  return resposta.data;
}

// =================================
// EXCLUIR TAREFA(DELETE)
// =================================

export async function excluirTarefa(id) {
  const resposta = await api.delete(`/todos/${id}`);

  console.log("Tarefa excluída:", resposta.data);

  return resposta.data;
}

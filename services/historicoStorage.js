import AsyncStorage from "@react-native-async-storage/async-storage";

// CHAVE UTILIZADA PARA IDENTIFICAR O HISTÓRICO
const CHAVE_HISTORICO = "@MeuPrimeiroApp:historico";

// =======================================
// 1. BUSCAR TODOS OS REGISTROS
// =======================================

export async function listarHistorico() {
  const dados = await AsyncStorage.getItem(CHAVE_HISTORICO);

  if (!dados) {
    return [];
  }

  const registros = JSON.parse(dados);

  return Array.isArray(registros) ? registros : [];
}

// =======================================
// 2. SALVAR UM NOVO REGISTRO
// =======================================

export async function salvarRegistro(registro) {
  // Busca os registros existentes
  const historico = await listarHistorico();

  // Coloca o novo registro no início da lista
  const novoHistorico = [registro, ...historico];

  // Salva novamente no celular
  await AsyncStorage.setItem(CHAVE_HISTORICO, JSON.stringify(novoHistorico));

  return novoHistorico;
}

// =======================================
// 3. EXCLUIR UM REGISTRO
// =======================================

export async function excluirRegistro(id) {
  const historico = await listarHistorico();

  const atualizado = historico.filter((item) => item.id !== id);

  await AsyncStorage.setItem(CHAVE_HISTORICO, JSON.stringify(atualizado));

  return atualizado;
}

// =======================================
// 4. LIMPAR TODO O HISTÓRICO
// =======================================

export async function limparHistorico() {
  await AsyncStorage.removeItem(CHAVE_HISTORICO);
}

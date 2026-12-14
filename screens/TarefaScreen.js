import { useState, useEffect } from "react";

import {
  View,
  Text,
  TextInput,
  Pressable,
  FlatList,
  ActivityIndicator,
  Alert,
  RefreshControl,
} from "react-native";

import {
  buscarTarefas,
  criarTarefa,
  atualizarTarefa,
  atualizarStatusTarefa,
  excluirTarefa,
} from "../services/api";
import { colors } from "../colors";
import { useAppContext } from "../contexts/AppContext";

function gerarIdLocal() {
  return `local-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

function normalizarTarefa(tarefa, apiIdOriginal = null) {
  const apiId = apiIdOriginal ?? tarefa.apiId ?? tarefa.id;
  return {
    ...tarefa,
    id: tarefa.id ?? gerarIdLocal(),
    apiId,
    title: tarefa.title ?? "",
    completed: Boolean(tarefa.completed),
  };
}

export default function TarefasScreen() {
  const { tema, temaAtual } = useAppContext();
  const isDark = temaAtual !== "light";

  const ui = {
    screenBg: tema.background,
    cardBg: tema.surface,
    cardAltBg: isDark ? tema.visor : "#FFFFFF",
    text: tema.text,
    textMuted: tema.subtitle,
    border: tema.border,
    inputBg: tema.inputBackground,
    primary: "#2563EB",
    primarySoft: isDark ? tema.visor : "#EFF6FF",
    primarySoftBorder: isDark ? tema.border : "#BFDBFE",
    successSoft: isDark ? "rgba(34, 197, 94, 0.16)" : "#F0FDF4",
    successSoftBorder: isDark ? "#166534" : "#BBF7D0",
    warningSoft: isDark ? "rgba(245, 158, 11, 0.16)" : "#FFFBEB",
    warningSoftBorder: isDark ? "#92400E" : "#FDE68A",
    dangerSoft: isDark ? "#3F1D1D" : "#FEF2F2",
    dangerBorder: isDark ? "#7F1D1D" : "#FECACA",
    dangerText: isDark ? "#FCA5A5" : colors.danger,
    chipBg: isDark ? tema.visor : "#E2E8F0",
    chipText: isDark ? tema.text : "#334155",
    selectedBlueBorder: isDark ? "#93C5FD" : "#2563EB",
  };

  const [tarefas, setTarefas] = useState([]);

  const [titulo, setTitulo] = useState("");

  const [editandoId, setEditandoId] = useState(null);

  const [tituloEdicao, setTituloEdicao] = useState("");

  const [carregando, setCarregando] = useState(true);

  const [salvando, setSalvando] = useState(false);

  const [atualizando, setAtualizando] = useState(false);

  const [erro, setErro] = useState("");

  const [filtro, setFiltro] = useState("todas");

  // =================================
  // CONSULTAR TAREFAS
  // =================================

  async function carregarTarefas() {
    try {
      setErro("");

      const dados = await buscarTarefas();

      const tarefasNormalizadas = Array.isArray(dados)
        ? dados.map((item) =>
            normalizarTarefa(
              {
                ...item,
                id: `api-${item.id}`,
                apiId: item.id,
              },
              item.id,
            ),
          )
        : [];

      setTarefas(tarefasNormalizadas);
    } catch (error) {
      console.error(error);

      setErro("Não foi possível carregar as tarefas.");
    } finally {
      setCarregando(false);
      setAtualizando(false);
    }
  }

  useEffect(() => {
    carregarTarefas();
  }, []);

  // =================================
  // INDICADORES (DERIVADOS DO ESTADO)
  // =================================

  const totalTarefas = tarefas.length;
  const tarefasConcluidas = tarefas.filter((tarefa) => tarefa.completed).length;
  const tarefasPendentes = tarefas.filter((tarefa) => !tarefa.completed).length;

  // =================================
  // FILTRO DINÂMICO
  // =================================

  const tarefasFiltradas = tarefas.filter((tarefa) => {
    if (filtro === "concluidas") {
      return tarefa.completed === true;
    }

    if (filtro === "pendentes") {
      return tarefa.completed === false;
    }

    return true;
  });

  function obterMensagemListaVazia() {
    if (tarefas.length === 0) {
      return "Nenhuma tarefa cadastrada.";
    }

    if (filtro === "concluidas") {
      return "Nenhuma tarefa concluída.";
    }

    if (filtro === "pendentes") {
      return "Nenhuma tarefa pendente.";
    }

    return "Nenhuma tarefa cadastrada.";
  }

  // =================================
  // CADASTRAR TAREFA
  // =================================

  async function adicionarTarefa() {
    if (!titulo.trim()) {
      Alert.alert("Atenção", "Digite uma tarefa.");
      return;
    }

    const tituloNormalizado = titulo.trim();

    try {
      setSalvando(true);

      const novaTarefaApi = await criarTarefa({
        title: tituloNormalizado,
        completed: false,
        userId: 1,
      });

      // A API de demonstração não persiste os registros no servidor.
      // Também pode retornar IDs repetidos (ex.: 201). Por isso,
      // mantemos um ID local único para a lista e guardamos o apiId.
      const novaTarefaLocal = normalizarTarefa({
        ...novaTarefaApi,
        id: gerarIdLocal(),
        apiId: novaTarefaApi?.id ?? null,
        title: novaTarefaApi?.title || tituloNormalizado,
        completed: Boolean(novaTarefaApi?.completed),
        userId: novaTarefaApi?.userId ?? 1,
      });

      setTarefas((lista) => [...lista, novaTarefaLocal]);

      setTitulo("");

      Alert.alert("Sucesso", "Tarefa enviada para a API!");
    } catch (error) {
      console.error(error);

      Alert.alert("Erro", "Não foi possível cadastrar.");
    } finally {
      setSalvando(false);
    }
  }

  // =================================
  // EDITAR TAREFA (PUT)
  // =================================

  async function salvarEdicao(item) {
    if (!tituloEdicao.trim()) {
      Alert.alert("Atenção", "Digite um título.");
      return;
    }

    const tituloAtualizado = tituloEdicao.trim();

    try {
      setSalvando(true);

      const payload = {
        userId: item.userId ?? 1,
        id: item.apiId ?? item.id,
        title: tituloAtualizado,
        completed: item.completed,
      };

      const tarefaAtualizadaApi = await atualizarTarefa(
        item.apiId ?? item.id,
        payload,
      );

      setTarefas((lista) =>
        lista.map((tarefa) =>
          tarefa.id === item.id
            ? {
                ...tarefa,
                ...payload,
                ...tarefaAtualizadaApi,
                id: tarefa.id,
                apiId: tarefa.apiId ?? item.apiId ?? item.id,
                title:
                  tarefaAtualizadaApi?.title ||
                  payload.title ||
                  tituloAtualizado,
                completed:
                  typeof tarefaAtualizadaApi?.completed === "boolean"
                    ? tarefaAtualizadaApi.completed
                    : payload.completed,
              }
            : tarefa,
        ),
      );

      setEditandoId(null);
      setTituloEdicao("");

      Alert.alert("Sucesso", "Tarefa atualizada!");
    } catch (error) {
      console.error(error);

      Alert.alert("Erro", "Não foi possível atualizar.");
    } finally {
      setSalvando(false);
    }
  }

  // =================================
  // ALTERAR STATUS (PATCH)
  // =================================

  async function alternarStatus(item) {
    const novoStatus = !item.completed;

    try {
      await atualizarStatusTarefa(item.apiId ?? item.id, novoStatus);

      setTarefas((lista) =>
        lista.map((tarefa) =>
          tarefa.id === item.id ? { ...tarefa, completed: novoStatus } : tarefa,
        ),
      );
    } catch (error) {
      console.error(error);

      Alert.alert("Erro", "Não foi possível alterar o status.");
    }
  }

  // =================================
  // EXCLUIR TAREFA (DELETE)
  // =================================

  function confirmarExclusao(item) {
    Alert.alert("Excluir tarefa", "Deseja realmente excluir esta tarefa?", [
      {
        text: "Cancelar",
        style: "cancel",
      },
      {
        text: "Excluir",
        style: "destructive",
        onPress: () => removerTarefa(item),
      },
    ]);
  }

  async function removerTarefa(item) {
    try {
      await excluirTarefa(item.apiId ?? item.id);

      setTarefas((lista) => lista.filter((tarefa) => tarefa.id !== item.id));

      if (editandoId === item.id) {
        setEditandoId(null);
        setTituloEdicao("");
      }

      Alert.alert("Sucesso", "Tarefa excluída!");
    } catch (error) {
      console.error(error);

      Alert.alert("Erro", "Não foi possível excluir.");
    }
  }

  function iniciarEdicao(item) {
    setEditandoId(item.id);
    setTituloEdicao(item.title);
  }

  function cancelarEdicao() {
    setEditandoId(null);
    setTituloEdicao("");
  }

  // =================================
  // INTERFACE DE CADA TAREFA
  // =================================

  function renderizarTarefa({ item }) {
    const editando = editandoId === item.id;

    return (
      <View
        style={{
          backgroundColor: ui.cardBg,
          padding: 16,
          borderRadius: 14,
          marginBottom: 12,
          borderWidth: 1,
          borderColor: item.completed ? ui.successSoftBorder : ui.border,
          borderLeftWidth: 6,
          borderLeftColor: item.completed ? colors.success : colors.warning,
          shadowColor: "#000000",
          shadowOpacity: isDark ? 0.12 : 0.06,
          shadowRadius: 6,
          shadowOffset: { width: 0, height: 2 },
          elevation: 2,
        }}
      >
        <View
          style={{
            flexDirection: "row",
            justifyContent: "space-between",
            alignItems: "flex-start",
            gap: 10,
          }}
        >
          <View style={{ flex: 1 }}>
            {editando ? (
              <TextInput
                value={tituloEdicao}
                onChangeText={setTituloEdicao}
                placeholder="Novo título"
                placeholderTextColor={isDark ? "#A1A1AA" : "#94A3B8"}
                style={{
                  borderWidth: 1,
                  borderColor: ui.border,
                  borderRadius: 10,
                  padding: 12,
                  backgroundColor: ui.inputBg,
                  color: ui.text,
                }}
              />
            ) : (
              <Text
                style={{
                  fontSize: 16,
                  fontWeight: "700",
                  color: item.completed ? (isDark ? "#86EFAC" : "#166534") : ui.text,
                  textDecorationLine: item.completed ? "line-through" : "none",
                  lineHeight: 22,
                }}
              >
                {item.title}
              </Text>
            )}
          </View>

          <View
            style={{
              backgroundColor: item.completed ? ui.successSoft : ui.warningSoft,
              paddingHorizontal: 10,
              paddingVertical: 6,
              borderRadius: 999,
              alignSelf: "flex-start",
              borderWidth: 1,
              borderColor: item.completed
                ? ui.successSoftBorder
                : ui.warningSoftBorder,
            }}
          >
            <Text
              style={{
                color: item.completed ? (isDark ? "#86EFAC" : "#166534") : (isDark ? "#FCD34D" : "#92400E"),
                fontSize: 12,
                fontWeight: "700",
              }}
            >
              {item.completed ? "Concluída" : "Pendente"}
            </Text>
          </View>
        </View>

        <Text
          style={{
            color: ui.textMuted,
            marginTop: 8,
            fontSize: 13,
          }}
        >
          {item.completed
            ? "Esta tarefa já foi finalizada."
            : "Esta tarefa ainda precisa ser concluída."}
        </Text>

        <View
          style={{
            flexDirection: "row",
            flexWrap: "wrap",
            marginTop: 14,
            gap: 8,
          }}
        >
          <Pressable
            onPress={() => alternarStatus(item)}
            style={({ pressed }) => ({
              backgroundColor: item.completed ? "#0F766E" : ui.primary,
              paddingVertical: 10,
              paddingHorizontal: 12,
              borderRadius: 8,
              opacity: pressed ? 0.85 : 1,
            })}
          >
            <Text style={{ color: "#FFFFFF", fontWeight: "700" }}>
              {item.completed ? "Reabrir" : "Concluir"}
            </Text>
          </Pressable>

          {editando ? (
            <>
              <Pressable
                disabled={salvando}
                onPress={() => salvarEdicao(item)}
                style={({ pressed }) => ({
                  backgroundColor: colors.success,
                  paddingVertical: 10,
                  paddingHorizontal: 12,
                  borderRadius: 8,
                  opacity: salvando ? 0.7 : pressed ? 0.85 : 1,
                })}
              >
                <Text style={{ color: "#FFFFFF", fontWeight: "700" }}>
                  {salvando ? "Salvando..." : "Salvar"}
                </Text>
              </Pressable>

              <Pressable
                onPress={cancelarEdicao}
                style={({ pressed }) => ({
                  backgroundColor: "#64748B",
                  paddingVertical: 10,
                  paddingHorizontal: 12,
                  borderRadius: 8,
                  opacity: pressed ? 0.85 : 1,
                })}
              >
                <Text style={{ color: "#FFFFFF", fontWeight: "700" }}>
                  Cancelar
                </Text>
              </Pressable>
            </>
          ) : (
            <Pressable
              onPress={() => iniciarEdicao(item)}
              style={({ pressed }) => ({
                backgroundColor: "#D97706",
                paddingVertical: 10,
                paddingHorizontal: 12,
                borderRadius: 8,
                opacity: pressed ? 0.85 : 1,
              })}
            >
              <Text style={{ color: "#FFFFFF", fontWeight: "700" }}>Editar</Text>
            </Pressable>
          )}

          <Pressable
            onPress={() => confirmarExclusao(item)}
            style={({ pressed }) => ({
              backgroundColor: colors.danger,
              paddingVertical: 10,
              paddingHorizontal: 12,
              borderRadius: 8,
              opacity: pressed ? 0.85 : 1,
            })}
          >
            <Text style={{ color: "#FFFFFF", fontWeight: "700" }}>Excluir</Text>
          </Pressable>
        </View>
      </View>
    );
  }

  // =================================
  // TELA PRINCIPAL
  // =================================

  return (
    <View
      style={{
        flex: 1,
        backgroundColor: ui.screenBg,
        paddingHorizontal: 16,
        paddingTop: 16,
      }}
    >
      <FlatList
        data={tarefasFiltradas}
        keyExtractor={(item) => String(item.id)}
        renderItem={renderizarTarefa}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 28 }}
        refreshControl={
          <RefreshControl
            refreshing={atualizando}
            onRefresh={() => {
              setAtualizando(true);
              carregarTarefas();
            }}
            tintColor={ui.text}
            colors={["#2563EB"]}
          />
        }
        ListHeaderComponent={
          <View>
            <Text
              style={{
                fontSize: 28,
                fontWeight: "800",
                color: tema.number,
                marginBottom: 6,
              }}
            >
              Gerenciador de Tarefas
            </Text>

            <Text
              style={{
                fontSize: 14,
                color: ui.textMuted,
                marginBottom: 16,
                lineHeight: 20,
              }}
            >
              Acompanhe sua produtividade, filtre suas tarefas e mantenha tudo
              organizado.
            </Text>

            {/* =============================
                DASHBOARD DE INDICADORES
               ============================= */}
            <View
              style={{
                backgroundColor: ui.cardBg,
                borderRadius: 18,
                padding: 16,
                marginBottom: 16,
                borderWidth: 1,
                borderColor: ui.border,
                shadowColor: "#000000",
                shadowOpacity: isDark ? 0.12 : 0.05,
                shadowRadius: 8,
                shadowOffset: { width: 0, height: 2 },
                elevation: 2,
              }}
            >
              <Text
                style={{
                  fontSize: 18,
                  fontWeight: "800",
                  color: ui.text,
                  marginBottom: 4,
                }}
              >
                Dashboard de produtividade
              </Text>
              <Text
                style={{
                  fontSize: 13,
                  color: ui.textMuted,
                  marginBottom: 14,
                }}
              >
                Indicadores atualizados automaticamente conforme suas tarefas.
              </Text>

              <View
                style={{
                  flexDirection: "row",
                  flexWrap: "wrap",
                  gap: 10,
                }}
              >
                <View
                  style={{
                    flexGrow: 1,
                    flexBasis: 140,
                    backgroundColor: ui.primarySoft,
                    borderRadius: 14,
                    padding: 14,
                    borderWidth: 1,
                    borderColor: ui.primarySoftBorder,
                  }}
                >
                  <Text
                    style={{
                      fontSize: 12,
                      fontWeight: "700",
                      color: isDark ? "#BFDBFE" : "#1D4ED8",
                      marginBottom: 6,
                      textTransform: "uppercase",
                    }}
                  >
                    Total de tarefas
                  </Text>
                  <Text
                    style={{
                      fontSize: 30,
                      fontWeight: "800",
                      color: tema.number,
                    }}
                  >
                    {totalTarefas}
                  </Text>
                  <Text style={{ color: ui.textMuted, marginTop: 4, fontSize: 12 }}>
                    cadastradas
                  </Text>
                </View>

                <View
                  style={{
                    flexGrow: 1,
                    flexBasis: 140,
                    backgroundColor: ui.successSoft,
                    borderRadius: 14,
                    padding: 14,
                    borderWidth: 1,
                    borderColor: ui.successSoftBorder,
                  }}
                >
                  <Text
                    style={{
                      fontSize: 12,
                      fontWeight: "700",
                      color: isDark ? "#86EFAC" : "#15803D",
                      marginBottom: 6,
                      textTransform: "uppercase",
                    }}
                  >
                    Concluídas
                  </Text>
                  <Text
                    style={{
                      fontSize: 30,
                      fontWeight: "800",
                      color: isDark ? "#86EFAC" : "#166534",
                    }}
                  >
                    {tarefasConcluidas}
                  </Text>
                  <Text style={{ color: ui.textMuted, marginTop: 4, fontSize: 12 }}>
                    finalizadas
                  </Text>
                </View>

                <View
                  style={{
                    flexGrow: 1,
                    flexBasis: 140,
                    backgroundColor: ui.warningSoft,
                    borderRadius: 14,
                    padding: 14,
                    borderWidth: 1,
                    borderColor: ui.warningSoftBorder,
                  }}
                >
                  <Text
                    style={{
                      fontSize: 12,
                      fontWeight: "700",
                      color: isDark ? "#FCD34D" : "#B45309",
                      marginBottom: 6,
                      textTransform: "uppercase",
                    }}
                  >
                    Pendentes
                  </Text>
                  <Text
                    style={{
                      fontSize: 30,
                      fontWeight: "800",
                      color: isDark ? "#FDE68A" : "#92400E",
                    }}
                  >
                    {tarefasPendentes}
                  </Text>
                  <Text style={{ color: ui.textMuted, marginTop: 4, fontSize: 12 }}>
                    para fazer
                  </Text>
                </View>
              </View>
            </View>

            {/* =============================
                CADASTRO
               ============================= */}
            <View
              style={{
                backgroundColor: ui.cardBg,
                borderRadius: 16,
                padding: 16,
                marginBottom: 16,
                borderWidth: 1,
                borderColor: ui.border,
              }}
            >
              <Text
                style={{
                  fontSize: 16,
                  fontWeight: "800",
                  color: ui.text,
                  marginBottom: 10,
                }}
              >
                Nova tarefa
              </Text>

              <TextInput
                value={titulo}
                onChangeText={setTitulo}
                placeholder="Digite uma nova tarefa..."
                placeholderTextColor={isDark ? "#A1A1AA" : "#94A3B8"}
                style={{
                  backgroundColor: ui.inputBg,
                  borderWidth: 1,
                  borderColor: ui.border,
                  borderRadius: 12,
                  padding: 14,
                  marginBottom: 12,
                  color: ui.text,
                }}
              />

              <Pressable
                disabled={salvando}
                onPress={adicionarTarefa}
                style={({ pressed }) => ({
                  backgroundColor: ui.primary,
                  padding: 14,
                  borderRadius: 12,
                  alignItems: "center",
                  opacity: salvando ? 0.7 : pressed ? 0.9 : 1,
                })}
              >
                <Text
                  style={{
                    color: "#FFFFFF",
                    fontWeight: "800",
                    fontSize: 15,
                  }}
                >
                  {salvando ? "Enviando..." : "Cadastrar tarefa"}
                </Text>
              </Pressable>
            </View>

            {/* =============================
                FILTROS
               ============================= */}
            <View style={{ marginBottom: 14 }}>
              <View
                style={{
                  flexDirection: "row",
                  justifyContent: "space-between",
                  alignItems: "center",
                  marginBottom: 10,
                  gap: 10,
                }}
              >
                <Text
                  style={{
                    fontSize: 20,
                    fontWeight: "800",
                    color: ui.text,
                  }}
                >
                  Minhas tarefas
                </Text>

                <View
                  style={{
                    backgroundColor: ui.chipBg,
                    paddingHorizontal: 10,
                    paddingVertical: 6,
                    borderRadius: 999,
                    borderWidth: 1,
                    borderColor: ui.border,
                  }}
                >
                  <Text style={{ color: ui.chipText, fontWeight: "700", fontSize: 12 }}>
                    {tarefasFiltradas.length} exibida(s)
                  </Text>
                </View>
              </View>

              <View
                style={{
                  flexDirection: "row",
                  flexWrap: "wrap",
                  gap: 8,
                }}
              >
                <Pressable
                  onPress={() => setFiltro("todas")}
                  style={({ pressed }) => ({
                    paddingVertical: 10,
                    paddingHorizontal: 16,
                    borderRadius: 999,
                    backgroundColor: filtro === "todas" ? ui.primary : ui.cardBg,
                    borderWidth: 1,
                    borderColor: filtro === "todas" ? ui.primary : ui.border,
                    opacity: pressed ? 0.9 : 1,
                  })}
                >
                  <Text
                    style={{
                      color: filtro === "todas" ? "#FFFFFF" : ui.text,
                      fontWeight: "800",
                      fontSize: 13,
                    }}
                  >
                    TODAS
                  </Text>
                </Pressable>

                <Pressable
                  onPress={() => setFiltro("concluidas")}
                  style={({ pressed }) => ({
                    paddingVertical: 10,
                    paddingHorizontal: 16,
                    borderRadius: 999,
                    backgroundColor:
                      filtro === "concluidas" ? colors.success : ui.cardBg,
                    borderWidth: 1,
                    borderColor:
                      filtro === "concluidas" ? colors.success : ui.border,
                    opacity: pressed ? 0.9 : 1,
                  })}
                >
                  <Text
                    style={{
                      color: filtro === "concluidas" ? "#FFFFFF" : ui.text,
                      fontWeight: "800",
                      fontSize: 13,
                    }}
                  >
                    CONCLUÍDAS
                  </Text>
                </Pressable>

                <Pressable
                  onPress={() => setFiltro("pendentes")}
                  style={({ pressed }) => ({
                    paddingVertical: 10,
                    paddingHorizontal: 16,
                    borderRadius: 999,
                    backgroundColor:
                      filtro === "pendentes" ? colors.warning : ui.cardBg,
                    borderWidth: 1,
                    borderColor:
                      filtro === "pendentes" ? colors.warning : ui.border,
                    opacity: pressed ? 0.9 : 1,
                  })}
                >
                  <Text
                    style={{
                      color: filtro === "pendentes" ? "#FFFFFF" : ui.text,
                      fontWeight: "800",
                      fontSize: 13,
                    }}
                  >
                    PENDENTES
                  </Text>
                </Pressable>
              </View>

              <Text
                style={{
                  marginTop: 10,
                  color: ui.textMuted,
                  fontSize: 13,
                }}
              >
                {filtro === "todas"
                  ? "Mostrando todas as tarefas cadastradas."
                  : filtro === "concluidas"
                    ? "Mostrando apenas as tarefas concluídas."
                    : "Mostrando apenas as tarefas pendentes."}
              </Text>
            </View>

            {erro !== "" && (
              <View
                style={{
                  backgroundColor: ui.dangerSoft,
                  borderWidth: 1,
                  borderColor: ui.dangerBorder,
                  padding: 12,
                  borderRadius: 10,
                  marginBottom: 12,
                }}
              >
                <Text style={{ color: ui.dangerText, fontWeight: "600" }}>{erro}</Text>
              </View>
            )}

            {carregando && (
              <View style={{ paddingVertical: 24 }}>
                <ActivityIndicator size="large" color={isDark ? "#93C5FD" : "#2563EB"} />
                <Text
                  style={{
                    textAlign: "center",
                    marginTop: 10,
                    color: ui.textMuted,
                  }}
                >
                  Carregando tarefas...
                </Text>
              </View>
            )}
          </View>
        }
        ListEmptyComponent={
          !carregando ? (
            <View
              style={{
                backgroundColor: ui.cardBg,
                borderWidth: 1,
                borderColor: ui.border,
                borderRadius: 14,
                padding: 20,
                alignItems: "center",
                marginTop: 4,
              }}
            >
              <Text
                style={{
                  fontSize: 16,
                  fontWeight: "700",
                  color: ui.text,
                  textAlign: "center",
                  marginBottom: 6,
                }}
              >
                {obterMensagemListaVazia()}
              </Text>
              <Text
                style={{
                  fontSize: 13,
                  color: ui.textMuted,
                  textAlign: "center",
                  lineHeight: 18,
                }}
              >
                {tarefas.length === 0
                  ? "Cadastre uma nova tarefa para começar."
                  : "Troque o filtro ou atualize suas tarefas para ver outros itens."}
              </Text>
            </View>
          ) : null
        }
      />
    </View>
  );
}

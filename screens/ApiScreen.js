import { useState, useEffect } from "react";

import {
  View,
  Text,
  Pressable,
  FlatList,
  ActivityIndicator,
  RefreshControl,
} from "react-native";

// IMPORTANDO AS FUNÇÕES DA API
import { buscarUsuarios, buscarPublicacoes } from "../services/api";
import { useAppContext } from "../contexts/AppContext";
import { colors } from "../colors";

export default function ApiScreen() {
  const { tema, temaAtual } = useAppContext();
  const isDark = temaAtual !== "light";

  // ESTADOS DOS USUÁRIOS
  const [usuarios, setUsuarios] = useState([]);

  const [carregando, setCarregando] = useState(true);

  const [atualizando, setAtualizando] = useState(false);

  const [erro, setErro] = useState("");

  // ESTADOS DAS PUBLICAÇÕES
  const [usuarioSelecionado, setUsuarioSelecionado] = useState(null);

  const [publicacoes, setPublicacoes] = useState([]);

  const [carregandoPublicacoes, setCarregandoPublicacoes] = useState(false);

  // =================================
  // CARREGAR USUÁRIOS
  // =================================

  const carregarUsuarios = async (atualizacao = false) => {
    try {
      if (atualizacao) {
        setAtualizando(true);
      } else {
        setCarregando(true);
      }

      setErro("");

      const dados = await buscarUsuarios();

      setUsuarios(dados);
    } catch (error) {
      console.error(error);

      setErro("Não foi possível carregar os usuários.");
    } finally {
      setCarregando(false);
      setAtualizando(false);
    }
  };

  // =================================
  // CARREGAR AUTOMATICAMENTE
  // =================================

  useEffect(() => {
    carregarUsuarios();
  }, []);

  // =================================
  // SELECIONAR USUÁRIO
  // =================================

  const selecionarUsuario = async (usuario) => {
    setUsuarioSelecionado(usuario);

    setPublicacoes([]);

    setCarregandoPublicacoes(true);

    try {
      const dados = await buscarPublicacoes(usuario.id);

      setPublicacoes(dados);
    } catch (error) {
      console.error(error);

      setPublicacoes([]);
    } finally {
      setCarregandoPublicacoes(false);
    }
  };

  // =================================
  // CABEÇALHO DA LISTA
  // =================================

  const Cabecalho = () => (
    <View>
      <Text
        style={{
          fontSize: 24,
          fontWeight: "800",
          color: tema.number,
          marginBottom: 6,
        }}
      >
        Consulta de Usuários
      </Text>

      <Text
        style={{
          fontSize: 14,
          color: tema.subtitle,
          marginBottom: 16,
          lineHeight: 20,
        }}
      >
        Consulte usuários da API e veja os detalhes e publicações de cada um.
      </Text>

      {usuarioSelecionado && (
        <View
          style={{
            backgroundColor: isDark ? tema.visor : "#DBEAFE",
            padding: 16,
            borderRadius: 14,
            marginBottom: 16,
            borderWidth: 1,
            borderColor: tema.border,
          }}
        >
          <Text
            style={{
              fontSize: 19,
              fontWeight: "800",
              color: tema.number,
              marginBottom: 6,
            }}
          >
            {usuarioSelecionado.name}
          </Text>

          <Text style={{ color: tema.text, marginBottom: 2 }}>
            {usuarioSelecionado.email}
          </Text>

          <Text style={{ color: tema.text, marginBottom: 2 }}>
            {usuarioSelecionado.phone}
          </Text>

          <Text style={{ color: tema.subtitle }}>
            Cidade: {usuarioSelecionado.address?.city || "Não informada"}
          </Text>

          <Text
            style={{
              fontWeight: "800",
              marginTop: 14,
              marginBottom: 4,
              color: tema.text,
              fontSize: 15,
            }}
          >
            Publicações:
          </Text>

          {carregandoPublicacoes ? (
            <ActivityIndicator
              color={isDark ? "#93C5FD" : "#2563EB"}
              style={{ marginTop: 10 }}
            />
          ) : publicacoes.length === 0 ? (
            <Text style={{ color: tema.subtitle, marginTop: 8 }}>
              Nenhuma publicação encontrada.
            </Text>
          ) : (
            publicacoes.map((item) => (
              <View
                key={item.id}
                style={{
                  backgroundColor: tema.surface,
                  padding: 12,
                  borderRadius: 10,
                  marginTop: 8,
                  borderWidth: 1,
                  borderColor: tema.border,
                }}
              >
                <Text
                  style={{
                    fontWeight: "700",
                    color: tema.text,
                    marginBottom: 4,
                  }}
                >
                  {item.title}
                </Text>

                <Text style={{ color: tema.subtitle, lineHeight: 19 }}>
                  {item.body}
                </Text>
              </View>
            ))
          )}
        </View>
      )}

      <Text
        style={{
          fontSize: 18,
          fontWeight: "800",
          marginBottom: 10,
          color: tema.text,
        }}
      >
        Lista de usuários ({usuarios.length})
      </Text>

      {erro !== "" && usuarios.length > 0 && (
        <View
          style={{
            backgroundColor: isDark ? "#3F1D1D" : "#FEF2F2",
            borderWidth: 1,
            borderColor: isDark ? "#7F1D1D" : "#FECACA",
            padding: 12,
            borderRadius: 10,
            marginBottom: 12,
          }}
        >
          <Text style={{ color: isDark ? "#FCA5A5" : colors.danger }}>
            {erro}
          </Text>
        </View>
      )}
    </View>
  );

  // =================================
  // INTERFACE
  // =================================

  return (
    <View
      style={{
        flex: 1,
        backgroundColor: tema.background,
        padding: 15,
      }}
    >
      {carregando && usuarios.length === 0 ? (
        <View style={{ flex: 1, justifyContent: "center", alignItems: "center" }}>
          <ActivityIndicator size="large" color={isDark ? "#93C5FD" : "#2563EB"} />
          <Text style={{ marginTop: 10, color: tema.subtitle }}>
            Carregando usuários...
          </Text>
        </View>
      ) : erro !== "" && usuarios.length === 0 ? (
        <View
          style={{
            backgroundColor: isDark ? "#3F1D1D" : "#FEF2F2",
            borderWidth: 1,
            borderColor: isDark ? "#7F1D1D" : "#FECACA",
            padding: 16,
            borderRadius: 12,
          }}
        >
          <Text style={{ color: isDark ? "#FCA5A5" : colors.danger, marginBottom: 10 }}>
            {erro}
          </Text>
          <Pressable
            onPress={() => carregarUsuarios()}
            style={{
              backgroundColor: colors.primary,
              paddingVertical: 10,
              paddingHorizontal: 14,
              borderRadius: 8,
              alignSelf: "flex-start",
            }}
          >
            <Text style={{ color: "#FFFFFF", fontWeight: "700" }}>
              Tentar novamente
            </Text>
          </Pressable>
        </View>
      ) : (
        <FlatList
          data={usuarios}
          keyExtractor={(item) => String(item.id)}
          ListHeaderComponent={Cabecalho}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={{ paddingBottom: 24 }}
          refreshControl={
            <RefreshControl
              refreshing={atualizando}
              onRefresh={() => carregarUsuarios(true)}
              tintColor={tema.text}
              colors={["#2563EB"]}
            />
          }
          renderItem={({ item }) => {
            const selecionado = usuarioSelecionado?.id === item.id;

            return (
              <Pressable
                onPress={() => selecionarUsuario(item)}
                style={({ pressed }) => ({
                  backgroundColor: selecionado
                    ? isDark
                      ? tema.visor
                      : "#EFF6FF"
                    : tema.surface,
                  padding: 15,
                  borderRadius: 12,
                  marginBottom: 10,
                  borderWidth: 1,
                  borderColor: selecionado
                    ? isDark
                      ? "#93C5FD"
                      : "#93C5FD"
                    : tema.border,
                  opacity: pressed ? 0.92 : 1,
                })}
              >
                <Text
                  style={{
                    fontSize: 17,
                    fontWeight: "800",
                    color: tema.number,
                  }}
                >
                  {item.name}
                </Text>

                <Text style={{ color: tema.subtitle, marginTop: 4 }}>
                  {item.email}
                </Text>

                <Text
                  style={{
                    color: isDark ? "#93C5FD" : "#2563EB",
                    marginTop: 8,
                    fontWeight: "700",
                  }}
                >
                  {selecionado
                    ? "Usuário selecionado"
                    : "Ver detalhes e publicações →"}
                </Text>
              </Pressable>
            );
          }}
          ListEmptyComponent={
            <View
              style={{
                backgroundColor: tema.surface,
                borderWidth: 1,
                borderColor: tema.border,
                padding: 16,
                borderRadius: 12,
              }}
            >
              <Text style={{ color: tema.subtitle, textAlign: "center" }}>
                Nenhum usuário encontrado.
              </Text>
            </View>
          }
        />
      )}
    </View>
  );
}

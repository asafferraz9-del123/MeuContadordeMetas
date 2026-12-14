import { useCallback, useState } from "react";

import {
  View,
  Text,
  FlatList,
  Pressable,
  Alert,
  ActivityIndicator,
} from "react-native";

import { useFocusEffect } from "@react-navigation/native";

import { useSQLiteContext } from "expo-sqlite";

import { colors } from "../colors";

// IMPORTANDO O COMPONENTE REUTILIZÁVEL
import RegistroCard from "../components/RegistroCard";
import { useAppContext } from "../contexts/AppContext";

// IMPORTANDO AS FUNÇÕES DO BANCO
import {
  listarHistorico,
  excluirRegistro,
  limparHistorico,
} from "../services/database";

export default function HistoricoScreen({ navigation }) {
  // CONECTAR AO SQLITE
  const db = useSQLiteContext();
  const { tema, temaAtual } = useAppContext();

  // ESTADOS
  const [historico, setHistorico] = useState([]);

  const [carregando, setCarregando] = useState(true);

  // ==================================
  // CARREGAR HISTÓRICO
  // ==================================

  const carregarHistorico = useCallback(async () => {
    try {
      setCarregando(true);

      const dados = await listarHistorico(db);

      setHistorico(dados);
    } catch (erro) {
      console.error("Erro ao carregar:", erro);

      Alert.alert("Erro", "Não foi possível carregar o histórico.");
    } finally {
      setCarregando(false);
    }
  }, [db]);

  // ATUALIZAR QUANDO ABRIR A TELA
  useFocusEffect(
    useCallback(() => {
      carregarHistorico();
    }, [carregarHistorico]),
  );

  // ==================================
  // EXCLUIR UM REGISTRO
  // ==================================

  const removerRegistro = (id) => {
    Alert.alert(
      "Excluir registro",
      "Deseja realmente excluir este registro?",

      [
        {
          text: "Cancelar",
          style: "cancel",
        },

        {
          text: "Excluir",
          style: "destructive",

          onPress: async () => {
            try {
              await excluirRegistro(db, id);

              await carregarHistorico();
            } catch (erro) {
              console.error(erro);

              Alert.alert("Erro", "Não foi possível excluir.");
            }
          },
        },
      ],
    );
  };

  // ==================================
  // LIMPAR TODO O HISTÓRICO
  // ==================================

  const apagarTudo = () => {
    Alert.alert(
      "Limpar histórico",
      "Deseja apagar todos os registros?",

      [
        {
          text: "Cancelar",
          style: "cancel",
        },

        {
          text: "Apagar tudo",
          style: "destructive",

          onPress: async () => {
            try {
              await limparHistorico(db);

              setHistorico([]);
            } catch (erro) {
              console.error(erro);

              Alert.alert("Erro", "Não foi possível limpar o histórico.");
            }
          },
        },
      ],
    );
  };

  // ==================================
  // RENDERIZAR CADA REGISTRO
  // ==================================

  const renderItem = ({ item }) => (
    <RegistroCard
      registro={item}
      aoEditar={() =>
        navigation.navigate("EditarRegistro", {
          registro: item,
        })
      }
      aoExcluir={() => removerRegistro(item.id)}
    />
  );

  // ==================================
  // INTERFACE PRINCIPAL
  // ==================================

  return (
    <View
      style={{
        flex: 1,
        backgroundColor: tema.background,
        padding: 16,
      }}
    >
      <Text
        style={{
          fontSize: 23,
          fontWeight: "bold",
          color: tema.text,
          marginBottom: 15,
          textAlign: "center",
        }}
      >
        Meu Histórico
      </Text>

      {/* LISTA DE REGISTROS */}

      {carregando ? (
        <ActivityIndicator size="large" color={colors.primary} />
      ) : (
        <FlatList
          data={historico}
          keyExtractor={(item) => String(item.id)}
          renderItem={renderItem}
          ListEmptyComponent={
            <Text
              style={{
                textAlign: "center",
                color: tema.subtitle,
                marginTop: 40,
              }}
            >
              Nenhum registro encontrado. Salve seu primeiro resultado!
            </Text>
          }
        />
      )}

      {/* BOTÃO LIMPAR HISTÓRICO */}

      {!carregando && historico.length > 0 && (
        <Pressable
          style={{
            backgroundColor: colors.danger,
            padding: 15,
            borderRadius: 12,
            alignItems: "center",
            marginTop: 10,
          }}
          onPress={apagarTudo}
        >
          <Text
            style={{
              color: "#FFFFFF",
              fontWeight: "bold",
            }}
          >
            Limpar todo o histórico
          </Text>
        </Pressable>
      )}
    </View>
  );
}

import { useState } from "react";

import { View, Text, TextInput, Pressable, ScrollView } from "react-native";

import { useSQLiteContext } from "expo-sqlite";

import { colors } from "../colors";

import { styles } from "../styles";

import { atualizarRegistro } from "../services/database";
import CampoTexto from "../components/CampoTexto";

export default function EditarRegistroScreen({ route, navigation }) {
  // CONECTAR AO BANCO
  const db = useSQLiteContext();

  // RECEBER O REGISTRO SELECIONADO
  const { registro } = route.params;

  // ESTADOS DOS CAMPOS
  const [nome, setNome] = useState(registro.nome);

  const [contador, setContador] = useState(String(registro.contador));

  const [meta, setMeta] = useState(String(registro.meta));

  const [mensagem, setMensagem] = useState("");

  const [salvando, setSalvando] = useState(false);

  // ====================================
  // SALVAR ALTERAÇÕES
  // ====================================

  const salvarAlteracoes = async () => {
    setMensagem("");

    // VALIDAR NOME
    if (!nome.trim()) {
      setMensagem("Digite o nome do usuário.");

      return;
    }

    const novoContador = Number(contador);

    const novaMeta = Number(meta);

    // VALIDAR CONTADOR
    if (!Number.isInteger(novoContador) || novoContador < 0) {
      setMensagem("O contador deve ser um número inteiro não negativo.");

      return;
    }

    // VALIDAR META
    if (!Number.isInteger(novaMeta) || novaMeta <= 0) {
      setMensagem("A meta deve ser um número inteiro maior que zero.");

      return;
    }

    setSalvando(true);

    try {
      // RECALCULAR O PROGRESSO
      const novoProgresso = Math.min(
        Math.round((novoContador / novaMeta) * 100),
        100,
      );

      // PREPARAR NOVOS DADOS
      const registroAtualizado = {
        nome: nome.trim(),

        contador: novoContador,

        meta: novaMeta,

        progresso: novoProgresso,

        data: new Date().toISOString(),
      };

      // ATUALIZAR NO SQLITE
      const alteracoes = await atualizarRegistro(
        db,
        registro.id,
        registroAtualizado,
      );

      if (alteracoes === 0) {
        setMensagem("Nenhum registro foi atualizado.");

        return;
      }

      console.log("Registro atualizado:", registro.id);

      // RETORNAR AO HISTÓRICO
      navigation.goBack();
    } catch (erro) {
      console.error("Erro ao atualizar:", erro);

      setMensagem("Erro ao atualizar o registro.");
    } finally {
      setSalvando(false);
    }
  };

  // ====================================
  // INTERFACE
  // ====================================

  return (
    <ScrollView
      contentContainerStyle={{
        flexGrow: 1,
        padding: 20,
        justifyContent: "center",
        backgroundColor: colors.light.background,
      }}
    >
      <View
        style={[
          styles.cartao,
          {
            backgroundColor: "#FFFFFF",
            maxWidth: 450,
            alignSelf: "center",
          },
        ]}
      >
        <Text style={[styles.titulo, { marginBottom: 20 }]}>
          Editar Registro
        </Text>

        {/* CAMPO NOME */}

        <CampoTexto
          titulo="Nome do usuário"
          valor={nome}
          aoAlterar={setNome}
          placeholder="Digite seu nome"
        />

        {/* CAMPO CONTADOR */}

        <Text style={{ fontWeight: "bold", marginBottom: 6 }}>
          Resultado do contador
        </Text>

        <TextInput
          style={[
            styles.input,
            {
              marginBottom: 18,
              borderColor: "#CBD5E1",
            },
          ]}
          value={contador}
          onChangeText={setContador}
          keyboardType="number-pad"
          placeholder="Digite o resultado"
        />

        {/* CAMPO META */}

        <Text style={{ fontWeight: "bold", marginBottom: 6 }}>
          Meta definida
        </Text>

        <TextInput
          style={[
            styles.input,
            {
              marginBottom: 18,
              borderColor: "#CBD5E1",
            },
          ]}
          value={meta}
          onChangeText={setMeta}
          keyboardType="number-pad"
          placeholder="Digite a meta"
        />

        {/* MENSAGEM DE VALIDAÇÃO */}

        {mensagem !== "" && (
          <Text
            style={{
              color: colors.danger,
              marginBottom: 15,
              textAlign: "center",
              fontWeight: "bold",
            }}
          >
            {mensagem}
          </Text>
        )}

        {/* BOTÃO SALVAR */}

        <Pressable
          disabled={salvando}
          style={[
            styles.botao,
            {
              backgroundColor: colors.success,
              marginBottom: 10,
            },
          ]}
          onPress={salvarAlteracoes}
        >
          <Text style={styles.textoBotao}>
            {salvando ? "Salvando..." : "Salvar alterações"}
          </Text>
        </Pressable>

        {/* BOTÃO CANCELAR */}

        <Pressable
          style={[
            styles.botao,
            {
              backgroundColor: colors.secondary,
            },
          ]}
          onPress={() => navigation.goBack()}
        >
          <Text style={styles.textoBotao}>Cancelar</Text>
        </Pressable>
      </View>
    </ScrollView>
  );
}
